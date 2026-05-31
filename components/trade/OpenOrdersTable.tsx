'use client';
import { useOpenOrders, buildCancelOrderTx } from '@/lib/deepbook/hooks';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { DEEPBOOK_POOLS, DEEPBOOK_CONFIG } from '@/lib/deepbook/client';

export function OpenOrdersTable({ poolId = DEEPBOOK_POOLS.SUI_USDC }: { poolId?: string }) {
  const { orders, loading } = useOpenOrders(poolId);
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const cancelOrder = (orderId: string) => {
    const tx = buildCancelOrderTx({
      poolId,
      orderId,
      balanceManagerId: DEEPBOOK_CONFIG.BALANCE_MANAGER,
    });
    signAndExecute({ transaction: tx });
  };

  if (loading) return <div className="h-20 animate-pulse bg-white/5 rounded-xl" />;

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="text-white/30 border-b border-white/10 text-left">
            <th className="py-2 px-3">Side</th>
            <th className="text-right py-2 px-3">Price</th>
            <th className="text-right py-2 px-3">Size</th>
            <th className="text-right py-2 px-3">Filled</th>
            <th className="text-right py-2 px-3">Status</th>
            <th className="py-2 px-3" />
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center py-6 text-white/20">No open orders</td>
            </tr>
          )}
          {orders.map((order) => (
            <tr key={order.orderId} className="border-b border-white/5 hover:bg-white/5">
              <td className={`py-2 px-3 font-semibold ${order.side === 'bid' ? 'text-[#ccff00]' : 'text-red-400'}`}>
                {order.side === 'bid' ? 'BUY' : 'SELL'}
              </td>
              <td className="text-right py-2 px-3 text-white/80">{order.price.toFixed(4)}</td>
              <td className="text-right py-2 px-3 text-white/80">{order.originalQuantity.toFixed(4)}</td>
              <td className="text-right py-2 px-3 text-white/50">{order.filledQuantity.toFixed(4)}</td>
              <td className="text-right py-2 px-3">
                <span className="px-2 py-0.5 rounded-full bg-[#ccff00]/10 text-[#ccff00] text-[10px]">
                  {order.status}
                </span>
              </td>
              <td className="py-2 px-3 text-right">
                <button
                  onClick={() => cancelOrder(order.orderId)}
                  className="text-red-400 hover:text-red-300 text-[10px] underline cursor-pointer"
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
