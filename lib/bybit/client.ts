/**
 * Bybit API Client — Xorr Integration
 * Provides market data, funding rates, and order execution signals.
 * 
 * Docs: https://bybit-exchange.github.io/docs/v5/intro
 */

const BYBIT_BASE = 'https://api.bybit.com'

export async function getBybitTicker(symbol: string) {
  const res = await fetch(`${BYBIT_BASE}/v5/market/tickers?category=linear&symbol=${symbol}`)
  const data = await res.json()
  return data?.result?.list?.[0] ?? null
}

export async function getBybitFundingRate(symbol: string) {
  const res = await fetch(`${BYBIT_BASE}/v5/market/funding/history?category=linear&symbol=${symbol}&limit=1`)
  const data = await res.json()
  return data?.result?.list?.[0] ?? null
}

export async function getBybitKlines(symbol: string, interval = '60', limit = 200) {
  const res = await fetch(`${BYBIT_BASE}/v5/market/kline?category=linear&symbol=${symbol}&interval=${interval}&limit=${limit}`)
  const data = await res.json()
  return data?.result?.list ?? []
}

// Authenticated endpoints require HMAC signing — see .env.example for BYBIT_API_KEY
export async function getBybitAccountBalance() {
  // TODO: Implement HMAC-SHA256 signed request
  throw new Error('Authenticated Bybit requests require API key setup. See .env.example.')
}
