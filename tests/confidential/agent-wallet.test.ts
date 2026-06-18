import { describe, it, expect, beforeAll } from 'vitest';

import {
  createAgentWallet,
  unlockAgentWallet,
  saveAgentWallet,
  loadStoredAgentWallet,
  clearAgentWallet,
} from '@/lib/agent-builder/sui-agent-wallet';

// jsdom may not fully expose WebCrypto.subtle or localStorage — provide real ones.
beforeAll(async () => {
  if (typeof globalThis.crypto?.subtle === 'undefined') {
    const { webcrypto } = await import('node:crypto');
    // @ts-expect-error override for test env
    globalThis.crypto = webcrypto;
  }
  if (typeof globalThis.localStorage?.removeItem !== 'function') {
    const store = new Map<string, string>();
    const ls: Storage = {
      get length() { return store.size; },
      clear: () => store.clear(),
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      removeItem: (k: string) => { store.delete(k); },
      setItem: (k: string, v: string) => { store.set(k, String(v)); },
    };
    // @ts-expect-error override for test env
    globalThis.localStorage = ls;
  }
});

describe('Sui browser agent wallet (real WebCrypto, no mocks)', () => {
  it('create -> unlock roundtrip yields the same address', async () => {
    const w = await createAgentWallet('hunter2pass');
    expect(w.address).toMatch(/^0x[0-9a-f]{64}$/);
    const kp = await unlockAgentWallet(w, 'hunter2pass');
    expect(kp.toSuiAddress()).toBe(w.address);
  });

  it('rejects a wrong passphrase', async () => {
    const w = await createAgentWallet('correct-horse');
    await expect(unlockAgentWallet(w, 'wrong-pass')).rejects.toThrow();
  });

  it('rejects a too-short passphrase on create', async () => {
    await expect(createAgentWallet('abc')).rejects.toThrow(/at least/i);
  });

  it('persists to localStorage with no plaintext key', async () => {
    clearAgentWallet();
    const w = await createAgentWallet('storage-pass');
    saveAgentWallet(w);
    const loaded = loadStoredAgentWallet();
    expect(loaded?.address).toBe(w.address);
    // The stored blob must never contain a plaintext private key.
    expect(JSON.stringify(loaded)).not.toContain('suiprivkey');
  });

  it('two wallets have distinct addresses', async () => {
    const a = await createAgentWallet('passphrase-a');
    const b = await createAgentWallet('passphrase-b');
    expect(a.address).not.toBe(b.address);
  });
});
