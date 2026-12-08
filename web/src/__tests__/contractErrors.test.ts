import { describe, expect, it } from "vitest";
import { humanizeContractError } from "../lib/contractErrors";
import { approximateLedgerDate } from "../lib/ledgerTime";

describe("humanizeContractError", () => {
  it("maps each defined or reserved contract error code to a message", () => {
    for (const code of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
      expect(humanizeContractError(new Error(`Error(Contract, #${code})`))).not.toMatch(
        /Error\(Contract/,
      );
    }
  });

  it("returns an unrecognized RPC message for non-contract errors", () => {
    expect(humanizeContractError(new Error("RPC connection refused"))).toBe(
      "RPC connection refused",
    );
  });
});

describe("approximateLedgerDate", () => {
  it("uses five seconds per ledger relative to the current ledger", () => {
    expect(approximateLedgerDate(120, 100, 1_000).getTime()).toBe(101_000);
  });

  it("estimates past ledgers as earlier dates", () => {
    expect(approximateLedgerDate(90, 100, 1_000).getTime()).toBe(-49_000);
  });
});
