# Repository maintenance

Checked on 2026-12-23.

## Protect `main`

`main` has no branch protection and the repository has no rulesets. An owner can apply these settings under Settings > Branches, or with the command below.

| Setting | Value | Reason |
|---|---|---|
| Require a pull request | On, 0 approvals | GitHub does not let authors approve their own pull request. Raise it to 1 when there is a second maintainer |
| Require status checks | `verify` | The only CI job. It must run on every pull request, so do not add a `paths` filter to its `pull_request` trigger |
| Require branches to be up to date | On | Tests the result of the merge |
| Require conversation resolution | On | Keeps review comments from being missed |
| Do not allow bypassing | On | Applies the rules to owners too |
| Force pushes and deletions | Off | Protects history |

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

`npm audit` reports 5 findings, 3 moderate and 2 high. All come from one chain: `astro` > `svgo` > `css-select` > `css-what` and `domutils`.

- **Exposure:** `svgo` runs only during the build and is not shipped to visitors. This project does not turn on Astro's SVG optimization, and its SVG files are committed to the repository.
- **Why it is not fixed:** `npm audit fix --force` would downgrade Astro to version 5. The latest `svgo` (4.1.0) still requires the affected `css-select` 6, and forcing version 7 through `overrides` is outside the range it supports.
- **What to do:** run `npm audit` again when Astro or `svgo` has a new release.

## Later upgrades

- `@astrojs/react` 7 is the release line for Astro 7. Version 5 works, but installs a second copy of Vite. Version 7 needs Node.js 22.23.4 or newer, so raise the Node.js requirement in the same change.
- Both `@ui-sdk/*` packages are pinned to a beta. Update them together and run the interaction checks.
