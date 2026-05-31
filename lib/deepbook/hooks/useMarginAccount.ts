// lib/deepbook/hooks/useMarginAccount.ts
'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSuiClient, useCurrentAccount } from '@mysten/dapp-kit';

export interface MarginPosition {
  positionId: string;
  poolId: string;
  side: 'long' | 'short';
  size: number;
  entryPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPct: number;
  leverage: number;
  collateral: number;
  liquidationPrice: number;
  healthFactor: number; // 1.0 = at liquidation threshold, >1 = safe
  status: 'open' | 'liquidated' | 'closed';
}

export interface MarginAccountState {
  totalCollateral: number;
  usedMargin: number;
  freeMargin: number;
  totalPnl: number;
  accountHealth: number; // 0–100
  positions: MarginPosition[];
  exists: boolean;
}

export function useMarginAccount() {
  const client = useSuiClient();
  const account = useCurrentAccount();
  const [state, setState] = useState<MarginAccountState>({
    totalCollateral: 0,
    usedMargin: 0,
    freeMargin: 0,
    totalPnl: 0,
    accountHealth: 100,
    positions: [],
    exists: false,
  });
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!account?.address) { setLoading(false); return; }
    try {
      const owned = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `0xdee9::margin::MarginAccount` },
      });

      if (!owned.data || !owned.data.length) {
        setState((s) => ({ ...s, exists: false }));
        setLoading(false);
        return;
      }

      const obj = await client.getObject({
        id: owned.data[0].data!.objectId!,
        options: { showContent: true },
      });
      const f = (obj.data?.content as any)?.fields ?? {};

      const totalCollateral = Number(f.collateral ?? 0) / 1e9;
      const usedMargin = Number(f.used_margin ?? 0) / 1e9;
      const totalPnl = Number(f.unrealized_pnl ?? 0) / 1e9;
      const freeMargin = totalCollateral - usedMargin;
      const accountHealth = totalCollateral > 0
        ? Math.min(100, Math.max(0, (freeMargin / totalCollateral) * 100))
        : 100;

      setState({
        totalCollateral,
        usedMargin,
        freeMargin,
        totalPnl,
        accountHealth,
        positions: (f.positions ?? []).map((p: any) => {
          const size = Number(p.size) / 1e9;
          const entryPrice = Number(p.entry_price) / 1e9;
          const currentPrice = Number(p.mark_price) / 1e9;
          const collateral = Number(p.collateral) / 1e9;
          const leverage = Number(p.leverage);
          const pnl = (currentPrice - entryPrice) * size * (p.is_long ? 1 : -1);
          const liquidationPrice = p.is_long
            ? entryPrice * (1 - 1 / leverage + 0.005)
            : entryPrice * (1 + 1 / leverage - 0.005);
          return {
            positionId: p.id,
            poolId: p.pool_id,
            side: p.is_long ? 'long' : 'short',
            size,
            entryPrice,
            currentPrice,
            pnl,
            pnlPct: entryPrice > 0 ? (pnl / (collateral)) * 100 : 0,
            leverage,
            collateral,
            liquidationPrice,
            healthFactor: currentPrice > 0
              ? Math.abs(currentPrice - liquidationPrice) / currentPrice
              : 1,
            status: 'open',
          };
        }),
        exists: true,
      });
    } catch (e) {
      console.error('[useMarginAccount]', e);
    } finally {
      setLoading(false);
    }
  }, [client, account]);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, 5000);
    return () => clearInterval(id);
  }, [fetch]);

  return { ...state, loading, refetch: fetch };
}
