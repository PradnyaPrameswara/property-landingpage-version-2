/** Pages with a fixed address. Detail pages get theirs from the content file names. */
const pages = [
  "/",
  "/about-us",
  "/blog",
  "/contact",
  "/contact/thank-you",
  "/faq",
  "/image-credits",
  "/privacy",
  "/projects",
  "/services",
  "/team",
  "/visit",
] as const;

/** A page on this site, written from the site root: "/contact" or "/faq#costs". */
export type SitePath =
  | (typeof pages)[number]
  | `/blog/${string}`
  | `/project/${string}`
  | `/services/${string}`
  | `/faq#${string}`;

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/**
 * Turns a site path into a link. Adds the base path, which GitHub Pages needs without a custom
 * domain, and the trailing slash of the built page, which saves the host a redirect.
 */
export function url(path: SitePath): string {
  const [page = "", anchor] = path.split("#");
  return base + page.replace(/\/?$/, "/") + (anchor ? "#" + anchor : "");
}

/** Checks a path that comes from a content file. The crawl after the build checks that it exists. */
export function isSitePath(value: unknown): value is SitePath {
  return (
    typeof value === "string" &&
    (pages.some((page) => page === value) || /^\/(?:blog\/|project\/|services\/|faq#)./.test(value))
  );
}
