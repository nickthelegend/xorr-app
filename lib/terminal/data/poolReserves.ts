"use client";

type Address = string;
type PublicClient = any;

export type RawReserves = {
  token0: Address;
  token1: Address;
  reserve0: bigint;
  reserve1: bigint;
};

export async function fetchPoolReserves(_opts: {
  client: PublicClient;
  contractAddress: Address;
  poolId: bigint;
}): Promise<RawReserves> {
  return {
    token0: "0x...",
    token1: "0x...",
    reserve0: 0n,
    reserve1: 0n,
  };
}

export async function lookupPoolId(_opts: {
  client: PublicClient;
  contractAddress: Address;
  tokenA: Address;
  tokenB: Address;
}): Promise<bigint> {
  return 0n;
}

export function pollPoolReserves(_opts: {
  client: PublicClient;
  contractAddress: Address;
  poolId: bigint;
  intervalMs?: number;
  onUpdate: (r: RawReserves) => void;
  onError?: (e: unknown) => void;
}): () => void {
  return () => {};
}
