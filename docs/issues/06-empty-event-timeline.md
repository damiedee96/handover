# Add an empty state for delivery history

## Context

A delivery can be loaded even when no matching event rows are returned by the RPC query. An explicit empty state would distinguish that result from a failed lookup.

## Acceptance criteria

- [ ] Show a readable empty state when the delivery has no returned events.
- [ ] Keep RPC lookup warnings distinct from a genuinely empty list.
- [ ] Add a status-page test for the empty state.

## Files to touch

- `web/src/pages/StatusPage.tsx`
- `web/src/__tests__/statusPage.test.tsx`

## Suggested difficulty

Trivial
