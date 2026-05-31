// lib/deepbook/transactions.ts
import { Transaction } from '@mysten/sui/transactions';
import { DEEPBOOK_OBJECTS } from './config';

// ─── helpers ─────────────────────────────────────────────────────────────────
const toMist = (n: number) => BigInt(Math.round(n * 1e9));
const toUsdc  = (n: number) => BigInt(Math.round(n * 1e6));
const clock = () => DEEPBOOK_OBJECTS.CLOCK;

// ─── 1. Create BalanceManager (called once per wallet) ───────────────────────
export function buildCreateBalanceManagerTx(): Transaction {
  const tx = new Transaction();
  tx.moveCall({ target: `deepbook::balance_manager::new` });
  return tx;
}

// ─── 2. Deposit into BalanceManager ─────────────────────────────────────────
export function buildDepositTx(params: {
  balanceManagerId: string;
  coinObjectId: string;
  coinType: string;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::balance_manager::deposit`,
    typeArguments: [params.coinType],
    arguments: [tx.object(params.balanceManagerId), tx.object(params.coinObjectId)],
  });
  return tx;
}

// ─── 3. Withdraw from BalanceManager ────────────────────────────────────────
export function buildWithdrawTx(params: {
  balanceManagerId: string;
  amount: number;
  coinType: string;
  recipient: string;
}): Transaction {
  const tx = new Transaction();
  const lowerCoin = params.coinType.toLowerCase();
  const is6Decimals = lowerCoin.includes('coin::coin') || lowerCoin.includes('usdc') || lowerCoin.includes('usdo');
  const amt = is6Decimals ? toUsdc(params.amount) : toMist(params.amount);
  const coin = tx.moveCall({
    target: `deepbook::balance_manager::withdraw`,
    typeArguments: [params.coinType],
    arguments: [tx.object(params.balanceManagerId), tx.pure.u64(amt)],
  });
  tx.transferObjects([coin], tx.pure.address(params.recipient));
  return tx;
}

// ─── 4. Place limit order ────────────────────────────────────────────────────
export function buildPlaceLimitOrderTx(params: {
  poolId: string;
  balanceManagerId: string;
  clientOrderId: number;
  side: 'bid' | 'ask';
  price: number;
  quantity: number;
  expireMs?: number;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::pool::place_limit_order`,
    arguments: [
      tx.object(params.poolId),
      tx.object(params.balanceManagerId),
      tx.pure.u64(params.clientOrderId),
      tx.pure.u8(0),                                          // self_matching: allow
      tx.pure.u64(toMist(params.price)),
      tx.pure.u64(toMist(params.quantity)),
      tx.pure.bool(params.side === 'bid'),
      tx.pure.bool(false),                                    // is_immediate_or_cancel
      tx.pure.u64(params.expireMs ?? Date.now() + 86_400_000),
      tx.object(clock()),
    ],
  });
  return tx;
}

// ─── 5. Place market order ───────────────────────────────────────────────────
export function buildPlaceMarketOrderTx(params: {
  poolId: string;
  balanceManagerId: string;
  clientOrderId: number;
  side: 'bid' | 'ask';
  quantity: number;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::pool::place_market_order`,
    arguments: [
      tx.object(params.poolId),
      tx.object(params.balanceManagerId),
      tx.pure.u64(params.clientOrderId),
      tx.pure.u8(0),
      tx.pure.u64(toMist(params.quantity)),
      tx.pure.bool(params.side === 'bid'),
      tx.object(clock()),
    ],
  });
  return tx;
}

// ─── 6. Cancel order ────────────────────────────────────────────────────────
export function buildCancelOrderTx(params: {
  poolId: string;
  orderId: string;
  balanceManagerId: string;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::pool::cancel_order`,
    arguments: [
      tx.object(params.poolId),
      tx.object(params.balanceManagerId),
      tx.pure.u128(BigInt(params.orderId)),
    ],
  });
  return tx;
}

// ─── 7. Open margin position ─────────────────────────────────────────────────
export function buildOpenMarginPositionTx(params: {
  poolId: string;
  marginManagerId: string;
  side: 'long' | 'short';
  size: number;
  collateral: number;
  leverage: number;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::margin::open_position`,
    arguments: [
      tx.object(params.poolId),
      tx.object(params.marginManagerId),
      tx.pure.bool(params.side === 'long'),
      tx.pure.u64(toMist(params.size)),
      tx.pure.u64(toMist(params.collateral)),
      tx.pure.u8(params.leverage),
      tx.object(clock()),
    ],
  });
  return tx;
}

// ─── 8. Close margin position ────────────────────────────────────────────────
export function buildCloseMarginPositionTx(params: {
  positionId: string;
  marginManagerId: string;
  poolId: string;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::margin::close_position`,
    arguments: [
      tx.object(params.poolId),
      tx.object(params.marginManagerId),
      tx.pure.id(params.positionId),
      tx.object(clock()),
    ],
  });
  return tx;
}

// ─── 9. Add collateral to margin position ────────────────────────────────────
export function buildAddCollateralTx(params: {
  positionId: string;
  marginManagerId: string;
  amount: number;
  coinObjectId: string;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::margin::add_collateral`,
    arguments: [
      tx.object(params.marginManagerId),
      tx.pure.id(params.positionId),
      tx.object(params.coinObjectId),
    ],
  });
  return tx;
}

// ─── 10. Place prediction ────────────────────────────────────────────────────
export function buildPlacePredictionTx(params: {
  predictManagerId: string;
  marketId: string;
  outcome: boolean; // true = YES, false = NO
  amount: number;
  coinObjectId: string;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::predict::place_prediction`,
    arguments: [
      tx.object(params.predictManagerId),
      tx.pure.id(params.marketId),
      tx.pure.bool(params.outcome),
      tx.object(params.coinObjectId),
      tx.object(clock()),
    ],
  });
  return tx;
}

// ─── 11. Multi-hop swap via PTB (no router contract needed) ──────────────────
// Chains: SUI → DEEP → USDC in one atomic transaction
export function buildMultiHopSwapTx(params: {
  pool1Id: string; // SUI/DEEP pool
  pool2Id: string; // DEEP/USDC pool
  balanceManagerId: string;
  quantityIn: number;
  clientOrderId: number;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `deepbook::pool::place_market_order`,
    arguments: [
      tx.object(params.pool1Id),
      tx.object(params.balanceManagerId),
      tx.pure.u64(params.clientOrderId),
      tx.pure.u8(0),
      tx.pure.u64(toMist(params.quantityIn)),
      tx.pure.bool(true), // bid
      tx.object(clock()),
    ],
  });
  tx.moveCall({
    target: `deepbook::pool::place_market_order`,
    arguments: [
      tx.object(params.pool2Id),
      tx.object(params.balanceManagerId),
      tx.pure.u64(params.clientOrderId + 1),
      tx.pure.u8(0),
      tx.pure.u64(toMist(params.quantityIn)), // simplified; use actual output in prod
      tx.pure.bool(false), // ask
      tx.object(clock()),
    ],
  });
  return tx;
}
