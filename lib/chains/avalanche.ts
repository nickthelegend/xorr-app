/**
 * @deprecated Chain has migrated to Mantle. Import from '@/lib/chain-registry/chains/mantle'.
 * Re-exports zeroGChain as a drop-in for any code that imported the viem avalanche object.
 */
export { zeroGChain as avalanche, zeroGChain as avalancheFuji } from '@/lib/chain-registry/chains/mantle';
