/**
 * POST /api/agent-builder/swap — DEPRECATED EVM route.
 *
 * XORR is Sui-only. Agentic trades execute on Sui (DeepBook) via the agent's
 * Sui wallet. This legacy EVM endpoint is retained only to return a clear error.
 */
import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "EVM swap route removed — XORR trades on Sui (DeepBook). Use the agent-builder Sui trade nodes." },
    { status: 410 },
  );
}
