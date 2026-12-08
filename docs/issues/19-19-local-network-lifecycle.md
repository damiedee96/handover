# Add an end-to-end local Soroban lifecycle test

## Context

Unit tests cover contract behavior and web tests cover component behavior, but the repository has no test that deploys the contract and runs a complete lifecycle through a local network.

## Acceptance criteria

- [ ] Automate local contract build and deployment to a disposable Soroban network.
- [ ] Exercise create, pickup, receipt, cancellation, refund, and inspection paths.
- [ ] Document prerequisites and make the test safe to run without Testnet or Mainnet credentials.

## Files to touch

- `scripts/`
- `contracts/escrow/src/test.rs`
- `web/src/__tests__/`
- `.github/workflows/ci.yml`
- `docs/DEPLOYMENTS.md`

## Suggested difficulty

High
