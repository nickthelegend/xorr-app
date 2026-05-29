"use client";

import { useEffect, useState } from "react";
import { Activity, Droplets, ExternalLink, Layers, Plus } from "lucide-react";
import { usePoolDetails } from "@/hooks/use-pool-details";
import { DEFAULT_DEX_MARKET_ID } from "@/lib/dex/markets";
import { cn } from "@/lib/utils";
import type { DexMarket } from "@/lib/dex/types";

type MarketResponse = {
  market?: DexMarket;
};

interface PoolComparisonPanelProps {
  token0Symbol?: string;
  token1Symbol?: string;
}

const REFRESH_MS = 30_000;

function formatUsd(value: number) {
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function shortAddress(value: string) {
  if (!value || value.length < 10) return value;
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

function zeroGExplorerBase(chainId: number | null | undefined) {
  if (chainId === 16661) return "https://chainscan.0g.ai";
  if (chainId === 16602) return "https://chainscan-galileo.0g.ai";
  return null;
}

export function PoolComparisonPanel({ token0Symbol = "XORR", token1Symbol = "USDO" }: PoolComparisonPanelProps) {
  const [activeTab, setActiveTab] = useState<"jaine" | "omega">("jaine");
  const [jaineMarket, setJaineMarket] = useState<DexMarket | null>(null);
  const [isLoadingMarket, setIsLoadingMarket] = useState(true);
  const [marketError, setMarketError] = useState<string | null>(null);

  const poolsAddress = "0x892a4e223f022bc4e527c102c912a3ef84101sui_registry";
  const isXorrConfigured = true;

  const token0 = { symbol: token0Symbol, decimals: 9 };
  const token1 = { symbol: token1Symbol, decimals: 6 };

  const activePoolId = 1;
  const { poolInfo } = usePoolDetails(activePoolId, token0Symbol, token1Symbol);

  useEffect(() => {
    let disposed = false;
    const aborter = new AbortController();

    async function loadMarket() {
      try {
        const response = await fetch(
          `/api/dex/markets?id=${encodeURIComponent(DEFAULT_DEX_MARKET_ID)}`,
          { signal: aborter.signal },
        );
        if (!response.ok) throw new Error("Unable to load Jaine market");

        const payload = (await response.json()) as MarketResponse;
        if (!disposed) {
          setJaineMarket(payload.market ?? null);
          setMarketError(null);
        }
      } catch {
        if (!disposed && !aborter.signal.aborted) {
          setMarketError("Jaine market feed is temporarily unavailable.");
        }
      } finally {
        if (!disposed) setIsLoadingMarket(false);
      }
    }

    loadMarket();
    const timer = window.setInterval(loadMarket, REFRESH_MS);

    return () => {
      disposed = true;
      aborter.abort();
      window.clearInterval(timer);
    };
  }, []);

  const reserve0 = poolInfo ? parseFloat(poolInfo.reserve0) : 0;
  const reserve1 = poolInfo ? parseFloat(poolInfo.reserve1) : 0;
  const totalSupply = poolInfo ? parseFloat(poolInfo.totalSupply) : 0;
  const zeroGPoolExplorer =
    jaineMarket && zeroGExplorerBase(jaineMarket.chainId)
      ? `${zeroGExplorerBase(jaineMarket.chainId)}/address/${jaineMarket.poolAddress}`
      : null;

  return (
    <div className="glass-card rounded-2xl border border-border p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Pool Details</h3>
        </div>
        <span className="text-[11px] px-2 py-1 rounded-full border border-primary/30 text-primary">
          Sui
        </span>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-muted/50 rounded-xl p-1">
        <button
          onClick={() => setActiveTab("jaine")}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-sm font-medium transition-colors",
            activeTab === "jaine"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Activity className="w-3.5 h-3.5" />
          Jaine
        </button>
        <button
          onClick={() => setActiveTab("omega")}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-sm font-medium transition-colors",
            activeTab === "omega"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Droplets className="w-3.5 h-3.5" />
          Xorr
        </button>
      </div>

      {/* Jaine Tab */}
      {activeTab === "jaine" && (
        <div className="rounded-xl border border-border/70 bg-muted/25 p-4 space-y-3">
          {isLoadingMarket && !jaineMarket ? (
            <p className="text-sm text-muted-foreground">Loading Jaine pool data...</p>
          ) : jaineMarket ? (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pair</span>
                <span className="font-medium">{jaineMarket.pairLabel}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Price</span>
                <span className="font-medium">{formatUsd(jaineMarket.priceUsd)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Liquidity</span>
                <span className="font-medium">{formatUsd(jaineMarket.liquidityUsd)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">24h Volume</span>
                <span className="font-medium">{formatUsd(jaineMarket.volume24hUsd)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">24h Trades</span>
                <span className="font-medium">{jaineMarket.transactions24h.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Execution Venue</span>
                <span className="font-medium">{jaineMarket.executionVenue}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pool</span>
                {zeroGPoolExplorer ? (
                  <a
                    href={zeroGPoolExplorer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    {shortAddress(jaineMarket.poolAddress)}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="font-mono">{shortAddress(jaineMarket.poolAddress)}</span>
                )}
              </div>
              <a
                href="https://jaine.app/pools"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border border-primary/30 text-xs text-primary hover:bg-primary/10 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Provide LP on Jaine
                <ExternalLink className="w-3 h-3" />
              </a>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{marketError ?? "No Jaine pool data yet."}</p>
          )}
        </div>
      )}

      {/* Xorr Tab */}
      {activeTab === "omega" && (
        <div className="rounded-xl border border-border/70 bg-muted/25 p-4 space-y-3">
          {!isXorrConfigured ? (
            <p className="text-sm text-muted-foreground">
              Xorr pool contract is not deployed on this network yet.
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pair</span>
                <span className="font-medium">
                  {token0.symbol}/{token1.symbol}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pool ID</span>
                <span className="font-mono">#{activePoolId}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Reserve ({token0.symbol})</span>
                <span className="font-medium">{reserve0.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Reserve ({token1.symbol})</span>
                <span className="font-medium">{reserve1.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">LP Supply</span>
                <span className="font-medium">{totalSupply.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pools Contract</span>
                <a
                  href={`https://suiscan.xyz/mainnet/object/${poolsAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  <span className="font-mono">{shortAddress(poolsAddress)}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Layers className="w-3.5 h-3.5" />
        <span>Refreshes every {REFRESH_MS / 1000}s while chart panel is open.</span>
      </div>
    </div>
  );
}
