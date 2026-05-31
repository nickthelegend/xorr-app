import { SuiJsonRpcClient as SuiClient } from '@mysten/sui/jsonRpc';
import { DeepBookClient } from '@mysten/deepbook-v3';

// ── Real testnet RPC ─────────────────────────────────────────────────────────
export const TESTNET_RPC = 'https://fullnode.testnet.sui.io:443';
export const suiClient   = new SuiClient({ url: TESTNET_RPC, network: 'testnet' });

// ── Xorr deployed addresses (from project_audit_report.md) ──────────────────
export const XORR_PACKAGE = '0xcce58c073fe38e06bca69674792098501f5a6cddac197f2565d6300ac0158a4b';
export const XORR_REGISTRY = '0xf002bab29d0b5b232b55c80c881c94edb6a06dc135405dc55c9c1f0448e200f2';
export const XORR_POOL     = '0x080c3f29161061f18910ca04f3ede0a276a65caf36ed20e51bce4742485c309c';

// ── Coin types ────────────────────────────────────────────────────────────────
export const COIN = {
  SUI:  '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI',
  XORR: `${XORR_PACKAGE}::xorr::XORR`,
  USDO: `${XORR_PACKAGE}::usdo::USDO`,
} as const;

// ── DeepBook testnet pool IDs (read from config.ts / SDK docs) ────────────────
export const DB_POOL = {
  SUI_USDC:  '0x4405b50d791fd3346754e8171aaab6bc2ed26c2c46efdd033c14b30ae507ac33',
  DEEP_SUI:  '0xb663828d6217467c8a1838a03793da896cbe745b150ebd57d82f814ca579fc22',
  DEEP_USDC: '0xf948981b806057580f91622417534f491da5f61aeaf0a7595de6a6e58c8e81ee',
  XORR_USDO: XORR_POOL,
} as const;

// ── DeepBook shared objects (fill from skills docs) ──────────────────────────
export const DB_OBJECTS = {
  REGISTRY:      XORR_REGISTRY,
  DEEP_TREASURY: '0x032abf8948dda67a271bcc18e776dbbcfb0d58c8d288a700ff0d5521e57a1ffe',
  CLOCK:         '0x0000000000000000000000000000000000000000000000000000000000000006',
} as const;

// ── Deployer address (read-only tests only, no signing) ──────────────────────
export const DEPLOYER = '0x68f143268ca57e0b2e9b179f5c783dd5eee634f201535b9b3e26632e81584026';

// ── DeepBook client factory ───────────────────────────────────────────────────
export function makeDeepBookClient(address?: string): DeepBookClient {
  return new DeepBookClient({
    client: suiClient,
    network: 'testnet',
    address: address || '0x0000000000000000000000000000000000000000000000000000000000000000',
  });
}

// ── Assertion helpers ─────────────────────────────────────────────────────────
export function assertPositiveNumber(value: unknown, label: string): void {
  const n = Number(value);
  if (isNaN(n)) throw new Error(`${label}: expected a number, got ${typeof value}`);
  if (n < 0)    throw new Error(`${label}: expected non-negative, got ${n}`);
}

export function assertObjectId(id: unknown, label: string): void {
  if (typeof id !== 'string') throw new Error(`${label}: expected string, got ${typeof id}`);
  if (!id.startsWith('0x'))   throw new Error(`${label}: expected 0x-prefixed object ID, got "${id}"`);
  if (id.length < 10)         throw new Error(`${label}: object ID too short: "${id}"`);
}

export function assertArrayOfAtLeast(arr: unknown, min: number, label: string): void {
  if (!Array.isArray(arr)) throw new Error(`${label}: expected array, got ${typeof arr}`);
  if (arr.length < min)    throw new Error(`${label}: expected at least ${min} elements, got ${arr.length}`);
}
