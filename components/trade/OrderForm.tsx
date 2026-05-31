'use client';
import { useState } from 'react';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import {
  buildLimitOrderTx,
  buildMarketOrderTx,
} from '@/lib/deepbook/hooks';
import { DEEPBOOK_POOLS, DEEPBOOK_CONFIG } from '@/lib/deepbook/client';
import type { OrderSide, OrderType } from '@/lib/deepbook/types';

export function OrderForm({ poolId = DEEPBOOK_POOLS.SUI_USDC }: { poolId?: string }) {
  const account = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [side, setSide] = useState<OrderSide>('bid');
  const [type, setType] = useState<OrderType>('limit');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastTx, setLastTx] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!account || !quantity) return;
    setLoading(true);
    setLastTx(null);

    try {
      const clientOrderId = Date.now();
      const tx =
        type === 'limit'
          ? buildLimitOrderTx({
              poolId,
              side,
              price: parseFloat(price),
              quantity: parseFloat(quantity),
              expireTimestamp: Date.now() + 86400000, // 24h expiry
              balanceManagerId: DEEPBOOK_CONFIG.BALANCE_MANAGER,
              clientOrderId,
            })
          : buildMarketOrderTx({
              poolId,
              side,
              quantity: parseFloat(quantity),
              balanceManagerId: DEEPBOOK_CONFIG.BALANCE_MANAGER,
              clientOrderId,
            });

      signAndExecute(
        { transaction: tx },
        {
          onSuccess: (result) => {
            setLastTx(result.digest);
            setPrice('');
            setQuantity('');
          },
          onError: (err) => console.error('Order failed:', err),
          onSettled: () => setLoading(false),
        }
      );
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
      {/* Buy / Sell toggle */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-black/40 rounded-lg">
        {(['bid', 'ask'] as OrderSide[]).map((s) => (
          <button
            key={s}
            onClick={() => setSide(s)}
            className={`py-2 rounded-md text-sm font-medium transition-all ${
              side === s
                ? s === 'bid'
                  ? 'bg-[#ccff00] text-black'
                  : 'bg-red-500 text-white'
                : 'text-white/40 hover:text-white/70'
            }`}
          >
            {s === 'bid' ? 'Buy' : 'Sell'}
          </button>
        ))}
      </div>

      {/* Limit / Market toggle */}
      <div className="flex gap-2">
        {(['limit', 'market'] as OrderType[]).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`px-3 py-1 rounded-full text-xs font-mono border transition-all ${
              type === t
                ? 'border-[#ccff00]/60 text-[#ccff00] bg-[#ccff00]/10'
                : 'border-white/10 text-white/40 hover:border-white/30'
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Price input (limit only) */}
      {type === 'limit' && (
        <div className="flex flex-col gap-1">
          <label className="text-xs text-white/40 font-mono">Price (USDC)</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white placeholder-white/20 focus:border-[#ccff00]/50 focus:outline-none"
          />
        </div>
      )}

      {/* Quantity input */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-white/40 font-mono">Quantity</label>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="0.00"
          className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white placeholder-white/20 focus:border-[#ccff00]/50 focus:outline-none"
        />
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!account || loading || !quantity || (type === 'limit' && !price)}
        className={`w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
          side === 'bid'
            ? 'bg-[#ccff00] text-black hover:bg-[#d4ff33]'
            : 'bg-red-500 text-white hover:bg-red-400'
        }`}
      >
        {loading ? 'Signing...' : side === 'bid' ? 'Place Buy Order' : 'Place Sell Order'}
      </button>

      {/* Tx confirmation */}
      {lastTx && (
        <a
          href={`https://suiscan.xyz/tx/${lastTx}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-center text-xs font-mono text-[#ccff00]/70 hover:text-[#ccff00] underline"
        >
          {lastTx.slice(0, 8)}...{lastTx.slice(-6)} ↗
        </a>
      )}

      {!account && (
        <p className="text-center text-xs text-white/30 font-mono">Connect wallet to trade</p>
      )}
    </div>
  );
}
