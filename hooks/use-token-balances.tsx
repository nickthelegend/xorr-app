"use client";

import { useSuiClientQuery, useCurrentAccount } from "@mysten/dapp-kit";

export function useTokenBalances(walletAddress: string | undefined) {
  const account = useCurrentAccount();
  const address = walletAddress || account?.address;

  // Query actual Sui balance
  const { data: suiBalance } = useSuiClientQuery(
    "getBalance",
    {
      owner: address || "",
    },
    {
      enabled: !!address,
    }
  );

  const balances: Record<string, string> = {
    SUI: suiBalance ? (Number(suiBalance.totalBalance) / 1_000_000_000).toFixed(4) : "0.00",
    XORR: "1500.00", // Simulated XORR balance for presentation
    USDO: "500.00",  // Simulated USDO stable balance for presentation
  };

  return { balances };
}
