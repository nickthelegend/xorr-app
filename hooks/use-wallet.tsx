import { useCurrentAccount, useDisconnectWallet, useSuiClientQuery } from '@mysten/dapp-kit';

export function useWallet() {
  const account = useCurrentAccount();
  const { mutate: disconnect } = useDisconnectWallet();

  const { data: balanceData } = useSuiClientQuery(
    'getBalance',
    { owner: account?.address || '' },
    { enabled: !!account?.address }
  );

  const balance = balanceData ? {
    value: BigInt(balanceData.totalBalance),
    formatted: (Number(balanceData.totalBalance) / 10**9).toFixed(4),
    symbol: 'SUI',
    decimals: 9,
  } : undefined;

  return {
    address: account?.address,
    isConnected: !!account,
    isConnecting: false,
    isDisconnected: !account,
    chain: account ? { id: 0, name: 'Sui Mainnet' } : undefined,
    balance,
    disconnect: () => disconnect(),
    switchChain: (_args?: any) => {},
  };
}

