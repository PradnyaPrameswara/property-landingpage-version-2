# Von Falk — Astro rewrite

The maintained website application lives in [`von-falk-mvp/`](./von-falk-mvp), built with Astro, Tailwind CSS v4, React, TypeScript and shadcn on UI SDK. The active website does not need Webflow JavaScript, jQuery, Radix or React `useEffect`.

```sh
cd von-falk-mvp
npm ci
npm run verify:source
npm run lint
npm run typecheck
npm run build
npm run dev
```

The frozen Webflow HTML export was retired from the default tree after the Astro PR stack passed CI and responsive/interaction checks. Original HTML is still available at Git commit `1385bc25b16b8be15aa4c57297afea82969fdad9`; visual screenshots are retained in the PR #19 workflow artifacts. See [the verification record](./docs/visual-parity-acceptance.md) for documented differences and remaining production checks.

**Live site:** <https://pradnyaprameswara.github.io/property-landingpage-version-2/>, deployed to GitHub Pages on every push to `main`. See [Deployment](./von-falk-mvp/README.md#deployment) for the domain, base path and contact form settings.
