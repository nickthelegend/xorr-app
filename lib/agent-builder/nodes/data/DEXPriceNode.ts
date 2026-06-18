import { BaseNode } from '../BaseNode'
import type { ConfigField, ExecutionContext, HandleDef } from '@/types/agent-builder-canvas'

/**
 * Sui token price (no EVM). Fetches a spot USD price from CoinGecko's public
 * simple-price API for the configured coin (default SUI). Used as a data input
 * to drive strategy logic.
 */
export class DEXPriceNode extends BaseNode {
  readonly type = 'dex_price'
  readonly label = 'Token Price'
  readonly description = 'Gets a Sui token spot price (USD)'
  readonly icon = 'ArrowLeftRight'
  readonly category = 'data' as const
  readonly color = 'border-blue-500'
  readonly bgColor = 'bg-blue-950'

  readonly handles: HandleDef[] = [
    { id: 'price', label: 'Price', position: 'right', type: 'source', dataType: 'number' },
  ]

  readonly configSchema: ConfigField[] = [
    {
      key: 'coinId',
      label: 'Coin (CoinGecko id)',
      type: 'select',
      options: ['sui', 'usd-coin', 'tether', 'deep'],
      default: 'sui',
    },
    { key: 'vsCurrency', label: 'Quote', type: 'select', options: ['usd'], default: 'usd' },
  ]

  async execute(
    _inputs: Record<string, unknown>,
    context: ExecutionContext,
  ): Promise<Record<string, unknown>> {
    const coinId = (this.config.coinId as string) || 'sui'
    const vs = (this.config.vsCurrency as string) || 'usd'
    context.addLog(`[Price] fetching ${coinId} / ${vs}`)

    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coinId)}&vs_currencies=${encodeURIComponent(vs)}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`price fetch failed: ${res.status}`)
    const json = (await res.json()) as Record<string, Record<string, number>>
    const price = json?.[coinId]?.[vs]
    if (typeof price !== 'number') throw new Error(`no price for ${coinId}/${vs}`)

    context.addLog(`[Price] ${coinId} = ${price} ${vs}`)
    return { price }
  }
}
