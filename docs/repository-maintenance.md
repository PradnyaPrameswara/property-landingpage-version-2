# Repository maintenance

Checked on 2026-12-23.

## Protect `main`

`main` has no branch protection and the repository has no rulesets. An owner can apply these settings under Settings > Branches, or with the command below.

| Setting                           | Value           | Reason                                                                                                           |
| --------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------- |
| Require a pull request            | On, 0 approvals | GitHub does not let authors approve their own pull request. Raise it to 1 when there is a second maintainer      |
| Require status checks             | `verify`        | The only CI job. It must run on every pull request, so do not add a `paths` filter to its `pull_request` trigger |
| Require branches to be up to date | On              | Tests the result of the merge                                                                                    |
| Require conversation resolution   | On              | Keeps review comments from being missed                                                                          |
| Do not allow bypassing            | On              | Applies the rules to owners too                                                                                  |
| Force pushes and deletions        | Off             | Protects history                                                                                                 |

```sh
gh api --method PUT repos/PradnyaPrameswara/property-landingpage-version-2/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["verify"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "required_conversation_resolution": true,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
```

Also turn on Settings > General > "Automatically delete head branches". Merged branches then no longer pile up.

## Known advisories

`npm audit` reports 6 findings, 4 moderate and 2 high. All come from one chain: `astro` (and `@astrojs/react`, which needs it) > `svgo` > `css-select` > `css-what` and `domutils`.

- **Exposure:** `svgo` runs only during the build and is not shipped to visitors. This project does not turn on Astro's SVG optimization, and its SVG files are committed to the repository.
- **Why it is not fixed:** `npm audit fix --force` would downgrade Astro to version 5. The latest `svgo` (4.1.0) still requires the affected `css-select` 6, and forcing version 7 through `overrides` is outside the range it supports.
- **What to do:** run `npm audit` again when Astro or `svgo` has a new release.

## Later upgrades

- Both `@ui-sdk/*` packages are pinned to a beta. Update them together and run the interaction checks.

## Releases

The site deploys from `main`, so a release is a named point to compare with or return to, not a deployment step.

- Tag `vMAJOR.MINOR.PATCH` on `main`, and keep `version` in `package.json` the same.
- **Major:** a redesign, or removed or renamed public addresses. **Minor:** new pages or features. **Patch:** fixes and content.
- To return to a release, revert the commits after it in a pull request.

```sh
gh release create v1.0.0 --target main --generate-notes --title "v1.0.0"
```

## Open questions

These need the owner. Do not fill them in with invented values.

| Question                                                                              | Where it is used                              |
| ------------------------------------------------------------------------------------- | --------------------------------------------- |
| Are the address, phone number and email correct? They come from the original template | `src/lib/studio.ts`                           |
| Privacy page: legal check, company name, how long messages are kept                   | `src/pages/privacy.astro`                     |
| Are visits by appointment, and are single rooms and services possible?                | Visit and Questions pages                     |
| Is Google Maps acceptable? It loads only on request                                   | `StudioMap.tsx`                               |
| Contact endpoint                                                                      | Repository variable `PUBLIC_CONTACT_ENDPOINT` |
| Custom domain                                                                         | Settings > Pages                              |

## Original Webflow export

The site began as a Webflow template. Its HTML and the migration documents are only in the Git history: the export at commit `1385bc25b16b8be15aa4c57297afea82969fdad9`, the documents at `8ed94f9`.
