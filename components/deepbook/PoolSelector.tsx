// components/deepbook/PoolSelector.tsx
'use client';
import { POOLS, type PoolKey } from '@/lib/deepbook/config';

const POOL_LABELS: Record<PoolKey, { base: string; quote: string }> = {
  SUI_USDC:  { base: 'SUI',  quote: 'USDC' },
  DEEP_SUI:  { base: 'DEEP', quote: 'SUI'  },
  DEEP_USDC: { base: 'DEEP', quote: 'USDC' },
  XORR_USDO: { base: 'XORR', quote: 'USDO' },
};

interface Props {
  selected: PoolKey;
  onChange: (key: PoolKey) => void;
}

export function PoolSelector({ selected, onChange }: Props) {
  return (
    <div className="flex gap-1.5">
      {(Object.keys(POOLS) as PoolKey[]).map((key) => {
        const { base, quote } = POOL_LABELS[key];
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all border ${
              selected === key
                ? 'bg-[#ccff00]/10 border-[#ccff00]/40 text-[#ccff00]'
                : 'border-white/[0.06] text-white/40 hover:border-white/20 hover:text-white/70'
            }`}
          >
            {base}/{quote}
          </button>
        );
      })}
    </div>
  );
}
