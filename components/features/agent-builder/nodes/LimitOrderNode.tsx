'use client';
import { Handle, Position } from 'reactflow';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import { buildLimitOrderTx } from '@/lib/deepbook/hooks';
import { DEEPBOOK_POOLS, DEEPBOOK_CONFIG } from '@/lib/deepbook/client';

interface LimitOrderNodeData {
  poolId?: string;
  side?: 'bid' | 'ask';
  price?: number;
  quantity?: number;
  label?: string;
}

export function LimitOrderNode({ data }: { data: LimitOrderNodeData }) {
  const account = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const executeLimitOrder = () => {
    if (!account) return;

    const tx = buildLimitOrderTx({
      poolId: data.poolId ?? DEEPBOOK_POOLS.SUI_USDC,
      side: data.side ?? 'bid',
      price: data.price ?? 1.0,
      quantity: data.quantity ?? 1,
      expireTimestamp: Date.now() + 86400000, // 24h expiry
      balanceManagerId: DEEPBOOK_CONFIG.BALANCE_MANAGER,
      clientOrderId: Date.now(),
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: (result) => {
          console.log('[LimitOrderNode] DeepBook PTB executed:', result.digest);
        },
      }
    );
  };

  return (
    <div
      className="px-4 py-3 rounded-xl border border-[#ccff00]/30 bg-[#ccff00]/5 min-w-[160px]"
      onDoubleClick={executeLimitOrder}
    >
      <Handle type="target" position={Position.Left} className="!bg-[#ccff00]" />
      <div className="flex flex-col gap-1">
        <span className="text-[10px] text-[#ccff00]/60 font-mono uppercase">DeepBook Limit Order</span>
        <span className="text-sm text-white font-medium">{data.label ?? 'Limit Order'}</span>
        <span className="text-[10px] text-white/30 font-mono">
          {data.side?.toUpperCase() ?? 'BID'} {data.quantity ?? '?'} @ {data.price ?? '?'} USDC
        </span>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-[#ccff00]" />
    </div>
  );
}
