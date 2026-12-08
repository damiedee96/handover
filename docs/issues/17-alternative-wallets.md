# Add a maintained integration for additional Stellar wallets

## Context

The web app currently uses Freighter only. Supporting other maintained wallet providers would help users who do not use Freighter.

## Acceptance criteria

- [ ] Select a maintained wallet integration and document the decision.
- [ ] Support wallet connect, disconnect, network validation, and transaction signing.
- [ ] Add tests for account changes, network mismatch, and failed authorization.

## Files to touch

- `web/src/lib/wallet.ts`
- `web/src/lib/walletContext.tsx`
- `web/src/components/WalletButton.tsx`
- `web/package.json`
- `docs/DECISIONS.md`

## Suggested difficulty

High
