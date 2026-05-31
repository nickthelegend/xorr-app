'use client';
import { Handle, Position } from 'reactflow';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import { buildMarketOrderTx } from '@/lib/deepbook/hooks';
import { DEEPBOOK_POOLS, DEEPBOOK_CONFIG } from '@/lib/deepbook/client';

interface SwapNodeData {
  poolId?: string;
  side?: 'bid' | 'ask';
  quantity?: number;
  label?: string;
}

export function SwapNode({ data }: { data: SwapNodeData }) {
  const account = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const executeSwap = () => {
    if (!account) return;

    const tx = buildMarketOrderTx({
      poolId: data.poolId ?? DEEPBOOK_POOLS.SUI_USDC,
      side: data.side ?? 'bid',
      quantity: data.quantity ?? 1,
      balanceManagerId: DEEPBOOK_CONFIG.BALANCE_MANAGER,
      clientOrderId: Date.now(),
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: (result) => {
          console.log('[SwapNode] DeepBook PTB executed:', result.digest);
        },
      }
    );
  };

  return (
    <div
      className="px-4 py-3 rounded-xl border border-[#ccff00]/30 bg-[#ccff00]/5 min-w-[160px]"
      onDoubleClick={executeSwap}
    >
      <Handle type="target" position={Position.Left} className="!bg-[#ccff00]" />
      <div className="flex flex-col gap-1">
        <span className="text-[10px] text-[#ccff00]/60 font-mono uppercase">DeepBook Swap</span>
        <span className="text-sm text-white font-medium">{data.label ?? 'Market Order'}</span>
        <span className="text-[10px] text-white/30 font-mono">
          {data.side?.toUpperCase() ?? 'BID'} {data.quantity ?? '?'} @ Market
        </span>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-[#ccff00]" />
    </div>
  );
}
