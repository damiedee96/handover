import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StatusPage } from "../pages/StatusPage";
import type { Delivery, DeliveryEvent } from "../lib/escrow";

const walletMock = vi.hoisted(() => ({ state: "G-SENDER" as string }));

vi.mock("../lib/walletContext", () => ({
  useWallet: () => ({
    walletState: { status: "connected", address: walletMock.state },
    networkStatus: "testnet",
    connect: vi.fn(),
    disconnect: vi.fn(),
  }),
}));

vi.mock("../lib/escrow", () => ({
  getDelivery: vi.fn(),
  getDeliveryEvents: vi.fn(),
  currentLedger: vi.fn(),
  cancelDelivery: vi.fn(),
  extendDeliveryTtl: vi.fn(),
  refund: vi.fn(),
}));

import {
  cancelDelivery,
  currentLedger,
  extendDeliveryTtl,
  getDelivery,
  getDeliveryEvents,
} from "../lib/escrow";

const delivery: Delivery = {
  id: 42n,
  sender: "G-SENDER",
  courier: "G-COURIER",
  recipient: "G-RECIPIENT",
  token: "C-TOKEN",
  amount: 100_000_000n,
  pickupBps: 2_000,
  expiryLedger: 200,
  createdLedger: 100,
  status: "Created",
  released: 0n,
};

const events: DeliveryEvent[] = [
  {
    name: "created",
    ledger: 100,
    ledgerClosedAt: "2026-01-01T00:00:00Z",
    txHash: "created-hash",
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  walletMock.state = "G-SENDER";
  vi.mocked(getDelivery).mockResolvedValue(delivery);
  vi.mocked(currentLedger).mockResolvedValue(110);
  vi.mocked(getDeliveryEvents).mockResolvedValue(events);
  vi.mocked(cancelDelivery).mockResolvedValue();
  vi.mocked(extendDeliveryTtl).mockResolvedValue();
});

describe("StatusPage", () => {
  it("shows RPC event history, expiry estimate, and sender actions", async () => {
    const user = userEvent.setup();
    render(<StatusPage />);

    await user.type(screen.getByLabelText("Delivery ID"), "42");
    await user.click(screen.getByRole("button", { name: "Look up" }));

    expect(await screen.findByText("Delivery #42")).not.toBeNull();
    expect(screen.getByText("Event timeline")).not.toBeNull();
    expect(screen.getByText("Delivery created and funded")).not.toBeNull();
    expect(screen.getByText("Approximate expiry")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Cancel delivery" })).not.toBeNull();
    expect(screen.getByRole("button", { name: "Extend storage" })).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Cancel delivery" }));
    expect(cancelDelivery).toHaveBeenCalledWith("G-SENDER", 42n);
    expect(getDeliveryEvents).toHaveBeenCalledWith(42n, 100);
  });

  it("does not show sender cancellation for another connected account", async () => {
    walletMock.state = "G-OTHER";
    const user = userEvent.setup();
    render(<StatusPage />);
    await user.type(screen.getByLabelText("Delivery ID"), "42");
    await user.click(screen.getByRole("button", { name: "Look up" }));
    expect(await screen.findByText("Delivery #42")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel delivery" })).toBeNull();
  });
});
