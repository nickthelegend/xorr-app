import { BaseNode } from '../BaseNode'
import type { HandleDef, ConfigField, ExecutionContext } from '@/types/agent-builder-canvas'
import { agentSuiClient } from '@/lib/agent-builder/sui-agent-wallet'

/** Reads a Sui coin balance for the connected wallet (no EVM). */
export class WalletBalanceNode extends BaseNode {
  readonly type = 'wallet_balance'
  readonly label = 'Wallet Balance'
  readonly description = 'Reads a Sui coin balance for the connected wallet'
  readonly icon = 'Wallet'
  readonly category = 'data' as const
  readonly color = 'border-blue-500'
  readonly bgColor = 'bg-blue-950'

  readonly handles: HandleDef[] = [
    { id: 'balance', label: 'Balance', position: 'right', type: 'source', dataType: 'number' },
  ]

  readonly configSchema: ConfigField[] = [
    { key: 'coinType', label: 'Coin type', type: 'text', default: '0x2::sui::SUI' },
  ]

  async execute(
    _inputs: Record<string, unknown>,
    context: ExecutionContext,
  ): Promise<Record<string, unknown>> {
    const owner = context.walletAddress
    if (!owner) throw new Error('Wallet not connected')

    const coinType = (this.config.coinType as string) || '0x2::sui::SUI'
    context.addLog(`[WalletBalance] ${coinType} for ${owner.slice(0, 10)}…`)

    const client = agentSuiClient()
    const { totalBalance } = await client.getBalance({ owner, coinType })

    // SUI is 9 decimals; fetch metadata for other coins.
    let decimals = 9
    if (coinType !== '0x2::sui::SUI') {
      const meta = await client.getCoinMetadata({ coinType }).catch(() => null)
      if (meta?.decimals != null) decimals = meta.decimals
    }
    const balance = Number(totalBalance) / 10 ** decimals
    context.addLog(`[WalletBalance] ${balance}`)
    return { balance }
  }
}
