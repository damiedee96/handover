# Add a controlled token selector with decimal metadata

## Context

The sender currently uses one configured token. Selecting among multiple Testnet tokens requires trusted token metadata, decimal-aware amount conversion, and contract address validation.

## Acceptance criteria

- [ ] Define how supported Testnet tokens are sourced and reviewed.
- [ ] Display token identity and decimals before creating an escrow.
- [ ] Test amount conversion, invalid token IDs, and network mismatch.

## Files to touch

- `web/src/pages/SenderPage.tsx`
- `web/src/lib/env.ts`
- `web/src/lib/escrow.ts`
- `web/src/__tests__/`
- `docs/LIMITATIONS.md`

## Suggested difficulty

High
