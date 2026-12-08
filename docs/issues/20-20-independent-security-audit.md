# Commission and address an independent security audit

## Context

The contract has not been independently audited. Mainnet support must remain out of scope until contract, token, wallet, and operational risks receive external review and findings are addressed.

## Acceptance criteria

- [ ] Define the audit scope for contract logic, authorization, arithmetic, token behavior, TTL, and wallet flows.
- [ ] Record findings and remediation status without exposing sensitive information prematurely.
- [ ] Keep Mainnet disabled until critical findings are resolved and the review is published or summarized.

## Files to touch

- `contracts/escrow/src/`
- `web/src/lib/`
- `SECURITY.md`
- `docs/THREAT_MODEL.md`
- `docs/ROADMAP.md`

## Suggested difficulty

High
