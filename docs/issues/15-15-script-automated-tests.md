# Add automated tests for the deployment helpers

## Context

The shell helpers can be tested with mocked `stellar` and `rustup` executables so argument handling and generated configuration remain reliable without sending network transactions.

## Acceptance criteria

- [ ] Test help output, missing prerequisites, and required environment values.
- [ ] Test that mocked deployment writes the expected Testnet `.env` values.
- [ ] Test each CLI subcommand's contract method and arguments without network access.

## Files to touch

- `scripts/deploy.sh`
- `scripts/handover-cli.sh`
- `scripts/tests/`
- `.github/workflows/ci.yml`

## Suggested difficulty

Medium
