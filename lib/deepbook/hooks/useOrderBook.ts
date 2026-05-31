// lib/deepbook/hooks/useOrderBook.ts
'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSuiClient } from '@mysten/dapp-kit';
import { getDeepBookClient } from '../client';

export interface Level {
  price: number;
  quantity: number;
  cumulative: number;
  depth: number; // 0–100 percentage for depth bar rendering
}

export interface OrderBookState {
  bids: Level[];
  asks: Level[];
  bestBid: number;
  bestAsk: number;
  spread: number;
  spreadPct: number;
  midPrice: number;
  lastUpdated: number;
}

export function useOrderBook(poolId: string, depth = 15) {
  const client = useSuiClient();
  const [book, setBook] = useState<OrderBookState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!poolId) return;
    try {
      const db = getDeepBookClient(client);
      const raw = await db.getLevel2TicksFromMid(poolId, depth);

      const toBid = (): Level[] => {
        const prices = raw.bid_prices ?? [];
        const quantities = raw.bid_quantities ?? [];
        let cum = 0;
        const items = prices.map((p, i) => {
          const price = Number(p);
          const quantity = Number(quantities[i] ?? 0);
          cum += quantity;
          return { price, quantity, cumulative: cum, depth: 0 };
        });
        const maxCum = items[items.length - 1]?.cumulative ?? 1;
        return items.map((item) => ({ ...item, depth: (item.cumulative / maxCum) * 100 }));
      };

      const toAsk = (): Level[] => {
        const prices = raw.ask_prices ?? [];
        const quantities = raw.ask_quantities ?? [];
        let cum = 0;
        const items = prices.map((p, i) => {
          const price = Number(p);
          const quantity = Number(quantities[i] ?? 0);
          cum += quantity;
          return { price, quantity, cumulative: cum, depth: 0 };
        });
        const maxCum = items[items.length - 1]?.cumulative ?? 1;
        return items.map((item) => ({ ...item, depth: (item.cumulative / maxCum) * 100 }));
      };

      const bids = toBid();
      const asks = toAsk();
      const bestBid = bids[0]?.price ?? 0;
      const bestAsk = asks[0]?.price ?? 0;
      const spread = bestAsk - bestBid;

      setBook({
        bids,
        asks,
        bestBid,
        bestAsk,
        spread,
        spreadPct: bestBid > 0 ? (spread / bestBid) * 100 : 0,
        midPrice: (bestBid + bestAsk) / 2,
        lastUpdated: Date.now(),
      });
      setError(null);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to fetch order book');
    } finally {
      setLoading(false);
    }
  }, [client, poolId, depth]);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, 1500);
    return () => clearInterval(id);
  }, [fetch]);

  return { book, loading, error, refetch: fetch };
}
