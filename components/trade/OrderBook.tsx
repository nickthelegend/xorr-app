'use client';
import { useOrderBook } from '@/lib/deepbook/hooks';
import { DEEPBOOK_POOLS } from '@/lib/deepbook/client';

export function OrderBook({ poolId = DEEPBOOK_POOLS.SUI_USDC }: { poolId?: string }) {
  const { snapshot, loading } = useOrderBook(poolId);

  if (loading) return (
    <div className="animate-pulse h-full w-full bg-white/5 rounded-xl min-h-[300px]" />
  );

  if (!snapshot) return null;

  return (
    <div className="flex flex-col h-full font-mono text-xs">
      {/* Header */}
      <div className="grid grid-cols-3 px-3 py-2 text-white/40 border-b border-white/10">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Total</span>
      </div>

      {/* Asks — top half, red */}
      <div className="flex flex-col-reverse overflow-hidden flex-1">
        {snapshot.asks.slice(0, 12).map((ask, i) => (
          <div key={i} className="relative grid grid-cols-3 px-3 py-[3px] hover:bg-white/5">
            <div
              className="absolute inset-y-0 right-0 bg-red-500/10"
              style={{ width: `${Math.min((ask.total / (snapshot.asks[snapshot.asks.length - 1]?.total || 1)) * 100, 100)}%` }}
            />
            <span className="text-red-400 z-10">{ask.price.toFixed(4)}</span>
            <span className="text-right text-white/70 z-10">{ask.quantity.toFixed(2)}</span>
            <span className="text-right text-white/40 z-10">{ask.total.toFixed(2)}</span>
          </div>
        ))}
      </div>

      {/* Spread */}
      <div className="flex items-center justify-between px-3 py-2 border-y border-white/10 bg-white/5">
        <span className="text-[#ccff00] font-medium text-sm">{snapshot.midPrice.toFixed(4)}</span>
        <span className="text-white/40">Spread: {snapshot.spread.toFixed(4)}</span>
      </div>

      {/* Bids — bottom half, green */}
      <div className="flex flex-col overflow-hidden flex-1">
        {snapshot.bids.slice(0, 12).map((bid, i) => (
          <div key={i} className="relative grid grid-cols-3 px-3 py-[3px] hover:bg-white/5">
            <div
              className="absolute inset-y-0 right-0 bg-[#ccff00]/10"
              style={{ width: `${Math.min((bid.total / (snapshot.bids[snapshot.bids.length - 1]?.total || 1)) * 100, 100)}%` }}
            />
            <span className="text-[#ccff00] z-10">{bid.price.toFixed(4)}</span>
            <span className="text-right text-white/70 z-10">{bid.quantity.toFixed(2)}</span>
            <span className="text-right text-white/40 z-10">{bid.total.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
