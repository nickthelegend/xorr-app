// components/deepbook/OpenOrdersTable.tsx
'use client';
import { useOpenOrders } from '@/lib/deepbook/hooks/useOpenOrders';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import { buildCancelOrderTx } from '@/lib/deepbook/transactions';
import { useBalanceManager } from '@/lib/deepbook/hooks/useBalanceManager';

export function OpenOrdersTable({ poolId }: { poolId: string }) {
  const { orders, loading, refetch } = useOpenOrders(poolId);
  const bm = useBalanceManager();
  const { mutate: sign } = useSignAndExecuteTransaction();
  const account = useCurrentAccount();

  const cancel = (orderId: string) => {
    if (!bm.id) return;
    sign(
      { transaction: buildCancelOrderTx({ poolId, orderId, balanceManagerId: bm.id }) },
      { onSuccess: () => refetch() }
    );
  };

  if (!account) return (
    <div className="flex items-center justify-center py-10 text-white/20 text-sm font-mono">
      Connect wallet to see orders
    </div>
  );

  if (loading) return (
    <div className="space-y-2 p-4">
      {[1,2,3].map(i => <div key={i} className="h-8 rounded-lg bg-white/5 animate-pulse" />)}
    </div>
  );

  return (
    <div className="w-full">
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="text-white/25 text-[10px] uppercase tracking-wider border-b border-white/[0.06]">
            {['Side','Price','Size','Filled','Status',''].map((h, i) => (
              <th key={i} className={`py-2 px-3 ${i > 0 ? 'text-right' : 'text-left'}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center py-8 text-white/20">No open orders</td>
            </tr>
          )}
          {orders.map((o) => (
            <tr key={o.orderId} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
              <td className={`py-2.5 px-3 font-semibold ${o.side === 'bid' ? 'text-[#ccff00]' : 'text-red-400'}`}>
                {o.side === 'bid' ? 'BUY' : 'SELL'}
              </td>
              <td className="text-right py-2.5 px-3 text-white/80 tabular-nums">{o.price.toFixed(4)}</td>
              <td className="text-right py-2.5 px-3 text-white/70 tabular-nums">{o.originalQty.toFixed(4)}</td>
              <td className="text-right py-2.5 px-3 text-white/40 tabular-nums">{o.filledQty.toFixed(4)}</td>
              <td className="text-right py-2.5 px-3">
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  o.status === 'partial'
                    ? 'bg-yellow-500/10 text-yellow-400'
                    : 'bg-[#ccff00]/10 text-[#ccff00]'
                }`}>
                  {o.status}
                </span>
              </td>
              <td className="text-right py-2.5 px-3">
                <button
                  onClick={() => cancel(o.orderId)}
                  className="text-red-400/60 hover:text-red-400 text-[10px] underline transition-colors"
                >
                  Cancel
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
