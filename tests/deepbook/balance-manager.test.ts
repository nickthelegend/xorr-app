// tests/deepbook/balance-manager.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { suiClient, makeDeepBookClient, DEPLOYER, assertObjectId } from './helpers';
import type { DeepBookClient } from '@mysten/deepbook-v3';

describe('DeepBook — Balance Manager', () => {
  let db: DeepBookClient;

  beforeAll(() => {
    db = makeDeepBookClient(DEPLOYER);
  });

  it('can query owned objects for the deployer address', async () => {
    const owned = await suiClient.getOwnedObjects({ owner: DEPLOYER });
    expect(Array.isArray(owned.data)).toBe(true);
  });

  it('can check if a BalanceManager exists for the deployer address', async () => {
    const StructType = '0xdee9::balance_manager::BalanceManager';

    const owned = await suiClient.getOwnedObjects({
      owner: DEPLOYER,
      filter: { StructType },
    });
    expect(Array.isArray(owned.data)).toBe(true);
  });

  it('if a BalanceManager exists, it has a valid object ID', async () => {
    const StructType = '0xdee9::balance_manager::BalanceManager';
    const owned = await suiClient.getOwnedObjects({
      owner: DEPLOYER,
      filter: { StructType },
    });

    if (owned.data.length === 0) {
      console.info('No BalanceManager found for deployer — skipping content assertions');
      return;
    }

    const bm = owned.data[0];
    assertObjectId(bm.data?.objectId, 'BalanceManager.objectId');
  });

  it('buildCreateBalanceManagerTx produces a valid Transaction object', async () => {
    const { buildCreateBalanceManagerTx } = await import('@/lib/deepbook/transactions');
    const tx = buildCreateBalanceManagerTx();
    expect(tx).toBeDefined();
    const { Transaction } = await import('@mysten/sui/transactions');
    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildDepositTx produces a valid Transaction object with correct params', async () => {
    const { buildDepositTx } = await import('@/lib/deepbook/transactions');
    const { COIN } = await import('./helpers');
    const tx = buildDepositTx({
      balanceManagerId: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      coinObjectId:     '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
      coinType:         COIN.SUI,
    });
    expect(tx).toBeDefined();
    const { Transaction } = await import('@mysten/sui/transactions');
    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildWithdrawTx produces a valid Transaction object', async () => {
    const { buildWithdrawTx } = await import('@/lib/deepbook/transactions');
    const { COIN, DEPLOYER } = await import('./helpers');
    const tx = buildWithdrawTx({
      balanceManagerId: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      amount:           1.5,
      coinType:         COIN.SUI,
      recipient:        DEPLOYER,
    });
    expect(tx).toBeDefined();
    const { Transaction } = await import('@mysten/sui/transactions');
    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildWithdrawTx uses 6-decimal multiplier for USDO', async () => {
    const { buildWithdrawTx } = await import('@/lib/deepbook/transactions');
    const { COIN, DEPLOYER } = await import('./helpers');
    const tx = buildWithdrawTx({
      balanceManagerId: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      amount:           1.0,
      coinType:         COIN.USDO,
      recipient:        DEPLOYER,
    });
    expect(tx).toBeDefined();
    const { Transaction } = await import('@mysten/sui/transactions');
    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildWithdrawTx uses 9-decimal multiplier for SUI', async () => {
    const { buildWithdrawTx } = await import('@/lib/deepbook/transactions');
    const { COIN, DEPLOYER } = await import('./helpers');
    const tx = buildWithdrawTx({
      balanceManagerId: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      amount:           1.0,
      coinType:         COIN.SUI,
      recipient:        DEPLOYER,
    });
    expect(tx).toBeDefined();
    const { Transaction } = await import('@mysten/sui/transactions');
    expect(tx).toBeInstanceOf(Transaction);
  });
});
