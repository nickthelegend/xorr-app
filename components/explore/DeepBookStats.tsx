'use client';
import { useEffect, useState } from 'react';
import { useSuiClient } from '@mysten/dapp-kit';
import { createDeepBookClient, DEEPBOOK_POOLS } from '@/lib/deepbook/client';

interface PoolStat {
  pair: string;
  poolId: string;
  bestBid: number;
  bestAsk: number;
  spread: number;
  midPrice: number;
}

export function DeepBookStats() {
  const client = useSuiClient();
  const [stats, setStats] = useState<PoolStat[]>([]);

  useEffect(() => {
    const dbClient = createDeepBookClient(client);

    const fetch = async () => {
      const entries = Object.entries(DEEPBOOK_POOLS) as [string, string][];
      const results = await Promise.allSettled(
        entries.map(async ([pair, poolId]) => {
          const book = await dbClient.getLevel2TicksFromMid(poolId, 1);
          const bestBid = book.bid_prices?.[0] ?? 0;
          const bestAsk = book.ask_prices?.[0] ?? 0;
          return {
            pair: pair.replace('_', '/'),
            poolId,
            bestBid,
            bestAsk,
            spread: bestAsk - bestBid,
            midPrice: (bestBid + bestAsk) / 2,
          };
        })
      );
      setStats(
        results
          .filter((r): r is PromiseFulfilledResult<PoolStat> => r.status === 'fulfilled')
          .map((r) => r.value)
      );
    };

    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, [client]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {stats.map((s) => (
        <div key={s.pair} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 font-mono text-xs">
          <p className="text-xs text-white/40 font-mono mb-2 font-semibold uppercase">{s.pair} Pool</p>
          <p className="text-xl font-semibold text-white font-mono">{s.midPrice.toFixed(4)}</p>
          <div className="flex justify-between mt-2 text-[10px] font-mono text-white/40">
            <span className="text-[#ccff00]">Bid: {s.bestBid.toFixed(4)}</span>
            <span className="text-red-400">Ask: {s.bestAsk.toFixed(4)}</span>
          </div>
          <p className="text-[10px] font-mono text-white/20 mt-1">Spread: {s.spread.toFixed(4)}</p>
        </div>
      ))}
    </div>
  );
}
