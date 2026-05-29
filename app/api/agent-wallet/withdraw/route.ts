import { type NextRequest, NextResponse } from 'next/server'

// Helper to generate mock transaction hashes
function generateMockTxHash(): string {
  return "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

export async function POST(req: NextRequest) {
  try {
    let body: { chainId?: number; tokens?: string[]; gasReserve?: string }
    try {
      body = (await req.json()) as typeof body
    } catch {
      body = {}
    }

    const mockHash = generateMockTxHash();

    return NextResponse.json({
      native: {
        txHash: mockHash,
        amount: "10.0000",
      },
      erc20: (body.tokens ?? []).map((token) => ({
        token,
        txHash: generateMockTxHash(),
        amount: "1000",
      }))
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
