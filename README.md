# Handover

[![CI](https://github.com/damiedee96/handover/actions/workflows/ci.yml/badge.svg)](https://github.com/damiedee96/handover/actions/workflows/ci.yml)

**Status:** Testnet-only prototype; not audited and no deployment address is published. Do not use for real funds.

Handover is an escrow contract and web app for in-person deliveries on Stellar Soroban. The sender funds an escrow. The courier confirms pickup and receives the agreed pickup share. After the parcel reaches the recipient, the recipient connects their wallet and signs the `confirm_receipt` transaction to release the remaining funds to the courier. The sender can cancel before pickup or reclaim the unreleased funds after expiry.

```mermaid
sequenceDiagram
    actor Sender
    participant Contract as Soroban escrow
    actor Courier
    actor Recipient

    Sender->>Contract: create_delivery and fund escrow
    Courier->>Contract: confirm_pickup; receive pickup share
    Recipient->>Contract: recipient wallet signs confirm_receipt
    Contract-->>Courier: release remaining balance
    opt No completion before expiry
        Sender->>Contract: refund after expiry
        Contract-->>Sender: return unreleased balance
    end
```

See [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md) for trust assumptions and current limitations.

## Repository layout

```text
contracts/escrow/          Soroban smart contract (Rust)
web/                       React + Vite + TypeScript front-end
scripts/                   Testnet deployment and command-line helpers
docs/                      Design notes, deployment guide, and contributor issues
.github/workflows/ci.yml   GitHub Actions CI
```

## Contract

| Function | Caller | Description |
|---|---|---|
| `create_delivery` | Sender | Lock tokens; returns delivery id |
| `confirm_pickup` | Courier | Release pickup fraction; rejected after expiry |
| `confirm_receipt` | Recipient | Release remainder to courier; recipient wallet authorization required |
| `cancel` | Sender | Return full escrow while status is `Created` |
| `refund` | Sender | Reclaim unreleased funds after expiry |
| `extend_ttl` | Anyone | Extend delivery record storage lifetime |
| `get_delivery` | Anyone | Read delivery record |

See [`docs/AUTHORIZATION.md`](docs/AUTHORIZATION.md) for authorization rules.

### Build and test the contract

Requires Rust, the `wasm32v1-none` target, and [Stellar CLI](https://developers.stellar.org/docs/tools/stellar-cli) for a Soroban WebAssembly build.

```sh
rustup target add wasm32v1-none
stellar contract build
cargo fmt --check
cargo clippy -- -D warnings
cargo test
```

## Testnet deployment

The repository includes [`scripts/deploy.sh`](scripts/deploy.sh) for building and deploying the contract. Deployment needs a configured Stellar CLI identity, the Stellar CLI, and Testnet network access. It writes the selected contract and token IDs to `web/.env`; do not commit that file.

The project has no recorded Testnet deployment yet. See [`docs/DEPLOYMENTS.md`](docs/DEPLOYMENTS.md) for the deployment procedure and the record format. The web app is a static site with no server component. Hosting options and configuration are described there as well.

## Web app

The app supports Testnet only and uses Freighter for transaction signing. Configure `web/.env` from [`web/.env.example`](web/.env.example) with the Testnet escrow and token contract IDs.

**Sender page** creates and funds a delivery, then provides recipient and courier links. **Courier page** looks up a delivery and confirms pickup. **Recipient page** confirms receipt with the recipient's wallet. **Status page** shows delivery events and state, allows the sender to cancel a `Created` delivery, extend storage, or request a refund after expiry.

Run the web checks from `web/`:

```sh
npm ci --legacy-peer-deps
npm run typecheck
npm run test
npm run build
```

## Project documentation

- [`docs/SECURITY_NOTES.md`](docs/SECURITY_NOTES.md): internal advisory HANDOVER-SA-001.
- [`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md): parties, trust assumptions, and risks.
- [`docs/ROADMAP.md`](docs/ROADMAP.md): remaining work.
- [`docs/DECISIONS.md`](docs/DECISIONS.md): pinned dependencies and design choices.
- [`docs/DEPLOYMENTS.md`](docs/DEPLOYMENTS.md): Testnet and static-hosting instructions.
- [`CONTRIBUTING.md`](CONTRIBUTING.md): setup, checks, and contribution flow.

## License

MIT — see [`LICENSE`](LICENSE).
