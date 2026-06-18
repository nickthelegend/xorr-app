/**
 * POST /api/agent-builder/swap — DEPRECATED.
 *
 * XORR is Sui-only. The old EVM (ethers/Jaine) server-side swap has been
 * removed. Trades now execute IN THE BROWSER via the user's Sui agent wallet
 * (lib/agent-builder/sui-agent-wallet.ts), routed through the Confidential
 * Order node (the XORR dark pool). No private keys ever touch the server.
 */
import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error: "EVM swap route removed. Use the 'Confidential Order' node — it trades on Sui, in-browser, via your agent wallet.",
      migrate: "lib/agent-builder/nodes/action/ConfidentialOrderNode.ts",
    },
    { status: 410 },
  );
}
