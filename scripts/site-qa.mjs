import { readdir, readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import process from "node:process";

const dist = resolve(process.argv[2] || "dist");
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined;
const base = site?.pathname.replace(/\/$/, "") ?? "";
const LOCAL = "https://site.invalid";
// Hosts that may appear in scripts. The first is the map a visitor loads on request, inside a
// sandboxed frame. The others are XML namespaces and React's error text, which are never requested.
const SCRIPT_HOSTS = new Set(["www.google.com", "www.w3.org", "react.dev"]);

const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name).slice(dist.length).split(sep).join("/"));
const served = new Set(files);
const failures = [];

const decode = (text) =>
  text.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
const attribute = (tag, name) => {
  const value = tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  return value === undefined ? undefined : decode(value);
};
const tags = (html, names) => html.match(new RegExp(`<(?:${names})\\b[^>]*>`, "g")) ?? [];

const pages = new Map();
const redirects = new Map();
for (const file of files.filter((name) => name.endsWith(".html"))) {
  const html = await readFile(join(dist, file), "utf8");
  const route = file.replace(/(?:\/index)?\.html$/, "") || "/";
  const target = html.match(/<meta http-equiv="refresh" content="0;url=([^"]+)"/)?.[1];
  if (target) redirects.set(route, decode(target));
  else
    pages.set(route, {
      html,
      ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))),
      links: new Set(),
    });
}

/** The path of a URL below the base path, or undefined when it is outside of this site. */
function sitePath(url) {
  if (url?.origin !== LOCAL || !(url.pathname + "/").startsWith(base + "/")) return undefined;
  return decodeURIComponent(url.pathname.slice(base.length)) || "/";
}

let links = 0,
  images = 0;
/** Checks a destination a visitor can navigate to. Everything except mail and phone must be a page here. */
function checkDestination(route, href, kind) {
  if (/^(?:mailto|tel):./.test(href)) return;
  if (!href || href === "#") {
    failures.push(`${route}: placeholder ${kind} "${href}"`);
    return;
  }
  const url = URL.parse(href, LOCAL + base + route);
  if (sitePath(url) === undefined) {
    failures.push(`${route}: off-site ${kind} ${href}`);
    return;
  }
  const path = sitePath(url).replace(/\/$/, "") || "/";
  const page = pages.get(path);
  if (!page) {
    failures.push(`${route}: ${redirects.has(path) ? "outdated" : "missing"} ${kind} ${href}`);
    return;
  }
  const id = decodeURIComponent(url.hash.slice(1));
  if (id && !page.ids.has(id)) failures.push(`${route}: missing anchor ${href}`);
  pages.get(route)?.links.add(path);
}

const titles = new Map(),
  descriptions = new Map();
for (const [route, { html }] of pages) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const meta = (name) =>
    tags(html, "meta").find(
      (tag) => attribute(tag, "name") === name || attribute(tag, "property") === name,
    );
  const description = meta("description") && attribute(meta("description"), "content");
  for (const [seen, value, label] of [
    [titles, title, "title"],
    [descriptions, description, "description"],
  ]) {
    if (!value) failures.push(`${route}: missing ${label}`);
    else if (seen.has(value)) failures.push(`${route}: same ${label} as ${seen.get(value)}`);
    else seen.set(value, route);
  }
  if (description?.length > 160)
    failures.push(`${route}: description has ${description.length} characters`);

  const noindex = attribute(meta("robots") ?? "", "content") === "noindex";
  const canonical = tags(html, "link").find((tag) => attribute(tag, "rel") === "canonical");
  if (Boolean(canonical) !== Boolean(site && !noindex))
    failures.push(`${route}: unexpected canonical state`);
  for (const url of [
    canonical && attribute(canonical, "href"),
    ...["og:url", "og:image"].map((name) => meta(name) && attribute(meta(name), "content")),
  ])
    if (url && (!site || !url.startsWith(site.origin + base + "/")))
      failures.push(`${route}: metadata points to ${url}`);

  const h1 = tags(html, "h1").length;
  if (h1 !== 1) failures.push(`${route}: expected one h1, got ${h1}`);

  for (const tag of tags(html, "a|area")) {
    links++;
    checkDestination(route, attribute(tag, "href") ?? "", "link");
  }
  for (const tag of tags(html, "form|button|input")) {
    for (const name of ["action", "formaction"]) {
      const action = attribute(tag, name);
      if (action !== undefined && !/^\/(?!\/)/.test(action))
        failures.push(`${route}: off-site form action ${action}`);
    }
  }
  for (const tag of tags(html, "iframe|script|img|source|link|video|audio")) {
    const src =
      attribute(tag, "src") ??
      (attribute(tag, "rel") === "canonical" ? undefined : attribute(tag, "href"));
    if (src && !src.startsWith("data:")) {
      const url = URL.parse(src, LOCAL + base + route);
      if (sitePath(url) === undefined) failures.push(`${route}: off-site resource ${src}`);
      else if (!served.has(sitePath(url))) failures.push(`${route}: missing resource ${src}`);
    }
    if (!tag.startsWith("<img")) continue;
    images++;
    if (attribute(tag, "alt") === undefined) failures.push(`${route}: image without alt attribute`);
    if (!src) failures.push(`${route}: image without src`);
  }
}

for (const [route, target] of redirects) checkDestination(route, target, "redirect");

const scripts = await Promise.all(
  files
    .filter((name) => name.endsWith(".js"))
    .map(async (file) => ({ file, code: await readFile(join(dist, file), "utf8") })),
);
for (const file of files.filter((name) => name.endsWith(".css"))) {
  const css = await readFile(join(dist, file), "utf8");
  for (const [, src] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g))
    if (!/^(?:data:|#)/.test(src) && !served.has(sitePath(URL.parse(src, LOCAL + base + file))))
      failures.push(`${file}: missing resource ${src}`);
}
for (const { file, code } of scripts)
  for (const [, host] of code.matchAll(/\bhttps?:\/\/([a-z0-9.-]+)/gi))
    if (!SCRIPT_HOSTS.has(host)) failures.push(`${file}: unexpected host ${host}`);

// Every page must be reachable by following links from the home page, or be opened by a script,
// as the form does with its confirmation page.
const reached = new Set(["/"]);
for (const route of reached) for (const next of pages.get(route)?.links ?? []) reached.add(next);
for (const route of pages.keys()) {
  if (route === "/404" || reached.has(route) || scripts.some(({ code }) => code.includes(route)))
    continue;
  failures.push(`${route}: no link leads here from the home page`);
}
if (!pages.has("/404")) failures.push("404.html is missing");

await new Promise((done) =>
  process.stdout.write(
    `Checked ${pages.size} pages, ${redirects.size} redirects, ${links} links, ${images} images.\n`,
    done,
  ),
);
if (failures.length) {
  for (const error of failures) console.error(error);
  throw Error(`${failures.length} built-site QA failures`);
}
console.log(
  "PASS no off-site, dead, outdated or orphaned destinations; headings, metadata and assets are complete",
);
