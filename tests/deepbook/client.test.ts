import { describe, it, expect } from 'vitest';
import { suiClient, makeDeepBookClient, DEPLOYER } from './helpers';

describe('DeepBook Client — instantiation and connectivity', () => {
  it('SuiClient can reach testnet RPC', async () => {
    const chain = await suiClient.getChainIdentifier();
    expect(typeof chain).toBe('string');
    expect(chain.length).toBeGreaterThan(0);
  });

  it('SuiClient returns a valid latest checkpoint', async () => {
    const cp = await suiClient.getLatestCheckpointSequenceNumber();
    expect(Number(cp)).toBeGreaterThan(0);
  });

  it('DeepBookClient instantiates without throwing', () => {
    expect(() => makeDeepBookClient()).not.toThrow();
  });

  it('DeepBookClient instantiates with a wallet address without throwing', () => {
    expect(() => makeDeepBookClient(DEPLOYER)).not.toThrow();
  });

  it('deployer address has SUI balance on testnet', async () => {
    const coins = await suiClient.getCoins({ owner: DEPLOYER });
    const total = coins.data.reduce((sum, c) => sum + Number(c.balance), 0);
    expect(total).toBeGreaterThan(0);
  });
});
