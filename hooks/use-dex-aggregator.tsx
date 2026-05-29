"use client";

import { useState, useEffect } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useTransactionStore } from "@/store/transaction-store";

export type DexSource = string;

export interface DexQuote {
  dex: DexSource;
  dexName: string;
  amountOut: bigint;
  amountOutFormatted: string;
  path: string[];
  isBest: boolean;
}

export function useDexAggregator(
  tokenInSymbol: string,
  tokenOutSymbol: string,
  amountInRaw: string,
  _slippage: number,
) {
  const account = useCurrentAccount();
  const address = account?.address;

  const [quotes, setQuotes] = useState<DexQuote[]>([]);
  const [selectedDex, setSelectedDex] = useState<DexSource>("xorr_sui");
  const [isLoadingQuotes, setIsLoadingQuotes] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hash, setHash] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!amountInRaw || parseFloat(amountInRaw) <= 0) {
      setQuotes([]);
      return;
    }

    setIsLoadingQuotes(true);
    const timer = setTimeout(() => {
      const value = parseFloat(amountInRaw);
      let rate = 1.0;

      if (tokenInSymbol === "SUI" && tokenOutSymbol === "XORR") rate = 2.0;
      else if (tokenInSymbol === "XORR" && tokenOutSymbol === "SUI") rate = 0.5;
      else if (tokenInSymbol === "USDO" && tokenOutSymbol === "SUI") rate = 0.5;
      else if (tokenInSymbol === "SUI" && tokenOutSymbol === "USDO") rate = 2.0;

      const fees = value * 0.003;
      const xorrPoolOut = (value - fees) * rate;
      const suiDexOut = (value - fees) * rate * 0.995; // slightly worse

      const mockQuotes: DexQuote[] = [
        {
          dex: "xorr_sui",
          dexName: "Xorr Pools (Sui)",
          amountOut: BigInt(Math.floor(xorrPoolOut * 1000000)),
          amountOutFormatted: xorrPoolOut.toFixed(4),
          path: [tokenInSymbol, tokenOutSymbol],
          isBest: true,
        },
        {
          dex: "suidex",
          dexName: "SuiDEX",
          amountOut: BigInt(Math.floor(suiDexOut * 1000000)),
          amountOutFormatted: suiDexOut.toFixed(4),
          path: [tokenInSymbol, tokenOutSymbol],
          isBest: false,
        }
      ];

      setQuotes(mockQuotes);
      setSelectedDex("xorr_sui");
      setIsLoadingQuotes(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [amountInRaw, tokenInSymbol, tokenOutSymbol]);

  const selectedQuote = quotes.find((q) => q.dex === selectedDex) ?? quotes[0] ?? null;

  const executeSwap = async () => {
    if (!amountInRaw || parseFloat(amountInRaw) <= 0 || !address) {
      setError("Please connect your wallet and input valid amounts");
      return;
    }

    setIsLoading(true);
    setIsSuccess(false);
    setError(null);

    try {
      const hashString = "0x" + Math.random().toString(16).slice(2, 18) + "sui_swap_hash";
      setHash(hashString);
      setIsSuccess(true);
      setIsLoading(false);

      // Record transaction
      const addTransaction = useTransactionStore.getState().addTransaction;
      addTransaction({
        type: "SWAP",
        fromToken: tokenInSymbol,
        toToken: tokenOutSymbol,
        fromAmount: parseFloat(amountInRaw) || 0,
        toAmount: parseFloat(selectedQuote?.amountOutFormatted ?? "0") || 0,
        txHash: hashString,
        walletAddress: address,
        timestamp: Date.now(),
        source: "dex-aggregator",
        dex: selectedQuote?.dexName || "Xorr Pools (Sui)",
      });
    } catch (err: any) {
      setIsLoading(false);
      setError(err?.message || "Swap failed");
    }
  };

  return {
    quotes,
    selectedDex,
    setSelectedDex,
    selectedQuote,
    isLoadingQuotes,
    hasConfiguredRouters: true,
    estimatedOutput: selectedQuote?.amountOutFormatted ?? "0",
    balance: "1500.00",
    needsApproval: false, // Sui doesn't use approvals
    executeSwap,
    isApproving: false,
    isLoading,
    isSuccess,
    hash,
    error,
  };
}
