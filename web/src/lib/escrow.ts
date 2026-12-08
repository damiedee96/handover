/**
 * Escrow contract client.
 *
 * Builds, simulates, and submits Soroban contract invocations using
 * @stellar/stellar-sdk v17.  Signing is delegated to the wallet module so no
 * secret key ever passes through this code.
 *
 * Stellar SDK docs: https://stellar.github.io/js-stellar-sdk/
 */
import {
  Contract,
  TransactionBuilder,
  BASE_FEE,
  nativeToScVal,
  scValToNative,
  Address,
} from "@stellar/stellar-sdk/base";
import * as rpc from "@stellar/stellar-sdk/rpc";
import { ScVal } from "@stellar/stellar-sdk/xdr";
import { ENV, NETWORK_PASSPHRASE } from "./env";
import { signTx } from "./wallet";

// ─── Types ──────────────────────────────────────────────────────────────────

export type DeliveryStatus =
  | "Created"
  | "PickedUp"
  | "Completed"
  | "Refunded";

export interface Delivery {
  id: bigint;
  sender: string;
  courier: string;
  recipient: string;
  token: string;
  amount: bigint;
  pickupBps: number;
  expiryLedger: number;
  createdLedger: number;
  status: DeliveryStatus;
  released: bigint;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function networkPassphrase(): string {
  return NETWORK_PASSPHRASE;
}

function rpcServer(): rpc.Server {
  return new rpc.Server(ENV.rpcUrl, { allowHttp: false });
}

/** Parse the raw ScVal map returned by get_delivery into a Delivery object. */
function parseDelivery(id: bigint, raw: unknown): Delivery {
  const obj = raw as Record<string, unknown>;
  return {
    id,
    sender: obj["sender"] as string,
    courier: obj["courier"] as string,
    recipient: obj["recipient"] as string,
    token: obj["token"] as string,
    amount: BigInt(obj["amount"] as string | number),
    pickupBps: Number(obj["pickup_bps"]),
    expiryLedger: Number(obj["expiry_ledger"]),
    createdLedger: Number(obj["created_ledger"]),
    status: obj["status"] as DeliveryStatus,
    released: BigInt(obj["released"] as string | number),
  };
}

// ─── Contract invocation core ────────────────────────────────────────────────

/** Build, simulate, sign (via wallet), and submit a contract call. */
async function invoke(
  callerAddress: string,
  method: string,
  args: ScVal[],
): Promise<ScVal> {
  const server = rpcServer();
  const account = await server.getAccount(callerAddress);
  const contract = new Contract(ENV.escrowContractId());

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: networkPassphrase(),
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const simResult = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation error: ${simResult.error}`);
  }

  const preparedTx = rpc.assembleTransaction(tx, simResult).build();

  // Sign via Freighter — no secret key involved.
  const signedXdr = await signTx(preparedTx.toXDR(), callerAddress);

  const submitResult = await server.sendTransaction(
    TransactionBuilder.fromXDR(signedXdr, networkPassphrase()),
  );

  if (submitResult.status === "ERROR") {
    throw new Error(`Submit error: ${JSON.stringify(submitResult.errorResult)}`);
  }

  const txHash = submitResult.hash;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const status = await server.getTransaction(txHash);
    if (status.status === rpc.Api.GetTransactionStatus.SUCCESS) {
      return status.returnValue ?? ScVal.scvVoid();
    }
    if (status.status === rpc.Api.GetTransactionStatus.FAILED) {
      throw new Error("Transaction failed on-chain");
    }
  }
  throw new Error("Transaction polling timed out after 60 s");
}

// ─── Public contract functions ───────────────────────────────────────────────

/**
 * create_delivery – funded by sender.
 * Returns the numeric delivery id as a bigint.
 */
export async function createDelivery(params: {
  sender: string;
  courier: string;
  recipient: string;
  amount: bigint;
  pickupBps: number;
  expiryLedger: number;
}): Promise<bigint> {
  const { sender, courier, recipient, amount, pickupBps, expiryLedger } =
    params;

  const args: ScVal[] = [
    new Address(sender).toScVal(),
    new Address(courier).toScVal(),
    new Address(recipient).toScVal(),
    new Address(ENV.tokenContractId()).toScVal(),
    nativeToScVal(amount, { type: "i128" }),
    nativeToScVal(pickupBps, { type: "u32" }),
    nativeToScVal(expiryLedger, { type: "u32" }),
  ];

  const result = await invoke(sender, "create_delivery", args);
  return BigInt(scValToNative(result) as number | string);
}

/** confirm_pickup – must be called by the courier. */
export async function confirmPickup(
  courier: string,
  id: bigint,
): Promise<void> {
  await invoke(courier, "confirm_pickup", [nativeToScVal(id, { type: "u64" })]);
}

/**
 * confirm_receipt – must be called by the RECIPIENT.
 *
 * Releases the remainder of the escrow to the courier.
 * The courier cannot call this function — that is the security guarantee.
 */
export async function confirmReceipt(
  recipient: string,
  id: bigint,
): Promise<void> {
  await invoke(recipient, "confirm_receipt", [
    nativeToScVal(id, { type: "u64" }),
  ]);
}

/** cancel – must be called by the sender while the delivery is Created. */
export async function cancelDelivery(sender: string, id: bigint): Promise<void> {
  await invoke(sender, "cancel", [nativeToScVal(id, { type: "u64" })]);
}

/** refund – must be called by the sender after expiry. */
export async function refund(sender: string, id: bigint): Promise<void> {
  await invoke(sender, "refund", [nativeToScVal(id, { type: "u64" })]);
}

/** Extend a delivery's persistent storage lifetime; any wallet may call this. */
export async function extendDeliveryTtl(
  caller: string,
  id: bigint,
): Promise<void> {
  await invoke(caller, "extend_ttl", [nativeToScVal(id, { type: "u64" })]);
}

/** get_delivery – read-only simulation, no wallet required. */
export async function getDelivery(id: bigint): Promise<Delivery> {
  const server = rpcServer();
  const contract = new Contract(ENV.escrowContractId());

  // Read-only Soroban simulations still need an existing account as their source.
  const READ_ONLY_SIMULATION_SOURCE =
    "GCFOLLYMEYILCACTNNXHWZSIFZF5DJDIJ6MONFQ223V3IPAGF3SQ3AYP";

  const account = await server.getAccount(READ_ONLY_SIMULATION_SOURCE);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: networkPassphrase(),
  })
    .addOperation(
      contract.call("get_delivery", nativeToScVal(id, { type: "u64" })),
    )
    .setTimeout(30)
    .build();

  const simResult = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation error: ${simResult.error}`);
  }
  if (!("result" in simResult) || !simResult.result) {
    throw new Error("No result from simulation");
  }

  const native = scValToNative(simResult.result.retval);
  return parseDelivery(id, native);
}


export interface DeliveryEvent {
  name: "created" | "pickup" | "receipt" | "cancelled" | "refunded";
  ledger: number;
  ledgerClosedAt: string;
  txHash: string;
  amount?: string;
}

function toRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function normalizedEventName(value: unknown): DeliveryEvent["name"] | null {
  const name = String(value).toLowerCase().replace(/[^a-z]/g, "");
  const names: Record<string, DeliveryEvent["name"]> = {
    deliverycreated: "created",
    pickupconfirmed: "pickup",
    receiptconfirmed: "receipt",
    deliverycancelled: "cancelled",
    deliveryrefunded: "refunded",
  };
  return names[name] ?? null;
}

/** Fetch the delivery's contract events from its recorded creation ledger. */
export async function getDeliveryEvents(
  deliveryId: bigint,
  createdLedger: number,
): Promise<DeliveryEvent[]> {
  const server = rpcServer();
  const contractId = ENV.escrowContractId();
  const filters: rpc.Api.EventFilter[] = [
    { type: "contract", contractIds: [contractId] },
  ];
  const found: DeliveryEvent[] = [];
  let cursor: string | undefined;

  for (let page = 0; page < 10; page++) {
    const request = cursor
      ? { filters, limit: 1_000, cursor }
      : { startLedger: createdLedger, filters, limit: 1_000 };
    const response = await server.getEvents(request);

    for (const event of response.events) {
      const topics = event.topic.map((topic) => scValToNative(topic));
      const eventName = normalizedEventName(topics[0]);
      if (!eventName) continue;

      const payload = toRecord(scValToNative(event.value));
      const eventId = payload["id"] ?? topics[1];
      if (eventId === undefined || BigInt(String(eventId)) !== deliveryId) {
        continue;
      }

      const amountValue =
        payload["pickup_released"] ??
        payload["remainder_released"] ??
        payload["returned"];
      found.push({
        name: eventName,
        ledger: event.ledger,
        ledgerClosedAt: event.ledgerClosedAt,
        txHash: event.txHash,
        ...(amountValue === undefined ? {} : { amount: String(amountValue) }),
      });
    }

    if (!response.cursor || response.cursor === cursor || response.events.length < 1_000) {
      break;
    }
    cursor = response.cursor;
  }

  return found.sort((left, right) => left.ledger - right.ledger);
}

/** Fetch the current ledger sequence number from the RPC. */
export async function currentLedger(): Promise<number> {
  const server = rpcServer();
  const info = await server.getLatestLedger();
  return info.sequence;
}
