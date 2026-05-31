// app/(app)/liquidity/page.tsx
'use client';
import { useState } from 'react';
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit';
import { useBalanceManager } from '@/lib/deepbook/hooks/useBalanceManager';
import { buildDepositTx, buildWithdrawTx, buildCreateBalanceManagerTx } from '@/lib/deepbook/transactions';
import { COIN_TYPES } from '@/lib/deepbook/config';

export default function LiquidityPage() {
  const account = useCurrentAccount();
  const bm = useBalanceManager();
  const { mutate: sign } = useSignAndExecuteTransaction();
  const client = useSuiClient();

  const [activeAsset, setActiveAsset] = useState<'SUI' | 'USDC' | 'DEEP' | 'XORR' | 'USDO'>('SUI');
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const createManager = () => {
    setBusy(true);
    setErr(null);
    sign(
      { transaction: buildCreateBalanceManagerTx() },
      {
        onSuccess: () => bm.refetch(),
        onError: (e) => setErr(e.message ?? 'Failed to create BalanceManager'),
        onSettled: () => setBusy(false),
      }
    );
  };

  const deposit = async () => {
    if (!account || !bm.id || !depositAmount) return;
    setBusy(true);
    setErr(null);
    try {
      const type = COIN_TYPES[activeAsset];
      
      const coins = await client.getCoins({
        owner: account.address,
        coinType: type,
      });

      if (!coins.data || !coins.data.length) {
        throw new Error(`No ${activeAsset} coins found in your wallet.`);
      }

      const coinObjectId = coins.data[0].coinObjectId;

      const tx = buildDepositTx({
        balanceManagerId: bm.id,
        coinObjectId,
        coinType: type,
      });

      sign(
        { transaction: tx },
        {
          onSuccess: () => {
            setDepositAmount('');
            bm.refetch();
          },
          onError: (e) => setErr(e.message ?? 'Deposit failed'),
          onSettled: () => setBusy(false),
        }
      );
    } catch (e: any) {
      setErr(e.message ?? 'Deposit failed');
      setBusy(false);
    }
  };

  const withdraw = () => {
    if (!account || !bm.id || !withdrawAmount) return;
    setBusy(true);
    setErr(null);
    const type = COIN_TYPES[activeAsset];

    const tx = buildWithdrawTx({
      balanceManagerId: bm.id,
      amount: parseFloat(withdrawAmount),
      coinType: type,
      recipient: account.address,
    });

    sign(
      { transaction: tx },
      {
        onSuccess: () => {
          setWithdrawAmount('');
          bm.refetch();
        },
        onError: (e) => setErr(e.message ?? 'Withdrawal failed'),
        onSettled: () => setBusy(false),
      }
    );
  };

  return (
    <div className="min-h-screen pt-28 pb-8 px-4 max-w-[1200px] mx-auto relative z-10 font-mono text-xs">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-xl font-bold font-sans tracking-wider text-white uppercase mb-1">DeepBook Liquidity Provision</h1>
          <p className="text-xs text-white/40">Fund and manage your user BalanceManager shared reserves to trade CLOB books.</p>
        </div>

        {err && (
          <div className="p-3 rounded-lg border border-red-500/20 bg-red-500/5 text-red-400">
            {err}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: BalanceManager Status */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-white font-sans text-sm font-semibold mb-3">BalanceManager Status</h3>
              {!account ? (
                <p className="text-white/30">Connect wallet to check status</p>
              ) : bm.loading ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-4 bg-white/5 rounded" />
                  <div className="h-4 bg-white/5 rounded" />
                </div>
              ) : !bm.exists ? (
                <div className="space-y-4">
                  <p className="text-white/40 leading-relaxed font-sans">
                    You do not have a DeepBook BalanceManager shared object provisioned yet. Create one to begin providing liquidity.
                  </p>
                  <button
                    onClick={createManager}
                    disabled={busy}
                    className="w-full py-2.5 rounded-xl bg-[#ccff00] text-black font-bold font-sans hover:brightness-105 transition-all disabled:opacity-40"
                  >
                    {busy ? 'Creating...' : 'Provision BalanceManager'}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-[10px] text-white/30 uppercase">ID</p>
                    <p className="text-white/80 select-all font-semibold break-all text-[11px] tabular-nums">{bm.id}</p>
                  </div>
                  <div className="h-px bg-white/5" />
                  <div className="space-y-3">
                    <p className="text-[10px] text-white/30 uppercase">Liquid Reserves</p>
                    <div className="grid grid-cols-5 gap-2">
                      <div className="p-2 rounded bg-black/40 border border-white/5 text-center">
                        <p className="text-[9px] text-white/40 mb-1">SUI</p>
                        <p className="text-[#ccff00] font-semibold tabular-nums text-[10px]">{bm.balances.SUI?.toFixed(2) ?? '0.00'}</p>
                      </div>
                      <div className="p-2 rounded bg-black/40 border border-white/5 text-center">
                        <p className="text-[9px] text-white/40 mb-1">USDC</p>
                        <p className="text-[#ccff00] font-semibold tabular-nums text-[10px]">{bm.balances.USDC?.toFixed(2) ?? '0.00'}</p>
                      </div>
                      <div className="p-2 rounded bg-black/40 border border-white/5 text-center">
                        <p className="text-[9px] text-white/40 mb-1">DEEP</p>
                        <p className="text-[#ccff00] font-semibold tabular-nums text-[10px]">{bm.balances.DEEP?.toFixed(2) ?? '0.00'}</p>
                      </div>
                      <div className="p-2 rounded bg-black/40 border border-white/5 text-center">
                        <p className="text-[9px] text-white/40 mb-1">XORR</p>
                        <p className="text-[#ccff00] font-semibold tabular-nums text-[10px]">{bm.balances.XORR?.toFixed(2) ?? '0.00'}</p>
                      </div>
                      <div className="p-2 rounded bg-black/40 border border-white/5 text-center">
                        <p className="text-[9px] text-white/40 mb-1">USDO</p>
                        <p className="text-[#ccff00] font-semibold tabular-nums text-[10px]">{bm.balances.USDO?.toFixed(2) ?? '0.00'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Deposits */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-white font-sans text-sm font-semibold mb-3">Deposit Asset</h3>
              <div className="flex gap-2 mb-4 bg-black/40 p-1 rounded-lg">
                {(['SUI', 'USDC', 'DEEP', 'XORR', 'USDO'] as const).map((asset) => (
                  <button
                    key={asset}
                    onClick={() => setActiveAsset(asset)}
                    className={`flex-1 py-1.5 rounded-md font-mono text-xs transition-all ${
                      activeAsset === asset ? 'bg-[#ccff00] text-black font-semibold' : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    {asset}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-[10px] text-white/30 uppercase font-bold">Deposit Amount</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-black/40 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm font-mono text-white placeholder-white/[0.15] focus:border-[#ccff00]/40 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              onClick={deposit}
              disabled={!account || !bm.exists || busy || !depositAmount}
              className="w-full py-2.5 rounded-xl bg-[#ccff00] text-black font-bold font-sans hover:brightness-105 transition-all disabled:opacity-30"
            >
              {busy ? 'Depositing...' : `Deposit ${activeAsset}`}
            </button>
          </div>

          {/* Card 3: Withdrawals */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-white font-sans text-sm font-semibold mb-3">Withdraw Asset</h3>
              <div className="flex gap-2 mb-4 bg-black/40 p-1 rounded-lg">
                {(['SUI', 'USDC', 'DEEP', 'XORR', 'USDO'] as const).map((asset) => (
                  <button
                    key={asset}
                    onClick={() => setActiveAsset(asset)}
                    className={`flex-1 py-1.5 rounded-md font-mono text-xs transition-all ${
                      activeAsset === asset ? 'bg-[#ccff00] text-black font-semibold' : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    {asset}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-[10px] text-white/30 uppercase font-bold">Withdraw Amount</label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-black/40 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm font-mono text-white placeholder-white/[0.15] focus:border-[#ccff00]/40 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              onClick={withdraw}
              disabled={!account || !bm.exists || busy || !withdrawAmount}
              className="w-full py-2.5 rounded-xl bg-red-500 text-white font-bold font-sans hover:brightness-105 transition-all disabled:opacity-30"
            >
              {busy ? 'Withdrawing...' : `Withdraw ${activeAsset}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
