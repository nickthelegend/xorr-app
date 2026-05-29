/**
 * POST /api/marketplace/strategies/[id]/purchase
 *
 * Records an on-chain purchase of a paid strategy (Mocked/bypassed viem for Sui Rebrand).
 */

import { type NextRequest, NextResponse } from 'next/server'
import { requireWallet } from '@/lib/marketplace/wallet-header'
import { createSupabaseAdminClient } from '@/lib/supabase/server'
import { isSupabaseSchemaUnavailableError } from '@/lib/marketplace/supabase-read-fallback'

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const walletOrResponse = requireWallet(req)
  if (walletOrResponse instanceof Response) return walletOrResponse
  const userWallet = walletOrResponse

  try {
    const { id: strategyId } = await ctx.params
    const body = (await req.json().catch(() => ({}))) as { tx_hash?: string }
    const txHash = body.tx_hash?.trim()

    if (!txHash) {
      return NextResponse.json({ error: 'Missing tx_hash in request body' }, { status: 400 })
    }

    const supabase = createSupabaseAdminClient()

    // Fetch the strategy to confirm it exists and is paid.
    const { data: strategy, error: sErr } = await supabase
      .from('strategies')
      .select('id, name, is_free, price_amount, price_token, status')
      .eq('id', strategyId)
      .maybeSingle()

    if (sErr) {
      if (isSupabaseSchemaUnavailableError(sErr)) {
        return NextResponse.json({ error: 'Marketplace not available' }, { status: 503 })
      }
      return NextResponse.json({ error: sErr.message }, { status: 500 })
    }
    if (!strategy) {
      return NextResponse.json({ error: 'Strategy not found' }, { status: 404 })
    }
    if (strategy.is_free) {
      return NextResponse.json(
        { error: 'Strategy is free — no purchase required' },
        { status: 400 },
      )
    }

    // Check for duplicate tx_hash to prevent double-recording.
    const { data: existing } = await supabase
      .from('strategy_purchases')
      .select('id')
      .eq('tx_hash', txHash)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ access: true, alreadyRecorded: true })
    }

    // Resolve the current published version for reference.
    const { data: versionRow } = await supabase
      .from('strategies')
      .select('current_version_id')
      .eq('id', strategyId)
      .maybeSingle()
    const strategyVersionId = (versionRow?.current_version_id as string | null) ?? null

    // Insert verified purchase record.
    const { error: insertErr } = await supabase.from('strategy_purchases').insert({
      user_wallet: userWallet.toLowerCase(),
      strategy_id: strategyId,
      strategy_version_id: strategyVersionId,
      tx_hash: txHash,
      amount_paid: strategy.price_amount ?? null,
      token_paid: strategy.price_token ?? null,
      chain_id: 101, // Mock Sui Chain ID
      verified_at: new Date().toISOString(),
    })

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 })
    }

    return NextResponse.json({ access: true })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
