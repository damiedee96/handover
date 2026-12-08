# Add feedback and failure handling to copy-link buttons

## Context

The sender page copies recipient and courier links but does not tell the user whether the clipboard operation succeeded or failed.

## Acceptance criteria

- [ ] Show accessible success feedback after a successful copy.
- [ ] Show a recoverable error or selection fallback when clipboard access is denied.
- [ ] Test both successful and rejected clipboard writes.

## Files to touch

- `web/src/pages/SenderPage.tsx`
- `web/src/__tests__/`
- `web/src/style.css`

## Suggested difficulty

Medium
