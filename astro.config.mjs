// @ts-check

import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { loadEnv } from "vite";

// astro:env is not available here, so read .env and the build variables directly.
const env = loadEnv("production", ".", "");
const isLocal = (/** @type {URL} */ url) => ["localhost", "127.0.0.1"].includes(url.hostname);

/**
 * The public address, from SITE_URL. Its path becomes the base path, as on GitHub Pages without
 * a custom domain. The site is undefined while SITE_URL is unset.
 */
function siteAddress() {
  if (!env.SITE_URL) return { site: undefined, base: "" };
  const url = URL.parse(env.SITE_URL);
  if (!url || (url.protocol !== "https:" && !isLocal(url)) || url.search || url.hash) {
    throw new Error(
      `SITE_URL must be an https address, such as https://example.com or https://example.com/path. Got "${env.SITE_URL}".`,
    );
  }
  return { site: url.origin, base: url.pathname.replace(/\/$/, "") };
}

/** @returns {string} CSP source that lets the contact form reach its endpoint. */
function contactSource() {
  const endpoint = env.PUBLIC_CONTACT_ENDPOINT;
  if (!endpoint || /^\/(?!\/)/.test(endpoint)) return "'self'";
  const url = URL.parse(endpoint);
  if (!url || (url.protocol !== "https:" && !isLocal(url))) {
    throw new Error(
      `PUBLIC_CONTACT_ENDPOINT must be an https URL or a path that starts with "/". Got "${endpoint}".`,
    );
  }
  return `'self' ${url.origin}`;
}

const { site, base } = siteAddress();
const contact = contactSource();

// https://astro.build/config
export default defineConfig({
  output: "static",
  site,
  base: base || "/",
  // Old paths of renamed pages. The build writes a small forwarding page for each, which works on any host.
  redirects: {
    "/project/niewuwndijk": `${base}/project/nieuwendijk/`,
    "/project/keizergracht": `${base}/project/eerste-jan-steenstraat/`,
    "/template-8igy9jfp/licenses": `${base}/image-credits/`,
  },
  vite: {
    plugins: [tailwindcss()],
  },
  // A sitemap needs absolute URLs, so it is only built when SITE_URL is set.
  integrations: [
    react(),
    ...(site ? [sitemap({ filter: (page) => !page.includes("/thank-you") })] : []),
  ],
  env: {
    schema: {
      PUBLIC_CONTACT_ENDPOINT: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
    },
  },
  security: {
    // Astro hashes its own inline island scripts into a <meta> policy, so
    // script-src/style-src must not be repeated in public/_headers: a header
    // without those hashes would block hydration.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "frame-src https://www.google.com",
        `connect-src ${contact}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
});
