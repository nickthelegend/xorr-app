"use client";

import { useCurrentAccount } from "@mysten/dapp-kit";
import { useState } from "react";
import { useTransactionStore } from "@/store/transaction-store";

export function useTokenMint(tokenSymbol: string) {
  const account = useCurrentAccount();
  const address = account?.address;
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hash, setHash] = useState<string | undefined>(undefined);

  const mint = async (amount: string) => {
    if (!address) return;
    setIsLoading(true);
    setIsSuccess(false);

    try {
      const hashString = "0x" + Math.random().toString(16).slice(2, 18) + "sui_tx_hash";
      setHash(hashString);
      setIsSuccess(true);
      setIsLoading(false);

      // Record transaction in store
      const addTransaction = useTransactionStore.getState().addTransaction;
      addTransaction({
        type: "MINT",
        fromToken: tokenSymbol,
        toToken: tokenSymbol,
        fromAmount: parseFloat(amount) || 0,
        toAmount: parseFloat(amount) || 0,
        txHash: hashString,
        walletAddress: address,
        timestamp: Date.now(),
        source: "token-mint",
      });

      return hashString;
    } catch (err) {
      setIsLoading(false);
      console.error(err);
    }
  };

  return {
    balance: "1000.00",
    mint,
    isLoading,
    isSuccess,
    hash,
    refetchBalance: () => {},
  };
}

export function useBatchMint() {
  const account = useCurrentAccount();
  const address = account?.address;
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hash, setHash] = useState<string | undefined>(undefined);

  const mintAll = async (_amount: string = "10000") => {
    if (!address) return;
    setIsLoading(true);
    setIsSuccess(false);

    try {
      const hashString = "0x" + Math.random().toString(16).slice(2, 18) + "sui_tx_hash";
      setHash(hashString);
      setIsSuccess(true);
      setIsLoading(false);
      return hashString;
    } catch (err) {
      setIsLoading(false);
      console.error(err);
    }
  };

  return {
    mintAll,
    isLoading,
    isSuccess,
    hash,
  };
}
