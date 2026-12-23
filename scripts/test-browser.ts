/**
 * Tests the running site in Chrome: navigation, form, map, gallery, reduced motion and layout.
 * Usage: npm run qa:browser, with CHROME_PATH and optionally SITE_URL.
 */
import assert from "node:assert/strict";
import { withChrome, type Tab } from "./lib/chrome.ts";

const site = (process.env.SITE_URL ?? "http://127.0.0.1:4321").replace(/\/$/, "");
const base = new URL(site).pathname.replace(/\/$/, "");
/** The href the site uses for a page. */
const href = (path: string) => base + path.replace(/\/?$/, "/");

const routes = [
  "/",
  "/about-us",
  "/services",
  "/services/3d-visualisation",
  "/services/procurement-and-installation",
  "/projects",
  "/project/nieuwendijk",
  "/project/amethiststraat",
  "/project/eerste-jan-steenstraat",
  "/team",
  "/blog",
  "/blog/dry-floral-compositions-guide-to-match-the-interior",
  "/blog/concrete-coating-in-interior",
  "/blog/meet-theresa-the-new-team-member",
  "/contact",
  "/contact/thank-you",
  "/faq",
  "/privacy",
  "/image-credits",
  "/visit",
  "/404.html",
];

async function visit(tab: Tab, path: string) {
  await tab.send("Page.navigate", { url: site + path });
  await tab.waitFor(
    `open ${path}`,
    // Hosts may add the trailing slash.
    (expected) =>
      document.readyState === "complete" && location.pathname.replace(/\/$/, "") === expected,
    (base + path).replace(/\/$/, ""),
  );
}

async function resize(tab: Tab, width: number) {
  await tab.send("Emulation.setDeviceMetricsOverride", {
    width,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
}

async function press(tab: Tab, key: string, keyCode: number, modifiers = 0) {
  for (const type of ["keyDown", "keyUp"])
    await tab.send("Input.dispatchKeyEvent", {
      type,
      key,
      code: key,
      modifiers,
      windowsVirtualKeyCode: keyCode,
    });
}

/** Waits until the island around an element runs, and scrolls to it so that it starts. */
async function hydrated(tab: Tab, selector: string) {
  await tab.waitFor(
    `${selector} is interactive`,
    (query) => {
      const element = document.querySelector(query);
      element?.scrollIntoView({ block: "center" });
      return element?.closest("astro-island")?.hasAttribute("ssr") === false;
    },
    selector,
  );
}

const click = (tab: Tab, selector: string) =>
  tab.run((query) => document.querySelector<HTMLElement>(query)!.click(), selector);

async function testNavigation(tab: Tab) {
  const isOpen = () => document.querySelector<HTMLDialogElement>("#site-menu")!.open;
  const isClosed = () => !document.querySelector<HTMLDialogElement>("#site-menu")!.open;

  for (const { width, minimumFont } of [
    { width: 390, minimumFont: 62 },
    { width: 1440, minimumFont: 102 },
  ]) {
    await resize(tab, width);
    await visit(tab, "/");
    await click(tab, "[data-menu-open]");
    await tab.waitFor("menu opens", isOpen);
    const menu = await tab.run((contact) => {
      const dialog = document.querySelector("#site-menu")!;
      const box = dialog.getBoundingClientRect();
      const link = dialog.querySelector("nav a")!;
      return {
        modal: dialog.matches(":modal"),
        focusInside: document.activeElement === link,
        scrollLocked: getComputedStyle(document.documentElement).overflowY === "hidden",
        hasContact: !!dialog.querySelector(`a[href="${contact}"]`),
        full: box.width >= innerWidth - 2 && box.height >= innerHeight - 2,
        font: parseFloat(getComputedStyle(link).fontSize),
      };
    }, href("/contact"));
    assert.deepEqual(
      { ...menu, font: menu.font >= minimumFont },
      {
        modal: true,
        focusInside: true,
        scrollLocked: true,
        hasContact: true,
        full: true,
        font: true,
      },
      `Menu at ${width}px: ${JSON.stringify(menu)}`,
    );
    for (const modifiers of [0, 8])
      for (let step = 0; step < 12; step++) {
        await press(tab, "Tab", 9, modifiers);
        assert.ok(
          await tab.run(
            () =>
              document.activeElement === document.body ||
              document.querySelector("#site-menu")!.contains(document.activeElement),
          ),
          "Tab must not reach the page behind the menu",
        );
      }
    await press(tab, "Escape", 27);
    await tab.waitFor("Escape closes the menu", isClosed);
    assert.ok(
      await tab.run(() => document.activeElement!.matches("[data-menu-open]")),
      "Closing returns focus to the button",
    );
  }

  const current = () => {
    const link = document.querySelector("#site-menu [aria-current]");
    return [link?.getAttribute("aria-current"), link?.getAttribute("href")];
  };
  await visit(tab, "/about-us/");
  assert.deepEqual(await tab.run(current), ["page", href("/about-us")]);

  // Not visit(): it waits for the requested path, which forwards at once.
  await tab.send("Page.navigate", { url: site + "/project/niewuwndijk" });
  await tab.waitFor(
    "an old project path forwards",
    (path) => document.readyState === "complete" && location.pathname === path,
    href("/project/nieuwendijk"),
  );
  assert.deepEqual(await tab.run(current), ["true", href("/projects")]);
  console.log("PASS menu: modal, keyboard, focus return, current page, old paths");
}

async function testContact(tab: Tab) {
  await resize(tab, 390);
  await visit(tab, "/contact");
  await hydrated(tab, "#contact-about");
  await tab.waitFor(
    "the button is enabled",
    () => !document.querySelector<HTMLButtonElement>("form [type=submit]")!.disabled,
  );
  const valid = () => document.querySelector<HTMLFormElement>("form")!.checkValidity();
  assert.equal(await tab.run(valid), false, "An empty form is invalid");
  await click(tab, "form [type=submit]");
  await tab.waitFor(
    "an empty form focuses the first field and names the problem",
    () =>
      document.activeElement?.id === "contact-name" &&
      document.querySelector("form")!.innerText.includes("Enter your name."),
  );
  await tab.run(
    (values) => {
      for (const [name, value] of Object.entries(values)) {
        const field = document.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
        field.value = value;
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
    },
    {
      name: "Visitor",
      email: "visitor@example.test",
      phone: "12345678",
      subject: "Interior project",
      about: "Please contact me about this project.",
    },
  );
  const form = await tab.run(() => ({
    valid: document.querySelector<HTMLFormElement>("form")!.checkValidity(),
    button: document.querySelector("form [type=submit]")!.textContent!.trim(),
    note: !!document.querySelector("#contact-note"),
    row: getComputedStyle(
      document.querySelector("#contact-name")!.closest("[data-slot=field]")!,
      "::before",
    ).content.includes("counter"),
  }));
  assert.deepEqual(form, { valid: true, button: "Prepare email", note: true, row: true });

  await hydrated(tab, "[data-map] button");
  assert.ok(await tab.run(() => !document.querySelector("iframe")), "The map waits for a click");
  await click(tab, "[data-map] button");
  await tab.waitFor("map loads", () => document.querySelector("iframe")?.title.startsWith("Map"));
  console.log("PASS contact: validation, email draft, numbered rows, map on request");
}

async function testGallery(tab: Tab) {
  const photo = () => document.querySelector<HTMLImageElement>("[role=dialog] img")?.src;
  const isClosed = () => !document.querySelector("[role=dialog]");
  const changed = (before: string) => {
    const now = document.querySelector<HTMLImageElement>("[role=dialog] img")?.src;
    return !!now && now !== before;
  };

  await visit(tab, "/project/nieuwendijk");
  await hydrated(tab, "[data-gallery] button");
  await click(tab, "[data-gallery] button");
  const first = await tab.waitFor("photo opens", photo);
  await tab.waitFor("the photo viewer is centred and has focus", () => {
    const dialog = document.querySelector("[role=dialog]")!;
    const box = dialog.getBoundingClientRect();
    return (
      dialog.contains(document.activeElement) &&
      Math.abs(box.left + box.width / 2 - document.documentElement.clientWidth / 2) < 16 &&
      Math.abs(box.top + box.height / 2 - innerHeight / 2) < 2
    );
  });
  await click(tab, '[aria-label="Next photo"]');
  await tab.waitFor("next photo", changed, first);
  const second = (await tab.run(photo))!;
  await press(tab, "ArrowRight", 39);
  await tab.waitFor("arrow key shows the next photo", changed, second);
  await press(tab, "Escape", 27);
  await tab.waitFor("Escape closes the photo", isClosed);
  await tab.waitFor("focus returns to the thumbnail", () =>
    document.activeElement?.matches("[data-gallery] button"),
  );

  for (const [width, columns, ratio] of [
    [390, 1, 1.82],
    [767, 1, 1.82],
    [768, 3, 0.92],
    [1440, 3, 0.92],
  ] as const) {
    await resize(tab, width);
    await visit(tab, "/project/nieuwendijk");
    const boxes = await tab.run(() =>
      [...document.querySelectorAll("[data-gallery] img")].map((image) => {
        const { left, width, height } = image.getBoundingClientRect();
        return { left: Math.round(left), ratio: width / height };
      }),
    );
    assert.equal(new Set(boxes.map(({ left }) => left)).size, columns, `Columns at ${width}px`);
    for (const box of boxes)
      assert.ok(Math.abs(box.ratio - ratio) < 0.07, `Photo ratio at ${width}px: ${box.ratio}`);
  }
  console.log("PASS gallery: opens, moves, closes, returns focus, columns at each width");
}

async function testReducedMotion(tab: Tab) {
  await tab.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await visit(tab, "/");
  assert.deepEqual(
    await tab.run(() => {
      const { animationName, opacity, transform } = getComputedStyle(
        document.querySelector(".reveal")!,
      );
      const { scrollBehavior } = getComputedStyle(document.documentElement);
      return { animationName, opacity, transform, scrollBehavior };
    }),
    { animationName: "none", opacity: "1", transform: "none", scrollBehavior: "auto" },
  );
  await tab.send("Emulation.setEmulatedMedia", { features: [] });
  console.log("PASS reduced motion");
}

async function testLayout(tab: Tab) {
  for (const width of [320, 390, 700, 768, 1024, 1440]) {
    await resize(tab, width);
    for (const path of routes) {
      await visit(tab, path);
      const page = await tab.run(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        headings: document.querySelectorAll("h1").length,
        main: !!document.querySelector("main"),
        missingAlt: document.querySelectorAll("img:not([alt])").length,
      }));
      assert.deepEqual(
        page,
        { overflow: false, headings: 1, main: true, missingAlt: 0 },
        `${path} at ${width}px`,
      );
    }
  }
  console.log(`PASS layout: ${routes.length} pages at six widths`);
}

await withChrome(process.env.CHROME_PATH ?? "/usr/bin/google-chrome", async (tab) => {
  for (const test of [testNavigation, testContact, testGallery, testReducedMotion, testLayout])
    await test(tab);
  // Two kinds are not ours: requests from Google's map, and the icon that Chrome looks for on the
  // forwarding pages of old addresses. Everything else must be clean.
  const ignored = /\/\/[\w.-]*(?:google|gstatic|googleapis)\.|\/favicon\.ico$/;
  const errors = tab.errors.filter((error) => !ignored.test(error.trim()));
  assert.deepEqual(errors, [], "The browser reported errors");
  console.log("PASS no console, network or security policy errors");
});
