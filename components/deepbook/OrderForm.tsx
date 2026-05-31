// components/deepbook/OrderForm.tsx
'use client';
import { useState } from 'react';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { buildPlaceLimitOrderTx, buildPlaceMarketOrderTx } from '@/lib/deepbook/transactions';
import { useBalanceManager } from '@/lib/deepbook/hooks/useBalanceManager';
import { POOLS } from '@/lib/deepbook/config';

type Side = 'bid' | 'ask';
type OType = 'limit' | 'market';

interface Props {
  poolId?: string;
  baseSymbol?: string;
  quoteSymbol?: string;
  onSuccess?: (digest: string) => void;
}

export function OrderForm({
  poolId = POOLS.SUI_USDC,
  baseSymbol = 'SUI',
  quoteSymbol = 'USDC',
  onSuccess,
}: Props) {
  const account = useCurrentAccount();
  const bm = useBalanceManager();
  const { mutate: sign } = useSignAndExecuteTransaction();

  const [side, setSide] = useState<Side>('bid');
  const [otype, setOtype] = useState<OType>('limit');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [busy, setBusy] = useState(false);
  const [lastDigest, setLastDigest] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const total = price && qty ? (parseFloat(price) * parseFloat(qty)).toFixed(4) : '—';

  const submit = async () => {
    if (!account || !qty || (otype === 'limit' && !price)) return;
    if (!bm.exists || !bm.id) {
      setErr('No BalanceManager found. Deposit funds first.');
      return;
    }
    setBusy(true);
    setErr(null);

    const tx =
      otype === 'limit'
        ? buildPlaceLimitOrderTx({
            poolId,
            balanceManagerId: bm.id,
            clientOrderId: Date.now(),
            side,
            price: parseFloat(price),
            quantity: parseFloat(qty),
          })
        : buildPlaceMarketOrderTx({
            poolId,
            balanceManagerId: bm.id,
            clientOrderId: Date.now(),
            side,
            quantity: parseFloat(qty),
          });

    sign(
      { transaction: tx },
      {
        onSuccess: (r) => { setLastDigest(r.digest); setQty(''); setPrice(''); onSuccess?.(r.digest); },
        onError: (e) => setErr(e.message ?? 'Transaction failed'),
        onSettled: () => setBusy(false),
      }
    );
  };

  return (
    <div className="flex flex-col gap-3 p-4 bg-white/[0.02] rounded-2xl border border-white/[0.07]">
      {/* Buy / Sell */}
      <div className="grid grid-cols-2 gap-1 p-[3px] bg-black/50 rounded-xl">
        {(['bid', 'ask'] as Side[]).map((s) => (
          <button
            key={s}
            onClick={() => setSide(s)}
            className={`py-2 rounded-[10px] text-sm font-semibold transition-all ${
              side === s
                ? s === 'bid' ? 'bg-[#ccff00] text-black' : 'bg-red-500 text-white'
                : 'text-white/30 hover:text-white/60'
            }`}
          >
            {s === 'bid' ? `Buy ${baseSymbol}` : `Sell ${baseSymbol}`}
          </button>
        ))}
      </div>

      {/* Order type tabs */}
      <div className="flex gap-2 border-b border-white/[0.06] pb-2">
        {(['limit', 'market'] as OType[]).map((t) => (
          <button
            key={t}
            onClick={() => setOtype(t)}
            className={`text-xs font-mono px-2 py-1 rounded transition-all ${
              otype === t ? 'text-[#ccff00]' : 'text-white/30 hover:text-white/60'
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Available balance */}
      {bm.exists && (
        <div className="flex justify-between text-[10px] font-mono text-white/30">
          <span>Available</span>
          <span>
            {side === 'bid'
              ? `${bm.balances.USDC?.toFixed(2) ?? '0.00'} USDC`
              : `${bm.balances.SUI?.toFixed(4) ?? '0.0000'} SUI`}
          </span>
        </div>
      )}

      {/* Price */}
      {otype === 'limit' && (
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-white/30 font-mono uppercase tracking-wider">Price ({quoteSymbol})</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            className="bg-black/40 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm font-mono text-white placeholder-white/[0.15] focus:border-[#ccff00]/40 focus:outline-none transition-colors"
          />
        </div>
      )}

      {/* Quantity */}
      <div className="flex flex-col gap-1">
        <label className="text-[10px] text-white/30 font-mono uppercase tracking-wider">Amount ({baseSymbol})</label>
        <input
          type="number"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          placeholder="0.00"
          className="bg-black/40 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm font-mono text-white placeholder-white/[0.15] focus:border-[#ccff00]/40 focus:outline-none transition-colors"
        />
        {/* Quick-fill buttons */}
        <div className="flex gap-1 mt-1">
          {['25%', '50%', '75%', 'MAX'].map((pct) => (
            <button
              key={pct}
              className="flex-1 text-[10px] font-mono text-white/30 border border-white/[0.06] rounded-md py-1 hover:border-[#ccff00]/30 hover:text-[#ccff00] transition-all"
            >
              {pct}
            </button>
          ))}
        </div>
      </div>

      {/* Slippage (market orders) */}
      {otype === 'market' && (
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono text-white/30">Slippage tolerance</span>
          <div className="flex gap-1">
            {['0.1', '0.5', '1.0'].map((v) => (
              <button
                key={v}
                onClick={() => setSlippage(v)}
                className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-all ${
                  slippage === v
                    ? 'border-[#ccff00]/40 text-[#ccff00] bg-[#ccff00]/10'
                    : 'border-white/[0.06] text-white/30'
                }`}
              >
                {v}%
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Order summary */}
      {qty && otype === 'limit' && price && (
        <div className="flex justify-between text-xs font-mono text-white/40 border-t border-white/[0.06] pt-2">
          <span>Total</span>
          <span className="text-white/70">{total} {quoteSymbol}</span>
        </div>
      )}

      {/* Error */}
      {err && <p className="text-xs text-red-400 font-mono">{err}</p>}

      {/* Submit */}
      <button
        onClick={submit}
        disabled={!account || busy || !qty || (otype === 'limit' && !price)}
        className={`w-full py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
          side === 'bid'
            ? 'bg-[#ccff00] text-black hover:brightness-105'
            : 'bg-red-500 text-white hover:bg-red-400'
        }`}
      >
        {!account
          ? 'Connect wallet to trade'
          : busy
          ? 'Signing...'
          : `${side === 'bid' ? 'Buy' : 'Sell'} ${baseSymbol}`}
      </button>

      {/* Confirmation link */}
      {lastDigest && (
        <a
          href={`https://suiscan.xyz/tx/${lastDigest}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-center text-[11px] font-mono text-[#ccff00]/50 hover:text-[#ccff00] transition-colors"
        >
          ✓ {lastDigest.slice(0, 10)}...{lastDigest.slice(-8)} ↗
        </a>
      )}
    </div>
  );
}
