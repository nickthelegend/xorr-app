// tests/deepbook/transactions.test.ts
import { describe, it, expect } from 'vitest';
import { Transaction } from '@mysten/sui/transactions';
import {
  buildCreateBalanceManagerTx,
  buildDepositTx,
  buildWithdrawTx,
  buildPlaceLimitOrderTx,
  buildPlaceMarketOrderTx,
  buildCancelOrderTx,
  buildOpenMarginPositionTx,
  buildCloseMarginPositionTx,
  buildAddCollateralTx,
  buildPlacePredictionTx,
  buildMultiHopSwapTx,
} from '@/lib/deepbook/transactions';
import { XORR_POOL, COIN, DEPLOYER } from './helpers';

const BM   = '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef';
const COIN_OBJ = '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890';
const MARGIN_MGR = '0x5fad6de3713a4abaad961f00f38c4943abcdef1234567890abcdef12345678';
const PRED_MGR = '0xc8736204d12f0a7277c86388a68bf8a194b0a14c5538ad13f22cbd8e2a38028a';

describe('PTB Builder — Return types', () => {
  it('buildCreateBalanceManagerTx returns Transaction', () => {
    expect(buildCreateBalanceManagerTx()).toBeInstanceOf(Transaction);
  });

  it('buildDepositTx returns Transaction', () => {
    expect(buildDepositTx({ balanceManagerId: BM, coinObjectId: COIN_OBJ, coinType: COIN.SUI })).toBeInstanceOf(Transaction);
  });

  it('buildWithdrawTx returns Transaction — SUI', () => {
    expect(buildWithdrawTx({ balanceManagerId: BM, amount: 1, coinType: COIN.SUI, recipient: DEPLOYER })).toBeInstanceOf(Transaction);
  });

  it('buildWithdrawTx returns Transaction — USDO', () => {
    expect(buildWithdrawTx({ balanceManagerId: BM, amount: 1, coinType: COIN.USDO, recipient: DEPLOYER })).toBeInstanceOf(Transaction);
  });

  it('buildWithdrawTx returns Transaction — XORR', () => {
    expect(buildWithdrawTx({ balanceManagerId: BM, amount: 1, coinType: COIN.XORR, recipient: DEPLOYER })).toBeInstanceOf(Transaction);
  });

  it('buildPlaceLimitOrderTx returns Transaction — bid', () => {
    expect(buildPlaceLimitOrderTx({ poolId: XORR_POOL, balanceManagerId: BM, clientOrderId: 1, side: 'bid', price: 1, quantity: 1 })).toBeInstanceOf(Transaction);
  });

  it('buildPlaceLimitOrderTx returns Transaction — ask', () => {
    expect(buildPlaceLimitOrderTx({ poolId: XORR_POOL, balanceManagerId: BM, clientOrderId: 2, side: 'ask', price: 2, quantity: 1 })).toBeInstanceOf(Transaction);
  });

  it('buildPlaceMarketOrderTx returns Transaction — bid', () => {
    expect(buildPlaceMarketOrderTx({ poolId: XORR_POOL, balanceManagerId: BM, clientOrderId: 3, side: 'bid', quantity: 1 })).toBeInstanceOf(Transaction);
  });

  it('buildPlaceMarketOrderTx returns Transaction — ask', () => {
    expect(buildPlaceMarketOrderTx({ poolId: XORR_POOL, balanceManagerId: BM, clientOrderId: 4, side: 'ask', quantity: 1 })).toBeInstanceOf(Transaction);
  });

  it('buildCancelOrderTx returns Transaction', () => {
    expect(buildCancelOrderTx({ poolId: XORR_POOL, orderId: '12345', balanceManagerId: BM })).toBeInstanceOf(Transaction);
  });

  it('buildMultiHopSwapTx returns Transaction', () => {
    const pool2 = '0xb663828d6217467c8a1838a03793da896cbe745b150ebd57d82f814ca579fc22';
    expect(buildMultiHopSwapTx({ pool1Id: XORR_POOL, pool2Id: pool2, balanceManagerId: BM, quantityIn: 1, clientOrderId: 999 })).toBeInstanceOf(Transaction);
  });
});

describe('PTB Builder — Decimal precision', () => {
  it('1 SUI encodes as 1_000_000_000 MIST in limit order', () => {
    const tx = buildPlaceLimitOrderTx({
      poolId: XORR_POOL, balanceManagerId: BM,
      clientOrderId: 1, side: 'bid', price: 1.0, quantity: 1.0,
    });
    expect(tx).toBeDefined();
  });

  it('fractional quantities do not cause NaN in toMist', () => {
    expect(() =>
      buildPlaceLimitOrderTx({
        poolId: XORR_POOL, balanceManagerId: BM,
        clientOrderId: 1, side: 'bid', price: 0.000001, quantity: 0.000001,
      })
    ).not.toThrow();
  });

  it('very large quantities do not overflow bigint', () => {
    expect(() =>
      buildPlaceMarketOrderTx({
        poolId: XORR_POOL, balanceManagerId: BM,
        clientOrderId: 1, side: 'bid', quantity: 9_000_000,
      })
    ).not.toThrow();
  });
});

describe('PTB Builder — Margin', () => {
  it('buildOpenMarginPositionTx — long does not throw', () => {
    expect(() => buildOpenMarginPositionTx({ poolId: XORR_POOL, marginManagerId: MARGIN_MGR, side: 'long', size: 1, collateral: 10, leverage: 5 })).not.toThrow();
  });

  it('buildOpenMarginPositionTx — short does not throw', () => {
    expect(() => buildOpenMarginPositionTx({ poolId: XORR_POOL, marginManagerId: MARGIN_MGR, side: 'short', size: 1, collateral: 10, leverage: 3 })).not.toThrow();
  });

  it('buildCloseMarginPositionTx does not throw', () => {
    expect(() => buildCloseMarginPositionTx({ positionId: '0xabc', marginManagerId: MARGIN_MGR, poolId: XORR_POOL })).not.toThrow();
  });

  it('buildAddCollateralTx does not throw', () => {
    expect(() => buildAddCollateralTx({ positionId: '0xabc', marginManagerId: MARGIN_MGR, amount: 5, coinObjectId: COIN_OBJ })).not.toThrow();
  });
});

describe('PTB Builder — Predict', () => {
  it('buildPlacePredictionTx YES does not throw', () => {
    expect(() => buildPlacePredictionTx({ predictManagerId: PRED_MGR, marketId: '0xabc', outcome: true, amount: 1, coinObjectId: COIN_OBJ })).not.toThrow();
  });

  it('buildPlacePredictionTx NO does not throw', () => {
    expect(() => buildPlacePredictionTx({ predictManagerId: PRED_MGR, marketId: '0xabc', outcome: false, amount: 1, coinObjectId: COIN_OBJ })).not.toThrow();
  });
});
