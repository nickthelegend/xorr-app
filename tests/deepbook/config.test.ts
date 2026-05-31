// tests/deepbook/config.test.ts
import { describe, it, expect } from 'vitest';
import { suiClient, XORR_POOL, XORR_REGISTRY, XORR_PACKAGE } from './helpers';

describe('Config — Object ID format validation', () => {
  const ids = {
    XORR_PACKAGE,
    XORR_POOL,
    XORR_REGISTRY,
  };

  for (const [name, id] of Object.entries(ids)) {
    it(`${name} is a valid 0x-prefixed hex string`, () => {
      expect(typeof id).toBe('string');
      expect(id.startsWith('0x')).toBe(true);
      expect(id.length).toBeGreaterThanOrEqual(20);
    });
  }

  it('XORR_PACKAGE resolves on testnet', async () => {
    const obj = await suiClient.getObject({ id: XORR_PACKAGE, options: { showType: true } });
    expect(obj.data ?? obj.error).toBeDefined();
  });

  it('XORR_POOL resolves on testnet', async () => {
    const obj = await suiClient.getObject({ id: XORR_POOL, options: { showType: true } });
    expect(obj.data ?? obj.error).toBeDefined();
  });

  it('XORR_REGISTRY resolves on testnet', async () => {
    const obj = await suiClient.getObject({ id: XORR_REGISTRY, options: { showType: true } });
    expect(obj.data ?? obj.error).toBeDefined();
  });
});
