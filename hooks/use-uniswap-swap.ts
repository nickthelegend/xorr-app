"use client";

import { useCallback, useEffect, useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";

export type SwapToken = {
  address: string;
  symbol: string;
  decimals: number;
  name: string;
};

export type UniswapSwapState = {
  amountIn: string;
  setAmountIn: (v: string) => void;
  amountOut: string;
  quoteLoading: boolean;
  quoteError: string | null;
  needsApproval: boolean;
  approve: () => Promise<void>;
  swap: () => Promise<void>;
  txHash: string | null;
  txStatus: "idle" | "approving" | "swapping" | "success" | "error";
  txError: string | null;
  balance: string;
  isWrongNetwork: boolean;
  switchToEthereum: () => void;
};

export function useUniswapSwap(
  _tokenIn: SwapToken,
  _tokenOut: SwapToken,
  _marketId: string,
  _slippageBps = 50,
): UniswapSwapState {
  const account = useCurrentAccount();
  const address = account?.address;

  const [amountIn, setAmountIn] = useState("");
  const [amountOut, setAmountOut] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [needsApproval, setNeedsApproval] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<UniswapSwapState["txStatus"]>("idle");
  const [txError, setTxError] = useState<string | null>(null);
  const [balance] = useState("1500.00");

  // Dynamic simulated exchange quote
  useEffect(() => {
    if (!amountIn || Number(amountIn) <= 0) {
      setAmountOut("");
      setQuoteError(null);
      return;
    }

    setQuoteLoading(true);
    const timeout = setTimeout(() => {
      const value = parseFloat(amountIn);
      const output = value * 0.992; // simulated rate
      setAmountOut(output.toFixed(4));
      setQuoteLoading(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [amountIn]);

  const approve = useCallback(async () => {
    setTxStatus("approving");
    setTimeout(() => {
      setNeedsApproval(false);
      setTxStatus("idle");
    }, 500);
  }, []);

  const swap = useCallback(async () => {
    if (!address || !amountIn || !amountOut) return;
    setTxStatus("swapping");
    setTxError(null);
    setTxHash(null);

    setTimeout(() => {
      const hashString = "0x" + Math.random().toString(16).slice(2, 18) + "sui_swap_hash";
      setTxHash(hashString);
      setTxStatus("success");
      setAmountIn("");
      setAmountOut("");
    }, 800);
  }, [address, amountIn, amountOut]);

  const switchToEthereum = useCallback(() => {}, []);

  return {
    amountIn,
    setAmountIn,
    amountOut,
    quoteLoading,
    quoteError,
    needsApproval,
    approve,
    swap,
    txHash,
    txStatus,
    txError,
    balance,
    isWrongNetwork: false, // on Sui we are always on the correct network
    switchToEthereum,
  };
}
