import { describe, it, expect } from 'vitest';

import { ConfidentialOrderNode } from '@/lib/agent-builder/nodes/action/ConfidentialOrderNode';
import { NODE_REGISTRY, createNodeInstance } from '@/lib/agent-builder/nodes/registry';
import { setActiveAgentKeypair } from '@/lib/agent-builder/sui-agent-wallet';
import { encodeOrder } from '@/lib/confidential/client';

const ctx = { walletAddress: null, provider: null, signer: null } as never;

describe('ConfidentialOrderNode (real, no mocks)', () => {
  it('is registered in the node palette as an action', () => {
    expect(NODE_REGISTRY['confidential_order']).toBeDefined();
    const inst = createNodeInstance('confidential_order', 'n1');
    expect(inst.type).toBe('confidential-order');
    expect(inst.category).toBe('action');
  });

  it('no-ops without a trigger signal', async () => {
    const n = new ConfidentialOrderNode('n1');
    n.init();
    const out = await n.execute({}, ctx);
    expect(out.submitted).toBe(false);
  });

  it('throws when the agent wallet is locked (no silent mock trade)', async () => {
    setActiveAgentKeypair(null);
    const n = new ConfidentialOrderNode('n1');
    n.init();
    await expect(n.execute({ signal: true }, ctx)).rejects.toThrow(/locked/i);
  });
});

describe('confidential order BCS encoding is deterministic + load-bearing', () => {
  it('encodes side/size/price into a stable byte layout', () => {
    const a = encodeOrder({ side: 'buy', size: 1000n, limitPrice: 12500n, expiryEpoch: 100n, maxSlippageBps: 50 });
    const b = encodeOrder({ side: 'buy', size: 1000n, limitPrice: 12500n, expiryEpoch: 100n, maxSlippageBps: 50 });
    expect(Buffer.from(a).toString('hex')).toBe(Buffer.from(b).toString('hex'));
    // side byte flips buy(0) vs sell(1)
    const sell = encodeOrder({ side: 'sell', size: 1000n, limitPrice: 12500n, expiryEpoch: 100n, maxSlippageBps: 50 });
    expect(a[0]).toBe(0);
    expect(sell[0]).toBe(1);
  });
});
