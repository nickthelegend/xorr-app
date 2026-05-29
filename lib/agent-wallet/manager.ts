/**
 * Agent Wallet Manager — server-managed burner lifecycle (Mocked for Sui Rebrand).
 */

export interface AgentWallet {
  /** The burner's address */
  address: string
  /** Mock account shape */
  account: any
  /** Mock private key */
  privateKey: string
}

export async function getOrCreateAgentWallet(
  _userWallet: string,
  _chainId: number = 0,
): Promise<AgentWallet> {
  const mockAddress = "0x892a4e223f022bc4e527c102c912a3ef84101sui_agent";
  return {
    address: mockAddress,
    account: { address: mockAddress },
    privateKey: "0xmockprivatekeysuimockprivatekeysuimockprivatekeysuimockprivatekey",
  }
}

export async function getAgentAddress(
  _userWallet: string,
): Promise<string | null> {
  return "0x892a4e223f022bc4e527c102c912a3ef84101sui_agent";
}
