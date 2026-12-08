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

The repository includes [`scripts/deploy.sh`](scripts/deploy.sh) for building and deploying the contract to Testnet. It requires the Stellar CLI, the `wasm32v1-none` Rust target, a funded CLI identity, Testnet access, and `HANDOVER_TOKEN_CONTRACT_ID`. Set `STELLAR_IDENTITY` to the funded identity. The script writes the escrow and token IDs to `web/.env`; do not commit that file.

There is no recorded Testnet deployment yet. The deploy commands and static-hosting instructions in [`docs/DEPLOYMENTS.md`](docs/DEPLOYMENTS.md) are instructions only and have not been exercised against Testnet. [`scripts/handover-cli.sh`](scripts/handover-cli.sh) provides Testnet create, pickup, receipt, cancellation, refund, storage-extension, and inspection commands.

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
- [`docs/LABELS.md`](docs/LABELS.md): issue-label guidance.
- [`docs/issues/`](docs/issues/): twenty issue drafts for maintainers to review and post manually.

## License

MIT — see [`LICENSE`](LICENSE).
