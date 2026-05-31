// tests/deepbook/pool.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { makeDeepBookClient, suiClient, XORR_POOL, assertObjectId } from './helpers';
import type { DeepBookClient } from '@mysten/deepbook-v3';

describe('DeepBook V3 — Pool Object Validation', () => {
  let db: DeepBookClient;

  beforeAll(() => {
    db = makeDeepBookClient();
  });

  it('XORR/USDO pool object exists on testnet', async () => {
    const obj = await suiClient.getObject({
      id: XORR_POOL,
      options: { showType: true, showContent: true },
    });
    expect(obj.data).toBeDefined();
    expect(obj.error).toBeUndefined();
    assertObjectId(obj.data?.objectId, 'pool objectId');
  });

  it('XORR/USDO pool object type includes liquidity_pool', async () => {
    const obj = await suiClient.getObject({
      id: XORR_POOL,
      options: { showType: true },
    });
    const type = obj.data?.type ?? '';
    expect(type).toContain('liquidity_pool');
  });

  it('XORR/USDO pool content has fee_bps field equal to 30', async () => {
    const obj = await suiClient.getObject({
      id: XORR_POOL,
      options: { showContent: true },
    });
    const fields = (obj.data?.content as any)?.fields ?? {};
    expect(Number(fields.fee_bps)).toBe(30);
  });

  it('XORR/USDO pool has lp_supply field', async () => {
    const obj = await suiClient.getObject({
      id: XORR_POOL,
      options: { showContent: true },
    });
    const fields = (obj.data?.content as any)?.fields ?? {};
    expect(fields).toHaveProperty('lp_supply');
  });

  it('DeepBook SDK can check whitelist status on DEEP_SUI pool', async () => {
    const isWhitelisted = await db.whitelisted('DEEP_SUI');
    expect(typeof isWhitelisted).toBe('boolean');
  });
});
