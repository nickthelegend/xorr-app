// components/deepbook/MarginPositionsTable.tsx
'use client';
import { useMarginAccount } from '@/lib/deepbook/hooks/useMarginAccount';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import { buildCloseMarginPositionTx } from '@/lib/deepbook/transactions';
import { MARGIN } from '@/lib/deepbook/config';

export function MarginPositionsTable() {
  const account = useCurrentAccount();
  const margin = useMarginAccount();
  const { mutate: sign } = useSignAndExecuteTransaction();

  const closePosition = (pos: any) => {
    sign({
      transaction: buildCloseMarginPositionTx({
        positionId: pos.positionId,
        marginManagerId: MARGIN.MANAGER_ID,
        poolId: pos.poolId,
      }),
    });
  };

  if (!account) return (
    <div className="flex items-center justify-center py-10 text-white/20 text-sm font-mono">
      Connect wallet to view positions
    </div>
  );

  if (margin.loading) return (
    <div className="space-y-2 p-4">
      {[1,2].map(i => <div key={i} className="h-14 rounded-xl bg-white/5 animate-pulse" />)}
    </div>
  );

  if (!margin.exists) return (
    <div className="flex flex-col items-center justify-center py-10 gap-3">
      <p className="text-white/20 text-sm font-mono">No margin account</p>
      <p className="text-white/10 text-xs font-mono">Open a position to create one automatically</p>
    </div>
  );

  return (
    <div className="w-full">
      {/* Account health banner */}
      <div className="flex items-center justify-between px-4 py-3 bg-white/[0.02] border border-white/[0.06] rounded-xl mb-4">
        <div className="flex items-center gap-6 text-xs font-mono">
          <div>
            <p className="text-white/30 text-[10px] mb-0.5">Collateral</p>
            <p className="text-white">{margin.totalCollateral.toFixed(4)} SUI</p>
          </div>
          <div>
            <p className="text-white/30 text-[10px] mb-0.5">Used Margin</p>
            <p className="text-white">{margin.usedMargin.toFixed(4)} SUI</p>
          </div>
          <div>
            <p className="text-white/30 text-[10px] mb-0.5">Free Margin</p>
            <p className="text-[#ccff00]">{margin.freeMargin.toFixed(4)} SUI</p>
          </div>
          <div>
            <p className="text-white/30 text-[10px] mb-0.5">Unrealized PnL</p>
            <p className={margin.totalPnl >= 0 ? 'text-[#ccff00]' : 'text-red-400'}>
              {margin.totalPnl >= 0 ? '+' : ''}{margin.totalPnl.toFixed(4)} SUI
            </p>
          </div>
        </div>
        {/* Health bar */}
        <div className="flex flex-col items-end gap-1">
          <span className="text-[10px] font-mono text-white/30">Account Health</span>
          <div className="w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                margin.accountHealth > 60 ? 'bg-[#ccff00]' : margin.accountHealth > 30 ? 'bg-yellow-400' : 'bg-red-500'
              }`}
              style={{ width: `${margin.accountHealth}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-white/50">{margin.accountHealth.toFixed(0)}%</span>
        </div>
      </div>

      {/* Positions table */}
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="text-white/25 text-[10px] uppercase tracking-wider border-b border-white/[0.06]">
            {['Side','Size','Entry','Mark','PnL','Liq. Price','Leverage','Health',''].map((h, i) => (
              <th key={i} className={`py-2 px-2 ${i > 0 ? 'text-right' : 'text-left'}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {margin.positions.length === 0 && (
            <tr><td colSpan={9} className="text-center py-8 text-white/20">No open positions</td></tr>
          )}
          {margin.positions.map((pos) => (
            <tr key={pos.positionId} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
              <td className={`py-2.5 px-2 font-bold ${pos.side === 'long' ? 'text-[#ccff00]' : 'text-red-400'}`}>
                {pos.side.toUpperCase()}
              </td>
              <td className="text-right py-2.5 px-2 text-white/80 tabular-nums">{pos.size.toFixed(3)}</td>
              <td className="text-right py-2.5 px-2 text-white/60 tabular-nums">{pos.entryPrice.toFixed(4)}</td>
              <td className="text-right py-2.5 px-2 text-white/80 tabular-nums">{pos.currentPrice.toFixed(4)}</td>
              <td className={`text-right py-2.5 px-2 tabular-nums font-semibold ${pos.pnl >= 0 ? 'text-[#ccff00]' : 'text-red-400'}`}>
                {pos.pnl >= 0 ? '+' : ''}{pos.pnl.toFixed(4)}
                <span className="text-[10px] ml-1 opacity-60">({pos.pnlPct.toFixed(1)}%)</span>
              </td>
              <td className="text-right py-2.5 px-2 text-red-400/80 tabular-nums">{pos.liquidationPrice.toFixed(4)}</td>
              <td className="text-right py-2.5 px-2 text-white/60">{pos.leverage}x</td>
              <td className="text-right py-2.5 px-2">
                <div className="flex items-center justify-end gap-1.5">
                  <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pos.healthFactor > 0.5 ? 'bg-[#ccff00]' : pos.healthFactor > 0.2 ? 'bg-yellow-400' : 'bg-red-500'}`}
                      style={{ width: `${Math.min(pos.healthFactor * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="text-right py-2.5 px-2">
                <button
                  onClick={() => closePosition(pos)}
                  className="text-red-400/60 hover:text-red-400 text-[10px] border border-red-500/20 hover:border-red-500/50 px-2 py-0.5 rounded transition-all"
                >
                  Close
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
