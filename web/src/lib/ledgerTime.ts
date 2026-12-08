const APPROXIMATE_SECONDS_PER_LEDGER = 5;

/** Estimate a ledger's date from the current ledger and local time. */
export function approximateLedgerDate(
  targetLedger: number,
  currentLedger: number,
  now = Date.now(),
): Date {
  const deltaMilliseconds =
    (targetLedger - currentLedger) * APPROXIMATE_SECONDS_PER_LEDGER * 1000;
  return new Date(now + deltaMilliseconds);
}
