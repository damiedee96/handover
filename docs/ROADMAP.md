# Roadmap

Handover is a Testnet-only prototype. The contract hardening, web status timeline, wallet-network checks, deployment scripts, and contributor materials are implemented. The contract is deployed to Stellar Testnet and its verified address and lifecycle transactions are recorded in [`DEPLOYMENTS.md`](DEPLOYMENTS.md). The repository has no live web app URL, and the code has not had an independent security audit.

## Remaining work

- Enable GitHub Pages for the repository through its settings or a token with Pages-administration permission, then verify the live Status page against a real delivery and save hosted desktop and mobile screenshots. The workflow already embeds the public Testnet IDs and builds the SPA fallback.
- Add local or Testnet integration tests that exercise contract and web behavior together.
- Add Albedo and xBull support after selecting and validating a maintained wallet integration.
- Add a multi-token selector to the sender UI.
- Improve the approximate expiry display with network-derived ledger timing.
- Add push notifications for delivery state changes.
- Have an independent security researcher audit the contract and wallet flows before any Mainnet consideration.

Mainnet support is not planned until deployment, audit, operational, and legal requirements have been reviewed.
