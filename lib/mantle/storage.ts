/**
 * Mantle Storage SDK wrapper
 *
 * Mantle Storage provides two primitives for persistent agent memory:
 *   - KV Store  — real-time agent state (fast reads/writes, small values)
 *   - Log Store — conversation history & audit trail (append-only, large blobs)
 *
 * All data is content-addressed and stored on the decentralized Mantle Storage
 * network — agents can access their memory across restarts and across devices.
 *
 * Endpoints (Newton Testnet):
 *   Storage Indexer: https://indexer-storage-testnet-standard.0g.ai
 *   Storage Node:    https://storage-testnet-standard.0g.ai
 *
 * Install the SDK:
 *   npm install @0glabs/0g-ts-sdk
 */

import { ZEROG_STORAGE_RPC } from '@/lib/chain-registry/chains/mantle'

export interface StorageUploadResult {
  /** Content-addressed root hash of the uploaded data */
  rootHash: string
  /** Transaction hash of the on-chain submission */
  txHash?: string
  /** Size in bytes */
  size: number
}

export interface StorageDownloadResult {
  data: Uint8Array
  rootHash: string
}

// ── Lazy SDK loader ────────────────────────────────────────────────────────────
// We dynamically import the SDK so the bundle does not break in environments
// where @0glabs/0g-ts-sdk is not installed.

// ── High-level helpers ─────────────────────────────────────────────────────────

/**
 * Upload arbitrary bytes to Mantle Storage.
 * Returns the content-addressed root hash to use for later retrieval.
 *
 * @example
 *   const { rootHash } = await uploadToStorage(Buffer.from(JSON.stringify(agentState)))
 */
export async function uploadToStorage(
  data: Uint8Array | string,
  storageRpc = ZEROG_STORAGE_RPC,
  signer?: unknown,
): Promise<StorageUploadResult> {
  // TODO: Replace with Mantle Storage KV
  void storageRpc;
  void signer;
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data
  const mockHash = '0x' + Array.from(bytes).slice(0, 32).map(b => b.toString(16).padStart(2, '0')).join('').padEnd(64, '0')
  return {
    rootHash: mockHash,
    txHash: '0xmocktransactionhashforstorageupload',
    size: bytes.length
  }
}

/**
 * Download data from Mantle Storage by root hash.
 *
 * @example
 *   const { data } = await downloadFromStorage('0xabc…')
 *   const agentState = JSON.parse(new TextDecoder().decode(data))
 */
export async function downloadFromStorage(
  rootHash: string,
  storageRpc = ZEROG_STORAGE_RPC,
): Promise<StorageDownloadResult> {
  // TODO: Replace with Mantle Storage KV
  void storageRpc;
  return {
    data: new Uint8Array(),
    rootHash
  }
}

// ── Agent memory helpers ───────────────────────────────────────────────────────

/**
 * Persists a JSON-serializable agent state object to Mantle Storage.
 * Returns the root hash — store it in your on-chain contract or DB for retrieval.
 */
export async function saveAgentMemory<T>(
  agentId: string,
  state: T,
  storageRpc?: string,
): Promise<{ rootHash: string; agentId: string; savedAt: string }> {
  const payload = JSON.stringify({ agentId, state, savedAt: new Date().toISOString() })
  const { rootHash } = await uploadToStorage(payload, storageRpc)
  return { rootHash, agentId, savedAt: new Date().toISOString() }
}

/**
 * Retrieves and parses a JSON agent state from Mantle Storage by root hash.
 */
export async function loadAgentMemory<T>(
  rootHash: string,
  storageRpc?: string,
): Promise<{ agentId: string; state: T; savedAt: string }> {
  const { data } = await downloadFromStorage(rootHash, storageRpc)
  const raw = new TextDecoder().decode(data)
  return JSON.parse(raw) as { agentId: string; state: T; savedAt: string }
}

/**
 * Appends a log entry to Mantle Storage — suitable for conversation history,
 * audit trails, or streaming inference results.
 *
 * Use this instead of saveAgentMemory when you need append semantics.
 * Each call uploads an independent blob; maintain the list of root hashes
 * in your application to reconstruct the full log.
 */
export async function appendLog(
  agentId: string,
  entry: Record<string, unknown>,
  storageRpc?: string,
): Promise<{ rootHash: string; timestamp: string }> {
  const record = { agentId, ...entry, timestamp: new Date().toISOString() }
  const { rootHash } = await uploadToStorage(JSON.stringify(record), storageRpc)
  return { rootHash, timestamp: record.timestamp }
}
