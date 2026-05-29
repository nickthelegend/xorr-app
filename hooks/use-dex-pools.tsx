'use client';

import { useState, useEffect } from 'react';

export interface DexPool {
  id: string;
  poolId: number;
  token0: {
    symbol: string;
    name: string;
    address: string;
  };
  token1: {
    symbol: string;
    name: string;
    address: string;
  };
  reserve0: string;
  reserve1: string;
  totalSupply: string;
  tvl: number;
  volume24h: number;
  volume7d: number;
  apr: number;
}

const MOCK_POOLS: DexPool[] = [
  {
    id: 'pool-0',
    poolId: 0,
    token0: { symbol: 'XORR', name: 'Xorr Token', address: '0x...::xorr::XORR' },
    token1: { symbol: 'USDO', name: 'Xorr USD Stable', address: '0x...::usdo::USDO' },
    reserve0: '125000',
    reserve1: '125000',
    totalSupply: '1000000',
    tvl: 250000,
    volume24h: 42500,
    volume7d: 297500,
    apr: 14.5,
  },
  {
    id: 'pool-1',
    poolId: 1,
    token0: { symbol: 'SUI', name: 'Sui', address: '0x2::sui::SUI' },
    token1: { symbol: 'USDO', name: 'Xorr USD Stable', address: '0x...::usdo::USDO' },
    reserve0: '85000',
    reserve1: '170000',
    totalSupply: '1500000',
    tvl: 340000,
    volume24h: 89000,
    volume7d: 623000,
    apr: 24.8,
  },
  {
    id: 'pool-2',
    poolId: 2,
    token0: { symbol: 'SUI', name: 'Sui', address: '0x2::sui::SUI' },
    token1: { symbol: 'XORR', name: 'Xorr Token', address: '0x...::xorr::XORR' },
    reserve0: '45000',
    reserve1: '90000',
    totalSupply: '500000',
    tvl: 180000,
    volume24h: 31000,
    volume7d: 217000,
    apr: 18.2,
  }
];

export function useDexPools() {
  const [pools, setPools] = useState<DexPool[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPools(MOCK_POOLS);
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  return {
    pools,
    poolCount: MOCK_POOLS.length,
    isLoading,
  };
}
