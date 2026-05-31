// app/(app)/trade/page.tsx
'use client';
import { useState } from 'react';
import { OrderBook } from '@/components/deepbook/OrderBook';
import { OrderForm } from '@/components/deepbook/OrderForm';
import { OpenOrdersTable } from '@/components/deepbook/OpenOrdersTable';
import { PoolSelector } from '@/components/deepbook/PoolSelector';
import { POOLS, type PoolKey } from '@/lib/deepbook/config';

const POOL_META: Record<PoolKey, { base: string; quote: string }> = {
  SUI_USDC:  { base: 'SUI',  quote: 'USDC' },
  DEEP_SUI:  { base: 'DEEP', quote: 'SUI'  },
  DEEP_USDC: { base: 'DEEP', quote: 'USDC' },
  XORR_USDO: { base: 'XORR', quote: 'USDO' },
};

export default function TradePage() {
  const [activePool, setActivePool] = useState<PoolKey>('SUI_USDC');
  const poolId = POOLS[activePool];
  const { base, quote } = POOL_META[activePool];

  return (
    <div className="min-h-screen pt-28 pb-8 px-4 max-w-[1600px] mx-auto relative z-10 font-mono">
      <div className="flex flex-col gap-4 border border-white/10 rounded-2xl bg-white/[0.02] overflow-hidden p-4">
        {/* Pool selector bar */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold tracking-wider text-white uppercase font-sans">CLOB Terminal</h1>
            <div className="h-4 w-px bg-white/10" />
            <PoolSelector selected={activePool} onChange={setActivePool} />
          </div>
          <span className="text-xs text-white/30">DeepBook V3 Central Limit Order Book</span>
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
          {/* Left: chart placeholder + open orders */}
          <div className="flex flex-col gap-4">
            {/* TradingView chart placeholder */}
            <div className="min-h-[400px] bg-black/40 border border-white/5 rounded-xl flex items-center justify-center text-white/10 text-xs">
              [ TradingView Interactive Chart: {base}/{quote} ]
            </div>

            {/* Open orders panel */}
            <div className="border border-white/5 rounded-xl bg-black/30 p-4">
              <h3 className="text-[10px] text-white/30 uppercase tracking-widest font-semibold mb-3">Open Orders</h3>
              <OpenOrdersTable poolId={poolId} />
            </div>
          </div>

          {/* Right: order book + order form */}
          <div className="flex flex-col gap-4">
            <div className="border border-white/5 rounded-xl bg-black/30 overflow-hidden min-h-[300px] flex flex-col">
              <h3 className="text-[10px] text-white/30 uppercase tracking-widest font-semibold p-3 border-b border-white/5 bg-white/[0.01]">Order Book Depth</h3>
              <div className="flex-1 min-h-[280px]">
                <OrderBook poolId={poolId} />
              </div>
            </div>
            <OrderForm
              poolId={poolId}
              baseSymbol={base}
              quoteSymbol={quote}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
