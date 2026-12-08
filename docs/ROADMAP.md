# Roadmap

Handover is a Testnet-only prototype. The contract hardening, web status timeline, wallet-network checks, deployment scripts, and contributor materials are implemented in this repository. There is no recorded Testnet deployment, and the code has not had an independent security audit.

## Remaining work

- Deploy to Stellar Testnet and publish a verified contract address and transaction record.
- Run and document a full Testnet lifecycle after the Stellar CLI and `wasm32v1-none` target are available.
- Add local or Testnet integration tests that exercise contract and web behavior together.
- Add Albedo and xBull support after selecting and validating a maintained wallet integration.
- Add a multi-token selector to the sender UI.
- Improve the approximate expiry display with network-derived ledger timing.
- Add push notifications for delivery state changes.
- Have an independent security researcher audit the contract and wallet flows before any Mainnet consideration.

Mainnet support is not planned until deployment, audit, operational, and legal requirements have been reviewed.
