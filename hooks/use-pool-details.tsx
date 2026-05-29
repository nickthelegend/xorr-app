'use client';

import { useState, useEffect } from 'react';

export interface PoolTransaction {
  time: string;
  type: 'Swap' | 'Add' | 'Remove';
  token0Amount: string;
  token1Amount: string;
  wallet: string;
  txHash: string;
  timestamp: number;
}

export function usePoolDetails(poolId: number, token0Symbol: string, token1Symbol: string) {
  const [transactions, setTransactions] = useState<PoolTransaction[]>([]);
  const [isLoadingTxs, setIsLoadingTxs] = useState(false);

  // Parse simulated pool data based on token pairs
  const reserve0 = token0Symbol === 'XORR' ? '125000' : '45000';
  const reserve1 = token1Symbol === 'USDO' ? '125000' : '50000';
  const totalSupply = '1000000';
  
  const reserve0Num = parseFloat(reserve0);
  const reserve1Num = parseFloat(reserve1);
  const tvl = reserve0Num + reserve1Num;

  // Simulate mock transactions on load
  useEffect(() => {
    setIsLoadingTxs(true);
    const timer = setTimeout(() => {
      const mockTxs: PoolTransaction[] = [
        {
          time: new Date(Date.now() - 5 * 60000).toLocaleString(),
          type: 'Swap',
          token0Amount: '250.00',
          token1Amount: '249.25',
          wallet: '0x3ef8...9ac1',
          txHash: '0xsui_tx_hash_swap_101',
          timestamp: Date.now() - 5 * 60000,
        },
        {
          time: new Date(Date.now() - 35 * 60000).toLocaleString(),
          type: 'Add',
          token0Amount: '1200.00',
          token1Amount: '1200.00',
          wallet: '0x992a...bc4e',
          txHash: '0xsui_tx_hash_add_102',
          timestamp: Date.now() - 35 * 60000,
        },
        {
          time: new Date(Date.now() - 120 * 60000).toLocaleString(),
          type: 'Remove',
          token0Amount: '500.00',
          token1Amount: '498.50',
          wallet: '0x12a3...f022',
          txHash: '0xsui_tx_hash_remove_103',
          timestamp: Date.now() - 120 * 60000,
        }
      ];
      setTransactions(mockTxs);
      setIsLoadingTxs(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [poolId, token0Symbol, token1Symbol]);

  const volume24h = 42500;
  const volume24hToken0 = 21000;
  const volume24hToken1 = 21500;
  const fees24h = volume24h * 0.003; // 0.3% fee
  const baseAPR = 14.5; // 14.5% APR

  return {
    poolInfo: {
      reserve0,
      reserve1,
      totalSupply,
      tvl,
      volume24h,
      volume24hToken0,
      volume24hToken1,
      fees24h,
      baseAPR,
    },
    transactions,
    isLoadingTxs,
    refetch: () => {},
  };
}
