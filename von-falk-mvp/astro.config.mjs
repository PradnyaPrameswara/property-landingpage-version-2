// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig, envField } from "astro/config"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"
import { loadEnv } from "vite"

// astro:env is not available here, so read .env and the build variables directly.
const env = loadEnv("production", ".", "")
const isLocal = (/** @type {URL} */ url) => ["localhost", "127.0.0.1"].includes(url.hostname)

/** @returns {string | undefined} The public origin, or undefined while no domain is confirmed. */
function siteOrigin() {
  if (!env.SITE_URL) return undefined
  const url = URL.parse(env.SITE_URL)
  if (!url || (url.protocol !== "https:" && !isLocal(url)) || url.href !== url.origin + "/") {
    throw new Error(`SITE_URL must be an https origin without a path, such as https://example.com. Got "${env.SITE_URL}".`)
  }
  return url.origin
}

/** @returns {string} CSP source that lets the contact form reach its endpoint. */
function contactSource() {
  const endpoint = env.PUBLIC_CONTACT_ENDPOINT
  if (!endpoint || /^\/(?!\/)/.test(endpoint)) return "'self'"
  const url = URL.parse(endpoint)
  if (!url || (url.protocol !== "https:" && !isLocal(url))) {
    throw new Error(`PUBLIC_CONTACT_ENDPOINT must be an https URL or a path that starts with "/". Got "${endpoint}".`)
  }
  return `'self' ${url.origin}`
}

const site = siteOrigin()
const contact = contactSource()

// https://astro.build/config
export default defineConfig({
  output: "static",
  site,
  // Old paths of renamed pages. The build writes a small forwarding page for each, which works on any host.
  redirects: {
    "/project/niewuwndijk": "/project/nieuwendijk",
    "/project/keizergracht": "/project/eerste-jan-steenstraat",
    "/template-8igy9jfp/licenses": "/image-credits",
  },
  vite: {
    plugins: [tailwindcss()],
  },
  // A sitemap needs absolute URLs, so it is only built when SITE_URL is set.
  integrations: [react(), ...(site ? [sitemap({ filter: (page) => !page.includes("/thank-you") })] : [])],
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
})
