const CONTRACT_ERROR_MESSAGES: Record<number, string> = {
  1: "This delivery was not found. Check the ID and Testnet contract address.",
  2: "The pickup release must be between 0% and 50%.",
  3: "The expiry must be in the future and fit within the network storage limit.",
  4: "Authorization failed. Connect the wallet required for this action.",
  5: "This delivery's current status does not allow that action.",
  6: "This is a retired contract error code. Refresh the delivery and try again.",
  7: "A refund is available only after the expiry ledger has passed.",
  8: "Enter a token amount greater than zero.",
  9: "Sender, courier, and recipient must use three different accounts.",
  10: "The token amount is too large for the contract to calculate safely.",
  11: "The pickup or receipt window has expired.",
};

function contractErrorCode(message: string): number | null {
  const patterns = [
    /Error\(Contract,\s*#?(\d+)\)/i,
    /ContractError\((\d+)\)/i,
    /contract(?:\s+error)?[^\d]{0,24}#?(\d+)/i,
  ];
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
}

/** Convert Soroban contract error output to a short message for the user. */
export function humanizeContractError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const code = contractErrorCode(message);
  if (code !== null && CONTRACT_ERROR_MESSAGES[code]) {
    return CONTRACT_ERROR_MESSAGES[code];
  }
  return message || "The request failed. Check your connection and try again.";
}
