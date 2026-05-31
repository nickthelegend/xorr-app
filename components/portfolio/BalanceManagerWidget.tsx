'use client';
import { useState } from 'react';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useBalanceManager, buildDepositTx, buildWithdrawTx } from '@/lib/deepbook/hooks';
import { DEEPBOOK_CONFIG } from '@/lib/deepbook/client';

const SUI_COIN_TYPE = '0x2::sui::SUI';

export function BalanceManagerWidget() {
  const account = useCurrentAccount();
  const bm = useBalanceManager();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [amount, setAmount] = useState('');
  const [coinObjectId, setCoinObjectId] = useState(''); // user pastes their coin object ID

  const handleAction = () => {
    if (!account || !amount) return;

    const tx =
      mode === 'deposit'
        ? buildDepositTx({
            balanceManagerId: DEEPBOOK_CONFIG.BALANCE_MANAGER,
            coinObjectId,
            coinType: SUI_COIN_TYPE,
          })
        : buildWithdrawTx({
            balanceManagerId: DEEPBOOK_CONFIG.BALANCE_MANAGER,
            amount: parseFloat(amount),
            coinType: SUI_COIN_TYPE,
            recipient: account.address,
          });

    signAndExecute({ transaction: tx });
  };

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex flex-col gap-4 font-mono text-xs">
      <h3 className="text-xs text-white/40 font-mono uppercase tracking-widest font-semibold">DeepBook Balance Manager</h3>

      {bm && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Base Balance', value: (bm.baseBalance / 1e9).toFixed(6) },
            { label: 'Quote Balance', value: (bm.quoteBalance / 1e9).toFixed(6) },
            { label: 'Locked Base', value: (bm.lockedBase / 1e9).toFixed(6) },
            { label: 'Locked Quote', value: (bm.lockedQuote / 1e9).toFixed(6) },
          ].map(({ label, value }) => (
            <div key={label} className="bg-black/30 rounded-lg p-3 border border-white/5">
              <p className="text-[10px] text-white/30 font-mono mb-1">{label}</p>
              <p className="text-sm font-mono text-white">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* TradeCap status */}
      <div className="flex items-center gap-2 text-xs font-mono">
        <span className={`w-2 h-2 rounded-full ${bm?.hasTradeCap ? 'bg-[#ccff00]' : 'bg-red-400'}`} />
        <span className="text-white/40">TradeCap: {bm?.hasTradeCap ? 'Active' : 'Not provisioned'}</span>
      </div>

      {/* Deposit / Withdraw toggle */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-black/40 rounded-lg">
        {(['deposit', 'withdraw'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`py-2 rounded-md text-xs font-mono transition-all cursor-pointer ${
              mode === m ? 'bg-[#ccff00] text-black font-semibold' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {m.toUpperCase()}
          </button>
        ))}
      </div>

      {mode === 'deposit' && (
        <div className="flex flex-col gap-1">
          <label className="text-white/40 text-[10px] font-mono">Coin Object ID</label>
          <input
            value={coinObjectId}
            onChange={(e) => setCoinObjectId(e.target.value)}
            placeholder="0x..."
            className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-white/20 focus:border-[#ccff00]/50 focus:outline-none"
          />
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label className="text-white/40 text-[10px] font-mono">Amount (SUI)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-white/20 focus:border-[#ccff00]/50 focus:outline-none"
        />
      </div>

      <button
        onClick={handleAction}
        disabled={!account || !amount}
        className="w-full py-2.5 rounded-xl bg-[#ccff00] text-black text-sm font-semibold disabled:opacity-40 hover:bg-[#d4ff33] transition-all cursor-pointer"
      >
        {mode === 'deposit' ? 'Deposit to DeepBook' : 'Withdraw from DeepBook'}
      </button>
    </div>
  );
}
