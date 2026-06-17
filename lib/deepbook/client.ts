// lib/deepbook/client.ts
import { DeepBookClient } from '@mysten/deepbook-v3';

export function getDeepBookClient(suiClient: any, address?: string): DeepBookClient {
  const isLocal = suiClient.connection?.url?.includes('127.0.0.1') || suiClient.connection?.url?.includes('localhost');
  return new DeepBookClient({
    client: suiClient,
    address: address || '0x0000000000000000000000000000000000000000000000000000000000000000',
    network: isLocal ? 'localnet' as any : 'testnet',
  });
}

export const createDeepBookClient = getDeepBookClient;


// Backwards-compatibility mappings for older widgets & hooks (mutable to allow sandbox override)
export const DEEPBOOK_POOLS = {
  SUI_USDC:  '0x4405b50d791fd3346754e8171aaab6bc2ed26c2c46efdd033c14b30ae507ac33',
  XORR_USDC: '0xf948981b806057580f91622417534f491da5f61aeaf0a7595de6a6e58c8e81ee',
  XORR_SUI:  '0xb663828d6217467c8a1838a03793da896cbe745b150ebd57d82f814ca579fc22',
  XORR_USDO: '0x080c3f29161061f18910ca04f3ede0a276a65caf36ed20e51bce4742485c309c',
};

export function initializeSandboxPools(manifest: any) {
  if (manifest && manifest.pools) {
    if (manifest.pools.SUI_USDC?.poolId) {
      (DEEPBOOK_POOLS as any).SUI_USDC = manifest.pools.SUI_USDC.poolId;
    }
    if (manifest.pools.DEEP_SUI?.poolId) {
      (DEEPBOOK_POOLS as any).XORR_SUI = manifest.pools.DEEP_SUI.poolId;
    }
  }
  if (manifest && manifest.packages && manifest.packages.token) {
    const tokenId = manifest.packages.token.packageId + '::deep::DEEP';
    (DEEPBOOK_CONFIG as any).DEEP_TOKEN = tokenId;
  }
}

export const DEEPBOOK_CONFIG = {
  BALANCE_MANAGER: '0x5a54c2b95c378d1234567890abcdef1234567890abcdef1234567890abcdef12',
  TRADE_CAP:       '0x2a54c2b95c378d1234567890abcdef1234567890abcdef1234567890abcdef12',
  DEEP_TOKEN:      '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946501::deep::DEEP',
};

