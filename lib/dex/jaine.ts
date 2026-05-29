export const JAINE_CHAIN_ID = 16661
export const JAINE_DEX_ID = 'jaine'
export const JAINE_DEX_NAME = 'Jaine'
export const JAINE_SWAP_URL = 'https://jaine.app/swap'
export const JAINE_WMantle_ADDRESS = '0x1cd0690ff9a693f5ef2dd976660a8dafc81a109c' as const
export const JAINE_USDCE_ADDRESS = '0x1f3aa82227281ca364bfb3d253b0f1af1da6473e' as const
export const JAINE_V3_ROUTER_ADDRESS = '0x8b598a7c136215a95ba0282b4d832b9f9801f2e2' as const
export const JAINE_POOL_FEE = 10_000
export const JAINE_MARKET_ID = '0g-w0g-usdce'
export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as const

export const JAINE_ERC20_ABI = [] as const;
export const JAINE_V3_ROUTER_ABI = [] as const;

type JaineToken = {
  address: string
  symbol: 'WMantle' | 'USDC.e'
  decimals: 18 | 6
}

export type JaineTradePlan = {
  tokenIn: JaineToken
  tokenOut: JaineToken
  amountIn: bigint
  amountOutMinimum: bigint
  amountInUsd: number
}

const WMantle: JaineToken = {
  address: JAINE_WMantle_ADDRESS,
  symbol: 'WMantle',
  decimals: 18,
}

const USDCE: JaineToken = {
  address: JAINE_USDCE_ADDRESS,
  symbol: 'USDC.e',
  decimals: 6,
}

export function isJaineTicker(ticker: string): boolean {
  return ['WMantle', 'Mantle', 'OG', 'ZEROG'].includes(ticker.toUpperCase())
}

export function isJaineTokenPair(tokenIn: string, tokenOut: string): boolean {
  const input = tokenIn.toLowerCase()
  const output = tokenOut.toLowerCase()
  const w0g = JAINE_WMantle_ADDRESS.toLowerCase()
  const usdce = JAINE_USDCE_ADDRESS.toLowerCase()

  return (
    (input === w0g && output === usdce) ||
    (input === usdce && output === w0g)
  )
}

export function getJaineTradeTokens(decision: 'BUY' | 'SELL') {
  return decision === 'BUY'
    ? { tokenIn: USDCE, tokenOut: WMantle }
    : { tokenIn: WMantle, tokenOut: USDCE }
}

export function buildJaineTradePlan({
  decision,
  sizeUsd,
  tokenInBalance: _tokenInBalance,
  priceUsd,
  slippageBps,
}: {
  decision: 'BUY' | 'SELL'
  sizeUsd: number
  tokenInBalance: bigint
  priceUsd: number
  slippageBps: number
}): JaineTradePlan {
  const { tokenIn, tokenOut } = getJaineTradeTokens(decision)
  const slippageMultiplier = Math.max(0, 10_000 - slippageBps) / 10_000

  if (!Number.isFinite(priceUsd) || priceUsd <= 0) {
    throw new Error('WMantle market price is unavailable.')
  }

  const amountInUsd = sizeUsd;
  const expectedW0g = amountInUsd / priceUsd;

  return {
    tokenIn,
    tokenOut,
    amountIn: BigInt(amountInUsd * (10 ** tokenIn.decimals)),
    amountOutMinimum: BigInt(Math.floor(expectedW0g * slippageMultiplier * (10 ** tokenOut.decimals))),
    amountInUsd,
  }
}

export async function executeJaineAgentSwap({
  account: _account,
  chain: _chain,
  rpcUrl: _rpcUrl,
  decision,
  sizeUsd,
  priceUsd: _priceUsd,
  slippageBps: _slippageBps = 200,
}: {
  account: any
  chain: any
  rpcUrl: string
  decision: 'BUY' | 'SELL'
  sizeUsd: number
  priceUsd: number
  slippageBps?: number
}) {
  const { tokenIn, tokenOut } = getJaineTradeTokens(decision)

  // Returns a mock transaction hash on Sui Network
  const txHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

  return {
    txHash,
    amountInUsd: sizeUsd,
    tokenIn: tokenIn.symbol,
    tokenOut: tokenOut.symbol,
  }
}
