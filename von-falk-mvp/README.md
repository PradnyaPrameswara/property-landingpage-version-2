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

- **Links are written as site paths** with `url("/projects")`, so they work on any domain and under a base path.
- **Renamed pages** get an entry in `redirects` in `astro.config.mjs`. The build writes a forwarding page for the old path. GitHub Pages has no server redirects, so this is how they work there.
- **Google Maps** is the only outside service. It loads in a sandboxed frame after a visitor presses "Load map", and links inside the frame cannot open.

## Deployment

The site is hosted on GitHub Pages: <https://pradnyaprameswara.github.io/property-landingpage-version-2/>.

Every push to `main` that changes this directory runs `.github/workflows/deploy-pages.yml`. It checks the source, builds the site, crawls the result and deploys it. The repository setting is Settings > Pages > Source: **GitHub Actions**. To deploy by hand, open Actions > Deploy to GitHub Pages > Run workflow.

| Build variable | Needed for | If unset |
|---|---|---|
| `SITE_URL` | The public address. Sets the base path, canonical link, `og:url`, `og:image`, the sitemap and its line in `robots.txt` | The site is built for the root of a domain, without those tags |
| `PUBLIC_CONTACT_ENDPOINT` | Sending the contact form | The form opens an e-mail draft |

Both are checked during the build, and an invalid value stops it. They are public, so never put a secret in them. For local builds, see `.env.example`. The workflow reads `SITE_URL` from the Pages settings, and `PUBLIC_CONTACT_ENDPOINT` from the repository variable of that name.

### Base path

Without a custom domain, the site lives in `/property-landingpage-version-2/`. Write every internal link with `url("/contact")` from `src/lib/url.ts`, which adds the base path. `npm run verify:source` rejects links that start with `/` directly. To try it locally:

```sh
SITE_URL=http://localhost:4321/property-landingpage-version-2 npm run build
SITE_URL=http://localhost:4321/property-landingpage-version-2 npm run preview
```

### Custom domain

1. Add the domain under Settings > Pages and create the DNS records that GitHub shows.
2. Turn on "Enforce HTTPS" when the certificate is ready. The build rejects an `http` address.
3. Run the deploy workflow by hand. It picks up the new address and drops the base path. No code changes are needed.

### Headers

The build writes the Content Security Policy into every page, with hashes for Astro's own scripts and styles. It does not need response headers, so the menu, form, gallery and map work on GitHub Pages.

GitHub Pages does not support custom headers and ignores `public/_headers`. This has three effects:

- **`frame-ancestors` and `X-Frame-Options` are missing.** Other sites can show this site in a frame. A `<meta>` policy cannot prevent that. The risk is low, because the site has no accounts or payments.
- **`nosniff` is missing.** GitHub Pages does send correct content types.
- **Hashed files are cached for 10 minutes** instead of a year.

If these matter later, put a CDN in front of the site or move it to Netlify or Cloudflare, which read `_headers`. Do not add `default-src`, `script-src` or `style-src` to a header. Browsers enforce both policies, so a header without the hashes blocks the scripts. Turn off CDN features that inject scripts into the HTML for the same reason.

`robots.txt` only counts at the root of a domain, so search engines ignore it until there is a custom domain. Submit the sitemap in the search engine's own tools until then.

## Contact form

GitHub Pages cannot receive forms. Without an endpoint, the form opens the visitor's e-mail app with a prepared message and says that nothing has been sent yet. The button is enabled once the page's JavaScript is ready.

With `PUBLIC_CONTACT_ENDPOINT` set, the form posts `multipart/form-data` with `name`, `email`, `phone`, `subject` and `about`. The endpoint must:

- Return a 2xx status only after it has accepted the message. The form then opens `/contact/thank-you`.
- Report invalid fields as `{ "ok": false, "errors": { "phone": "Use digits only." } }` with a 2xx status. Any other status shows a general error, and the visitor's text is kept.
- Redirect to `/contact/thank-you` with status 303 when the `Accept` header is not `application/json`. That is a visitor who submitted before the JavaScript loaded. This only happens with a same-origin endpoint; with any other, the button waits for the JavaScript, so the visitor never leaves the site.
- Send CORS headers for the site if it is on another origin, which is always the case with GitHub Pages. The build adds that origin to the Content Security Policy.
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
