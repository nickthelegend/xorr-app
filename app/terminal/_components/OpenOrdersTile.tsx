'use client';
import { OpenOrdersTable } from '@/components/trade/OpenOrdersTable';
import { DEEPBOOK_POOLS } from '@/lib/deepbook/client';

export function OpenOrdersTile() {
  return (
    <div className="flex flex-col h-full bg-background">
      <div className="px-4 py-3 border-b border-white/10 bg-black/40">
        <span className="text-xs font-mono text-white/40 uppercase tracking-widest">Open Orders</span>
      </div>
      <div className="flex-1 overflow-auto bg-black/20 p-2">
        <OpenOrdersTable poolId={DEEPBOOK_POOLS.SUI_USDC} />
      </div>
    </div>
  );
}
