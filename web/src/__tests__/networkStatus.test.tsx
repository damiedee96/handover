import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { NavBar } from "../components/NavBar";

vi.mock("../lib/walletContext", () => ({
  useWallet: () => ({
    walletState: { status: "disconnected" },
    networkStatus: "mismatch",
    connect: vi.fn(),
    disconnect: vi.fn(),
  }),
}));

describe("Freighter network warning", () => {
  it("tells users to switch to Stellar Testnet when the passphrase differs", () => {
    render(
      <MemoryRouter>
        <NavBar />
      </MemoryRouter>,
    );
    expect(screen.getByRole("alert").textContent).toContain(
      "Switch Freighter to Stellar Testnet",
    );
  });
});
