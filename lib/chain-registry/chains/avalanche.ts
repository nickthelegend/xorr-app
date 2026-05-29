import type { ChainConfig } from '../types'

// Mock chain definition instead of importing from viem
export const AVALANCHE_RPC = 'https://api.avax.network/ext/bc/C/rpc'

export const avalanche = {
  id: 43114,
  name: 'Avalanche C-Chain',
  nativeCurrency: { name: 'Avalanche', symbol: 'AVAX', decimals: 18 },
  rpcUrls: {
    default: { http: [AVALANCHE_RPC] },
    public: { http: [AVALANCHE_RPC] },
  },
  blockExplorers: {
    default: { name: 'Snowtrace', url: 'https://snowtrace.io' },
  },
  testnet: false,
}

export const AVALANCHE_CHAIN_PARAMS = {
  chainId: `0x${avalanche.id.toString(16)}` as const,
  chainName: 'Avalanche C-Chain',
  nativeCurrency: { name: 'Avalanche', symbol: 'AVAX', decimals: 18 },
  rpcUrls: [AVALANCHE_RPC],
  blockExplorerUrls: ['https://snowtrace.io/'],
} as const

export const avalancheConfig: ChainConfig = {
  chain: avalanche,
  nativeWrapped: '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7',
  hubTokens: [
    '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7', // WAVAX
    '0xA7D7079b0FEaD91F3e65f86E8915Cb59c1a4C664', // USDC.e
  ],
  explorerUrl: 'https://snowtrace.io',
  explorerTxPath: '/tx/',
  explorerAddressPath: '/address/',
  dexRouters: [
    {
      id: 'traderjoe_v2',
      name: 'Trader Joe',
      type: 'traderJoeV2',
      routerAddress: '0xb4315e873dBcf96Ffd0acd8EA43f689D8c20fB30',
      quoterAddress: '0xd76019A16606FDa4651f636D9751f500Ed776250',
    },
    {
      id: 'traderjoe',
      name: 'Trader Joe V1',
      type: 'uniswapV2',
      routerAddress: '0x60aE616a2155Ee3d9A68541Ba4544862310933d4',
    },
    {
      id: 'pangolin',
      name: 'Pangolin',
      type: 'uniswapV2',
      routerAddress: '0xE54Ca86531e17Ef3616d22Ca28b0D458b6C89106',
    },
  ],
  tokens: {
    WAVAX: {
      address: '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7',
      name: 'Wrapped AVAX',
      symbol: 'WAVAX',
      decimals: 18,
      coingeckoId: 'wrapped-avax',
    },
    USDC: {
      address: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6C',
      name: 'USD Coin',
      symbol: 'USDC',
      decimals: 6,
      coingeckoId: 'usd-coin',
    },
    'USDC.e': {
      address: '0xA7D7079b0FEaD91F3e65f86E8915Cb59c1a4C664',
      name: 'USD Coin.e',
      symbol: 'USDC.e',
      decimals: 6,
    },
    'USDT.e': {
      address: '0xc7198437980c041c805A1EDcbA50c1Ce5db95118',
      name: 'Tether USD.e',
      symbol: 'USDT.e',
      decimals: 6,
    },
    'DAI.e': {
      address: '0xd586E7F844cEa2F87f50152665BCbc2C279D8d70',
      name: 'Dai Stablecoin.e',
      symbol: 'DAI.e',
      decimals: 18,
      coingeckoId: 'dai',
    },
    'WETH.e': {
      address: '0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB',
      name: 'Wrapped Ether.e',
      symbol: 'WETH.e',
      decimals: 18,
      coingeckoId: 'ethereum',
    },
    'WBTC.e': {
      address: '0x50b7545627a5162F82A992c33b87aDc75187B218',
      name: 'Wrapped Bitcoin.e',
      symbol: 'WBTC.e',
      decimals: 8,
      coingeckoId: 'bitcoin',
    },
    'LINK.e': {
      address: '0x5947BB275c521040051D82396192181b413227A3',
      name: 'Chainlink.e',
      symbol: 'LINK.e',
      decimals: 18,
      coingeckoId: 'chainlink',
    },
    JOE: {
      address: '0x6e84a6216eA6daCC71eE8E6b0a5B7322EEbC0fDd',
      name: 'JoeToken',
      symbol: 'JOE',
      decimals: 18,
      coingeckoId: 'joe',
    },
    PNG: {
      address: '0x60781C2586D68229fde47564546784ab3fACA982',
      name: 'Pangolin',
      symbol: 'PNG',
      decimals: 18,
      coingeckoId: 'pangolin',
    },
    'AAVE.e': {
      address: '0x63a72806098Bd3D9520cC43356dD78afe5D386D9',
      name: 'Aave Token.e',
      symbol: 'AAVE.e',
      decimals: 18,
      coingeckoId: 'aave',
    },
  },
  xorrPools: '0x0000000000000000000000000000000000000000',
  xorrRouter: '0x0000000000000000000000000000000000000000',
}
