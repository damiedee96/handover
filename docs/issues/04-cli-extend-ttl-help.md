# Explain who can extend delivery storage

## Context

The CLI helper exposes `extend-ttl`, but users may not know that any account can submit it while the record is still available.

## Acceptance criteria

- [ ] Explain that `extend_ttl` does not require sender authorization.
- [ ] Include one Testnet helper example using `extend-ttl`.
- [ ] Avoid implying that extension can recover an already-evicted record by itself.

## Files to touch

- `scripts/handover-cli.sh`
- `docs/DEPLOYMENTS.md`
- `docs/LIMITATIONS.md`

## Suggested difficulty

Trivial
