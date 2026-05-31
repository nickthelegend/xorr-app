'use client';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import type { PredictMarket } from '@/lib/deepbook/types';

// PredictManager object ID
const PREDICT_MANAGER_ID = '0x1a54c2b95c378d1234567890abcdef1234567890abcdef1234567890abcdef12';

export function PredictMarketCard({ market }: { market: PredictMarket }) {
  const account = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const placePrediction = (outcome: 'yes' | 'no', amount: number) => {
    if (!account) return;
    const tx = new Transaction();

    tx.moveCall({
      target: `deepbook::predict::place_prediction`,
      arguments: [
        tx.object(PREDICT_MANAGER_ID),
        tx.pure.address(market.marketId),
        tx.pure.bool(outcome === 'yes'),
        tx.pure.u64(Math.round(amount * 1e9)),
        tx.object('0x6'), // clock
      ],
    });

    signAndExecute({ transaction: tx });
  };

  const timeLeft = Math.max(0, market.resolutionTime - Date.now());
  const hours = Math.floor(timeLeft / 3600000);

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-white font-medium leading-snug">{market.question}</p>
        <span className={`shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full ${
          market.status === 'open'
            ? 'bg-[#ccff00]/10 text-[#ccff00]'
            : 'bg-white/10 text-white/40'
        }`}>
          {market.status.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => placePrediction('yes', 1)}
          disabled={!account || market.status !== 'open'}
          className="py-3 rounded-xl bg-[#ccff00]/10 border border-[#ccff00]/20 text-[#ccff00] text-sm font-semibold hover:bg-[#ccff00]/20 disabled:opacity-40 transition-all"
        >
          YES {(market.yesPrice * 100).toFixed(0)}¢
        </button>
        <button
          onClick={() => placePrediction('no', 1)}
          disabled={!account || market.status !== 'open'}
          className="py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold hover:bg-red-500/20 disabled:opacity-40 transition-all"
        >
          NO {(market.noPrice * 100).toFixed(0)}¢
        </button>
      </div>

      <div className="flex justify-between text-[10px] font-mono text-white/30">
        <span>Vol: {market.totalVolume.toFixed(0)} USDC</span>
        <span>Resolves in {hours}h</span>
      </div>
    </div>
  );
}
