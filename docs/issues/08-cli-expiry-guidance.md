# Add practical expiry-ledger guidance to the CLI docs

## Context

The `create` CLI command accepts an expiry ledger, but contributors need a short note about choosing a future sequence that fits network TTL limits.

## Acceptance criteria

- [ ] Explain that expiry must be in the future.
- [ ] Explain that the requested TTL must fit the network maximum.
- [ ] Link to the contract limitations and avoid presenting a fixed ledger number as universally valid.

## Files to touch

- `docs/DEPLOYMENTS.md`
- `scripts/handover-cli.sh`
- `docs/LIMITATIONS.md`

## Suggested difficulty

Trivial
