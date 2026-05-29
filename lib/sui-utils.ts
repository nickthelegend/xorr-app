export function formatUnits(value: bigint | number | string, decimals: number): string {
  try {
    const bigVal = BigInt(value);
    const divisor = BigInt(10 ** decimals);
    const integerPart = bigVal / divisor;
    const fractionalPart = bigVal % divisor;
    let fractionalStr = fractionalPart.toString().padStart(decimals, '0');
    // Remove trailing zeros
    fractionalStr = fractionalStr.replace(/0+$/, '');
    return fractionalStr ? `${integerPart}.${fractionalStr}` : integerPart.toString();
  } catch {
    return "0";
  }
}

export function parseUnits(value: string, decimals: number): bigint {
  try {
    const parts = value.split('.');
    const integerPart = parts[0] || '0';
    let fractionalPart = parts[1] || '';
    if (fractionalPart.length > decimals) {
      fractionalPart = fractionalPart.slice(0, decimals);
    } else {
      fractionalPart = fractionalPart.padEnd(decimals, '0');
    }
    return BigInt(integerPart + fractionalPart);
  } catch {
    return 0n;
  }
}

export function formatEther(wei: bigint | number | string): string {
  return formatUnits(wei, 9); // Sui decimals standard is 9, falling back nicely
}

export function parseEther(ether: string): bigint {
  return parseUnits(ether, 9);
}

export function isAddress(address: string | undefined): boolean {
  if (!address) return false;
  // Sui addresses are 0x followed by hex characters
  return /^0x[0-9a-fA-F]{1,64}$/.test(address);
}

// Dummy/shim for contract constants to satisfy imports without errors
export const TOKENS: Record<string, { address: string; name: string; symbol: string; decimals: number }> = {
  SUI: { address: '0x2::sui::SUI', name: 'Sui', symbol: 'SUI', decimals: 9 },
  XORR: { address: '0x...::xorr::XORR', name: 'Xorr Token', symbol: 'XORR', decimals: 9 },
  USDO: { address: '0x...::usdo::USDO', name: 'Xorr USD Stable', symbol: 'USDO', decimals: 6 },
};

export const TOKEN_ADDRESSES = TOKENS;
export const MAINNET_TOKENS = TOKENS;
export const TOKEN_LIST = Object.values(TOKENS);
export const CONTRACT_ADDRESSES = {
  POOLS: '0x...',
  ROUTER: '0x...',
};
