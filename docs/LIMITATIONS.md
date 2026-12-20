# Limitations

This document describes known limitations and trust assumptions. Handover is for experimentation on Stellar Testnet only.

## Testnet only

The contract and web app support Stellar Testnet. The app rejects a non-Testnet configuration. Testnet tokens have no real-world value. Do not deploy this contract to Mainnet or use it to hold real funds.

## Not audited

The code has not been reviewed by an independent security researcher. Bugs may remain in the contract logic, token integration, wallet signing, or transaction construction.

## Persistent storage and TTL

The contract initially extends each delivery record to at least the larger of 30 days or the remaining expiry window plus a one-day refund margin. Anyone can call `extend_ttl` while the record remains available. The requested TTL cannot exceed the network's configured maximum entry TTL, so `create_delivery` rejects expiries that do not fit. The web app does not implement `RestoreFootprintOp`; expired entries require a manual restore transaction using Stellar tooling.

## Recipient key trust

The recipient needs a funded Stellar account and access to their wallet to call `confirm_receipt`. If they lose their key before confirming, the courier cannot be paid the remainder. The sender can recover unreleased funds after expiry. There is no on-chain key recovery.

## Token trust

The contract accepts a token contract address. The token contract must follow the expected token interface and transfer semantics. A malicious or faulty token may block transfers or revert calls. Use only Testnet tokens whose contracts you trust.

## Ledger-based expiry

Expiry is measured in ledger sequence numbers, not wall-clock time. The web app's date is an estimate based on five seconds per ledger and will differ from actual network timing.

## Recipient authorization

Completion requires the recipient's on-chain authorization through `confirm_receipt`. The sender and courier cannot substitute for the recipient's signature.

## No dispute resolution

The contract has no arbitration mechanism. If the courier and recipient disagree about handoff, there is no on-chain dispute process. The sender can recover unreleased funds after expiry.

## RPC event history on the Status page

The Status page loads on-chain delivery state with a contract read, then separately asks the configured Soroban RPC service for matching contract events to build the event timeline. Those two paths are independent.

- A gap or failure in event history does **not** change on-chain delivery state. Cancel, refund, and extend still use the contract read; missing timeline rows never imply that a delivery failed.
- How far back events are available depends on the configured RPC service's retention window. Self-hosted nodes and third-party providers differ, so the app does not assume a fixed retention period. A node behind a lagging RPC may also show a timeline that stops short of the network head even when delivery succeeded on-chain.
- When the event lookup rejects, the Status page still shows the delivery and inserts a warning under **Event timeline** that begins with `Event history unavailable:` (plus the humanized RPC error). The timeline list is empty in that case. When the lookup succeeds but returns no matching events, the page shows the hint `No matching contract events were returned.` without that warning.

See also the verified Status-page checks in [`DEPLOYMENTS.md`](DEPLOYMENTS.md#testnet-lifecycle-verification).
