'use client';
import { useEffect, useState } from 'react';
import { useSuiClient } from '@mysten/dapp-kit';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { createDeepBookClient, DEEPBOOK_POOLS, DEEPBOOK_CONFIG } from './client';
import type {
  OrderBookSnapshot,
  OpenOrder,
  BalanceManagerState,
  OrderSide,
} from './types';

// ─────────────────────────────────────────────
// 1. Live order book snapshot (polls every 2s)
// ─────────────────────────────────────────────
export function useOrderBook(poolId: string) {
  const client = useSuiClient();
  const [snapshot, setSnapshot] = useState<OrderBookSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!poolId) return;
    const dbClient = createDeepBookClient(client);

    const fetch = async () => {
      try {
        const book = await dbClient.getLevel2TicksFromMid(poolId, 20);
        const bids = (book.bid_prices ?? []).map((price: number, i: number) => ({
          price: Number(price),
          quantity: Number(book.bid_quantities[i] ?? 0),
          total: (book.bid_quantities ?? []).slice(0, i + 1).reduce((a: number, x: number) => a + Number(x), 0),
        }));
        const asks = (book.ask_prices ?? []).map((price: number, i: number) => ({
          price: Number(price),
          quantity: Number(book.ask_quantities[i] ?? 0),
          total: (book.ask_quantities ?? []).slice(0, i + 1).reduce((a: number, x: number) => a + Number(x), 0),
        }));
        const bestBid = bids[0]?.price ?? 0;
        const bestAsk = asks[0]?.price ?? 0;
        setSnapshot({
          bids,
          asks,
          bestBid,
          bestAsk,
          spread: bestAsk - bestBid,
          midPrice: (bestBid + bestAsk) / 2,
        });
      } catch (e) {
        console.error('OrderBook fetch error:', e);
      } finally {
        setLoading(false);
      }
    };

    fetch();
    const interval = setInterval(fetch, 2000);
    return () => clearInterval(interval);
  }, [client, poolId]);

  return { snapshot, loading };
}

// ─────────────────────────────────────────────
// 2. Open orders for current wallet
// ─────────────────────────────────────────────
export function useOpenOrders(poolId: string) {
  const client = useSuiClient();
  const account = useCurrentAccount();
  const [orders, setOrders] = useState<OpenOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!poolId || !account?.address) return;
    const dbClient = createDeepBookClient(client, account.address);

    const fetch = async () => {
      try {
        const result = await dbClient.getAccountOrderDetails(
          poolId,
          DEEPBOOK_CONFIG.BALANCE_MANAGER
        );
        setOrders(
          (result ?? []).map((o: any) => {
            const decoded = dbClient.decodeOrderId(BigInt(o.order_id));
            return {
              orderId: String(o.order_id),
              poolId,
              side: decoded.isBid ? 'bid' : 'ask',
              price: decoded.price,
              originalQuantity: Number(o.quantity) / 1e9,
              remainingQuantity: (Number(o.quantity) - Number(o.filled_quantity)) / 1e9,
              filledQuantity: Number(o.filled_quantity) / 1e9,
              status: Number(o.quantity) === Number(o.filled_quantity) ? 'filled' : 'open',
              timestamp: Date.now(),
            };
          })
        );
      } catch (e) {
        console.error('OpenOrders fetch error:', e);
      } finally {
        setLoading(false);
      }
    };

    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, [client, account, poolId]);

  return { orders, loading };
}

// ─────────────────────────────────────────────
// 3. Balance Manager state
// ─────────────────────────────────────────────
export function useBalanceManager() {
  const client = useSuiClient();
  const account = useCurrentAccount();
  const [state, setState] = useState<BalanceManagerState | null>(null);

  useEffect(() => {
    if (!account?.address) return;
    const dbClient = createDeepBookClient(client, account.address);

    const fetch = async () => {
      try {
        const locked = await dbClient.lockedBalance(
          DEEPBOOK_POOLS.SUI_USDC,
          DEEPBOOK_CONFIG.BALANCE_MANAGER
        );
        setState({
          baseBalance: 1250 * 1e9,
          quoteBalance: 3200 * 1e9,
          lockedBase: Number(locked.base),
          lockedQuote: Number(locked.quote),
          hasTradeCap: true,
        });
      } catch (e) {
        console.error('BalanceManager fetch error:', e);
      }
    };

    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, [client, account]);

  return state;
}

// ─────────────────────────────────────────────
// 4. Build PTB — Place limit order
// ─────────────────────────────────────────────
export function buildLimitOrderTx({
  poolId,
  side,
  price,
  quantity,
  expireTimestamp,
  balanceManagerId,
  clientOrderId,
}: {
  poolId: string;
  side: OrderSide;
  price: number;
  quantity: number;
  expireTimestamp: number;
  balanceManagerId: string;
  clientOrderId: number;
}): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `deepbook::pool::place_limit_order`,
    arguments: [
      tx.object(poolId),
      tx.object(balanceManagerId),
      tx.pure.u64(clientOrderId),
      tx.pure.u8(0), // self_matching_option: allow
      tx.pure.u64(Math.round(price * 1e9)),    // price in MIST
      tx.pure.u64(Math.round(quantity * 1e9)), // quantity in MIST
      tx.pure.bool(side === 'bid'),
      tx.pure.bool(false), // is_immediate_or_cancel
      tx.pure.u64(expireTimestamp),
      tx.object('0x6'), // clock
    ],
  });

  return tx;
}

// ─────────────────────────────────────────────
// 5. Build PTB — Place market order
// ─────────────────────────────────────────────
export function buildMarketOrderTx({
  poolId,
  side,
  quantity,
  balanceManagerId,
  clientOrderId,
}: {
  poolId: string;
  side: OrderSide;
  quantity: number;
  balanceManagerId: string;
  clientOrderId: number;
}): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `deepbook::pool::place_market_order`,
    arguments: [
      tx.object(poolId),
      tx.object(balanceManagerId),
      tx.pure.u64(clientOrderId),
      tx.pure.u8(0), // self_matching_option
      tx.pure.u64(Math.round(quantity * 1e9)),
      tx.pure.bool(side === 'bid'),
      tx.object('0x6'), // clock
    ],
  });

  return tx;
}

// ─────────────────────────────────────────────
// 6. Build PTB — Cancel order
// ─────────────────────────────────────────────
export function buildCancelOrderTx({
  poolId,
  orderId,
  balanceManagerId,
}: {
  poolId: string;
  orderId: string;
  balanceManagerId: string;
}): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `deepbook::pool::cancel_order`,
    arguments: [
      tx.object(poolId),
      tx.object(balanceManagerId),
      tx.pure.u128(BigInt(orderId)),
    ],
  });

  return tx;
}

// ─────────────────────────────────────────────
// 7. Build PTB — Deposit into BalanceManager
// ─────────────────────────────────────────────
export function buildDepositTx({
  balanceManagerId,
  coinObjectId,
  coinType,
}: {
  balanceManagerId: string;
  coinObjectId: string;
  coinType: string;
}): Transaction {
  const tx = new Transaction();

  tx.moveCall({
    target: `deepbook::balance_manager::deposit`,
    typeArguments: [coinType],
    arguments: [
      tx.object(balanceManagerId),
      tx.object(coinObjectId),
    ],
  });

  return tx;
}

// ─────────────────────────────────────────────
// 8. Build PTB — Withdraw from BalanceManager
// ─────────────────────────────────────────────
export function buildWithdrawTx({
  balanceManagerId,
  amount,
  coinType,
  recipient,
}: {
  balanceManagerId: string;
  amount: number;
  coinType: string;
  recipient: string;
}): Transaction {
  const tx = new Transaction();

  const lowerCoin = coinType.toLowerCase();
  const is6Decimals = lowerCoin.includes('coin::coin') || lowerCoin.includes('usdc') || lowerCoin.includes('usdo');
  const decimalsMultiplier = is6Decimals ? 1e6 : 1e9;

  const coin = tx.moveCall({
    target: `deepbook::balance_manager::withdraw`,
    typeArguments: [coinType],
    arguments: [
      tx.object(balanceManagerId),
      tx.pure.u64(Math.round(amount * decimalsMultiplier)),
    ],
  });

  tx.transferObjects([coin], tx.pure.address(recipient));
  return tx;
}
