# XORR — Autonomous AI Agents. Confidential Trading on Sui.

> Built on **Sui** — visual AI trading agents + a TEE-backed confidential dark pool.

## What is XORR?

XORR is a next-generation DEX + AI Agent Platform on **Sui**. Traders and quants build autonomous strategies using a **visual DAG-based Agent Builder** — no code required — and trade either on the public order book or through a **confidential dark pool** where order intent is Seal-encrypted and matched inside a hardware-attested enclave. Strategies run as on-chain agent identities with persistent memory, real-time market data from Bybit, and hybrid CEX+DEX execution.

## Key Features

- 🤖 **Visual Agent Builder** — Drag-and-drop DAG editor (React Flow) to construct AI trading bots
- 🕶️ **Confidential Dark Pool** — Seal-encrypted orders matched/settled in an AWS Nitro enclave (see below)
- ⚡ **Sui Execution** — Fast, low-fee on-chain execution via Move smart contracts
- 📊 **Professional Terminal** — Resizable tile layout: charts, depth, watchlist, AI copilot
- 🔗 **Bybit API Integration** — Live funding rates, signals, and order execution
- 🧠 **Persistent Agent Memory** — Supabase + Walrus for stateful agents
- 🏪 **Strategy Marketplace** — Buy/sell winning strategies as on-chain agent objects
- 🐍 **Python ATS Backend** — Off-chain AI inference (Qwen3, GLM-5)

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js 15, React 19, Tailwind CSS, shadcn/ui, Zustand |
| Sui | @mysten/dapp-kit, @mysten/sui, Move, Seal (threshold IBE), Walrus |
| Confidential | AWS Nitro Enclave (Nautilus), DeepBook v3 |
| Visual Editor | React Flow (DAG Builder), lightweight-charts v5 |
| Backend AI | Python ATS (qwen3-8b, GLM-5-FP8) |
| Blockchain | Sui (testnet), Move |
| Storage | Supabase (PostgreSQL), Walrus |
| Market Data | Bybit REST + WebSocket API |

## Getting Started

```bash
git clone https://github.com/nickthelegend/xorr-app
cd xorr-app
cp .env.example .env.local
# Fill in your env variables
bun install
bun run dev
```

## Smart Contracts (Sui Move)

```bash
cd ../xorr-confidential-contracts
sui move build
sui move test          # 11/11 passing
sui client publish     # deploy your own xorr pool
```

## Python ATS

```bash
cd ats
pip install -r requirements.txt
python -m orchestrator.main
```

## Hackathon Focus

This project showcases:
1. Visual DAG-based AI agent workflows on **Sui**
2. On-chain agent identities for strategy tokenization
3. A **confidential dark pool** — Seal IBE + AWS Nitro enclave + Move settlement
4. Hybrid on-chain + off-chain execution (Python inference + Move)
5. Real market data integration via Bybit API

## Confidential Trading — Sui TEE Dark Pool

XORR includes a **confidential dark pool** on Sui: a trader's order side, size, and
limit price are encrypted client-side and only revealed inside a hardware-attested
**AWS Nitro Enclave** that matches and settles trades. Pre-trade intent is never
public — no front-running, no sandwiching. (Architecture forked from the MIT-licensed
[Shell Finance](https://github.com/furqaannabi/shell), fully rebranded to XORR;
original copyright retained per MIT.)

### How it works

```
Trader ──encrypt (Seal IBE)──▶ submit_order  ──▶  Sui (OrderCommitment, collateral locked)
                                                     │  event: OrderSubmitted
                                                     ▼
                                       AWS Nitro Enclave (PCR-registered)
                                       • Seal-decrypt order in TEE
                                       • price-time match
                                       • sign MatchPayloadV2 (enclave key)
                                       • verify_v2 + settle_v4 ──▶ SettlementReceipts
```

1. **`encryptConfidentialOrder`** seals the order via Mysten **Seal** threshold IBE.
2. **`submit_order`** locks collateral + publishes only a commitment hash + ciphertext.
3. The enclave (its key bound on-chain in `Enclave<XORR>`) autonomously decrypts,
   matches crossing orders, and settles them atomically via a Move hot-potato
   (`verify_v2` → `settle_v4`), minting a `SettlementReceipt` to each side.

### Status — live on Sui testnet ✅ (end-to-end verified, no mocks)

| Artifact | ID |
|----------|----|
| Move package `xorr` | `0xc90b8bc3a06c9efe254184d05cb1438f804afba6bc90a86c16fd5d19e78d3a89` |
| Pool (shared) | `0xccaab40fffa95cacac412c5cef1f5d1b5fb3ca433ad506683d3116a847e1c4c1` |
| `Enclave<XORR>` (PCR-registered) | `0x017e884545aaa600e872df5e3163c2725262057982de11be633176453cca27bb` |
| Verified settle tx | [`87aHSJhi…`](https://suiscan.xyz/testnet/tx/87aHSJhi2fyvq6hzAY5vQGv1xD3WZSLcfAFSvVnqoCks) |

### Where it lives

| Path | What |
|------|------|
| `lib/confidential/config.ts` | live deployment IDs + Seal key-server config |
| `lib/confidential/client.ts` | `encryptConfidentialOrder` / `buildSubmitOrderTx` / `getSealedOrders` |
| `app/(app)/confidential/page.tsx` | trade UI (Seal-encrypt → dapp-kit wallet sign → submit) |
| `../xorr-confidential-sdk/` | standalone `@xorr/confidential-sdk` + `scripts/e2e-test.mjs` |
| `../xorr-confidential-contracts/` | the `xorr` Move package (11/11 tests) |
| `../xorr-nautilus-build/` | the Nautilus enclave (Rust) built + deployed to AWS Nitro |

### Try it

```bash
# UI: connect a Sui wallet on testnet, go to /confidential
bun run dev

# Headless end-to-end (submits a crossing pair, waits for autonomous settlement):
node ../xorr-confidential-sdk/scripts/e2e-test.mjs
```

> The enclave runs on an AWS Nitro instance; its own Sui wallet must hold a little SUI
> for settlement gas. Endpoint is currently plain HTTP — front it with HTTPS before
> any real-value use. See `../XORR_SHELL_PORT.md` for the full deploy runbook.

## License
MIT
