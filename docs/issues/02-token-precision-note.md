# Explain the sender amount precision assumption

## Context

The sender form converts displayed values using a fixed seven-decimal scale. The UI and documentation should make the supported token precision clear so an amount is not misunderstood.

## Acceptance criteria

- [ ] Explain that the current amount conversion assumes seven decimal places.
- [ ] Show the same precision note beside the sender amount field or in its help text.
- [ ] Add a test that protects the user-facing explanation.

## Files to touch

- `web/src/pages/SenderPage.tsx`
- `web/src/__tests__/`
- `docs/LIMITATIONS.md`

## Suggested difficulty

Trivial
