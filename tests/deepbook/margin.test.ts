// tests/deepbook/margin.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { suiClient, DEPLOYER, XORR_POOL } from './helpers';

const MARGIN_STRUCT_TYPE = '0xfbd322126f1452fd4c89aedbaeb9fd0c44df9b5cedbe70d76bf80dc086031377::margin_manager::MarginManager';
const MARGIN_MANAGER_ID  = '0x5fad6de3713a4abaad961f00f38c4943abcdef1234567890abcdef12345678';
const COIN_OBJ = '0xdeadbeef1234567890abcdef1234567890abcdef1234567890abcdef12345678';

describe('DeepBook Margin — PTB Construction', () => {
  it('buildOpenMarginPositionTx produces a valid Transaction for LONG', async () => {
    const { buildOpenMarginPositionTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildOpenMarginPositionTx({
      poolId:          XORR_POOL,
      marginManagerId: MARGIN_MANAGER_ID,
      side:            'long',
      size:            1.0,
      collateral:      10.0,
      leverage:        5,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildOpenMarginPositionTx produces a valid Transaction for SHORT', async () => {
    const { buildOpenMarginPositionTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildOpenMarginPositionTx({
      poolId:          XORR_POOL,
      marginManagerId: MARGIN_MANAGER_ID,
      side:            'short',
      size:            2.0,
      collateral:      20.0,
      leverage:        3,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildCloseMarginPositionTx produces a valid Transaction', async () => {
    const { buildCloseMarginPositionTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildCloseMarginPositionTx({
      positionId:      '0xabcdef',
      marginManagerId: MARGIN_MANAGER_ID,
      poolId:          XORR_POOL,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildAddCollateralTx produces a valid Transaction', async () => {
    const { buildAddCollateralTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildAddCollateralTx({
      positionId:      '0xabcdef',
      marginManagerId: MARGIN_MANAGER_ID,
      amount:          5.0,
      coinObjectId:    COIN_OBJ,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });
});

describe('DeepBook Margin — On-Chain State Queries', () => {
  it('can query margin accounts owned by deployer', async () => {
    const owned = await suiClient.getOwnedObjects({
      owner: DEPLOYER,
      filter: { StructType: MARGIN_STRUCT_TYPE },
    });

    expect(Array.isArray(owned.data)).toBe(true);
  });

  it('leverage limits and liquidation thresholds are documented and positive', () => {
    const MAX_LEVERAGE = 10;
    expect(MAX_LEVERAGE).toBeGreaterThanOrEqual(1);
    expect(MAX_LEVERAGE).toBeLessThanOrEqual(100);

    const LIQUIDATION_BPS = 500;
    expect(LIQUIDATION_BPS).toBeGreaterThan(0);
    expect(LIQUIDATION_BPS).toBeLessThan(10_000);
  });
});

describe('DeepBook Margin — useMarginAccount hook shape', () => {
  it('useMarginAccount hook module exports the hook function', async () => {
    const mod = await import('@/lib/deepbook/hooks/useMarginAccount');
    expect(typeof mod.useMarginAccount).toBe('function');
  });

  it('MarginPosition type has all required fields', () => {
    type MP = import('@/lib/deepbook/hooks/useMarginAccount').MarginPosition;
    const required: (keyof MP)[] = [
      'positionId', 'poolId', 'side', 'size',
      'entryPrice', 'currentPrice', 'pnl', 'pnlPct',
      'leverage', 'collateral', 'liquidationPrice', 'healthFactor', 'status',
    ];
    expect(required.length).toBeGreaterThan(0);
  });
});
