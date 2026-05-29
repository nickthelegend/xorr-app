"use client";

import { useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useTransactionStore } from "@/store/transaction-store";

export function useLiquidity(token0Symbol: string, token1Symbol: string) {
  const account = useCurrentAccount();
  const address = account?.address;
  // const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const [amount0, setAmount0] = useState<string>("");
  const [amount1, setAmount1] = useState<string>("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hash, setHash] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  // Simulated pool reserves and user positions
  const poolInfo = {
    token0: token0Symbol,
    token1: token1Symbol,
    reserve0: "125000.00",
    reserve1: "125000.00",
    totalSupply: "1000000.00",
  };

  const userPosition = {
    liquidity: "50.00",
    token0Amount: "50.00",
    token1Amount: "50.00",
  };

  const approveToken0 = async () => {};
  const approveToken1 = async () => {};

  const addLiquidity = async () => {
    if (!amount0 || !amount1 || !address) {
      setError("Please connect your wallet and input valid amounts");
      return;
    }

    setIsLoading(true);
    setIsSuccess(false);

    try {
      const hashString = "0x" + Math.random().toString(16).slice(2, 18) + "sui_add_liq_hash";
      setHash(hashString);
      setIsSuccess(true);
      setIsLoading(false);

      // Record transaction
      const addTransaction = useTransactionStore.getState().addTransaction;
      addTransaction({
        type: "ADD_LIQUIDITY",
        fromToken: token0Symbol,
        toToken: token1Symbol,
        fromAmount: parseFloat(amount0) || 0,
        toAmount: parseFloat(amount1) || 0,
        txHash: hashString,
        walletAddress: address,
        timestamp: Date.now(),
        source: "liquidity",
      });
    } catch (err: any) {
      setIsLoading(false);
      setError(err?.message || "Add liquidity failed");
    }
  };

  const removeLiquidity = async (liquidityAmount: string) => {
    if (!address) return;
    setIsLoading(true);
    setIsSuccess(false);

    try {
      const hashString = "0x" + Math.random().toString(16).slice(2, 18) + "sui_rem_liq_hash";
      setHash(hashString);
      setIsSuccess(true);
      setIsLoading(false);

      // Record transaction
      const addTransaction = useTransactionStore.getState().addTransaction;
      addTransaction({
        type: "REMOVE_LIQUIDITY",
        fromToken: token0Symbol,
        toToken: token1Symbol,
        fromAmount: parseFloat(liquidityAmount) || 0,
        toAmount: parseFloat(liquidityAmount) || 0,
        txHash: hashString,
        walletAddress: address,
        timestamp: Date.now(),
        source: "liquidity",
      });
    } catch (err: any) {
      setIsLoading(false);
      setError(err?.message || "Remove liquidity failed");
    }
  };

  const getQuote = (inputAmount: string, _isToken0: boolean) => {
    if (!inputAmount) return "0";
    return inputAmount; // proportional 1:1 quote
  };

  return {
    amount0,
    setAmount0,
    amount1,
    setAmount1,
    balance0: "1500.00",
    balance1: "500.00",
    poolInfo,
    userPosition,
    needsApproval0: false, // Sui doesn't require approvals
    needsApproval1: false,
    approveToken0,
    approveToken1,
    addLiquidity,
    removeLiquidity,
    getQuote,
    isLoading,
    isSuccess,
    hash,
    error,
  };
}
