#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IDENTITY="${STELLAR_IDENTITY:-default}"
TOKEN_ID="${HANDOVER_TOKEN_CONTRACT_ID:-}"
ARTIFACT="$ROOT/target/wasm32v1-none/release/handover_escrow.wasm"

usage() {
  cat <<'EOF'
Usage: scripts/deploy.sh

Deploy the Handover escrow contract to Stellar Testnet and write web/.env.

Required environment:
  HANDOVER_TOKEN_CONTRACT_ID  Testnet token contract address used by the web app
Optional environment:
  STELLAR_IDENTITY            Stellar CLI identity (default: default)
EOF
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi
if [[ $# -gt 0 ]]; then
  usage >&2
  exit 2
fi

command -v stellar >/dev/null 2>&1 || {
  echo "Error: Stellar CLI ('stellar') is required." >&2
  exit 1
}
if ! rustup target list --installed 2>/dev/null | grep -Fxq wasm32v1-none; then
  echo "Error: install the wasm32v1-none target with: rustup target add wasm32v1-none" >&2
  exit 1
fi
if [[ ! "$TOKEN_ID" =~ ^C[A-Z2-7]{55}$ ]]; then
  echo "Error: set HANDOVER_TOKEN_CONTRACT_ID to a valid Testnet contract address (56 characters, starting with C)." >&2
  exit 1
fi

cd "$ROOT"
stellar contract build --package handover-escrow --locked
[[ -f "$ARTIFACT" ]] || {
  echo "Error: expected Wasm artifact was not created at $ARTIFACT" >&2
  exit 1
}

deploy_output="$(stellar contract deploy \
  --wasm "$ARTIFACT" \
  --source-account "$IDENTITY" \
  --network testnet \
  --alias handover-escrow)"
printf '%s\n' "$deploy_output"
contract_id="$(printf '%s\n' "$deploy_output" | grep -Eo 'C[A-Z2-7]{55}' | tail -n 1 || true)"
if [[ -z "$contract_id" ]]; then
  echo "Error: Stellar CLI did not return a contract address; web/.env was not changed." >&2
  exit 1
fi

env_file="$ROOT/web/.env"
tmp_file="$(mktemp "$ROOT/web/.env.XXXXXX")"
trap 'rm -f "$tmp_file"' EXIT
cat >"$tmp_file" <<EOF
VITE_STELLAR_NETWORK=TESTNET
VITE_RPC_URL=https://soroban-testnet.stellar.org
VITE_ESCROW_CONTRACT_ID=$contract_id
VITE_TOKEN_CONTRACT_ID=$TOKEN_ID
EOF
mv "$tmp_file" "$env_file"
trap - EXIT

echo "Deployed Handover escrow to Testnet: $contract_id"
echo "Wrote web configuration to $env_file (do not commit it)."
