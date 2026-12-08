# Strengthen sender form numeric validation

## Context

The sender form accepts user-entered amount and expiry values. Validate non-finite values, unsupported precision, and expiry boundaries before submitting a transaction.

## Acceptance criteria

- [ ] Reject non-finite or invalid amount and expiry values before wallet submission.
- [ ] Show specific, accessible field errors.
- [ ] Add tests for invalid numbers, boundary values, and valid input.

## Files to touch

- `web/src/pages/SenderPage.tsx`
- `web/src/__tests__/`
- `web/src/lib/contractErrors.ts`

## Suggested difficulty

Medium
