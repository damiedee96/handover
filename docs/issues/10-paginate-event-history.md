# Paginate RPC delivery-event queries

## Context

The status page currently requests event history in a bounded RPC query. Older deliveries may have more events or require cursor-based continuation.

## Acceptance criteria

- [ ] Follow RPC event cursors until the delivery's available history is collected or a documented limit is reached.
- [ ] Keep requests bounded and handle partial RPC failures.
- [ ] Add tests for multiple pages, empty pages, and RPC errors.

## Files to touch

- `web/src/lib/escrow.ts`
- `web/src/pages/StatusPage.tsx`
- `web/src/__tests__/statusPage.test.tsx`

## Suggested difficulty

Medium
