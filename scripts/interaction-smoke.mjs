import assert from "node:assert/strict";
import process from "node:process";
import { spawn } from "node:child_process";
import { readFile, mkdtemp, rm, mkdir, writeFile } from "node:fs/promises";
import { Buffer } from "node:buffer";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const site = (process.env.SITE_URL ?? "http://127.0.0.1:4321").replace(/\/$/, "");
const base = new URL(site).pathname.replace(/\/$/, "");
/** The href the site uses for a page. */
const href = (path) => base + path.replace(/\/?$/, "/");
const browser = process.env.CHROME_PATH ?? process.env.CHROME_BIN ?? "/usr/bin/google-chrome";
const profile = await mkdtemp(join(tmpdir(), "vf-browser-"));
const chrome = spawn(
  browser,
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu",
    "--remote-allow-origins=*",
    "--remote-debugging-port=0",
    "--window-size=390,900",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

let socket;
let sequence = 0;
const pending = new Map();

try {
  let port;
  for (let attempt = 0; attempt < 300; attempt++) {
    if (chrome.exitCode !== null) throw new Error("Chrome exited during startup");
    try {
      port = Number((await readFile(join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0]);
      break;
    } catch {
      await delay(100);
    }
  }
  assert.ok(
    port,
    "Chrome DevTools port unavailable after 30s; check runner load and Chrome startup",
  );
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const target = targets.find((item) => item.type === "page");
  assert.ok(target, "Chrome page unavailable");
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    if (message.error) entry.reject(new Error(JSON.stringify(message.error)));
    else entry.resolve(message.result);
  });
  function command(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const result = await command("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result?.value;
  }
  async function eventually(expression, predicate, label, limitMs = 7000) {
    for (let elapsed = 0; elapsed < limitMs; elapsed += 100) {
      try {
        const value = await evaluate(expression);
        if (predicate(value)) return value;
      } catch {
        /* Navigation may replace the execution context. */
      }
      await delay(100);
    }
    throw new Error(`Timed out: ${label}`);
  }
  async function visit(path) {
    await command("Page.navigate", { url: site + path });
    await eventually(
      "({path:location.pathname,ready:document.readyState})",
      // Hosts may add the trailing slash.
      (x) =>
        x?.path.replace(/\/$/, "") === (base + path).replace(/\/$/, "") && x.ready === "complete",
      `navigate ${path}`,
    );
  }
  async function viewport(width) {
    await command("Emulation.setDeviceMetricsOverride", {
      width,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });
  }
  async function press(key, modifiers = 0) {
    const windowsVirtualKeyCode = { Tab: 9, Escape: 27 }[key];
    for (const type of ["keyDown", "keyUp"])
      await command("Input.dispatchKeyEvent", {
        type,
        key,
        code: key,
        modifiers,
        windowsVirtualKeyCode,
      });
  }
  await command("Page.enable");
  await command("Runtime.enable");
  const menuOpen = 'document.querySelector("#vf-nav").open';
  await viewport(390);
  await visit("/");
  await evaluate('document.querySelector("[data-menu-open]").click()');
  await eventually(menuOpen, Boolean, "menu open");
  assert.equal(
    await evaluate(`!!document.querySelector('#vf-nav a[href="${href("/contact")}"]')`),
    true,
  );
  assert.equal(
    await evaluate('document.querySelector("#vf-nav").matches(":modal")'),
    true,
    "Navigation must be a true modal",
  );
  assert.equal(
    await evaluate('document.activeElement?.matches("#vf-nav nav a")'),
    true,
    "Focus should move into navigation",
  );
  assert.equal(
    await evaluate("getComputedStyle(document.documentElement).overflowY"),
    "hidden",
    "Menu should lock background scroll",
  );
  const focusableBehind =
    await evaluate(`[".vf-main a", ".vf-footer a", ".vf-header .vf-header-logo", "[data-menu-open]"].filter((selector) => {
    const element = document.querySelector(selector);
    element.focus();
    return document.activeElement === element;
  })`);
  assert.deepEqual(focusableBehind, [], "Open navigation must keep the page behind it inert");
  for (const modifiers of [0, 8]) {
    for (let step = 0; step < 12; step++) {
      await press("Tab", modifiers);
      assert.equal(
        await evaluate(
          'document.activeElement === document.body || document.querySelector("#vf-nav").contains(document.activeElement)',
        ),
        true,
        "Tab and Shift+Tab must not reach the page behind the navigation",
      );
    }
  }
  const mobileMenu = await evaluate(
    '(() => { const box=document.querySelector("#vf-nav").getBoundingClientRect(); return { width:box.width, height:box.height, fontSize:parseFloat(getComputedStyle(document.querySelector("#vf-nav nav a")).fontSize) }; })()',
  );
  assert.ok(
    mobileMenu.width >= 388 && mobileMenu.height >= 898,
    "Mobile navigation should cover the 390x1000 browser viewport: " + JSON.stringify(mobileMenu),
  );
  assert.ok(mobileMenu.fontSize >= 62, "Expected original 4rem mobile navigation labels");
  await mkdir("interaction-snapshots", { recursive: true });
  const mobileShot = await command("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  });
  await writeFile(
    "interaction-snapshots/menu-mobile-390.png",
    Buffer.from(mobileShot.data, "base64"),
  );
  await press("Escape");
  await eventually(menuOpen, (x) => x === false, "Escape closes menu");
  assert.notEqual(
    await evaluate("getComputedStyle(document.documentElement).overflowY"),
    "hidden",
    "Escape should release scroll lock",
  );
  assert.equal(
    await evaluate('document.activeElement?.matches("[data-menu-open]")'),
    true,
    "Escape should restore trigger focus",
  );
  assert.equal(
    await evaluate(
      '(() => { const link=document.querySelector(".vf-main a"); link.focus(); return document.activeElement === link; })()',
    ),
    true,
    "Closing navigation must restore background accessibility",
  );
  console.log("PASS navigation: open, links, Escape");
  await viewport(1440);
  await visit("/");
  await evaluate('document.querySelector("[data-menu-open]").click()');
  await eventually(menuOpen, Boolean, "desktop navigation open");
  const desktopMenu = await evaluate(
    '(() => { const box=document.querySelector("#vf-nav").getBoundingClientRect(); return { width:box.width, height:box.height, fontSize:parseFloat(getComputedStyle(document.querySelector("#vf-nav nav a")).fontSize) }; })()',
  );
  assert.ok(
    desktopMenu.width >= 1438 && desktopMenu.height >= 998,
    "Desktop navigation should cover the full browser viewport: " + JSON.stringify(desktopMenu),
  );
  assert.ok(desktopMenu.fontSize >= 102, "Expected original 6.5rem desktop navigation labels");
  const desktopShot = await command("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  });
  await writeFile(
    "interaction-snapshots/menu-desktop-1440.png",
    Buffer.from(desktopShot.data, "base64"),
  );
  await evaluate('document.querySelector("#vf-nav .vf-menu-button").click()');
  await eventually(menuOpen, (x) => x === false, "desktop navigation closed");
  await visit("/about-us/");
  assert.equal(
    await evaluate('document.querySelector("#vf-nav [aria-current=page]")?.getAttribute("href")'),
    href("/about-us"),
    "Navigation marks the current page",
  );
  // Not visit(): it waits for the requested path, which forwards at once.
  await command("Page.navigate", { url: site + "/project/niewuwndijk" });
  await eventually(
    'document.readyState === "complete" && location.pathname',
    (path) => path && path.replace(/\/$/, "") === base + "/project/nieuwendijk",
    "old project path forwards to the new one",
  );
  assert.equal(
    await evaluate('document.querySelector("#vf-nav a[aria-current=true]")?.getAttribute("href")'),
    href("/projects"),
    "Navigation marks the section of a detail page",
  );
  await viewport(390);
  console.log("PASS navigation layout: full-screen panel and source font sizes at 390/1440px");

  await visit("/contact");
  const formReady =
    'document.querySelector("#contact-about")?.closest("astro-island")?.hasAttribute("ssr") === false';
  await eventually(formReady, Boolean, "React form hydration");
  assert.match(
    await evaluate(
      'getComputedStyle(document.querySelector("#contact-name").closest("[data-slot=field]"), "::before").content',
    ),
    /counter/,
    "Form rows are numbered",
  );
  assert.equal(
    await evaluate(
      'document.querySelector("form[aria-label=\\"Project enquiry\\"]").checkValidity()',
    ),
    false,
  );
  const values = {
    name: "Visitor",
    email: "visitor@example.test",
    phone: "12345678",
    subject: "Interior project",
    about: "Please contact me about this project.",
  };
  await evaluate(`(() => { const values=${JSON.stringify(values)};
    for (const [name,value] of Object.entries(values)) {
      const field=document.querySelector('[name="' + name + '"]');
      const proto=field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto,"value").set.call(field,value);
      field.dispatchEvent(new Event("input",{bubbles:true}));
    }
  })()`);
  assert.equal(
    await evaluate(
      'document.querySelector("form[aria-label=\\"Project enquiry\\"]").checkValidity()',
    ),
    true,
  );
  assert.equal(
    await evaluate('document.querySelector(".vf-submit")?.textContent?.trim()'),
    "Prepare email",
  );
  assert.equal(await evaluate('!!document.querySelector("#contact-note")'), true);
  console.log("PASS contact: fields, validity, explicit email-draft fallback");

  await evaluate("window.scrollTo(0, document.body.scrollHeight)");
  await eventually(
    'document.querySelector(".vf-map-facade button")?.closest("astro-island")?.hasAttribute("ssr") === false',
    Boolean,
    "map hydration",
  );
  await evaluate('document.querySelector(".vf-map-facade button").click()');
  await eventually('!!document.querySelector("iframe[title*=Map]")', Boolean, "map iframe");
  console.log("PASS map: opt-in embed");

  await visit("/project/nieuwendijk");
  await evaluate('document.querySelector(".vf-gallery-trigger")?.scrollIntoView()');
  await eventually(
    'document.querySelector(".vf-gallery-trigger")?.closest("astro-island")?.hasAttribute("ssr") === false',
    Boolean,
    "project gallery hydration",
  );
  await evaluate('document.querySelector(".vf-gallery-trigger").click()');
  await eventually(
    '!!document.querySelector(".vf-lightbox-popup img.vf-lightbox-image")',
    Boolean,
    "gallery opens",
  );
  assert.ok(
    await evaluate(
      'document.querySelector(".vf-lightbox-popup")?.contains(document.activeElement)',
    ),
    "Lightbox should contain keyboard focus",
  );
  await eventually(
    '(()=>{const r=document.querySelector(".vf-lightbox-popup").getBoundingClientRect();return Math.abs(r.left+r.width/2-document.documentElement.clientWidth/2)<16&&Math.abs(r.top+r.height/2-innerHeight/2)<2})()',
    Boolean,
    "lightbox is centred in the viewport",
  );
  const firstPhoto = await evaluate(
    'document.querySelector(".vf-lightbox-image")?.getAttribute("src")',
  );
  await evaluate('document.querySelector("[aria-label=\\"Next photo\\"]")?.click()');
  await eventually(
    'document.querySelector(".vf-lightbox-image")?.getAttribute("src")',
    (value) => value && value !== firstPhoto,
    "gallery advances",
  );
  await evaluate('document.querySelector("[aria-label=\\"Close image viewer\\"]")?.click()');
  await eventually('!document.querySelector(".vf-lightbox-popup")', Boolean, "gallery closes");
  await evaluate('document.querySelector(".vf-gallery-trigger").click()');
  await eventually(
    '!!document.querySelector(".vf-lightbox-popup")',
    Boolean,
    "lightbox keyboard open",
  );
  const keyboardPhoto = await evaluate(
    'document.querySelector(".vf-lightbox-image")?.getAttribute("src")',
  );
  await evaluate(
    'document.querySelector(".vf-lightbox-popup").dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",code:"ArrowRight",bubbles:true}))',
  );
  await eventually(
    'document.querySelector(".vf-lightbox-image")?.getAttribute("src")',
    (value) => value !== keyboardPhoto,
    "Right arrow navigates images",
  );
  await command("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape" });
  await command("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape" });
  await eventually(
    '!document.querySelector(".vf-lightbox-popup")',
    Boolean,
    "Escape closes gallery",
  );
  console.log("PASS gallery keyboard: ArrowRight, Escape");
  await eventually(
    'document.activeElement?.matches(".vf-gallery-trigger")',
    Boolean,
    "Closing gallery restores focus to its triggering thumbnail",
  );
  await visit("/");
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  const reduced = await evaluate(
    '({animation:getComputedStyle(document.querySelector(".reveal")).animationName,scroll:getComputedStyle(document.documentElement).scrollBehavior})',
  );
  assert.equal(reduced.animation, "none", "Reduced motion must suppress scroll reveal");
  assert.equal(reduced.scroll, "auto", "Reduced motion must not force smooth scrolling");
  const settledReveal = await evaluate(
    '(() => {const style=getComputedStyle(document.querySelector(".reveal"));return {opacity:style.opacity,transform:style.transform};})()',
  );
  assert.equal(
    settledReveal.opacity,
    "1",
    "Reduced motion should leave reveal sections fully visible",
  );
  assert.equal(settledReveal.transform, "none", "Reduced motion should remove reveal transforms");
  await command("Emulation.setEmulatedMedia", { features: [] });
  console.log("PASS reduced-motion preference");
  console.log("PASS gallery: opens, advances and closes");

  for (const [width, columns] of [
    [390, 1],
    [700, 1],
    [767, 1],
    [768, 3],
    [1440, 3],
  ]) {
    await viewport(width);
    await visit("/project/nieuwendijk");
    await evaluate('document.querySelector(".vf-gallery-grid")?.scrollIntoView({block:"center"})');
    await eventually(
      'document.querySelector(".vf-gallery-trigger")?.closest("astro-island")?.hasAttribute("ssr") === false',
      Boolean,
      "project gallery hydrated at " + width,
    );
    const positions = await evaluate(
      'Array.from(document.querySelectorAll(".vf-gallery-grid figure")).map(el => Math.round(el.getBoundingClientRect().left))',
    );
    assert.equal(positions.length, 3, "Expected three photos at " + width);
    const uniqueColumns = new Set(positions).size;
    assert.equal(
      uniqueColumns,
      columns,
      "Gallery columns at " + width + "px: " + JSON.stringify(positions),
    );
    const photo = await evaluate(
      '(() => { const box=document.querySelector(".vf-gallery-grid img").getBoundingClientRect(); return box.width / box.height; })()',
    );
    const referenceRatio = width <= 767 ? 1.82 : 460 / 500;
    assert.ok(
      Math.abs(photo - referenceRatio) < 0.07,
      "Incorrect project image crop at " + width + "px: " + photo + " vs " + referenceRatio,
    );
  }
  console.log("PASS gallery geometry: one column <=767px, three columns >=768px");

  await viewport(390);
  await visit("/projects");
  const covers = await evaluate(
    'Array.from(document.querySelectorAll(".vf-project-card img")).slice(0,2).map(image => {const rect=image.getBoundingClientRect();return {ratio:rect.width/rect.height,natural:image.naturalWidth/image.naturalHeight};})',
  );
  assert.equal(covers.length, 2, "Expected at least two project covers");
  for (const cover of covers) {
    assert.ok(
      cover.natural > 0 && Math.abs(cover.ratio - cover.natural) < 0.04,
      "Mobile project cover should retain its original aspect ratio: " + JSON.stringify(cover),
    );
  }
  await viewport(767);
  await visit("/project/nieuwendijk");
  const detail = await evaluate(
    '(() => { const title=document.querySelector(".vf-project-title").getBoundingClientRect(),photo=document.querySelector(".vf-project-gallery").getBoundingClientRect();return {left:title.left,imageLeft:photo.left,gap:photo.top-document.querySelector(".vf-project-mobile-details").getBoundingClientRect().bottom};})()',
  );
  assert.ok(
    detail.left >= 35 && detail.imageLeft >= 35,
    "Project detail needs source 40px side gutters: " + JSON.stringify(detail),
  );
  assert.ok(
    detail.gap > 130,
    "Project gallery should retain reference spacing below details: " + JSON.stringify(detail),
  );
  await viewport(700);
  await visit("/team");
  const teamFirstFold = await evaluate(
    '(() => { const title=document.querySelector(".vf-page-title").getBoundingClientRect(),photo=document.querySelector(".vf-team-card img").getBoundingClientRect();return {titleSize:parseFloat(getComputedStyle(document.querySelector(".vf-page-title")).fontSize),photoTop:photo.top};})()',
  );
  assert.ok(
    teamFirstFold.titleSize < 51 && teamFirstFold.photoTop > 215,
    "Team tablet heading/photo geometry differs from Webflow first fold: " +
      JSON.stringify(teamFirstFold),
  );
  console.log(
    "PASS first-fold visual geometry: native project cover ratios, 767px detail gutters, 700px team heading",
  );
  await viewport(700);
  await visit("/");
  const homeFirstFold = await evaluate(
    '(() => { const title=document.querySelector(".vf-hero-heading"),photo=document.querySelector(".vf-hero-media"),caption=document.querySelector(".vf-hero-bottom p");return {titleFont:parseFloat(getComputedStyle(title).fontSize),photoWidth:photo.getBoundingClientRect().width,clientWidth:document.documentElement.clientWidth,captionAlign:getComputedStyle(caption).textAlign};})()',
  );
  assert.ok(
    Math.abs(homeFirstFold.titleFont - 40) < 1,
    "Home 700px should use Webflow 2.5rem heading: " + JSON.stringify(homeFirstFold),
  );
  assert.ok(
    homeFirstFold.photoWidth >= homeFirstFold.clientWidth - 26 &&
      homeFirstFold.captionAlign === "center",
    "Home 700px image gutters/caption must follow Webflow: " + JSON.stringify(homeFirstFold),
  );
  await visit("/projects");
  const projectFold = await evaluate(
    '(() => {const title=document.querySelector(".vf-page-title").getBoundingClientRect(),photo=document.querySelector(".vf-project-card img").getBoundingClientRect();return {titleTop:title.top,imageWidth:photo.width,clientWidth:document.documentElement.clientWidth};})()',
  );
  assert.ok(
    projectFold.titleTop < 195 && projectFold.imageWidth >= projectFold.clientWidth - 75,
    "Projects 700px first fold should follow source: " + JSON.stringify(projectFold),
  );
  await visit("/team");
  const teamFold = await evaluate(
    '(() => {const title=document.querySelector(".vf-page-title").getBoundingClientRect(),photo=document.querySelector(".vf-team-card img").getBoundingClientRect();return {titleTop:title.top,imageWidth:photo.width,clientWidth:document.documentElement.clientWidth};})()',
  );
  assert.ok(
    teamFold.titleTop < 195 && teamFold.imageWidth >= teamFold.clientWidth - 75,
    "Team 700px first fold should follow source: " + JSON.stringify(teamFold),
  );
  await viewport(767);
  await visit("/blog/dry-floral-compositions-guide-to-match-the-interior");
  const blogFold = await evaluate(
    '(() => {const title=document.querySelector(".vf-blog-detail-title").getBoundingClientRect(),cover=document.querySelector(".vf-blog-detail-cover").getBoundingClientRect();return {titleTop:title.top,coverTop:cover.top};})()',
  );
  assert.ok(
    blogFold.titleTop < 200 && blogFold.coverTop < 335,
    "Blog 767px first fold must not start one heading-height too low: " + JSON.stringify(blogFold),
  );
  await viewport(390);
  await visit("/projects");
  const narrowProjectPhoto = await evaluate(
    '({photoWidth:document.querySelector(".vf-project-card img").getBoundingClientRect().width,clientWidth:document.documentElement.clientWidth})',
  );
  assert.ok(
    narrowProjectPhoto.photoWidth >= narrowProjectPhoto.clientWidth - 38,
    "Projects 390px must retain the source's narrow image gutters: " +
      JSON.stringify(narrowProjectPhoto),
  );
  console.log(
    "PASS settled screenshot geometry: Home/Projects/Team 700px, Blog 767px, Projects 390px",
  );

  for (const width of [320, 390, 700, 767, 768, 1024, 1440]) {
    await viewport(width);
    for (const path of ["/", "/about-us", "/projects", "/contact"]) {
      await visit(path);
      const layout = await evaluate(
        "({innerWidth,scrollWidth:document.documentElement.scrollWidth})",
      );
      assert.ok(
        layout.scrollWidth <= layout.innerWidth + 2,
        `Overflow: ${path} at ${width}px (${layout.scrollWidth} > ${layout.innerWidth})`,
      );
    }
  }
  console.log("PASS responsive: no horizontal overflow on four core pages at seven widths");
  const routeSet = [
    "/",
    "/about-us",
    "/services",
    "/projects",
    "/team",
    "/blog",
    "/contact",
    "/project/nieuwendijk",
    "/project/amethiststraat",
    "/project/eerste-jan-steenstraat",
    "/blog/dry-floral-compositions-guide-to-match-the-interior",
    "/blog/concrete-coating-in-interior",
    "/blog/meet-theresa-the-new-team-member",
    "/services/3d-visualisation",
    "/services/procurement-and-installation",
    "/faq",
    "/privacy",
    "/image-credits",
    "/visit",
    "/contact/thank-you",
    "/404.html",
  ];
  for (const width of [390, 1440]) {
    await viewport(width);
    for (const path of routeSet) {
      await visit(path);
      const qa = await evaluate(
        '({h1:document.querySelectorAll("h1").length,main:!!document.querySelector("main"),overflow:document.documentElement.scrollWidth>innerWidth+2,missingAlt:document.querySelectorAll("img:not([alt])").length})',
      );
      assert.equal(qa.h1, 1, "Unexpected page heading: " + path + " @" + width);
      assert.ok(qa.main, "Missing main landmark on " + path);
      assert.equal(qa.overflow, false, "Horizontal overflow on " + path + " @" + width);
      assert.equal(qa.missingAlt, 0, "Missing image alt on " + path);
    }
  }
  console.log(
    "PASS all " +
      routeSet.length +
      " routes at 390 and 1440px: landmarks, image alt, and horizontal overflow",
  );
} finally {
  for (const entry of pending.values()) entry.reject(new Error("Browser closed"));
  socket?.close();
  chrome.kill("SIGTERM");
  await delay(100);
  await rm(profile, { recursive: true, force: true, maxRetries: 6, retryDelay: 300 });
}
