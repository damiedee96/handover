# Clarify when cancellation differs from refund

## Context

The sender can cancel only before pickup, while a refund is available after expiry for unreleased funds. A concise comparison would help users choose the correct action.

## Acceptance criteria

- [ ] Document the state and timing rule for `cancel`.
- [ ] Document the state and timing rule for `refund`.
- [ ] Keep the explanation consistent with the contract authorization rules.

## Files to touch

- `README.md`
- `docs/AUTHORIZATION.md`

## Suggested difficulty

Trivial
