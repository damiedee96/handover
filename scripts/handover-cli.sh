#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IDENTITY="${STELLAR_IDENTITY:-default}"
NETWORK="testnet"
CONTRACT_ID="${HANDOVER_CONTRACT_ID:-}"

usage() {
  cat <<'EOF'
Usage: scripts/handover-cli.sh <command> [arguments]

All commands use Stellar Testnet. STELLAR_IDENTITY selects the signer and
HANDOVER_CONTRACT_ID selects the deployed escrow. If the latter is unset, the
script reads VITE_ESCROW_CONTRACT_ID from web/.env.

Commands:
  create <sender> <courier> <recipient> <token> <amount> <pickup_bps> <expiry_ledger>
  pickup <delivery_id>
  receipt <delivery_id>
  cancel <delivery_id>
  refund <delivery_id>
  extend-ttl <delivery_id>
  inspect <delivery_id>

Set STELLAR_IDENTITY to the identity for the caller (sender, courier, or
recipient). The CLI may request other required Soroban authorization signatures.
Run the generated contract help with:
  stellar contract invoke --id "$HANDOVER_CONTRACT_ID" --source-account "$STELLAR_IDENTITY" --network testnet -- --help
EOF
}

fail() {
  echo "Error: $*" >&2
  exit 2
}

[[ $# -gt 0 ]] || { usage >&2; exit 2; }
command_name="$1"
shift
if [[ "$command_name" == "-h" || "$command_name" == "--help" || "$command_name" == "help" ]]; then
  usage
  exit 0
fi
command -v stellar >/dev/null 2>&1 || fail "Stellar CLI ('stellar') is required."

if [[ -z "$CONTRACT_ID" && -f "$ROOT/web/.env" ]]; then
  CONTRACT_ID="$(sed -n 's/^VITE_ESCROW_CONTRACT_ID=//p' "$ROOT/web/.env" | tail -n 1)"
fi
[[ "$CONTRACT_ID" =~ ^C[A-Z2-7]{55}$ ]] || fail "set HANDOVER_CONTRACT_ID or add VITE_ESCROW_CONTRACT_ID to web/.env."

invoke() {
  local method="$1"
  shift
  local -a send_option=()
  if [[ "$method" != "get_delivery" ]]; then
    send_option=(--send=yes)
  fi
  stellar contract invoke \
    --id "$CONTRACT_ID" \
    --source-account "$IDENTITY" \
    --network "$NETWORK" \
    "${send_option[@]}" \
    -- \
    "$method" \
    "$@"
}

need_args() {
  local expected="$1"
  local description="$2"
  [[ $# -eq $((expected + 2)) ]] || fail "usage: $description"
}

case "$command_name" in
  create)
    need_args 7 'create <sender> <courier> <recipient> <token> <amount> <pickup_bps> <expiry_ledger>' "$@"
    invoke create_delivery \
      --sender "$1" --courier "$2" --recipient "$3" --token "$4" \
      --amount "$5" --pickup_bps "$6" --expiry_ledger "$7"
    ;;
  pickup)
    need_args 1 'pickup <delivery_id>' "$@"
    invoke confirm_pickup --id "$1"
    ;;
  receipt)
    need_args 1 'receipt <delivery_id>' "$@"
    invoke confirm_receipt --id "$1"
    ;;
  cancel)
    need_args 1 'cancel <delivery_id>' "$@"
    invoke cancel --id "$1"
    ;;
  refund)
    need_args 1 'refund <delivery_id>' "$@"
    invoke refund --id "$1"
    ;;
  extend-ttl)
    need_args 1 'extend-ttl <delivery_id>' "$@"
    invoke extend_ttl --id "$1"
    ;;
  inspect)
    need_args 1 'inspect <delivery_id>' "$@"
    invoke get_delivery --id "$1"
    ;;
  *)
    usage >&2
    fail "unknown command '$command_name'"
    ;;
esac
