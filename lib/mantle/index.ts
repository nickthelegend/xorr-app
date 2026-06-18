/**
 * Agent persistence helpers (Sui-only — the former Mantle Storage/Compute/DA
 * layer has been removed). Strategy sealing lives in ./private-strategy.
 */

export * from './private-strategy'

/**
 * Content-addressed memory hash. Previously written to Mantle Storage; now a
 * local SHA-256 of the data (best-effort receipt id). No EVM, no external chain.
 */
export async function saveAgentMemory<T>(_key: string, data: T): Promise<{ rootHash: string }> {
  const crypto = require('crypto') as typeof import('crypto')
  const rootHash = '0x' + crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')
  return { rootHash }
}
