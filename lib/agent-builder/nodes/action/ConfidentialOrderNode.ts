import { Transaction, type TransactionObjectArgument } from '@mysten/sui/transactions'

import { BaseNode } from '../BaseNode'
import type { HandleDef, ConfigField, ExecutionContext } from '@/types/agent-builder-canvas'
import { agentSuiClient, getActiveAgentKeypair } from '@/lib/agent-builder/sui-agent-wallet'
import { encryptConfidentialOrder, buildSubmitOrderTx } from '@/lib/confidential/client'
import { CONFIDENTIAL_BASE_COIN_TYPE } from '@/lib/confidential/config'

const COLLATERAL_MIST = 10_000_000n // 0.01 SUI

/**
 * Confidential Order — drag-drop "trade on Sui" that routes through the XORR
 * dark pool. On a signal it Seal-encrypts the order, locks collateral, and
 * submits the sealed commitment to the live pool using the BROWSER agent
 * wallet (no server, no mock). The registered Nitro enclave matches + settles.
 */
export class ConfidentialOrderNode extends BaseNode {
  readonly type = 'confidential-order'
  readonly label = 'Confidential Order'
  readonly description = 'Seal-encrypt + submit an order to the XORR dark pool (Sui)'
  readonly icon = 'EyeOff'
  readonly category = 'action' as const
  readonly color = 'border-indigo-500'
  readonly bgColor = 'bg-indigo-950'

  readonly handles: HandleDef[] = [
    { id: 'signal', label: 'Trigger', position: 'left', type: 'target', dataType: 'signal' },
    { id: 'result', label: 'Result', position: 'right', type: 'source', dataType: 'any' },
  ]

  readonly configSchema: ConfigField[] = [
    { key: 'side', label: 'Side', type: 'select', options: ['buy', 'sell'], default: 'buy' },
    { key: 'size', label: 'Size', type: 'number', default: 1000 },
    { key: 'price', label: 'Limit price', type: 'number', default: 12500 },
    { key: 'maxSlippageBps', label: 'Max slippage (bps)', type: 'number', default: 100 },
  ]

  async execute(
    inputs: Record<string, unknown>,
    _context: ExecutionContext,
  ): Promise<Record<string, unknown>> {
    if (!inputs.signal) return { submitted: false }

    const keypair = getActiveAgentKeypair()
    if (!keypair) {
      throw new Error('Agent wallet is locked — unlock the browser agent wallet before trading.')
    }

    const side = (this.config.side as 'buy' | 'sell') ?? 'buy'
    const size = BigInt(Math.trunc(Number(this.config.size ?? 1000)))
    const price = BigInt(Math.trunc(Number(this.config.price ?? 12500)))
    const maxSlippageBps = Number(this.config.maxSlippageBps ?? 100)

    const client = agentSuiClient()
    const sys = await client.getLatestSuiSystemState()
    const expiryEpoch = BigInt(sys.epoch) + 10n

    const sealed = await encryptConfidentialOrder({ side, size, limitPrice: price, expiryEpoch, maxSlippageBps })

    const tx = new Transaction()
    const [collateral] = tx.splitCoins(tx.gas, [tx.pure.u64(COLLATERAL_MIST)])
    buildSubmitOrderTx({
      collateralType: CONFIDENTIAL_BASE_COIN_TYPE,
      collateral: collateral as TransactionObjectArgument,
      sealed,
      expiryEpoch,
      tx,
    })
    tx.setSender(keypair.toSuiAddress())

    const res = await client.signAndExecuteTransaction({
      signer: keypair,
      transaction: tx,
      options: { showEffects: true, showObjectChanges: true },
    })
    if (res.effects?.status?.status !== 'success') {
      throw new Error(`confidential submit failed: ${JSON.stringify(res.effects?.status)}`)
    }
    const oc = res.objectChanges?.find(
      (c) => c.type === 'created' && (c as { objectType?: string }).objectType?.includes('OrderCommitment'),
    ) as { objectId?: string } | undefined

    return { submitted: true, orderId: oc?.objectId, digest: res.digest, side, size: Number(size), price: Number(price) }
  }
}
