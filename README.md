# Von Falk

The website of an interior design studio: static Astro pages with three small React islands.

**Live:** <https://pradnyaprameswara.github.io/von-falk/>

## Development

Needs Node.js 22.23.4 or newer.

```sh
npm ci
npm run dev
```

| Command              | What it does                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `npm run check`      | Checks formatting, lint and types                                                          |
| `npm run format`     | Formats all files                                                                          |
| `npm run build`      | Builds the site into `dist/`                                                               |
| `npm run preview`    | Serves `dist/` locally                                                                     |
| `npm run qa:crawl`   | Checks every link, anchor, asset and page description in `dist/`                           |
| `npm run qa:browser` | Tests the running preview in Chrome. Set `CHROME_PATH`, and `SITE_URL` for another address |

## Structure

```
public/          files served as they are
scripts/         checks for the built site
src/
  assets/        images by subject, brand files and fonts, processed by Astro
  components/    static Astro parts
    site/        header and footer
    ui/          shadcn components, written by its CLI
  content/       projects, services, articles, team and questions
  islands/       React components that run in the browser
  layouts/       page shells
  lib/           helpers, typed routes and studio details
  pages/         one file per route
  styles/        theme tokens
  content.config.ts   the content schemas
```

## Content

Projects, services and articles are Markdown files in `src/content/`. The file name is the address: `content/projects/nieuwendijk.md` becomes `/project/nieuwendijk/`. The team and the questions are JSON lists, shown in the order they are written. The build checks every file against `src/content.config.ts` and stops on a missing alt text, an unknown field or a description over 160 characters.

To add an entry, copy an existing file, put its photos in `src/assets/` and set `order`.

## Links and routes

Visitors stay on this site. Every link, form and redirect must lead to a page that this project builds; only `mailto:` and `tel:` are exempt. After a build, `npm run qa:crawl` crawls the output and fails on off-site, dead, placeholder or outdated links, on pages that nothing links to, and on missing or repeated titles and descriptions. CI runs it at the root of a domain and under a base path.

- **Links are written as site paths** with `url("/projects")`, so they work on any domain and under a base path.
- **Renamed pages** get an entry in `redirects` in `astro.config.ts`. The build writes a forwarding page for the old path. GitHub Pages has no server redirects, so this is how they work there.
- **Google Maps** is the only outside service. It loads in a sandboxed frame after a visitor presses "Load map", and links inside the frame cannot open.

## Deployment

The site is hosted on GitHub Pages: <https://pradnyaprameswara.github.io/von-falk/>.

Every push to `main` runs `.github/workflows/ci.yml`. It checks the source, tests the site in Chrome, and deploys only if everything passes. The repository setting is Settings > Pages > Source: **GitHub Actions**. To deploy by hand, open Actions > CI > Run workflow.

| Build variable            | Needed for                                                                                                             | If unset                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `SITE_URL`                | The public address. Sets the base path, canonical link, `og:url`, `og:image`, the sitemap and its line in `robots.txt` | The site is built for the root of a domain, without those tags |
| `PUBLIC_CONTACT_ENDPOINT` | Sending the contact form                                                                                               | The form opens an e-mail draft                                 |

Both are checked during the build, and an invalid value stops it. They are public, so never put a secret in them. For local builds, see `.env.example`. The workflow reads `SITE_URL` from the Pages settings, and `PUBLIC_CONTACT_ENDPOINT` from the repository variable of that name.

### Base path

Without a custom domain, the site lives in `/von-falk/`. Write every internal link with `url("/contact")` from `src/lib/url.ts`, which adds the base path. ESLint rejects links that start with `/` directly.

The path is the repository name, and nothing in the code repeats it. After renaming the repository, run the CI workflow by hand to rebuild the site for the new path. The old address does not forward.

To try it locally:

```sh
SITE_URL=http://localhost:4321/von-falk npm run build
SITE_URL=http://localhost:4321/von-falk npm run preview
```

### Custom domain

1. Add the domain under Settings > Pages and create the DNS records that GitHub shows.
2. Turn on "Enforce HTTPS" when the certificate is ready. The build rejects an `http` address.
3. Run the CI workflow by hand. It picks up the new address and drops the base path. No code changes are needed.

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

| Need                               | Use                                                                                |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| Buttons, dialogs, text inputs      | The shadcn components in `src/components/ui`                                       |
| Form labels, errors and validation | `@ui-sdk/react/field` directly. The shadcn `field` for this style only does layout |
| Navigation                         | A native `<dialog>` in `SiteHeader.astro`, with no React                           |

UI SDK is in beta. Keep in mind:

- `@ui-sdk/core` and `@ui-sdk/react` are pinned to the same exact version. Read the changelog and run the interaction checks before changing it.
- It injects some CSS at runtime. `@ui-sdk/core/layer.css` must stay the first import in `global.css`, or that CSS overrides Tailwind utilities. `<meta property="csp-nonce">` in `BaseLayout.astro` makes it use constructed stylesheets, which the CSP allows.
- It uses React effects internally. The `useEffect` ban covers this repository's source.

## Styles

Everything is styled with Tailwind utilities. `src/styles/global.css` is the only stylesheet. It holds:

- **Theme tokens:** the font, brand colors (`text-ink`, `bg-olive`, `border-rule`), display sizes (`text-page`, `text-section`, `text-subtitle`) and the breakpoints of this design (`xs`, `tablet`, `lg`, `wide`).
- **A few utilities** for things that need more than one property: `arrow-link`, `text-link`, `reveal`, `numbered-row` and `focus-mark`.
- **The tokens that shadcn components expect.**

The font files hold European Latin, punctuation and arrows only. Text in another script falls back to Georgia, so replace the files with a wider subset of Noto Serif before adding such text.

Shared patterns are components, not CSS classes: `PageTitle`, `EditorialRow`, `ProjectGrid`, `Prose` and `TextSection`.
