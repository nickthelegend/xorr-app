# XORR — Autonomous AI Trading Agents on Sui

> Build, backtest, and deploy AI trading agents that execute on **DeepBook**, Sui's
> on-chain order book — no code, just drag-and-drop.

## What is XORR?

XORR is an AI agent platform + DEX on **Sui**. Traders and quants compose autonomous
strategies in a **visual DAG Agent Builder** (React Flow), backtest them on historical
candles, and run them live against **DeepBook V3** (spot, margin, and prediction
markets). Agents sign with a **browser-held Sui wallet** — keys never leave the device —
and trade with real-time market data.

## Key Features

- 🤖 **Visual Agent Builder** — Drag-and-drop DAG editor to compose AI trading bots (price feeds, indicators, conditions, trade actions).
- 📈 **DeepBook V3 Trading** — Spot, margin, and prediction-market orders on Sui's native CLOB.
- 🔐 **Browser Agent Wallet** — Ed25519 keypair generated + encrypted (PBKDF2 + AES-GCM) in the browser; signs trades locally, never sent to a server.
- 🧪 **One-command DeepBook Sandbox** — Local Sui net with DeepBook + USDC + seeded pools + a market maker for instant, deterministic testing.
- 📊 **Professional Terminal** — Resizable tiles: charts, depth, watchlist, AI copilot.
- 🏪 **Strategy Marketplace** — Publish a workflow (AES-encrypted, summary public) and sell it as an on-chain agent.
- 🐍 **Python ATS Backend** — Off-chain AI inference (Qwen3, GLM-5).

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js 15, React 19, Tailwind CSS, shadcn/ui, Zustand |
| Sui | `@mysten/dapp-kit`, `@mysten/sui`, `@mysten/deepbook-v3`, Move |
| Agents | React Flow DAG builder, browser Ed25519 agent wallet, BotRunner engine |
| Backend AI | Python ATS (qwen3-8b, GLM-5-FP8) |
| Storage | Supabase (PostgreSQL), Walrus |
| Market Data | Bybit REST + WebSocket API |

## Getting Started

```bash
git clone https://github.com/nickthelegend/xorr-app
cd xorr-app
cp .env.example .env.local   # fill in your env
bun install
bun run dev
```

## DeepBook Sandbox (local testing)

Testnet DeepBook needs USDC you can't easily faucet. The **sandbox** solves this — it
deploys DeepBook + USDC + seeded pools + a market maker on a local Sui net:

```bash
cd ../deepbook-sandbox/sandbox
pnpm install
pnpm deploy-all --quick     # Sui localnet + DeepBook + USDC + market maker
# Sui RPC: http://localhost:9000 · manifest (pools/ids): http://localhost:9009/manifest
```

Then point the agent / bot at the sandbox (`NETWORK=localnet`, `SUI_RPC_URL=http://localhost:9000`)
and trade against pre-funded pools. See `../sui-deepbook-skills/` for DeepBook SDK patterns.

## Python ATS

```bash
cd ats
pip install -r requirements.txt
python -m orchestrator.main
```

## Confidential dark pool (separate track)

XORR also has a **TEE-backed confidential dark pool** (Seal threshold IBE + AWS Nitro
enclave + Move peer-to-peer settlement) — verified end-to-end on Sui testnet. That work
lives on the **[`tee-version`](https://github.com/nickthelegend/xorr-app/tree/tee-version)**
branch (it's a self-contained feature, not on `main`).

## License
MIT
