import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const manifestPath = path.resolve(
      process.cwd(),
      "../deepbook-sandbox/sandbox/deployments/localnet.json"
    );

    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      return NextResponse.json({
        success: true,
        manifest
      });
    }

    return NextResponse.json({
      success: false,
      message: "Sandbox manifest not found"
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
