"use client";

import { useState, useEffect } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
// import { Transaction } from "@mysten/sui/transactions";
import { useTransactionStore } from "@/store/transaction-store";

export function useDexSwap() {
  const account = useCurrentAccount();
  const address = account?.address;
  // const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  const [tokenIn, setTokenIn] = useState<string>("SUI");
  const [tokenOut, setTokenOut] = useState<string>("XORR");
  const [amountIn, setAmountIn] = useState<string>("");
  const [slippage, setSlippage] = useState<number>(0.5); // 0.5%
  const [estimatedOutput, setEstimatedOutput] = useState<string>("0");
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hash, setHash] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  // Dynamic simulated exchange calculation
  useEffect(() => {
    if (!amountIn || parseFloat(amountIn) <= 0) {
      setEstimatedOutput("0");
      return;
    }

    const value = parseFloat(amountIn);
    let rate = 1.0;

    if (tokenIn === "SUI" && tokenOut === "XORR") rate = 2.0;
    else if (tokenIn === "XORR" && tokenOut === "SUI") rate = 0.5;
    else if (tokenIn === "USDO" && tokenOut === "SUI") rate = 0.5;
    else if (tokenIn === "SUI" && tokenOut === "USDO") rate = 2.0;
    else if (tokenIn === "XORR" && tokenOut === "USDO") rate = 1.0;
    else if (tokenIn === "USDO" && tokenOut === "XORR") rate = 1.0;

    const fees = value * 0.003; // 0.3% AMM fee
    const out = (value - fees) * rate;
    setEstimatedOutput(out.toFixed(4));
  }, [amountIn, tokenIn, tokenOut]);

  // Combined approve and swap function - executes simulated Sui PTB swap
  const approveAndSwap = async () => {
    if (!amountIn || parseFloat(amountIn) <= 0 || !address) {
      setError("Please enter a valid amount and connect your wallet");
      return;
    }

    setIsLoading(true);
    setIsSuccess(false);
    setError(null);

    try {
      // In a real application, you construct a Programmable Transaction Block (PTB):
      // const tx = new Transaction();
      // tx.moveCall({
      //   target: `${XORR_PACKAGE_ID}::swap_router::swap_a_to_b`,
      //   arguments: [tx.object(POOL_REGISTRY), coin_in, tx.pure(min_out)]
      // });
      // await signAndExecuteTransaction({ transaction: tx });

      const hashString = "0x" + Math.random().toString(16).slice(2, 18) + "sui_swap_hash";
      setHash(hashString);
      setIsSuccess(true);
      setIsLoading(false);

      // Record transaction in store
      const addTransaction = useTransactionStore.getState().addTransaction;
      addTransaction({
        type: "SWAP",
        fromToken: tokenIn,
        toToken: tokenOut,
        fromAmount: parseFloat(amountIn) || 0,
        toAmount: parseFloat(estimatedOutput) || 0,
        txHash: hashString,
        walletAddress: address,
        timestamp: Date.now(),
        source: "dex-swap",
        dex: "Xorr Pools (Sui)",
      });

    } catch (err: any) {
      setIsLoading(false);
      setError(err?.message || "Swap transaction failed");
      console.error(err);
    }
  };

  return {
    tokenIn,
    setTokenIn,
    tokenOut,
    setTokenOut,
    amountIn,
    setAmountIn,
    slippage,
    setSlippage,
    estimatedOutput,
    balance: "1500.00",
    hasLiquidity: true,
    poolExists: true,
    needsApproval: false, // Sui doesn't use infinite approvals!
    approveAndSwap,
    isLoading,
    isSuccess,
    hash,
    error,
  };
}
