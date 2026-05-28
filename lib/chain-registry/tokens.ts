import type { Address } from 'viem'

export const MANTLE_TOKENS = [
  { symbol: 'MNT',  name: 'Mantle',          address: '0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000' as Address, decimals: 18, logoURI: 'https://raw.githubusercontent.com/mantlenetworkio/mantle-token-lists/main/logos/MNT.png' },
  { symbol: 'WMNT', name: 'Wrapped MNT',      address: '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8' as Address, decimals: 18 },
  { symbol: 'USDT', name: 'Tether USD',       address: '0x201EBa5CC46D216Ce6DC03F6a759e8E766e956aE' as Address, decimals: 6 },
  { symbol: 'USDC', name: 'USD Coin',         address: '0x09Bc4E0D864854c6aFB6eB9A9cdF58aC190D0dF9' as Address, decimals: 6 },
  { symbol: 'WETH', name: 'Wrapped Ether',    address: '0xdEAddEaDdeadDEadDEADDEAddEADDEAddead1111' as Address, decimals: 18 },
  { symbol: 'METH', name: 'mETH Protocol',    address: '0xcDA86A272531e8640cD7F1a92c01839911B90bb0' as Address, decimals: 18 },
]
