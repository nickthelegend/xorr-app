/**
 * Mantle Protocol — unified re-export barrel
 *
 * Import Mantle SDK functionality from this single entry point:
 *
 *   import { uploadToStorage, saveAgentMemory } from '@/lib/mantle'
 *   import { computeInference, agentReason }    from '@/lib/mantle'
 *   import { submitToDA, postSwarmMessage }     from '@/lib/mantle'
 *
 * Each module is documented independently:
 *   - storage.ts  → Mantle Storage (KV blobs + Log blobs for persistent memory)
 *   - compute.ts  → Mantle Compute (decentralized AI inference, qwen3/GLM-5)
 *   - da.ts       → Mantle DA (high-throughput data availability commitments)
 *
 * Chain config lives in:
 *   lib/chain-registry/chains/mantle.ts
 */

export * from './storage'
export * from './compute'
export * from './da'
export * from './private-strategy'

export {
  ZEROG_STORAGE_RPC,
  ZEROG_COMPUTE_ENDPOINT,
  ZEROG_DA_RPC,
  ZEROG_RPC,
  ZEROG_CHAIN_ID,
  zeroGChain,
  zeroGConfig,
} from '@/lib/chain-registry/chains/mantle'
