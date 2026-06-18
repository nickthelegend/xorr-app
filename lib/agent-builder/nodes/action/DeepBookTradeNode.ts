import { BaseNode } from '../BaseNode'
import type { HandleDef, ConfigField, ExecutionContext } from '@/types/agent-builder-canvas'
import { getActiveAgentKeypair } from '@/lib/agent-builder/sui-agent-wallet'
import { placeDeepBookMarketOrder, type DeepBookEnv } from '@/lib/agent-builder/deepbook'

/**
 * DeepBook Trade — drag-drop "trade on Sui": places a spot market order on a
 * DeepBook V3 pool, signed by the BROWSER agent wallet (no server, no mock).
 * Targets testnet or the local DeepBook sandbox. Requires a funded
 * BalanceManager id (create one with the sandbox / SDK first).
 */
export class DeepBookTradeNode extends BaseNode {
  readonly type = 'deepbook-trade'
  readonly label = 'DeepBook Trade'
  readonly description = 'Place a spot market order on DeepBook (Sui) via the agent wallet'
  readonly icon = 'CandlestickChart'
  readonly category = 'action' as const
  readonly color = 'border-cyan-500'
  readonly bgColor = 'bg-cyan-950'

  readonly handles: HandleDef[] = [
    { id: 'signal', label: 'Trigger', position: 'left', type: 'target', dataType: 'signal' },
    { id: 'result', label: 'Result', position: 'right', type: 'source', dataType: 'any' },
  ]

  readonly configSchema: ConfigField[] = [
    { key: 'env', label: 'Network', type: 'select', options: ['localnet', 'testnet'], default: 'localnet' },
    { key: 'poolKey', label: 'Pool', type: 'select', options: ['SUI_DBUSDC', 'DEEP_SUI', 'DEEP_DBUSDC'], default: 'SUI_DBUSDC' },
    { key: 'side', label: 'Side', type: 'select', options: ['buy', 'sell'], default: 'buy' },
    { key: 'quantity', label: 'Quantity', type: 'number', default: 1 },
    { key: 'balanceManagerId', label: 'BalanceManager id', type: 'text', default: '' },
  ]

  async execute(
    inputs: Record<string, unknown>,
    context: ExecutionContext,
  ): Promise<Record<string, unknown>> {
    if (!inputs.signal) return { submitted: false }

    const keypair = getActiveAgentKeypair()
    if (!keypair) throw new Error('Agent wallet locked — unlock the browser agent wallet first.')

    const balanceManagerId = String(this.config.balanceManagerId ?? '')
    if (!balanceManagerId) throw new Error('Set a BalanceManager id (create one against the sandbox/testnet first).')

    const env = (this.config.env as DeepBookEnv) ?? 'localnet'
    const poolKey = (this.config.poolKey as string) ?? 'SUI_DBUSDC'
    const side = (this.config.side as 'buy' | 'sell') ?? 'buy'
    const quantity = Number(this.config.quantity ?? 1)

    context.addLog(`[DeepBook] ${side} ${quantity} on ${poolKey} (${env})`)
    const { digest } = await placeDeepBookMarketOrder(
      { env, poolKey, side, quantity, balanceManagerId },
      keypair,
    )
    context.addLog(`[DeepBook] filled — tx ${digest}`)
    return { submitted: true, digest, poolKey, side, quantity }
  }
}
