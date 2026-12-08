import { useState } from "react";
import { useWallet } from "../lib/walletContext";
import {
  cancelDelivery,
  currentLedger,
  extendDeliveryTtl,
  getDelivery,
  getDeliveryEvents,
  refund,
  type Delivery,
  type DeliveryEvent,
} from "../lib/escrow";
import { humanizeContractError } from "../lib/contractErrors";
import { approximateLedgerDate } from "../lib/ledgerTime";
import { StatusBadge } from "../components/StatusBadge";

type StatusDetails = {
  delivery: Delivery;
  events: DeliveryEvent[];
  currentLedger: number | null;
  rpcWarning?: string;
};

type PageState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "loaded"; details: StatusDetails }
  | { phase: "working"; details: StatusDetails; action: "cancel" | "refund" | "extend" }
  | { phase: "error"; message: string };

const EVENT_LABELS: Record<DeliveryEvent["name"], string> = {
  created: "Delivery created and funded",
  pickup: "Courier confirmed pickup",
  receipt: "Recipient confirmed receipt",
  cancelled: "Delivery cancelled",
  refunded: "Unreleased funds refunded",
};

async function loadStatusDetails(id: bigint): Promise<StatusDetails> {
  const delivery = await getDelivery(id);
  const [ledgerResult, eventsResult] = await Promise.allSettled([
    currentLedger(),
    getDeliveryEvents(id, delivery.createdLedger),
  ]);
  const current = ledgerResult.status === "fulfilled" ? ledgerResult.value : null;
  const warnings: string[] = [];
  if (ledgerResult.status === "rejected") {
    warnings.push(`Current ledger unavailable: ${humanizeContractError(ledgerResult.reason)}`);
  }
  if (eventsResult.status === "rejected") {
    warnings.push(`Event history unavailable: ${humanizeContractError(eventsResult.reason)}`);
  }
  return {
    delivery,
    currentLedger: current,
    events: eventsResult.status === "fulfilled" ? eventsResult.value : [],
    ...(warnings.length ? { rpcWarning: warnings.join(" ") } : {}),
  };
}

export function StatusPage() {
  const { walletState } = useWallet();
  const [idInput, setIdInput] = useState("");
  const [state, setState] = useState<PageState>({ phase: "idle" });

  const connected =
    walletState.status === "connected" ? walletState.address : null;
  const details =
    state.phase === "loaded" || state.phase === "working"
      ? state.details
      : null;

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setState({ phase: "loading" });
    try {
      const loaded = await loadStatusDetails(BigInt(idInput));
      setState({ phase: "loaded", details: loaded });
    } catch (err) {
      setState({ phase: "error", message: humanizeContractError(err) });
    }
  }

  async function runAction(action: "cancel" | "refund" | "extend") {
    if (!connected || state.phase !== "loaded") return;
    const current = state.details;
    setState({ phase: "working", details: current, action });
    try {
      if (action === "cancel") {
        await cancelDelivery(connected, current.delivery.id);
      } else if (action === "refund") {
        await refund(connected, current.delivery.id);
      } else {
        await extendDeliveryTtl(connected, current.delivery.id);
      }
      const refreshed = await loadStatusDetails(current.delivery.id);
      setState({ phase: "loaded", details: refreshed });
    } catch (err) {
      setState({ phase: "error", message: humanizeContractError(err) });
    }
  }

  const expiryDate = details && details.currentLedger !== null
    ? approximateLedgerDate(
        details.delivery.expiryLedger,
        details.currentLedger,
      )
    : null;
  const isWorking = state.phase === "working";
  const senderCanCancel =
    !!details &&
    connected === details.delivery.sender &&
    details.delivery.status === "Created";
  const senderCanRefund =
    !!details &&
    connected === details.delivery.sender &&
    details.currentLedger !== null &&
    details.currentLedger > details.delivery.expiryLedger &&
    (details.delivery.status === "Created" ||
      details.delivery.status === "PickedUp");

  return (
    <main className="page">
      <h1>Delivery status</h1>

      {state.phase === "error" && (
        <p className="alert alert--error" role="alert">
          {state.message}
        </p>
      )}

      <form onSubmit={handleLookup} className="delivery-form">
        <label htmlFor="status-id">Delivery ID</label>
        <input
          id="status-id"
          type="number"
          required
          min="0"
          step="1"
          inputMode="numeric"
          placeholder="42"
          value={idInput}
          onChange={(e) => setIdInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={state.phase === "loading"}
          className="btn-primary"
        >
          {state.phase === "loading" ? "Loading…" : "Look up"}
        </button>
      </form>

      {details && (
        <section className="delivery-detail" aria-labelledby="delivery-heading">
          <h2 id="delivery-heading">Delivery #{details.delivery.id.toString()}</h2>

          <dl className="detail-grid">
            <dt>Status</dt>
            <dd><StatusBadge status={details.delivery.status} /></dd>
            <dt>Sender</dt>
            <dd className="addr">{details.delivery.sender}</dd>
            <dt>Courier</dt>
            <dd className="addr">{details.delivery.courier}</dd>
            <dt>Recipient</dt>
            <dd className="addr">{details.delivery.recipient}</dd>
            <dt>Amount</dt>
            <dd>{(Number(details.delivery.amount) / 1e7).toFixed(7)}</dd>
            <dt>Released</dt>
            <dd>{(Number(details.delivery.released) / 1e7).toFixed(7)}</dd>
            <dt>Pickup release</dt>
            <dd>{(details.delivery.pickupBps / 100).toFixed(2)}%</dd>
            <dt>Expiry ledger</dt>
            <dd>{details.delivery.expiryLedger}</dd>
            <dt>Approximate expiry</dt>
            <dd>
              {expiryDate ? (
                <time dateTime={expiryDate.toISOString()}>
                  {expiryDate.toLocaleString()}
                </time>
              ) : (
                "Unavailable"
              )}
              <span className="field-hint">Estimate based on five seconds per ledger.</span>
            </dd>
          </dl>

          <div className="action-row" aria-label="Delivery actions">
            {senderCanCancel && (
              <button
                type="button"
                onClick={() => runAction("cancel")}
                disabled={!connected || isWorking}
                className="btn-secondary"
              >
                {state.phase === "working" && state.action === "cancel"
                  ? "Cancelling…"
                  : "Cancel delivery"}
              </button>
            )}
            {senderCanRefund && (
              <button
                type="button"
                onClick={() => runAction("refund")}
                disabled={!connected || isWorking}
                className="btn-secondary"
              >
                {state.phase === "working" && state.action === "refund"
                  ? "Refunding…"
                  : "Refund"}
              </button>
            )}
            <button
              type="button"
              onClick={() => runAction("extend")}
              disabled={!connected || isWorking}
              className="btn-secondary"
              aria-describedby="extend-hint"
            >
              {state.phase === "working" && state.action === "extend"
                ? "Extending…"
                : "Extend storage"}
            </button>
          </div>
          <p id="extend-hint" className="field-hint">
            Anyone with a connected wallet can pay for this storage extension.
          </p>

          <section className="event-timeline" aria-labelledby="timeline-heading">
            <h3 id="timeline-heading">Event timeline</h3>
            {details.rpcWarning && (
              <p className="alert alert--warn" role="status">
                {details.rpcWarning}
              </p>
            )}
            {details.events.length === 0 ? (
              <p className="hint">No matching contract events were returned.</p>
            ) : (
              <ol>
                {details.events.map((event) => (
                  <li key={`${event.txHash}-${event.name}`}>
                    <strong>{EVENT_LABELS[event.name]}</strong>
                    <span>Ledger {event.ledger}</span>
                    <time dateTime={event.ledgerClosedAt}>
                      {new Date(event.ledgerClosedAt).toLocaleString()}
                    </time>
                    {event.amount && (
                      <span>Amount: {(Number(event.amount) / 1e7).toFixed(7)}</span>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </section>
      )}
    </main>
  );
}
