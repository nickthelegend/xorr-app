export type Address = string;

export interface TokenInfo {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  logoUrl?: string;
  coingeckoId?: string;
}

export interface DexRouter {
  /** Stable identifier used in code, e.g. "traderjoe" | "pangolin" | "traderjoe_v2" */
  id: string;
  /** Human-readable label shown in the UI */
  name: string;
  type: 'uniswapV2' | 'traderJoeV2' | 'custom';
  routerAddress: string;
  /** Required for traderJoeV2 — the LBQuoter contract */
  quoterAddress?: string;
}

export interface ChainConfig {
  /** Simple chain object (id, name, nativeCurrency) */
  chain: {
    id: number;
    name: string;
    nativeCurrency?: {
      name: string;
      symbol: string;
      decimals: number;
    };
    rpcUrls?: any;
    blockExplorers?: any;
    testnet?: boolean;
  };
  /** Wrapped native token address */
  nativeWrapped: string;
  /** Intermediate hop addresses for multi-hop routing */
  hubTokens: string[];
  /** Block explorer base URL, no trailing slash */
  explorerUrl: string;
  /** Path segment for transaction links, e.g. "/tx/" */
  explorerTxPath: string;
  /** Path segment for address links, e.g. "/address/" */
  explorerAddressPath: string;
  /** All DEXes available on this chain, ordered by preference */
  dexRouters: DexRouter[];
  /** Per-chain token list; keys are the canonical symbol used by the app */
  tokens: Record<string, TokenInfo>;
  /** Xorr deployed pools contract */
  xorrPools?: string;
  /** Xorr deployed router contract */
  xorrRouter?: string;
}
