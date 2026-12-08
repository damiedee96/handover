# Authorization and contract operations

This document describes the signer requirements, state guards, and effects of each public contract function.

## `create_delivery`

The sender signs the transaction. The sender, courier, and recipient must be three different accounts. The contract checks the amount, pickup fraction, and expiry before transferring the selected token amount into escrow. A successful call stores the delivery and emits `DeliveryCreated`.

## `confirm_pickup`

The courier signs the transaction. The delivery must be in `Created` state and the current ledger must not be after `expiry_ledger`. The contract releases the configured pickup fraction, changes the state to `PickedUp`, and emits `PickupConfirmed`.

## `confirm_receipt`

The recipient signs the transaction after receiving the parcel. The delivery must be in `PickedUp` state and the current ledger must not be after `expiry_ledger`. The contract releases the remaining escrow to the courier, changes the state to `Completed`, and emits `ReceiptConfirmed`. A courier cannot authorize this call using only their own account.

## `cancel`

The sender signs the transaction. Cancellation is allowed only while the delivery is `Created`, before any pickup release. The contract returns the unreleased amount to the sender, changes the state to `Cancelled`, and emits `DeliveryCancelled`. A cancelled delivery cannot later be refunded.

## `refund`

The sender signs the transaction after `expiry_ledger` has passed. The delivery must not be `Completed`, `Refunded`, or `Cancelled`. The contract returns the unreleased amount to the sender, changes the state to `Refunded`, and emits `DeliveryRefunded`. Any pickup share already paid to the courier remains released.

## `extend_ttl`

Anyone may submit this call. It does not move tokens or require a particular signer. The caller still needs a Stellar account and transaction signature to pay for the invocation. The contract extends the persistent delivery record to cover its expiry and the refund margin, subject to the network's maximum entry TTL.

## `get_delivery`

Anyone may read the delivery record. This operation does not require authorization and does not change state.

## Function summary

| Function | Required signer | State and argument guards |
|---|---|---|
| `create_delivery` | Sender | Parties distinct; amount > 0; pickup_bps ≤ 5000; expiry in the future and within TTL capacity |
| `confirm_pickup` | Courier | State `Created`; current ledger ≤ expiry |
| `confirm_receipt` | Recipient | State `PickedUp`; current ledger ≤ expiry |
| `cancel` | Sender | State `Created` |
| `refund` | Sender | Current ledger > expiry; state `Created` or `PickedUp` |
| `extend_ttl` | Any transaction signer | Delivery exists |
| `get_delivery` | None | Delivery exists |

## Error discriminants

The contract exposes `NotFound` (1), `InvalidPickupBps` (2), `InvalidExpiry` (3), `InvalidState` (5), `NotExpired` (7), `InvalidAmount` (8), `DuplicateParty` (9), `Overflow` (10), and `Expired` (11). Discriminant 6 remains retired and must not be reused. Authorization failures are enforced by Soroban `require_auth` and are not represented by `Error::Unauthorised`.
