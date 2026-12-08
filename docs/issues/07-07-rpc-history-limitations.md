# Document RPC event-history limitations

## Context

The status timeline reads event history through the configured RPC service. Users should know that the timeline can be incomplete when event data is unavailable or outside the service's retention window.

## Acceptance criteria

- [ ] Explain that missing event history does not change on-chain delivery state.
- [ ] State how the UI reports event-history lookup failures.
- [ ] Link the note from the status-page or deployment documentation.

## Files to touch

- `docs/LIMITATIONS.md`
- `docs/DEPLOYMENTS.md`

## Suggested difficulty

Trivial
