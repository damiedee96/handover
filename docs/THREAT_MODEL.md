# Threat model

Handover coordinates payment for an in-person handoff. It records signed state changes on Stellar; it cannot observe a parcel, verify identities in person, or resolve a dispute. The project is a Testnet-only prototype and has not had an independent security audit.

## Parties and assets

The sender creates a delivery and funds the escrow. The courier confirms pickup and receives the configured pickup share. The recipient signs `confirm_receipt` after receiving the parcel; that call releases the remaining escrow to the courier. The sender can cancel while the delivery is still `Created`, or refund unreleased funds after expiry. The token contract holds the escrowed value, while delivery records and events store the state used by the web app.

The key assets are the tokens held by the contract, each party's signing key, the correctness and availability of delivery state, and the recipient's ability to authorize receipt.

## Trust assumptions

Each party controls its own Stellar key and understands which contract and network it is authorizing. Freighter must be connected to the Stellar Testnet passphrase. The sender chooses a token contract that follows the expected token interface and has transfer behavior the parties trust. The Stellar network and RPC service provide valid transaction execution and ledger data.

A signature proves that an account authorized a contract call. It does not prove a parcel changed hands, establish a party's legal identity, or prove the signer understood the transaction. Contract addresses, token addresses, wallet state, and transaction details must be checked before signing.

## Courier and recipient collusion

The contract cannot verify the physical pickup or receipt. A courier and recipient who collude can confirm pickup and receipt even if no parcel was delivered. The contract then pays the courier, and the sender cannot reverse a completed delivery. A recipient who refuses or loses access to their key can block the remaining payment until expiry; the sender can recover only unreleased funds after expiry.

The sender can cancel only before pickup. Once pickup is confirmed, the sender cannot cancel. If the courier and recipient disagree, Handover has no arbitration or evidence mechanism. Parties need an off-chain agreement and a dispute process appropriate to their use case.

## Token and contract risks

A malicious, incompatible, frozen, or faulty token may reject transfers or behave differently from the parties' expectations. Handover does not whitelist tokens or guarantee their value. A contract bug could lock or misdirect funds. The repository has not been audited, so the prototype must not hold real value.

The sender chooses the token address and amount. A wrong token or amount can lead to a failed transaction or an escrow that the intended recipient does not recognize. Test with accounts and tokens that have no real-world value.

## Storage TTL and expiry

Expiry is measured in ledger sequence numbers. A display date is an estimate, not a contractual timestamp. Delivery records request persistent storage through the expiry ledger plus a refund margin, subject to the network's maximum entry TTL. Anyone can call `extend_ttl` while the record remains available. If storage expires before the sender restores the contract footprint, the web app may not be able to read or refund the delivery. Restore operations are not implemented in the web app.

Refund is available only after the expiry ledger has passed. The sender must authorize it. A delivery that has reached `Completed` or `Cancelled` cannot be refunded. The status page depends on RPC event history and current ledger data; missing RPC history does not change contract state.

## Out of scope

Handover does not provide identity verification, courier reputation, parcel tracking, proof of delivery, arbitration, key recovery, token due diligence, or Mainnet risk controls. These remain design and operational concerns, not guarantees of the contract.
