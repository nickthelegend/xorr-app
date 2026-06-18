"use client";

// XORR confidential (dark-pool) trade panel.
//
// Real, no-mock flow against the LIVE testnet deployment:
//   1. encrypt the order envelope client-side via Seal IBE
//   2. lock 0.01 SUI collateral + publish the sealed OrderCommitment
//   3. the registered Nitro enclave autonomously decrypts, matches, and
//      settles crossing orders on-chain (see lib/confidential/config).
//
// Signs with the connected Sui wallet (dapp-kit) but EXECUTES on testnet
// explicitly, so it works regardless of the provider's default network.
// Requires the wallet to be on Sui testnet with a little SUI.

import { useCallback, useEffect, useState } from "react";

import { AgentWalletPanel } from "@/components/agent-builder/AgentWalletPanel";
import { useCurrentAccount, useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";

import {
  encryptConfidentialOrder,
  buildSubmitOrderTx,
  buildCancelOrderTx,
  getSealedOrders,
  getFills,
  makeSuiClient,
  type OrderSide,
  type SealedOrder,
  type Fill,
} from "@/lib/confidential/client";
import {
  CONFIDENTIAL_ENCLAVE_READY,
  CONFIDENTIAL_ENCLAVE_ID,
  CONFIDENTIAL_PACKAGE_ID,
  CONFIDENTIAL_POOL_ID,
} from "@/lib/confidential/config";

// Wallet-dependent: opt out of static prerender (matches the other (app) pages).
export const dynamic = "force-dynamic";

const COLLATERAL_MIST = 10_000_000n; // 0.01 SUI locked per order

export default function ConfidentialPage() {
  const account = useCurrentAccount();
  // Sign with the connected wallet, execute on testnet explicitly to match
  // this pool's deployment (robust regardless of the provider's network).
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction({
    execute: async ({ bytes, signature }) => {
      const res = await makeSuiClient().executeTransactionBlock({
        transactionBlock: bytes,
        signature,
        options: { showEffects: true },
      });
      if (res.effects?.status?.status !== "success")
        throw new Error(`submit failed: ${JSON.stringify(res.effects?.status)}`);
      return { digest: res.digest };
    },
  });

  const [side, setSide] = useState<OrderSide>("buy");
  const [size, setSize] = useState("1000");
  const [price, setPrice] = useState("12500");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [orders, setOrders] = useState<SealedOrder[]>([]);
  const [fills, setFills] = useState<Fill[]>([]);

  const refresh = useCallback(async () => {
    if (!account) return;
    try {
      const [o, f] = await Promise.all([
        getSealedOrders(account.address),
        getFills(account.address),
      ]);
      setOrders(o);
      setFills(f);
    } catch (e) {
      console.error(e);
    }
  }, [account]);

  async function cancel(o: SealedOrder) {
    if (!account) return;
    setBusy(true);
    try {
      setStatus(`Cancelling ${o.orderId.slice(0, 10)}…`);
      const tx = buildCancelOrderTx({
        orderId: o.orderId,
        collateralType: o.collateralType,
        recipient: account.address,
      });
      tx.setSender(account.address);
      const res = await signAndExecute({ transaction: tx });
      setStatus(`Cancelled ✓ — ${res.digest}`);
      await refresh();
    } catch (e) {
      setStatus(`Cancel error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 8000);
    return () => clearInterval(t);
  }, [refresh]);

  async function submit() {
    if (!account) {
      setStatus("Connect a Sui wallet (testnet) first.");
      return;
    }
    setBusy(true);
    try {
      const sui = makeSuiClient(); // testnet
      setStatus("Fetching epoch…");
      const sys = await sui.getLatestSuiSystemState();
      const expiry = BigInt(sys.epoch) + 10n;

      setStatus("Sealing order (Seal IBE)…");
      const sealed = await encryptConfidentialOrder({
        side,
        size: BigInt(size),
        limitPrice: BigInt(price),
        expiryEpoch: expiry,
        maxSlippageBps: 100,
      });

      const tx = new Transaction();
      const [collateral] = tx.splitCoins(tx.gas, [tx.pure.u64(COLLATERAL_MIST)]);
      buildSubmitOrderTx({ collateralType: "0x2::sui::SUI", collateral, sealed, expiryEpoch: expiry, tx });
      tx.setSender(account.address);

      setStatus("Approve in wallet…");
      const res = await signAndExecute({ transaction: tx });

      setStatus(`Sealed ✓ — ${res.digest}`);
      await refresh();
    } catch (e) {
      setStatus(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 text-zinc-100">
      <h1 className="text-2xl font-semibold">Confidential Trading</h1>
      <p className="mt-1 text-sm text-zinc-400">
        TEE dark pool — side, size & price are Seal-encrypted; only a commitment is public.
      </p>

      <div className="mt-3 flex items-center gap-2 text-xs">
        <span className={`rounded px-2 py-0.5 ${CONFIDENTIAL_ENCLAVE_READY ? "bg-emerald-900 text-emerald-300" : "bg-amber-900 text-amber-300"}`}>
          {CONFIDENTIAL_ENCLAVE_READY ? "enclave live" : "enclave not registered"}
        </span>
        <span className="truncate text-zinc-500">pool {CONFIDENTIAL_POOL_ID.slice(0, 10)}… · enclave {CONFIDENTIAL_ENCLAVE_ID.slice(0, 10)}…</span>
      </div>

      <div className="mt-6">
        <AgentWalletPanel />
      </div>

      <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
        <div className="grid grid-cols-2 gap-2">
          {(["buy", "sell"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSide(s)}
              className={`rounded-lg py-2 text-sm font-medium capitalize ${
                side === s ? (s === "buy" ? "bg-emerald-600" : "bg-rose-600") : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <label className="mt-4 block text-xs text-zinc-400">Size</label>
        <input value={size} onChange={(e) => setSize(e.target.value)} inputMode="numeric"
          className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm" />

        <label className="mt-3 block text-xs text-zinc-400">Limit price</label>
        <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric"
          className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm" />

        <button
          onClick={submit}
          disabled={busy || !account}
          className="mt-5 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold disabled:opacity-50"
        >
          {busy ? "Working…" : account ? "Seal & Submit" : "Connect wallet"}
        </button>

        {status && <p className="mt-3 break-all text-xs text-zinc-400">{status}</p>}
      </div>

      <div className="mt-6">
        <h2 className="text-sm font-medium text-zinc-300">Your sealed orders</h2>
        {orders.length === 0 ? (
          <p className="mt-2 text-xs text-zinc-500">None open. Submitted orders show here until the enclave matches them.</p>
        ) : (
          <ul className="mt-2 space-y-1">
            {orders.map((o) => (
              <li key={o.orderId} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs">
                <span>
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-300">SEALED</span>{" "}
                  <span className="text-zinc-500">commit</span> {o.commitHash.slice(0, 16)}…{" "}
                  <span className="text-zinc-500">exp epoch</span> {o.expiryEpoch}
                </span>
                <button
                  onClick={() => cancel(o)}
                  disabled={busy}
                  className="ml-2 shrink-0 rounded bg-zinc-800 px-2 py-1 text-zinc-300 hover:bg-rose-700 disabled:opacity-50"
                >
                  Cancel
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6">
        <h2 className="text-sm font-medium text-zinc-300">Your fills</h2>
        {fills.length === 0 ? (
          <p className="mt-2 text-xs text-zinc-500">No settled trades yet. The enclave mints a receipt here when an order matches.</p>
        ) : (
          <ul className="mt-2 space-y-1">
            {fills.map((f) => (
              <li key={f.objectId} className="rounded-lg border border-emerald-900/50 bg-emerald-950/30 px-3 py-2 text-xs">
                <span className="rounded bg-emerald-900 px-1.5 py-0.5 text-emerald-300">FILLED</span>{" "}
                <span className="text-zinc-400">size</span> {f.filledSize} <span className="text-zinc-400">@</span> {f.filledPrice}{" "}
                <span className="text-zinc-500">vs</span> {f.counterparty.slice(0, 10)}…
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[11px] text-zinc-600">
          package {CONFIDENTIAL_PACKAGE_ID.slice(0, 14)}… · refreshes every 8s
        </p>
      </div>
    </div>
  );
}
