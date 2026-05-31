// lib/deepbook/hooks/useBalanceManager.ts
'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSuiClient, useCurrentAccount } from '@mysten/dapp-kit';

export interface BalanceManagerState {
  id: string | null;
  balances: Record<string, number>; // coinType -> amount in human units
  lockedBalances: Record<string, number>;
  hasTradeCap: boolean;
  exists: boolean;
}

export function useBalanceManager() {
  const client = useSuiClient();
  const account = useCurrentAccount();
  const [state, setState] = useState<BalanceManagerState>({
    id: null, balances: {}, lockedBalances: {}, hasTradeCap: false, exists: false,
  });
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!account?.address) { setLoading(false); return; }
    try {
      const owned = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `0xdee9::balance_manager::BalanceManager` },
      });

      if (!owned.data || !owned.data.length) {
        setState({ id: null, balances: {}, lockedBalances: {}, hasTradeCap: false, exists: false });
        setLoading(false);
        return;
      }

      const bmId = owned.data[0].data?.objectId ?? null;
      if (!bmId) {
        setState({ id: null, balances: {}, lockedBalances: {}, hasTradeCap: false, exists: false });
        setLoading(false);
        return;
      }

      const obj = await client.getObject({ id: bmId, options: { showContent: true } });
      const fields = (obj.data?.content as any)?.fields ?? {};

      setState({
        id: bmId,
        balances: {
          SUI: Number(fields.sui_balance ?? 0) / 1e9,
          USDC: Number(fields.usdc_balance ?? 0) / 1e6,
          DEEP: Number(fields.deep_balance ?? 0) / 1e9,
          XORR: Number(fields.xorr_balance ?? 0) / 1e9 || 0.0,
          USDO: Number(fields.usdo_balance ?? 0) / 1e6 || 0.0,
        },
        lockedBalances: {
          SUI: Number(fields.locked_sui ?? 0) / 1e9,
          USDC: Number(fields.locked_usdc ?? 0) / 1e6,
          DEEP: Number(fields.locked_deep ?? 0) / 1e9,
          XORR: Number(fields.locked_xorr ?? 0) / 1e9,
          USDO: Number(fields.locked_usdo ?? 0) / 1e6,
        },
        hasTradeCap: Boolean(fields.trade_cap),
        exists: true,
      });
    } catch (e) {
      console.error('[useBalanceManager]', e);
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
