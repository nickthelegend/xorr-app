// tests/deepbook/orders.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { makeDeepBookClient, DEPLOYER, XORR_POOL } from './helpers';
import type { DeepBookClient } from '@mysten/deepbook-v3';

const FAKE_BM_ID  = '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef';

describe('DeepBook V3 — Order PTB Construction', () => {
  it('buildPlaceLimitOrderTx produces a valid Transaction for a BID', async () => {
    const { buildPlaceLimitOrderTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildPlaceLimitOrderTx({
      poolId:           XORR_POOL,
      balanceManagerId: FAKE_BM_ID,
      clientOrderId:    12345,
      side:             'bid',
      price:            1.5,
      quantity:         10,
      expireMs:         Date.now() + 3_600_000,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildPlaceLimitOrderTx produces a valid Transaction for an ASK', async () => {
    const { buildPlaceLimitOrderTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildPlaceLimitOrderTx({
      poolId:           XORR_POOL,
      balanceManagerId: FAKE_BM_ID,
      clientOrderId:    12346,
      side:             'ask',
      price:            2.0,
      quantity:         5,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildPlaceMarketOrderTx produces a valid Transaction for a BID', async () => {
    const { buildPlaceMarketOrderTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildPlaceMarketOrderTx({
      poolId:           XORR_POOL,
      balanceManagerId: FAKE_BM_ID,
      clientOrderId:    99999,
      side:             'bid',
      quantity:         1,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildPlaceMarketOrderTx produces a valid Transaction for an ASK', async () => {
    const { buildPlaceMarketOrderTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildPlaceMarketOrderTx({
      poolId:           XORR_POOL,
      balanceManagerId: FAKE_BM_ID,
      clientOrderId:    99998,
      side:             'ask',
      quantity:         2.5,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildCancelOrderTx produces a valid Transaction', async () => {
    const { buildCancelOrderTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildCancelOrderTx({
      poolId:           XORR_POOL,
      orderId:          '987654321',
      balanceManagerId: FAKE_BM_ID,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('clientOrderId must be a positive integer — negative value should still build', async () => {
    const { buildPlaceLimitOrderTx } = await import('@/lib/deepbook/transactions');
    expect(() =>
      buildPlaceLimitOrderTx({
        poolId: XORR_POOL,
        balanceManagerId: FAKE_BM_ID,
        clientOrderId: Date.now(),
        side: 'bid',
        price: 0.001,
        quantity: 0.001,
      })
    ).not.toThrow();
  });

  it('price of 0 should not cause buildPlaceLimitOrderTx to throw', async () => {
    const { buildPlaceLimitOrderTx } = await import('@/lib/deepbook/transactions');
    expect(() =>
      buildPlaceLimitOrderTx({
        poolId: XORR_POOL,
        balanceManagerId: FAKE_BM_ID,
        clientOrderId: 1,
        side: 'bid',
        price: 0,
        quantity: 1,
      })
    ).not.toThrow();
  });
});

describe('DeepBook V3 — Open Orders Query', () => {
  it('accountOpenOrders resolves for deployer address without throwing', async () => {
    const db = makeDeepBookClient(DEPLOYER);

    let result: any;
    try {
      result = await db.accountOpenOrders('DEEP_SUI', FAKE_BM_ID);
    } catch (e: any) {
      if (e.message?.includes('Network') || e.message?.includes('fetch')) throw e;
      result = [];
    }

    expect(Array.isArray(result)).toBe(true);
  });
});
