# Von Falk Astro Website

A static, responsive recreation of the Von Falk interior design site. The application lives in this directory; all pages use Astro with Tailwind CSS v4, TypeScript and React islands. UI components are shadcn components built on UI SDK. No Radix, Base UI, React useEffect, jQuery or Webflow runtime is used in the application source.

## Local development

Node.js 22.12+ and npm:

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm run verify:source
npm run build
npm run preview
```

The static build creates every page from local assets and typed data in `src/data`. Studio contact details live in `src/data/studio.ts`.

## Links and routes

Visitors stay on this site. Every link, form and redirect must lead to a page that this project builds; only `mailto:` and `tel:` are exempt. After a build, `node scripts/site-qa.mjs dist` crawls the output and fails on off-site, dead, placeholder or outdated links, on pages that nothing links to, and on missing or repeated titles and descriptions. CI runs it with and without `SITE_URL`.

- **Links are site-relative** (`/projects`), so they work on any domain.
- **Renamed pages** get an entry in `redirects` in `astro.config.mjs`. The build writes a forwarding page for the old path. Hosts that support 301 redirects can use the same list.
- **Google Maps** is the only outside service. It loads in a sandboxed frame after a visitor presses "Load map", and links inside the frame cannot open.

## Deployment

Build with Node.js 22.12+ using `npm ci && npm run build`, and publish `dist/` at the root of a domain. A sub-path is not supported, because links start with `/`.

| Build variable | Needed for | If unset |
|---|---|---|
| `SITE_URL` | Canonical link, `og:url`, `og:image`, the sitemap and its line in `robots.txt` | Those tags are left out |
| `PUBLIC_CONTACT_ENDPOINT` | Sending the contact form | The form opens an e-mail draft |

Both are checked during the build, and an invalid value stops it. They are public, so never put a secret in them. See `.env.example`. No domain, host or endpoint has been chosen yet.

### Headers

The build writes the Content Security Policy into every page, with hashes for Astro's own scripts and styles. It works on any host. Two protections can only be sent as headers: `frame-ancestors` and `nosniff`.

| Host | `public/_headers` |
|---|---|
| Netlify, Cloudflare Pages, Cloudflare Workers static assets | Used as is |
| Vercel | Ignored. Copy the values to `headers` in `vercel.json` |
| Nginx, Apache, S3 with CloudFront | Ignored. Copy the values to the server or CDN configuration |
| GitHub Pages | Ignored, and custom headers are not possible |

Do not add `default-src`, `script-src` or `style-src` to a header. Browsers enforce both policies, so a header without the hashes stops the menu, form and gallery. Turn off host features that inject scripts into the HTML for the same reason. `npm run preview` does not apply `_headers`.

After the first deploy, check that `curl -I` shows the headers and that an unknown URL returns status 404.

## Contact form

Without an endpoint, the form opens the visitor's e-mail app with a prepared message and says that nothing has been sent yet. The button is enabled once the page's JavaScript is ready.

With `PUBLIC_CONTACT_ENDPOINT` set, the form posts `multipart/form-data` with `name`, `email`, `phone`, `subject` and `about`. The endpoint must:

- Return a 2xx status only after it has accepted the message. The form then opens `/contact/thank-you`.
- Report invalid fields as `{ "ok": false, "errors": { "phone": "Use digits only." } }` with a 2xx status. Any other status shows a general error, and the visitor's text is kept.
- Redirect to `/contact/thank-you` with status 303 when the `Accept` header is not `application/json`. That is a visitor who submitted before the JavaScript loaded. This only happens with a same-origin endpoint; with any other, the button waits for the JavaScript, so the visitor never leaves the site.
- Send CORS headers for the site if it is on another origin. The build adds that origin to the Content Security Policy.
- Validate the input again, limit the request rate and filter spam.

## UI components

`components.json` uses the shadcn `ui-sdk-nova` style, so `npx shadcn add <name>` copies styled components built on [`@ui-sdk/react`](https://ui-sdk.dev). There is one primitive layer:

| Need | Use |
|---|---|
| Buttons, dialogs, text inputs | The shadcn components in `src/components/ui` |
| Form labels, errors and validation | `@ui-sdk/react/field` directly. The shadcn `field` for this style only does layout |
| Navigation | A native `<dialog>` in `Navbar.astro`, with no React |

UI SDK is in beta. Keep in mind:

- `@ui-sdk/core` and `@ui-sdk/react` are pinned to the same exact version. Read the changelog and run the interaction checks before changing it.
- It adds about 40 KB of gzipped JavaScript over Base UI, on the pages that load the contact form or gallery.
- It injects some CSS at runtime. `@ui-sdk/core/layer.css` must stay the first import in `global.css`, or that CSS overrides Tailwind utilities. `<meta property="csp-nonce">` in `BaseLayout.astro` makes it use constructed stylesheets, which the CSP allows.
- It uses React effects internally. The `useEffect` ban covers this repository's source.

## Styles

Use Tailwind utilities. Brand colors and the font are theme tokens in `src/styles/global.css` (`text-ink`, `bg-olive`, `border-rule`, `font-serif`).

`src/styles/von-falk.css` holds the styles that are not migrated yet. It is imported into the `components` layer, so a utility on an element always wins over it. Migrate one component at a time, compare screenshots, and delete its rules.

| Migrated | Still in `von-falk.css` |
|---|---|
| Header, menu, footer, Team, License, gallery, lightbox, map, contact form fields | Home, project cards, About, Services, Blog, project and article detail pages, shared titles and links |

A migrated element keeps its `vf-*` class only if `scripts/interaction-smoke.mjs` selects it.

## Review checklist

Before merging the visual migration, compare the frozen Webflow HTML reference with the Astro routes at 320, 390, 768, 1024 and 1440 pixels. Check navigation by keyboard, all gallery images and the contact flow. Check the headers as described under Deployment.

Run the project's commands before claiming production readiness. Source checks alone do not establish visual parity.
