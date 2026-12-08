# Add a static-build configuration smoke check

## Context

The app is intended for static hosting, where `VITE_` configuration is embedded at build time and client-side routes need a fallback to `index.html`.

## Acceptance criteria

- [ ] Check required build-time environment values before producing a release artifact.
- [ ] Document the SPA fallback behavior for supported hosting targets.
- [ ] Add a CI or local smoke check that builds with Testnet-only sample values.

## Files to touch

- `web/src/lib/env.ts`
- `web/package.json`
- `web/vite.config.ts`
- `.github/workflows/ci.yml`
- `docs/DEPLOYMENTS.md`

## Suggested difficulty

Medium
