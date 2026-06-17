// lib/deepbook/config.ts

export const DEEPBOOK_ENV = 'testnet' as const; // change to 'testnet' for dev

// ── Pool Object IDs (Sui testnet DeepBook V3 pools, mutable for local sandbox) ──────────────────────────
export const POOLS = {
  SUI_USDC:  '0x4405b50d791fd3346754e8171aaab6bc2ed26c2c46efdd033c14b30ae507ac33',
  DEEP_SUI:  '0xb663828d6217467c8a1838a03793da896cbe745b150ebd57d82f814ca579fc22',
  DEEP_USDC: '0xf948981b806057580f91622417534f491da5f61aeaf0a7595de6a6e58c8e81ee',
  XORR_USDO: '0x080c3f29161061f18910ca04f3ede0a276a65caf36ed20e51bce4742485c309c',
};

export function initializeSandboxPools(manifest: any) {
  if (manifest && manifest.pools) {
    if (manifest.pools.SUI_USDC?.poolId) {
      (POOLS as any).SUI_USDC = manifest.pools.SUI_USDC.poolId;
    }
    if (manifest.pools.DEEP_SUI?.poolId) {
      (POOLS as any).DEEP_SUI = manifest.pools.DEEP_SUI.poolId;
    }
  }
  if (manifest && manifest.packages) {
    if (manifest.packages.token?.packageId) {
      (COIN_TYPES as any).DEEP = manifest.packages.token.packageId + '::deep::DEEP';
    }
    if (manifest.packages.usdc?.packageId) {
      (COIN_TYPES as any).USDC = manifest.packages.usdc.packageId + '::usdc::USDC';
    }
  }
}

export type PoolKey = keyof typeof POOLS;

// ── DeepBook Shared Objects ───────────────────────────────────────────────────
export const DEEPBOOK_OBJECTS = {
  REGISTRY:        '0xf002bab29d0b5b232b55c80c881c94edb6a06dc135405dc55c9c1f0448e200f2', // our newly created registry
  DEEP_TREASURY:   '0x032abf8948dda67a271bcc18e776dbbcfb0d58c8d288a700ff0d5521e57a1ffe',
  ADMIN_CAP:       '0x84df5d96a824b71fe2430d2394e5d14a5b63ff4f8c7e0f6cce5b7fcbb7977f11',
  CLOCK:           '0x0000000000000000000000000000000000000000000000000000000000000006',
} as const;

// ── Coin Types ────────────────────────────────────────────────────────────────
export const COIN_TYPES = {
  SUI:  '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI',
  USDC: '0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN',
  DEEP: '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946501::deep::DEEP',
  XORR: '0xcce58c073fe38e06bca69674792098501f5a6cddac197f2565d6300ac0158a4b::xorr::XORR',
  USDO: '0xcce58c073fe38e06bca69674792098501f5a6cddac197f2565d6300ac0158a4b::usdo::USDO',
};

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
