'use client';
import { OrderBook } from '@/components/trade/OrderBook';
import { DEEPBOOK_POOLS } from '@/lib/deepbook/client';

export function OrderBookTile({ poolId = DEEPBOOK_POOLS.SUI_USDC }: { poolId?: string }) {
  return (
    <div className="flex flex-col h-full bg-background border-b border-border">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/40">
        <span className="text-xs font-mono text-white/40 uppercase tracking-widest">Order Book Depth</span>
        <span className="text-xs font-mono text-[#ccff00]/60">SUI/USDC</span>
      </div>
      <div className="flex-1 overflow-auto bg-black/20 p-2">
        <OrderBook poolId={poolId} />
      </div>
    </div>
  );
}
