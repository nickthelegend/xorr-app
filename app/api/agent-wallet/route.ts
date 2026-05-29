import { type NextRequest, NextResponse } from 'next/server'

// ── GET ───────────────────────────────────────────────────────────────────────

export async function GET(_req: NextRequest) {
  try {
    // Return a mocked Sui agent wallet address and 100 SUI balance for the frontend display
    return NextResponse.json(
      {
        isInitialized: true,
        address: "0x892a4e223f022bc4e527c102c912a3ef84101sui_agent",
        balance: "100.0000",
        chainId: 0,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

// ── POST ──────────────────────────────────────────────────────────────────────

export async function POST(_req: NextRequest) {
  try {
    return NextResponse.json(
      { 
        address: "0x892a4e223f022bc4e527c102c912a3ef84101sui_agent", 
        chainId: 0 
      }, 
      { status: 201 }
    )
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
