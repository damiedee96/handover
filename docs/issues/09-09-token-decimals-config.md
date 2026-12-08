# Make token amount conversion explicit and testable

## Context

The sender currently assumes a seven-decimal token scale. Supporting a token with different decimals without mispricing escrow amounts requires an explicit, validated conversion policy.

## Acceptance criteria

- [ ] Choose and document whether the app supports only seven-decimal tokens or reads token decimals.
- [ ] Prevent silent amount mis-scaling for unsupported tokens.
- [ ] Add tests for decimal conversion and rounding boundaries.

## Files to touch

- `web/src/pages/SenderPage.tsx`
- `web/src/lib/escrow.ts`
- `web/src/__tests__/`
- `docs/LIMITATIONS.md`

## Suggested difficulty

Medium
