# Roadmap

Handover is a Testnet-only prototype. The contract hardening, web status timeline, wallet-network checks, deployment scripts, and contributor materials are implemented. The contract is deployed to Stellar Testnet and its verified address and lifecycle transactions are recorded in [`DEPLOYMENTS.md`](DEPLOYMENTS.md). The repository has no live web app URL, and the code has not had an independent security audit.

## Remaining work

- Configure GitHub Pages, set the public Testnet contract and token variables, and publish the static web app after the pending `main` changes are pushed.
- Add local or Testnet integration tests that exercise contract and web behavior together.
- Add Albedo and xBull support after selecting and validating a maintained wallet integration.
- Add a multi-token selector to the sender UI.
- Improve the approximate expiry display with network-derived ledger timing.
- Add push notifications for delivery state changes.
- Have an independent security researcher audit the contract and wallet flows before any Mainnet consideration.

Mainnet support is not planned until deployment, audit, operational, and legal requirements have been reviewed.
