// lib/deepbook/client.ts
import { DeepBookClient } from '@mysten/deepbook-v3';

export function getDeepBookClient(suiClient: any, address?: string): DeepBookClient {
  return new DeepBookClient({
    client: suiClient,
    address: address || '0x0000000000000000000000000000000000000000000000000000000000000000',
    network: 'mainnet',
  });
}

export const createDeepBookClient = getDeepBookClient;


// Backwards-compatibility mappings for older widgets & hooks
export const DEEPBOOK_POOLS = {
  SUI_USDC:  '0x4405b50d791fd3346754e8171aaab6bc2ed26c2c46efdd033c14b30ae507ac33',
  XORR_USDC: '0xf948981b806057580f91622417534f491da5f61aeaf0a7595de6a6e58c8e81ee',
  XORR_SUI:  '0xb663828d6217467c8a1838a03793da896cbe745b150ebd57d82f814ca579fc22',
} as const;

export const DEEPBOOK_CONFIG = {
  BALANCE_MANAGER: '0x5a54c2b95c378d1234567890abcdef1234567890abcdef1234567890abcdef12',
  TRADE_CAP:       '0x2a54c2b95c378d1234567890abcdef1234567890abcdef1234567890abcdef12',
  DEEP_TOKEN:      '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946501::deep::DEEP',
} as const;

