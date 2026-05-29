/**
 * ATS Execution Agent — chain-aware on-chain swap builder (Mocked for Sui Rebrand)
 */

import type { RunEvent, RiskSizing } from '@/lib/ats/types'

export interface ExecutionAgentResult {
  tx_hash: string | null
  status: 'submitted' | 'pending_deployment' | 'failed' | 'skipped'
  amount_in_usd: number
  token_in: string
  token_out: string
  chain_id: number
  error?: string
}

// Helper to generate mock transaction hashes
function generateMockTxHash(): string {
  return "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

export async function runExecutionAgent(
  ticker: string,
  decision: 'BUY' | 'SELL',
  sizing: RiskSizing,
  _userWallet: string,
  chainId: number,
  emit: (event: RunEvent) => void,
  run_id: string,
): Promise<ExecutionAgentResult> {
  emit({
    type: 'agent.thinking',
    run_id,
    ts: new Date().toISOString(),
    agent: 'execution',
    message: `Preparing ${decision} swap for ${ticker.toUpperCase()} ($${sizing.size_usd})…`,
  })

  emit({
    type: 'execution.pending',
    run_id,
    ts: new Date().toISOString(),
    agent: 'execution',
    message: `Signing swap transaction on Sui Network…`,
    payload: { decision, ticker, size_usd: sizing.size_usd, chain_id: chainId },
  })

  // Simulated execution delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  const mockHash = generateMockTxHash();
  const tokenIn = decision === 'BUY' ? 'USDO' : ticker.toUpperCase();
  const tokenOut = decision === 'BUY' ? ticker.toUpperCase() : 'USDO';

  const result: ExecutionAgentResult = {
    tx_hash: mockHash,
    status: 'submitted',
    amount_in_usd: sizing.size_usd,
    token_in: tokenIn,
    token_out: tokenOut,
    chain_id: chainId,
  };

  emit({
    type: 'execution.done',
    run_id,
    ts: new Date().toISOString(),
    agent: 'execution',
    message: `Swap submitted — tx ${mockHash.slice(0, 10)}… · ${tokenIn} → ${tokenOut} ($${sizing.size_usd})`,
    payload: { ...result },
  })

  return result
}
