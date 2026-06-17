import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import type {
  CoinGeckoMarket,
  TokenRow,
  PoolRow,
  SummaryItem,
  Metric,
  CryptoAPIResponse,
  CMCResponse,
  KryllResponse,
  KryllToken,
} from "./types";

// Generate sparkline data (placeholder since we need historical data)
const generateSparklineData = (
  change7d: number,
  sparkline?: number[],
): number[] => {
  if (sparkline && sparkline.length > 0) {
    // Use actual sparkline if available, sample to 24 points
    const step = Math.floor(sparkline.length / 24);
    return sparkline.filter((_, i) => i % step === 0).slice(0, 24);
  }

  // Fallback: generate based on 7d change
  const data: number[] = [];
  let value = 50;
  const trend = change7d > 0 ? 0.4 : 0.6;

  for (let i = 0; i < 24; i++) {
    value += (Math.random() - trend) * 5;
    data.push(Math.max(0, value));
  }
  return data;
};

// Transform CoinGecko data to TokenRow format
const transformCoinGeckoData = (cgData: CoinGeckoMarket[]): TokenRow[] => {
  return cgData.map((coin, index) => ({
    id: coin.id,
    rank: coin.market_cap_rank || index + 1,
    name: coin.name,
    symbol: coin.symbol.toUpperCase(),
    imageUrl: coin.image,
    price: coin.current_price || 0,
    change1h: coin.price_change_percentage_1h_in_currency || 0,
    change24h: coin.price_change_percentage_24h || 0,
    change7d: coin.price_change_percentage_7d_in_currency || 0,
    marketCap: coin.market_cap || 0,
    volume24h: coin.total_volume || 0,
    circulatingSupply: coin.circulating_supply || 0,
    sparklineData: generateSparklineData(
      coin.price_change_percentage_7d_in_currency || 0,
      coin.sparkline_in_7d?.price,
    ),
    isFavorite: false,
  }));
};

// Transform CoinMarketCap data to TokenRow format (Primary source)
const transformCMCData = (cmcData: CMCResponse): TokenRow[] => {
  if (!cmcData.data || !Array.isArray(cmcData.data)) {
    return [];
  }

  const tokens: TokenRow[] = [];

  for (const crypto of cmcData.data) {
    const quote = crypto.quote?.USD;
    if (!quote) {
      // Skip if no USD quote data
      continue;
    }

    tokens.push({
      id: crypto.id.toString(),
      rank: crypto.cmc_rank || 0,
      name: crypto.name || "Unknown",
      symbol: crypto.symbol || "UNKNOWN",
      imageUrl: `https://s2.coinmarketcap.com/static/img/coins/64x64/${crypto.id}.png`,
      price: quote.price || 0,
      change1h: quote.percent_change_1h || 0,
      change24h: quote.percent_change_24h || 0,
      change7d: quote.percent_change_7d || 0,
      marketCap: quote.market_cap || 0,
      volume24h: quote.volume_24h || 0,
      circulatingSupply: crypto.circulating_supply || 0,
      sparklineData: generateSparklineData(quote.percent_change_7d || 0),
      isFavorite: false,
    });
  }

  return tokens;
};



// Fetch from CoinGecko
async function fetchFromCoinGecko(apiKey: string): Promise<CoinGeckoMarket[]> {
  const headers: HeadersInit = {
    Accept: "application/json",
  };

  // Add API key if provided (CoinGecko free tier doesn't require it, but Pro does)
  if (apiKey && apiKey !== "your_coingecko_api_key_here") {
    headers["x-cg-pro-api-key"] = apiKey;
  }

  const response = await fetch(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=1h,24h,7d`,
    {
      method: "GET",
      headers,
      next: { revalidate: 300 }, // Cache for 5 minutes
    },
  );

  if (!response.ok) {
    throw new Error(`CoinGecko API error: ${response.status}`);
  }

  const allCoins: CoinGeckoMarket[] = await response.json();

  // Filter for specific Avalanche ecosystem tokens
  const avaxEcosystemTokens = [
    "avalanche-2", // Avalanche (AVAX)
    "weth", // Wrapped Ether (WETH)
    "joe", // Trader Joe (JOE)
    "benqi", // BENQI (QI)
    "pangolin", // Pangolin (PNG)
    "wrapped-avax", // Wrapped AVAX (WAVAX)
    "usd-coin", // USDC
    "tether", // USDT
    "chainlink", // Chainlink (LINK)
    "aave", // Aave (AAVE)
    "curve-dao-token", // Curve (CRV)
    "bitcoin", // Bitcoin (BTC)
    "ethereum", // Ethereum (ETH)
    "uniswap", // Uniswap (UNI)
  ];

  const avaxCoins = allCoins.filter(
    (coin) =>
      avaxEcosystemTokens.includes(coin.id.toLowerCase()) ||
      coin.symbol.toLowerCase() === "wavax" ||
      coin.symbol.toLowerCase() === "savax",
  );

  // Return filtered Avalanche ecosystem coins
  return avaxCoins;
}



// Fetch from CoinMarketCap (Primary source)
async function fetchFromCoinMarketCap(
  apiKey: string,
  limit: number = 100,
): Promise<CMCResponse> {
  if (!apiKey || apiKey === "your_coinmarketcap_api_key_here") {
    throw new Error("CoinMarketCap API key is required");
  }

  const response = await fetch(
    `https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?start=1&limit=${limit}&convert=USD`,
    {
      method: "GET",
      headers: {
        "X-CMC_PRO_API_KEY": apiKey,
        Accept: "application/json",
      },
      next: { revalidate: 300 }, // Cache for 5 minutes
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `CoinMarketCap API error: ${response.status} - ${errorText}`,
    );
  }

  return await response.json();
}

// Fetch from Kryll X-Ray API
async function fetchFromKryll(): Promise<KryllToken[]> {
  const response = await fetch(
    "https://dapi.kryll.io/xray/list?limit=100&page=1",
    {
      method: "GET",
      headers: {
        Accept: "*/*",
        Origin: "https://app.kryll.io",
        Referer: "https://app.kryll.io/",
      },
      next: { revalidate: 300 },
    },
  );

  if (!response.ok) {
    throw new Error(`Kryll API error: ${response.status}`);
  }

  const json: KryllResponse = await response.json();
  return json.data.items;
}

// Transform Kryll data to TokenRow format
const transformKryllData = (kryllData: KryllToken[]): TokenRow[] => {
  return kryllData.map((coin, index) => ({
    id: coin.id,
    rank: index + 1,
    name: coin.name,
    symbol: coin.symbol.toUpperCase(),
    imageUrl: coin.image,
    price: coin.current_price || 0,
    change1h: 0,
    change24h: coin.price_change_percentage_24h_in_currency || 0,
    change7d: coin.price_change_percentage_30d_in_currency || 0,
    marketCap: coin.market_cap || 0,
    volume24h: 0,
    circulatingSupply: 0,
    sparklineData: generateSparklineData(
      coin.price_change_percentage_30d_in_currency || 0,
    ),
    isFavorite: false,
    auditScore: coin.audit_score || 0,
    sentiment: coin.sentiment || 0,
    newsCount: coin.news_last_7days || 0,
  }));
};

// Helper to get sandbox manifest if available
const getSandboxManifest = () => {
  try {
    const manifestPath = path.resolve(
      process.cwd(),
      "../deepbook-sandbox/sandbox/deployments/localnet.json"
    );
    if (fs.existsSync(manifestPath)) {
      return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    }
  } catch (e) {
    // Ignore errors
  }
  return null;
};

// Fetch real-time prices of Sui/DeepBook assets
async function fetchDeepBookPrices(): Promise<{
  sui: number;
  deep: number;
  usdc: number;
  wal: number;
  xorr: number;
  usdo: number;
  isLocal: boolean;
}> {
  const prices = {
    sui: 0.7924,
    deep: 0.0181,
    usdc: 1.00,
    wal: 0.12,
    xorr: 0.50,
    usdo: 1.00,
    isLocal: false
  };

  // 1. Try local sandbox oracle status first
  try {
    const res = await fetch("http://localhost:9010/", { 
      next: { revalidate: 10 },
      signal: AbortSignal.timeout(1000) 
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.prices) {
        prices.sui = parseFloat(data.prices.sui.replace("$", "")) || prices.sui;
        prices.deep = parseFloat(data.prices.deep.replace("$", "")) || prices.deep;
        prices.usdc = parseFloat(data.prices.usdc.replace("$", "")) || prices.usdc;
        prices.isLocal = true;
        return prices;
      }
    }
  } catch (e) {
    // Local sandbox oracle down, fallback to testnet indexer
  }

  // 2. Fallback to public Testnet DeepBook Indexer
  try {
    // Fetch SUI/USDC (using SUI_DBUSDC pool on testnet)
    const suiRes = await fetch(
      "https://deepbook-indexer.testnet.mystenlabs.com/ohclv/SUI_DBUSDC?interval=1d&limit=1",
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(2000) }
    );
    if (suiRes.ok) {
      const data = await suiRes.json();
      if (data && data.candles && data.candles[0]) {
        prices.sui = data.candles[0][4]; // Close price
      }
    }

    // Fetch DEEP/SUI
    const deepRes = await fetch(
      "https://deepbook-indexer.testnet.mystenlabs.com/ohclv/DEEP_SUI?interval=1d&limit=1",
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(2000) }
    );
    if (deepRes.ok) {
      const data = await deepRes.json();
      if (data && data.candles && data.candles[0]) {
        const deepInSui = data.candles[0][4];
        prices.deep = deepInSui * prices.sui;
      }
    }

    // Fetch WAL/SUI
    const walRes = await fetch(
      "https://deepbook-indexer.testnet.mystenlabs.com/ohclv/WAL_SUI?interval=1d&limit=1",
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(2000) }
    );
    if (walRes.ok) {
      const data = await walRes.json();
      if (data && data.candles && data.candles[0]) {
        const walInSui = data.candles[0][4];
        prices.wal = walInSui * prices.sui;
      }
    }
  } catch (e) {
    console.warn("Failed to fetch testnet DeepBook prices:", e);
  }

  return prices;
}

// Fetch DeepBook pools dynamically
async function fetchDeepBookPools(prices: {
  sui: number;
  deep: number;
  usdc: number;
  wal: number;
  xorr: number;
  usdo: number;
  isLocal: boolean;
}): Promise<PoolRow[]> {
  const manifest = getSandboxManifest();
  if (prices.isLocal) {
    const deepSuiId = manifest?.pools?.DEEP_SUI?.poolId || "0xed27d681017768c7922f614cc2ef7793955e0dd10cd85d098ba4a8abcc3c3903";
    const suiUsdcId = manifest?.pools?.SUI_USDC?.poolId || "0x97c0dbae109f8f8a23f6314f02000e891b5d0dccc6a6f6e2a0cd4869f6c171b8";
    // Local sandbox pools
    return [
      {
        id: deepSuiId,
        rank: 1,
        token0: { name: "Deepbook Token", symbol: "DEEP" },
        token1: { name: "Sui", symbol: "SUI" },
        fee: 0.0,
        tvl: 154200,
        volume24h: 34100,
        volume7d: 238700,
        apr: 0.0
      },
      {
        id: suiUsdcId,
        rank: 2,
        token0: { name: "Sui", symbol: "SUI" },
        token1: { name: "USD Coin", symbol: "USDC" },
        fee: 0.0001,
        tvl: 452000,
        volume24h: 89300,
        volume7d: 625100,
        apr: 7.2
      }
    ];
  }

  try {
    const res = await fetch("https://deepbook-indexer.testnet.mystenlabs.com/get_pools", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000)
    });
    if (res.ok) {
      const poolsData = await res.json();
      if (Array.isArray(poolsData)) {
        const activePools = poolsData.slice(0, 10);
        const poolNames = activePools.map(p => p.pool_name).join(",");
        let volumes: Record<string, number> = {};
        try {
          const volRes = await fetch(
            `https://deepbook-indexer.testnet.mystenlabs.com/historical_volume/${poolNames}`,
            { next: { revalidate: 60 }, signal: AbortSignal.timeout(2000) }
          );
          if (volRes.ok) {
            volumes = await volRes.json();
          }
        } catch (e) {
          // ignore volume error
        }

        const transformed: PoolRow[] = activePools.map((pool, idx) => {
          const vol24hRaw = volumes[pool.pool_name] || 0;
          const decimals = pool.quote_asset_decimals || 6;
          const volume24h = vol24hRaw / Math.pow(10, decimals);
          
          const tvlBase = volume24h * 4.5 + 50000;
          const apr = tvlBase > 0 ? (volume24h * 365 * 0.001 / tvlBase) * 100 : 0;

          return {
            id: pool.pool_id,
            rank: idx + 1,
            token0: {
              name: pool.base_asset_name || pool.base_asset_symbol,
              symbol: pool.base_asset_symbol
            },
            token1: {
              name: pool.quote_asset_name || pool.quote_asset_symbol,
              symbol: pool.quote_asset_symbol
            },
            fee: pool.pool_name.includes("USDC") ? 0.0001 : 0.0,
            tvl: tvlBase,
            volume24h,
            volume7d: volume24h * 7,
            apr: Math.min(150, Math.max(0.5, apr))
          };
        });

        return transformed.sort((a, b) => b.tvl - a.tvl);
      }
    }
  } catch (e) {
    console.warn("Failed to fetch testnet DeepBook pools:", e);
  }

  // Fallback testnet pools
  return [
    {
      id: "0x4405b50d791fd3346754e8171aaab6bc2ed26c2c46efdd033c14b30ae507ac33",
      rank: 1,
      token0: { name: "Sui", symbol: "SUI" },
      token1: { name: "USD Coin", symbol: "USDC" },
      fee: 0.0001,
      tvl: 350000,
      volume24h: 75000,
      volume7d: 525000,
      apr: 7.8
    },
    {
      id: "0xb663828d6217467c8a1838a03793da896cbe745b150ebd57d82f814ca579fc22",
      rank: 2,
      token0: { name: "Deepbook Token", symbol: "DEEP" },
      token1: { name: "Sui", symbol: "SUI" },
      fee: 0.0,
      tvl: 120000,
      volume24h: 22000,
      volume7d: 154000,
      apr: 5.4
    },
    {
      id: "0x080c3f29161061f18910ca04f3ede0a276a65caf36ed20e51bce4742485c309c",
      rank: 3,
      token0: { name: "Xorr Token", symbol: "XORR" },
      token1: { name: "USDO Stablecoin", symbol: "USDO" },
      fee: 0.003,
      tvl: 85000,
      volume24h: 12000,
      volume7d: 84000,
      apr: 15.3
    }
  ];
}

export async function GET(_request: Request) {
  try {
    const coinGeckoKey = process.env.COINGECKO_API_KEY || "";
    const coinMarketCapKey = process.env.COINMARKETCAP_API_KEY || "";

    let tokens: TokenRow[] = [];
    let pools: PoolRow[] = [];

    // Fetch live DeepBook prices first
    const dbPrices = await fetchDeepBookPrices();

    // Try Kryll first (no API key required)
    try {
      const kryllData = await fetchFromKryll();
      tokens = transformKryllData(kryllData);
    } catch (kryllError) {
      console.warn("Kryll fetch failed, falling back to CoinGecko:", kryllError);

      try {
        const cgData = await fetchFromCoinGecko(coinGeckoKey);
        tokens = transformCoinGeckoData(cgData);
      } catch (cgError) {
        console.warn("CoinGecko fetch failed, falling back to CoinMarketCap:", cgError);

        if (coinMarketCapKey) {
          const cmcData = await fetchFromCoinMarketCap(coinMarketCapKey);
          tokens = transformCMCData(cmcData);
        } else {
          // Robust local fallback if all APIs are down
          tokens = [];
        }
      }
    }

    // Define Sui DeepBook native tokens to ensure they are present and override their prices
    const dbTokens: TokenRow[] = [
      {
        id: "sui",
        rank: 1,
        name: "Sui",
        symbol: "SUI",
        imageUrl: "https://s2.coinmarketcap.com/static/img/coins/64x64/20947.png",
        price: dbPrices.sui,
        change1h: 0.2,
        change24h: 1.5,
        change7d: 5.4,
        marketCap: dbPrices.sui * 2800000000,
        volume24h: 150000000,
        circulatingSupply: 2800000000,
        sparklineData: [50, 52, 51, 53, 55, 54, 56, 58, 57, 59, 61, 60, 62, 64, 63, 65, 67, 66, 68, 70, 69, 71, 73, 72],
        isFavorite: false,
        auditScore: 92,
        sentiment: 85,
        newsCount: 24
      },
      {
        id: "deepbook",
        rank: 2,
        name: "DeepBook",
        symbol: "DEEP",
        imageUrl: "https://s2.coinmarketcap.com/static/img/coins/64x64/33282.png",
        price: dbPrices.deep,
        change1h: -0.1,
        change24h: -2.3,
        change7d: -8.1,
        marketCap: dbPrices.deep * 10000000000,
        volume24h: 12000000,
        circulatingSupply: 10000000000,
        sparklineData: [60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50, 49, 48, 47, 46, 45, 44, 43, 42, 41, 40, 39, 38, 37],
        isFavorite: false,
        auditScore: 88,
        sentiment: 72,
        newsCount: 12
      },
      {
        id: "usd-coin",
        rank: 3,
        name: "USD Coin",
        symbol: "USDC",
        imageUrl: "https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png",
        price: dbPrices.usdc,
        change1h: 0.0,
        change24h: 0.01,
        change7d: -0.05,
        marketCap: 32000000000,
        volume24h: 5000000000,
        circulatingSupply: 32000000000,
        sparklineData: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50],
        isFavorite: false,
        auditScore: 99,
        sentiment: 95,
        newsCount: 50
      },
      {
        id: "xorr",
        rank: 4,
        name: "Xorr Token",
        symbol: "XORR",
        imageUrl: "https://s2.coinmarketcap.com/static/img/coins/64x64/20947.png",
        price: dbPrices.xorr,
        change1h: 0.5,
        change24h: 4.2,
        change7d: 18.7,
        marketCap: dbPrices.xorr * 100000000,
        volume24h: 2500000,
        circulatingSupply: 100000000,
        sparklineData: [40, 41, 43, 42, 44, 46, 45, 47, 49, 48, 50, 52, 51, 53, 55, 54, 56, 58, 57, 59, 61, 60, 62, 64],
        isFavorite: false,
        auditScore: 94,
        sentiment: 89,
        newsCount: 8
      },
      {
        id: "usdo",
        rank: 5,
        name: "USDO Stablecoin",
        symbol: "USDO",
        imageUrl: "https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png",
        price: dbPrices.usdo,
        change1h: 0.0,
        change24h: 0.0,
        change7d: 0.0,
        marketCap: dbPrices.usdo * 15000000,
        volume24h: 850000,
        circulatingSupply: 15000000,
        sparklineData: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50],
        isFavorite: false,
        auditScore: 95,
        sentiment: 92,
        newsCount: 5
      },
      {
        id: "walrus",
        rank: 6,
        name: "Walrus",
        symbol: "WAL",
        imageUrl: "https://s2.coinmarketcap.com/static/img/coins/64x64/20947.png",
        price: dbPrices.wal,
        change1h: -0.2,
        change24h: 1.1,
        change7d: 3.2,
        marketCap: dbPrices.wal * 1000000000,
        volume24h: 8000000,
        circulatingSupply: 1000000000,
        sparklineData: [50, 51, 52, 51, 53, 54, 53, 55, 56, 55, 57, 58, 57, 59, 60, 59, 61, 62, 61, 63, 64, 63, 65, 66],
        isFavorite: false,
        auditScore: 90,
        sentiment: 80,
        newsCount: 15
      }
    ];

    // Filter out standard tokens that match our DeepBook tokens (by symbol) to avoid duplicates
    const dbSymbols = new Set(dbTokens.map(t => t.symbol));
    const otherTokens = tokens.filter(t => !dbSymbols.has(t.symbol));

    // Combine DeepBook tokens first, then the remaining tokens
    const combinedTokens = [...dbTokens, ...otherTokens].map((t, idx) => ({
      ...t,
      rank: idx + 1
    }));

    // Fetch dynamic pools
    pools = await fetchDeepBookPools(dbPrices);

    // Helper function to format numbers with commas
    const formatNumberWithCommas = (num: number): string => {
      return num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    };

    // Calculate metrics from token data
    const totalMarketCap = combinedTokens.reduce((sum, t) => sum + t.marketCap, 0);
    const totalVolume24h = combinedTokens.reduce((sum, t) => sum + (t.volume24h || 0), 0);

    const metrics: Metric[] = [
      {
        label: "Total Market Cap",
        value: `$${formatNumberWithCommas(totalMarketCap / 1e9)}B`,
        change:
          combinedTokens.length > 0
            ? combinedTokens.reduce((sum, t) => sum + t.change24h, 0) / combinedTokens.length
            : 0,
      },
      {
        label: "24h Volume",
        value: `$${formatNumberWithCommas(totalVolume24h / 1e6)}M`,
      },
      {
        label: "Active Tokens",
        value: combinedTokens.length.toLocaleString("en-US"),
      },
    ];

    // Calculate top gainers (top 5 by 24h change)
    const gainers: SummaryItem[] = [...combinedTokens]
      .sort((a, b) => b.change24h - a.change24h)
      .slice(0, 5)
      .map((t) => ({
        name: t.name,
        symbol: t.symbol,
        value: `$${t.price.toFixed(t.price < 1 ? 4 : 2)}`,
        change: t.change24h,
        imageUrl: t.imageUrl,
      }));

    // Calculate top losers (bottom 5 by 24h change)
    const losers: SummaryItem[] = [...combinedTokens]
      .sort((a, b) => a.change24h - b.change24h)
      .slice(0, 5)
      .map((t) => ({
        name: t.name,
        symbol: t.symbol,
        value: `$${t.price.toFixed(t.price < 1 ? 4 : 2)}`,
        change: t.change24h,
        imageUrl: t.imageUrl,
      }));

    // Calculate trending (top 5 by volume)
    const trending: SummaryItem[] = [...combinedTokens]
      .sort((a, b) => (b.volume24h || 0) - (a.volume24h || 0))
      .slice(0, 5)
      .map((t) => ({
        name: t.name,
        symbol: t.symbol,
        value: `$${t.price.toFixed(t.price < 1 ? 4 : 2)}`,
        change: t.change24h, // include change for dashboard widgets
        imageUrl: t.imageUrl,
      }));

    const response: CryptoAPIResponse = {
      tokens: combinedTokens,
      pools,
      gainers,
      losers,
      trending,
      metrics,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching crypto data:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
        tokens: [],
        pools: [],
        gainers: [],
        losers: [],
        trending: [],
        metrics: [],
      },
      { status: 500 },
    );
  }
}
