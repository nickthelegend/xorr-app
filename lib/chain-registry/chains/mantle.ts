import type { ChainConfig } from '../types'
import type { Address } from 'viem'

export const mantleConfig: ChainConfig = {
  chain: {
    id: 5000,
    name: 'Mantle Mainnet',
    nativeCurrency: {
      decimals: 18,
      name: 'Mantle',
      symbol: 'MNT',
    },
    rpcUrls: {
      default: { http: ['https://rpc.mantle.xyz'] },
      public: { http: ['https://rpc.mantle.xyz'] },
    },
    blockExplorers: {
      default: { name: 'MantleScan', url: 'https://mantlescan.xyz' },
    },
  },
  
  explorerUrl: 'https://mantlescan.xyz',
  explorerTxPath: '/tx/',
  explorerAddressPath: '/address/',
  
  nativeWrapped: '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8' as Address, // WMNT on Mantle

  tokens: {
    WMNT: {
      address: '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8' as Address,
      name: 'Wrapped Mantle',
      symbol: 'WMNT',
      decimals: 18,
    },
    USDC: {
      address: '0x09Bc4E0D864854c6aFB6eB9A9cdF58aC190D0dF9' as Address,
      name: 'USD Coin',
      symbol: 'USDC',
      decimals: 6,
    },
    USDT: {
      address: '0x201EBa5CC46D216Ce6DC50FACd61990440183180' as Address,
      name: 'Tether USD',
      symbol: 'USDT',
      decimals: 6,
    },
    WETH: {
      address: '0xdEAddEaDdeadDEadDEADDEAddEADDEAddead1111' as Address,
      name: 'Wrapped Ether',
      symbol: 'WETH',
      decimals: 18,
    },
    XORR: {
      address: '0x0000000000000000000000000000000000000000' as Address, // Placeholder
      name: 'Xorr Token',
      symbol: 'XORR',
      decimals: 18,
    }
  },

  hubTokens: [
    '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8' as Address // WMNT
  ],

  dexRouters: [
    {
      id: 'xorr_dex',
      name: 'Xorr DEX',
      type: 'uniswapV2',
      routerAddress: '0x0000000000000000000000000000000000000000' as Address, // Placeholder
    }
  ],

  xorrPools: '0x0000000000000000000000000000000000000000' as Address, // Placeholder
  xorrRouter: '0x0000000000000000000000000000000000000000' as Address, // Placeholder
}

export const zeroGConfig = mantleConfig
export const zeroGChain = mantleConfig.chain
export const ZEROG_CHAIN_ID = mantleConfig.chain.id
export const ZEROG_RPC = 'https://rpc.mantle.xyz'
export const ZEROG_STORAGE_RPC = 'https://rpc.mantle.xyz'
export const ZEROG_COMPUTE_ENDPOINT = 'https://rpc.mantle.xyz'
export const ZEROG_DA_RPC = 'https://rpc.mantle.xyz'
export const ZEROG_CHAIN_PARAMS = mantleConfig.chain
