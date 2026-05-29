'use client';

import { ConnectButton, useCurrentAccount, useDisconnectWallet } from '@mysten/dapp-kit';

export default function WalletConnect() {
  const account = useCurrentAccount();
  const { mutate: disconnect } = useDisconnectWallet();

  if (!account) {
    return <ConnectButton connectText="Connect Wallet" />;
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-[#ccff00]/20 bg-[#ccff00]/5">
      <span className="font-mono text-xs text-white/60">
        {account.address.slice(0, 6)}...{account.address.slice(-4)}
      </span>
      <button onClick={() => disconnect()} className="text-xs text-[#CCFF00] hover:underline">
        Disconnect
      </button>
    </div>
  );
}
