# Explain the status page expiry estimate

## Context

The displayed expiry date is approximate because contract expiry uses ledger sequence numbers. The page should make that limitation visible where users read the date.

## Acceptance criteria

- [ ] Use clear text that identifies the displayed date as an estimate.
- [ ] Mention that actual expiry is determined by the ledger sequence.
- [ ] Add or update a test for the explanation.

## Files to touch

- `web/src/pages/StatusPage.tsx`
- `web/src/__tests__/statusPage.test.tsx`
- `web/src/lib/ledgerTime.ts`

## Suggested difficulty

Trivial
