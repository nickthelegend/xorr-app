import { defineChain } from 'viem'
import type { ChainConfig } from '../types'
import type { Address } from 'viem'

export const mantle = defineChain({
  id: 5000,
  name: 'Mantle',
  nativeCurrency: { decimals: 18, name: 'MNT', symbol: 'MNT' },
  rpcUrls: {
    default: { http: ['https://rpc.mantle.xyz'] },
    public:  { http: ['https://rpc.mantle.xyz'] },
  },
  blockExplorers: {
    default: { name: 'MantleScan', url: 'https://mantlescan.xyz' },
  },
  testnet: false,
})

export const mantleTestnet = defineChain({
  id: 5003,
  name: 'Mantle Sepolia Testnet',
  nativeCurrency: { decimals: 18, name: 'MNT', symbol: 'MNT' },
  rpcUrls: {
    default: { http: ['https://rpc.sepolia.mantle.xyz'] },
    public:  { http: ['https://rpc.sepolia.mantle.xyz'] },
  },
  blockExplorers: {
    default: { name: 'MantleScan Testnet', url: 'https://explorer.sepolia.mantle.xyz' },
  },
  testnet: true,
})

export const MANTLE_TOKENS = [
  { symbol: 'MNT',  name: 'Mantle',          address: '0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000' as Address, decimals: 18, logoURI: 'https://raw.githubusercontent.com/mantlenetworkio/mantle-token-lists/main/logos/MNT.png' },
  { symbol: 'WMNT', name: 'Wrapped MNT',      address: '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8' as Address, decimals: 18 },
  { symbol: 'USDT', name: 'Tether USD',       address: '0x201EBa5CC46D216Ce6DC03F6a759e8E766e956aE' as Address, decimals: 6 },
  { symbol: 'USDC', name: 'USD Coin',         address: '0x09Bc4E0D864854c6aFB6eB9A9cdF58aC190D0dF9' as Address, decimals: 6 },
  { symbol: 'WETH', name: 'Wrapped Ether',    address: '0xdEAddEaDdeadDEadDEADDEAddEADDEAddead1111' as Address, decimals: 18 },
  { symbol: 'METH', name: 'mETH Protocol',    address: '0xcDA86A272531e8640cD7F1a92c01839911B90bb0' as Address, decimals: 18 },
]

export const mantleConfig: ChainConfig = {
  chain: mantle,
  explorerUrl: 'https://mantlescan.xyz',
  explorerTxPath: '/tx/',
  explorerAddressPath: '/address/',
  nativeWrapped: '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8' as Address,
  tokens: {
    MNT: {
      address: '0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000' as Address,
      name: 'Mantle',
      symbol: 'MNT',
      decimals: 18,
      logoUrl: 'https://raw.githubusercontent.com/mantlenetworkio/mantle-token-lists/main/logos/MNT.png',
    },
    WMNT: {
      address: '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8' as Address,
      name: 'Wrapped MNT',
      symbol: 'WMNT',
      decimals: 18,
    },
    USDT: {
      address: '0x201EBa5CC46D216Ce6DC03F6a759e8E766e956aE' as Address,
      name: 'Tether USD',
      symbol: 'USDT',
      decimals: 6,
    },
    USDC: {
      address: '0x09Bc4E0D864854c6aFB6eB9A9cdF58aC190D0dF9' as Address,
      name: 'USD Coin',
      symbol: 'USDC',
      decimals: 6,
    },
    WETH: {
      address: '0xdEAddEaDdeadDEadDEADDEAddEADDEAddead1111' as Address,
      name: 'Wrapped Ether',
      symbol: 'WETH',
      decimals: 18,
    },
    METH: {
      address: '0xcDA86A272531e8640cD7F1a92c01839911B90bb0' as Address,
      name: 'mETH Protocol',
      symbol: 'METH',
      decimals: 18,
    },
  },
  hubTokens: [
    '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8' as Address
  ],
  dexRouters: [
    {
      id: 'xorr_dex',
      name: 'Xorr DEX',
      type: 'uniswapV2',
      routerAddress: '0x0000000000000000000000000000000000000000' as Address,
    }
  ],
  xorrPools: '0x0000000000000000000000000000000000000000' as Address,
  xorrRouter: '0x0000000000000000000000000000000000000000' as Address,
}

// ── Compatibility mappings to prevent compilation breakage ──────────────────
export const zeroGConfig = mantleConfig
export const zeroGChain = mantle
export const ZEROG_CHAIN_ID = 5000
export const ZEROG_RPC = 'https://rpc.mantle.xyz'
export const ZEROG_STORAGE_RPC = 'https://rpc.mantle.xyz'
export const ZEROG_COMPUTE_ENDPOINT = 'https://rpc.mantle.xyz'
export const ZEROG_DA_RPC = 'https://rpc.mantle.xyz'
export const ZEROG_CHAIN_PARAMS = mantleConfig.chain
