"use client";

type Address = string;
type PublicClient = any;

export type PoolSwapEvent = {
  poolId: bigint;
  user: Address;
  tokenIn: Address;
  amountIn: bigint;
  amountOut: bigint;
  blockNumber: bigint;
  txHash: `0x${string}`;
  timestamp: number; // ms; populated by caller using block timestamp when known
};

export function watchPoolSwaps(_opts: {
  client: PublicClient;
  contractAddress: Address;
  poolId?: bigint;
  onSwap: (e: PoolSwapEvent) => void;
}): () => void {
  // Mocked for Sui Network rebrand
  return () => {};
}
