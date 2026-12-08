# Test the Testnet signing guard across wallet state changes

## Context

The app checks Freighter's network passphrase and blocks signing when it is not Testnet. Additional tests should cover disconnects and network changes after the initial connection.

## Acceptance criteria

- [ ] Test the warning on connect and after a network change.
- [ ] Test that a signing attempt is blocked when the passphrase is not Testnet.
- [ ] Test that a valid Testnet connection can proceed.

## Files to touch

- `web/src/lib/wallet.ts`
- `web/src/lib/walletContext.tsx`
- `web/src/__tests__/networkStatus.test.tsx`

## Suggested difficulty

Medium
