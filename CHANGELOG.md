# Changelog

## [0.1.0] - 2026-12-08

- Added a Soroban escrow contract with sender creation and cancellation, courier pickup, recipient-authorized receipt confirmation, expiry refunds, and storage extension.
- Added the Testnet-only React app with wallet-network checks, delivery status lookup, and an on-chain event timeline.
- Added Testnet deployment and CLI helpers, CI Wasm builds, and a GitHub Pages workflow with SPA fallback.
- Deployed contract `CBO4KRO3PZITZRJZRUWFFFVUN2JU3DKQDCVPF5HX4Y2RXOHB6VBJHCXZ` using the native XLM SAC and verified completed, cancelled, refunded, and authorization-test delivery states. Transaction records are in [`docs/DEPLOYMENTS.md`](docs/DEPLOYMENTS.md).
- Updated dependency pins and resolved npm audit findings; both production-only and full audits report zero vulnerabilities.
- Added contributor guidance, issue forms, a pull-request template, six triage labels, and twenty GitHub issues.

The `v0.1.0` GitHub release is published. The Pages workflow builds and uploads a SPA artifact, but public hosting is not configured because the repository Pages site is not enabled.
