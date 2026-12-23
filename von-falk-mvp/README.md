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

The static build creates the 14 routes from local assets and typed project, blog, team and service data.

## Contact form

The site is static and cannot send messages on its own. Without a configured endpoint, its contact form opens the visitor's email client with a prepared enquiry and explicitly asks them to send it. It **does not** report a successful submission.

To enable server-side delivery, set `PUBLIC_CONTACT_ENDPOINT` to a deployed, same-origin POST endpoint that accepts `multipart/form-data` with fields `name`, `email`, `phone`, `subject`, `about` and returns a successful HTTP response after actual acceptance. Configure server-side validation, spam protection, rate limiting and delivery before enabling it. Never place API keys in a `PUBLIC_` variable. A configured endpoint is required for automatic delivery.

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

## Review checklist

Before merging the visual migration, compare the frozen Webflow HTML reference with all 14 Astro routes at 320, 390, 768, 1024 and 1440 pixels. Check navigation by keyboard, all gallery images and the contact flow. The repository's `public/_headers` must be supported by the target host or translated into that host's equivalent headers configuration. The Content Security Policy for scripts and styles is generated at build time by `security.csp` in `astro.config.mjs`; `_headers` only adds `frame-ancestors`, which a `<meta>` policy cannot express.

Run the project's commands before claiming production readiness. Source checks alone do not establish visual parity.
