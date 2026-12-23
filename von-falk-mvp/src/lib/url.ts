/** A page on this site, written from the site root: "/contact" or "/faq#costs". */
export type SitePath = `/${string}`;

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/**
 * Turns a site path into a link. Adds the base path, which GitHub Pages needs without a custom
 * domain, and the trailing slash of the built page, which saves the host a redirect.
 */
export function url(path: SitePath): string {
  const [page = "", anchor] = path.split("#");
  return base + page.replace(/\/?$/, "/") + (anchor ? "#" + anchor : "");
}
