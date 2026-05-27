/**
 * @deprecated Chain has migrated from Avalanche to Mantle.
 * Import from '@/lib/agent-builder/mantle/provider' instead.
 * This file is kept for backward compatibility only.
 */
export { getPublicProvider, connectWallet as connectMetaMask } from '../evm-provider'
export {
  ZEROG_RPC as AVALANCHE_RPC,
  ZEROG_CHAIN_PARAMS as AVALANCHE_CHAIN_PARAMS,
} from '@/lib/chain-registry/chains/mantle'

/** @deprecated Use getDefaultChainId() from '@/lib/chain-registry' (now returns 16600 for Mantle) */
export const AVALANCHE_CHAIN_ID = 16600
