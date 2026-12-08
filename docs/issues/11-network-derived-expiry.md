# Improve the ledger-to-date expiry estimate

## Context

The current date estimate assumes a fixed five-second ledger interval. Network-derived timing data could reduce drift while keeping the distinction between an estimate and the contract's ledger-based rule.

## Acceptance criteria

- [ ] Use a documented source of network ledger timing data.
- [ ] Keep the estimate labeled as approximate and handle missing timing data.
- [ ] Add tests for ledger conversion and fallback behavior.

## Files to touch

- `web/src/lib/ledgerTime.ts`
- `web/src/lib/escrow.ts`
- `web/src/pages/StatusPage.tsx`
- `web/src/__tests__/`

## Suggested difficulty

Medium
