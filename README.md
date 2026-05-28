# Xorr — Autonomous AI Agents. Intelligent Trading on Mantle.

> Built for the **Mantle Turing Test Hackathon 2026** — AI Trading & Strategy Track

## What is Xorr?

Xorr is a next-generation DEX + AI Agent Platform on Mantle. Traders and quants can build autonomous trading strategies using a **visual DAG-based Agent Builder** — no code required. Strategies run as on-chain agent identities (ERC-8004 NFTs) with persistent memory, real-time market data from Bybit, and hybrid CEX+DEX execution.

## Key Features

- 🤖 **Visual Agent Builder** — Drag-and-drop DAG editor (React Flow) to construct AI trading bots
- ⚡ **Mantle Execution** — Sub-100ms on-chain execution with minimal gas fees
- 📊 **Professional Terminal** — Resizable tile layout: charts, depth, watchlist, AI copilot
- 🔗 **Bybit API Integration** — Live funding rates, signals, and order execution
- 🧠 **Persistent Agent Memory** — Supabase + IPFS + Arweave for stateful agents
- 🏪 **Strategy Marketplace** — Buy/sell winning strategies as ERC-8004 Agent NFTs
- 🐍 **Python ATS Backend** — Off-chain inference with Mantle Compute (Qwen3, GLM-5)

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js 15, React 19, Tailwind CSS, shadcn/ui, Zustand |
| Web3 | Wagmi v2, Viem v2, ConnectKit, RainbowKit |
| Visual Editor | React Flow (DAG Builder), lightweight-charts v5 |
| Backend AI | Python ATS, Mantle Compute (qwen3-8b, GLM-5-FP8) |
| Blockchain | Mantle Mainnet (chainId: 5000), Solidity, Hardhat |
| Storage | Supabase (PostgreSQL), IPFS, Arweave, Mantle Storage |
| Market Data | Bybit REST + WebSocket API |

## Getting Started

```bash
git clone https://github.com/your-org/xorr
cd xorr
cp .env.example .env.local
# Fill in your env variables
npm install
npm run dev
```

## Smart Contracts

```bash
cd mantle-contracts
npm install
npx hardhat compile
npx hardhat deploy --network mantleTestnet
```

## Python ATS

```bash
cd ats
pip install -r requirements.txt
python -m orchestrator.main
```

## Hackathon Focus

This project targets the **AI Trading & Strategy** track, showcasing:
1. Visual DAG-based AI agent workflows on Mantle
2. ERC-8004 Agent NFT standard for strategy tokenization
3. Hybrid on-chain + off-chain execution (Python inference + Solidity)
4. Mantle-native primitives: Compute, Storage, DA
5. Real market data integration via Bybit API

## License
MIT
