/**
 * Crawls the built site. Fails on destinations outside this site, dead or outdated links, missing
 * anchors and files, pages that nothing links to, and incomplete metadata.
 * Usage: npm run qa:crawl -- [directory], with the same SITE_URL as the build.
 */
import { readdir, readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";

interface Page {
  html: string;
  ids: Set<string>;
  /** Routes that this page links to. */
  links: Set<string>;
}

const dist = resolve(process.argv[2] ?? "dist");
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined;
const base = site?.pathname.replace(/\/$/, "") ?? "";
/** Stands in for the site's own origin while resolving relative addresses. */
const LOCAL = "https://site.invalid";
/**
 * Hosts that may appear in scripts. The first is the map a visitor loads on request, inside a
 * sandboxed frame. The others are XML namespaces and React's error text, which nothing requests.
 */
const SCRIPT_HOSTS = new Set(["www.google.com", "www.w3.org", "react.dev"]);

const failures: string[] = [];
const pages = new Map<string, Page>();
const redirects = new Map<string, string>();
const count = { links: 0, images: 0 };

const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name).slice(dist.length).split(sep).join("/"));
const served = new Set(files);
const read = (file: string) => readFile(join(dist, file), "utf8");
const readAll = (extension: string) =>
  Promise.all(
    files
      .filter((file) => file.endsWith(extension))
      .map(async (file) => ({ file, text: await read(file) })),
  );

const decode = (text: string) =>
  text.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
function attribute(tag: string | undefined, name: string) {
  const value = tag?.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  return value === undefined ? undefined : decode(value);
}
const tags = (html: string, names: string): string[] =>
  html.match(new RegExp(`<(?:${names})\\b[^>]*>`, "g")) ?? [];

/** The path of an address below the base path, or undefined when it is outside of this site. */
function sitePath(address: string, from: string) {
  const url = URL.parse(address, LOCAL + base + from);
  if (url?.origin !== LOCAL || !(url.pathname + "/").startsWith(base + "/")) return undefined;
  return {
    path: decodeURIComponent(url.pathname.slice(base.length)) || "/",
    anchor: decodeURIComponent(url.hash.slice(1)),
  };
}

/** Checks a place a visitor can go to. Everything except mail and phone must be a page here. */
function checkDestination(route: string, href: string, kind: "link" | "redirect") {
  const fail = (problem: string) => failures.push(`${route}: ${problem} ${kind} "${href}"`);
  if (/^(?:mailto|tel):./.test(href)) return;
  if (!href || href === "#") return fail("placeholder");
  const target = sitePath(href, route);
  if (!target) return fail("off-site");
  const path = target.path.replace(/\/$/, "") || "/";
  const page = pages.get(path);
  if (!page) return fail(redirects.has(path) ? "outdated" : "dead");
  if (target.anchor && !page.ids.has(target.anchor)) return fail("missing anchor in");
  return pages.get(route)?.links.add(path);
}

function checkFile(owner: string, src: string) {
  if (src.startsWith("data:") || src.startsWith("#")) return;
  const target = sitePath(src, owner);
  if (!target) failures.push(`${owner}: off-site file ${src}`);
  else if (!served.has(target.path)) failures.push(`${owner}: missing file ${src}`);
}

const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
function checkUnique(seen: Map<string, string>, route: string, label: string, value?: string) {
  if (!value) failures.push(`${route}: missing ${label}`);
  else if (seen.has(value)) failures.push(`${route}: same ${label} as ${seen.get(value)}`);
  else seen.set(value, route);
}

function checkMetadata(route: string, html: string) {
  const meta = (name: string) =>
    attribute(
      tags(html, "meta").find((tag) =>
        [attribute(tag, "name"), attribute(tag, "property")].includes(name),
      ),
      "content",
    );
  const canonical = attribute(
    tags(html, "link").find((tag) => attribute(tag, "rel") === "canonical"),
    "href",
  );
  const description = meta("description");
  checkUnique(titles, route, "title", html.match(/<title>([^<]*)<\/title>/)?.[1]);
  checkUnique(descriptions, route, "description", description);
  if (description && description.length > 160)
    failures.push(`${route}: description has ${description.length} characters`);
  if (Boolean(canonical) !== Boolean(site && meta("robots") !== "noindex"))
    failures.push(`${route}: canonical link is ${canonical ? "unexpected" : "missing"}`);
  for (const address of [canonical, meta("og:url"), meta("og:image")])
    if (address && !(site && address.startsWith(site.origin + base + "/")))
      failures.push(`${route}: metadata points to ${address}`);
}

for (const { file, text: html } of await readAll(".html")) {
  const route = file.replace(/(?:\/index)?\.html$/, "") || "/";
  const target = html.match(/<meta http-equiv="refresh" content="0;url=([^"]+)"/)?.[1];
  if (target) redirects.set(route, decode(target));
  else {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id = ""]) => decode(id));
    pages.set(route, { html, ids: new Set(ids), links: new Set() });
  }
}

for (const [route, { html }] of pages) {
  checkMetadata(route, html);
  const headings = tags(html, "h1").length;
  if (headings !== 1) failures.push(`${route}: expected one h1, got ${headings}`);

  for (const tag of tags(html, "a|area")) {
    count.links++;
    checkDestination(route, attribute(tag, "href") ?? "", "link");
  }
  for (const tag of tags(html, "form|button|input"))
    for (const action of [attribute(tag, "action"), attribute(tag, "formaction")])
      if (action !== undefined && !/^\/(?!\/)/.test(action))
        failures.push(`${route}: off-site form action ${action}`);

  for (const tag of tags(html, "iframe|script|img|source|link|video|audio")) {
    const src = attribute(tag, "src");
    if (tag.startsWith("<img")) {
      count.images++;
      if (!src) failures.push(`${route}: image without src`);
      if (attribute(tag, "alt") === undefined) failures.push(`${route}: image without alt`);
    }
    const href = attribute(tag, "rel") === "canonical" ? undefined : attribute(tag, "href");
    const address = src ?? href;
    if (address) checkFile(route, address);
  }
}

for (const [route, target] of redirects) checkDestination(route, target, "redirect");
for (const { file, text } of await readAll(".css"))
  for (const [, src = ""] of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) checkFile(file, src);

const scripts = await readAll(".js");
for (const { file, text } of scripts)
  for (const [, host = ""] of text.matchAll(/\bhttps?:\/\/([a-z0-9.-]+)/gi))
    if (!SCRIPT_HOSTS.has(host)) failures.push(`${file}: unexpected host ${host}`);

// Follow links from the home page. A script may also open a page, as the form does with its
// confirmation page.
const reached = new Set(["/"]);
for (const route of reached) for (const next of pages.get(route)?.links ?? []) reached.add(next);
for (const route of pages.keys())
  if (route !== "/404" && !reached.has(route) && !scripts.some(({ text }) => text.includes(route)))
    failures.push(`${route}: no link leads here from the home page`);

if (!pages.has("/404")) failures.push("404.html is missing");
if (site && !served.has("/sitemap-index.xml")) failures.push("The sitemap is missing");

console.log(
  `Checked ${pages.size} pages, ${redirects.size} redirects, ${count.links} links, ${count.images} images.`,
);
if (failures.length) {
  for (const failure of failures) console.error(failure);
  console.error(`FAIL ${failures.length} problems`);
  process.exitCode = 1;
} else {
  console.log("PASS links, anchors, files, headings and metadata");
}
