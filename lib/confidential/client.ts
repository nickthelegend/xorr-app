// XORR confidential trading client.
//
// App-side wrapper over Mysten Seal (threshold-IBE encryption) + the `xorr`
// confidential pool PTBs. Mirrors @xorr/confidential-sdk but is self-contained
// (only @mysten/{sui,seal,bcs}) so it drops into this EVM-based app without
// workspace package linking. The wire shape (BCS field order, submit_order
// args) is identical to the matching enclave's deserializer — do not reorder.
//
// Flow: encryptConfidentialOrder() -> buildSubmitOrderTx() -> sign+execute with
// a Sui wallet (caller's responsibility). Matching/settlement is done by the
// registered Enclave<XORR> (see config.CONFIDENTIAL_ENCLAVE_ID).

import { bcs } from "@mysten/bcs";
import { SealClient } from "@mysten/seal";
import { SuiJsonRpcClient, getJsonRpcFullnodeUrl } from "@mysten/sui/jsonRpc";
import { Transaction, type TransactionObjectArgument } from "@mysten/sui/transactions";
import { toHex } from "@mysten/sui/utils";

import {
  CONFIDENTIAL_NETWORK,
  CONFIDENTIAL_PACKAGE_ID,
  CONFIDENTIAL_BASE_COIN_TYPE,
  SEAL_KEY_SERVER,
  SEAL_THRESHOLD,
  SEAL_VERIFY_KEY_SERVERS,
} from "./config";

export type OrderSide = "buy" | "sell";

export interface ConfidentialOrder {
  side: OrderSide;
  /** base units (e.g. MIST for SUI). */
  size: bigint;
  /** quote per base, integer-scaled. */
  limitPrice: bigint;
  /** Sui epoch the order expires at. */
  expiryEpoch: bigint;
  maxSlippageBps: number;
  /** base asset coin type; defaults to the pool's base coin. */
  asset?: string;
}

/** BCS schema mirrored by the matching enclave's Rust deserializer. Field order is load-bearing. */
const OrderPlaintextBcs = bcs.struct("OrderPlaintext", {
  side: bcs.u8(),
  size: bcs.u64(),
  limitPrice: bcs.u64(),
  expiryEpoch: bcs.u64(),
  maxSlippageBps: bcs.u32(),
  asset: bcs.string(),
});

export function encodeOrder(o: ConfidentialOrder): Uint8Array {
  return OrderPlaintextBcs.serialize({
    side: o.side === "buy" ? 0 : 1,
    size: o.size,
    limitPrice: o.limitPrice,
    expiryEpoch: o.expiryEpoch,
    maxSlippageBps: o.maxSlippageBps,
    asset: o.asset ?? CONFIDENTIAL_BASE_COIN_TYPE,
  }).toBytes();
}

export function makeSuiClient(): SuiJsonRpcClient {
  return new SuiJsonRpcClient({
    url: getJsonRpcFullnodeUrl(CONFIDENTIAL_NETWORK),
    network: CONFIDENTIAL_NETWORK,
  });
}

export function makeSealClient(suiClient: SuiJsonRpcClient = makeSuiClient()): SealClient {
  return new SealClient({
    suiClient,
    serverConfigs: [{ objectId: SEAL_KEY_SERVER.objectId, weight: SEAL_KEY_SERVER.weight }],
    verifyKeyServers: SEAL_VERIFY_KEY_SERVERS,
  });
}

export interface EncryptedConfidentialOrder {
  /** `id (32 bytes) || seal_ciphertext` — published as OrderCommitment.sealed_envelope. */
  sealedEnvelope: Uint8Array;
  /** SHA-256 of the BCS plaintext (commit_hash). */
  commitHash: Uint8Array;
  /** Symmetric backup key — keep client-side for self-recovery. */
  backupKey: Uint8Array;
}

/** Seal-encrypt an order envelope. Side / size / price stay private on-chain. */
export async function encryptConfidentialOrder(
  order: ConfidentialOrder,
  sealClient: SealClient = makeSealClient(),
): Promise<EncryptedConfidentialOrder> {
  const plaintext = encodeOrder(order);
  const id = crypto.getRandomValues(new Uint8Array(32));
  const commitHash = new Uint8Array(
    await crypto.subtle.digest("SHA-256", plaintext as BufferSource),
  );

  const { encryptedObject, key } = await sealClient.encrypt({
    threshold: SEAL_THRESHOLD,
    packageId: CONFIDENTIAL_PACKAGE_ID,
    id: toHex(id),
    data: plaintext,
  });

  const sealedEnvelope = new Uint8Array(id.length + encryptedObject.length);
  sealedEnvelope.set(id, 0);
  sealedEnvelope.set(encryptedObject, id.length);
  return { sealedEnvelope, commitHash, backupKey: key };
}

/** Build `xorr::pool::submit_order<T>` — locks collateral, publishes the sealed commitment. */
export function buildSubmitOrderTx(params: {
  collateralType: string;
  collateral: TransactionObjectArgument;
  sealed: EncryptedConfidentialOrder;
  expiryEpoch: bigint;
  tx?: Transaction;
}): Transaction {
  const tx = params.tx ?? new Transaction();
  tx.moveCall({
    target: `${CONFIDENTIAL_PACKAGE_ID}::pool::submit_order`,
    typeArguments: [params.collateralType],
    arguments: [
      tx.pure.vector("u8", Array.from(params.sealed.sealedEnvelope)),
      tx.pure.vector("u8", Array.from(params.sealed.commitHash)),
      params.collateral,
      tx.pure.u64(params.expiryEpoch),
    ],
  });
  return tx;
}

export interface SealedOrder {
  orderId: string;
  trader: string;
  commitHash: string;
  expiryEpoch: number;
  collateralType: string;
}

/** List a trader's live sealed orders (OrderSubmitted events whose objects still exist). */
export async function getSealedOrders(
  trader: string,
  suiClient: SuiJsonRpcClient = makeSuiClient(),
): Promise<SealedOrder[]> {
  const res = await suiClient.queryEvents({
    query: { MoveEventType: `${CONFIDENTIAL_PACKAGE_ID}::pool::OrderSubmitted` },
    order: "descending",
    limit: 50,
  });
  type J = { order_id: string; trader: string; commit_hash: number[]; expiry_epoch: string };
  const mine = res.data
    .map((e) => e.parsedJson as J)
    .filter((j) => j.trader.toLowerCase() === trader.toLowerCase());
  if (mine.length === 0) return [];

  const objs = await suiClient.multiGetObjects({
    ids: mine.map((m) => m.order_id),
    options: { showType: true },
  });
  const liveType = new Map<string, string>();
  for (const o of objs) {
    const t = o.data?.type;
    const m = t?.match(/OrderCommitment<(.+)>$/);
    if (o.data?.objectId && m?.[1]) liveType.set(o.data.objectId, m[1]);
  }
  return mine
    .filter((j) => liveType.has(j.order_id))
    .map((j) => ({
      orderId: j.order_id,
      trader: j.trader,
      commitHash: j.commit_hash.map((b) => b.toString(16).padStart(2, "0")).join(""),
      expiryEpoch: Number(j.expiry_epoch),
      collateralType: liveType.get(j.order_id)!,
    }));
}

export interface Fill {
  objectId: string;
  trader: string;
  counterparty: string;
  filledSize: string;
  filledPrice: string;
}

/** A trader's settled fills — `SettlementReceipt`s minted by the enclave. */
export async function getFills(
  owner: string,
  suiClient: SuiJsonRpcClient = makeSuiClient(),
): Promise<Fill[]> {
  const res = await suiClient.getOwnedObjects({
    owner,
    filter: { StructType: `${CONFIDENTIAL_PACKAGE_ID}::pool::SettlementReceipt` },
    options: { showContent: true },
    limit: 50,
  });
  return res.data
    .filter((o) => o.data?.content?.dataType === "moveObject")
    .map((o) => {
      const f = (
        o.data!.content as unknown as {
          fields: { trader: string; counterparty: string; filled_size: string; filled_price: string };
        }
      ).fields;
      return {
        objectId: o.data!.objectId,
        trader: f.trader,
        counterparty: f.counterparty,
        filledSize: f.filled_size,
        filledPrice: f.filled_price,
      };
    });
}

/** Build `xorr::pool::cancel_anytime<T>` — reclaim a sealed order's collateral to `recipient`. */
export function buildCancelOrderTx(params: {
  orderId: string;
  collateralType: string;
  recipient: string;
  tx?: Transaction;
}): Transaction {
  const tx = params.tx ?? new Transaction();
  const [coin] = tx.moveCall({
    target: `${CONFIDENTIAL_PACKAGE_ID}::pool::cancel_anytime`,
    typeArguments: [params.collateralType],
    arguments: [tx.object(params.orderId)],
  });
  tx.transferObjects([coin as TransactionObjectArgument], params.recipient);
  return tx;
}
