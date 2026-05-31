// lib/deepbook/hooks/useOpenOrders.ts
'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSuiClient, useCurrentAccount } from '@mysten/dapp-kit';
import { getDeepBookClient } from '../client';
import { MARGIN } from '../config';

export interface OpenOrder {
  orderId: string;
  clientOrderId: string;
  side: 'bid' | 'ask';
  price: number;
  originalQty: number;
  remainingQty: number;
  filledQty: number;
  status: 'open' | 'partial';
  expiresAt: number;
  poolId: string;
}

export function useOpenOrders(poolId: string) {
  const client = useSuiClient();
  const account = useCurrentAccount();
  const [orders, setOrders] = useState<OpenOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!account?.address || !poolId) { setLoading(false); return; }
    try {
      const db = getDeepBookClient(client, account.address);
      
      const owned = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `0xdee9::balance_manager::BalanceManager` },
      });

      let bmId: string = MARGIN.MANAGER_ID; 
      if (owned.data && owned.data.length > 0 && owned.data[0].data?.objectId) {
        bmId = owned.data[0].data.objectId;
      }

      const raw = await db.getAccountOrderDetails(poolId, bmId);
      
      setOrders(
        (raw ?? []).map((o: any) => {
          let side: 'bid' | 'ask' = 'bid';
          let price = 0;
          try {
            const decoded = db.decodeOrderId(BigInt(o.order_id));
            side = decoded.isBid ? 'bid' : 'ask';
            price = decoded.price;
          } catch (err) {
            console.error('Failed to decode order ID', err);
          }
          
          const qty = Number(o.quantity) / 1e9;
          const filled = Number(o.filled_quantity) / 1e9;
          
          return {
            orderId: String(o.order_id),
            clientOrderId: String(o.client_order_id ?? ''),
            side,
            price,
            originalQty: qty,
            remainingQty: qty - filled,
            filledQty: filled,
            status: filled > 0 ? 'partial' : 'open',
            expiresAt: Number(o.expire_timestamp),
            poolId,
          };
        })
      );
    } catch (e) {
      console.error('[useOpenOrders]', e);
    } finally {
      setLoading(false);
    }
  }, [client, account, poolId]);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, 4000);
    return () => clearInterval(id);
  }, [fetch]);

  return { orders, loading, refetch: fetch };
}
