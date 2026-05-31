// lib/deepbook/config.ts

export const DEEPBOOK_ENV = 'mainnet' as const; // change to 'testnet' for dev

// ── Pool Object IDs (Sui mainnet DeepBook V3 pools) ──────────────────────────
export const POOLS = {
  SUI_USDC:  '0x4405b50d791fd3346754e8171aaab6bc2ed26c2c46efdd033c14b30ae507ac33',
  DEEP_SUI:  '0xb663828d6217467c8a1838a03793da896cbe745b150ebd57d82f814ca579fc22',
  DEEP_USDC: '0xf948981b806057580f91622417534f491da5f61aeaf0a7595de6a6e58c8e81ee',
} as const;

export type PoolKey = keyof typeof POOLS;

// ── DeepBook Shared Objects ───────────────────────────────────────────────────
export const DEEPBOOK_OBJECTS = {
  REGISTRY:        '0xaf16199a2dff736e9f07a845f23c5da6df6f756eddb631aed9d24a93efc42ef9',
  DEEP_TREASURY:   '0x032abf8948dda67a271bcc18e776dbbcfb0d58c8d288a700ff0d5521e57a1ffe',
  ADMIN_CAP:       '0x84df5d96a824b71fe2430d2394e5d14a5b63ff4f8c7e0f6cce5b7fcbb7977f11',
  CLOCK:           '0x0000000000000000000000000000000000000000000000000000000000000006',
} as const;

// ── Coin Types ────────────────────────────────────────────────────────────────
export const COIN_TYPES = {
  SUI:  '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI',
  USDC: '0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN',
  DEEP: '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946501::deep::DEEP',
} as const;

// ── Margin Manager (DeepBook Margin) ─────────────────────────────────────────
export const MARGIN = {
  MANAGER_ID:      '0x5fad6de3713a4abaad961f00f38c4943abcdef1234567890abcdef12345678', // placeholder MarginManager ID
  MAX_LEVERAGE:    10,
  LIQUIDATION_BPS: 500,     // 5% below maintenance margin triggers liquidation
  TAKER_FEE_BPS:   100,     // 1%
  MAKER_FEE_BPS:   50,      // 0.5%
} as const;

// ── Predict Manager (DeepBook Predict) ───────────────────────────────────────
export const PREDICT = {
  MANAGER_ID: '0x5fad6de3713a4abaad961f00f38c4943abcdef1234567890abcdef12345678abc', // placeholder PredictManager ID
} as const;

// ── Balance Manager (per-user, created on first deposit) ─────────────────────
// This is fetched dynamically from the user's wallet, not hardcoded.
// Use getOrCreateBalanceManager() from lib/deepbook/balance-manager.ts
