// components/deepbook/OrderBook.tsx
'use client';
import { useOrderBook } from '@/lib/deepbook/hooks/useOrderBook';

interface Props {
  poolId: string;
  compact?: boolean;
}

export function OrderBook({ poolId, compact = false }: Props) {
  const { book, loading } = useOrderBook(poolId, compact ? 8 : 16);

  if (loading) return (
    <div className="space-y-1 p-3">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="h-5 rounded bg-white/5 animate-pulse" style={{ opacity: 1 - i * 0.06 }} />
      ))}
    </div>
  );

  if (!book) return (
    <div className="flex items-center justify-center h-full text-white/20 text-sm font-mono">
      No data
    </div>
  );

  const rows = compact ? 8 : 16;

  return (
    <div className="flex flex-col h-full text-xs font-mono select-none">
      {/* Column headers */}
      <div className="grid grid-cols-3 px-3 py-2 text-white/30 border-b border-white/[0.06] text-[10px] uppercase tracking-wider">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Total</span>
      </div>

      {/* Asks (reverse order — lowest ask at bottom) */}
      <div className="flex flex-col-reverse flex-1 overflow-hidden">
        {book.asks.slice(0, rows).map((level, i) => (
          <div key={i} className="relative grid grid-cols-3 px-3 py-[3.5px] group">
            <div
              className="absolute inset-y-0 right-0 bg-red-500/[0.08] group-hover:bg-red-500/[0.14] transition-colors"
              style={{ width: `${level.depth}%` }}
            />
            <span className="relative text-red-400 tabular-nums">{level.price.toFixed(4)}</span>
            <span className="relative text-right text-white/60 tabular-nums">{level.quantity.toFixed(3)}</span>
            <span className="relative text-right text-white/30 tabular-nums">{level.cumulative.toFixed(2)}</span>
          </div>
        ))}
      </div>

      {/* Spread bar */}
      <div className="flex items-center justify-between px-3 py-2 border-y border-white/[0.06] bg-white/[0.02]">
        <span className="text-[#ccff00] font-semibold text-sm tabular-nums">{book.midPrice.toFixed(4)}</span>
        <span className="text-white/30 text-[10px]">
          Spread {book.spread.toFixed(4)} ({book.spreadPct.toFixed(3)}%)
        </span>
      </div>

      {/* Bids */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {book.bids.slice(0, rows).map((level, i) => (
          <div key={i} className="relative grid grid-cols-3 px-3 py-[3.5px] group">
            <div
              className="absolute inset-y-0 right-0 bg-[#ccff00]/[0.07] group-hover:bg-[#ccff00]/[0.12] transition-colors"
              style={{ width: `${level.depth}%` }}
            />
            <span className="relative text-[#ccff00] tabular-nums">{level.price.toFixed(4)}</span>
            <span className="relative text-right text-white/60 tabular-nums">{level.quantity.toFixed(3)}</span>
            <span className="relative text-right text-white/30 tabular-nums">{level.cumulative.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
