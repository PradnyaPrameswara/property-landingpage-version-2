# Von Falk website: instructions for agents

A static Astro site, live on GitHub Pages. The app is the repository root. Read `README.md` for the
structure, commands and deployment.

## Stack and constraints

- **Astro 7, static.** Pages and content render on the server and ship no React. Use an `.astro`
  component unless the element needs state in the browser.
- **React 19 islands** only for the contact form, the gallery and the map. No `useEffect` or other
  effect hooks: use event handlers, derived state or `useSyncExternalStore`. ESLint enforces this.
- **UI SDK and shadcn.** `components.json` uses the `ui-sdk-nova` style. Commit only components in
  use, and add more with `npx shadcn@latest add <name>`. Form fields use `@ui-sdk/react/field`
  directly. Pin both `@ui-sdk/*` beta packages to the same exact version. Keep
  `@ui-sdk/core/layer.css` as the first import in `global.css`. No Radix, Base UI or jQuery.
- **Tailwind CSS v4.** Use utilities and theme tokens. Do not add handwritten component CSS.
- **Internal links** go through `url()` from `src/lib/url.ts`, never `href="/..."`. The site is
  served under a base path. ESLint enforces this.
- **Links stay on this site.** Only `mailto:` and `tel:` may leave it. `npm run qa:crawl` enforces
  this on the built output.
- **Content Security Policy.** Astro writes script and style hashes into every page. Do not use
  inline `style` attributes, and never put `default-src`, `script-src` or `style-src` in a header.
- **Content** lives in `src/content/` and is checked by `src/content.config.ts`. Do not hardcode it in
  pages.
- **Do not invent facts.** Studio contact details, legal texts and studio practice need the owner's
  confirmation. See "Open questions" in `docs/repository-maintenance.md`.

## Before you finish

```sh
npm run check       # formatting, lint and types: 0 errors, 0 warnings, 0 hints
npm run build
npm run qa:crawl    # links, anchors, metadata and assets in dist/
npm run qa:browser  # needs `npm run preview` running, and CHROME_PATH
```

Compare screenshots before and after any change to layout or CSS.

## Git

- `main` deploys to the live site. Change it only through a pull request.
- Branches: `<type>/<slug>` in kebab case, with `feature`, `fix`, `docs`, `chore`, `refactor` or
  `audit` as the type. One concern per branch.
- Commits: Conventional Commits, with an imperative subject of at most 72 characters.
- Pull requests: title in the same format. The body has Summary, Changes, Verification and, for
  visible changes, Screenshots.
- Never force-push `main`, use `--no-verify`, amend pushed commits, commit secrets, or add
  `Co-authored-by` lines.

## Skill settings

Agent skills are installed on the developer's machine, not in this repository. `docs/agents/` tells
them how this project tracks issues, triage labels and domain documents.
