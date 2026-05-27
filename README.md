# 🟢 Xorr: Autonomous AI Agents. Intelligent Trading on Mantle.

Welcome to **Xorr**, the next-generation premium AI Agent DEX built exclusively for the **Mantle Turing Test Hackathon 2026**.

![Mantle DEX](https://img.shields.io/badge/Mantle-DEX-green) ![License](https://img.shields.io/badge/license-MIT-green) ![Next.js](https://img.shields.io/badge/Next.js-15-black) ![React](https://img.shields.io/badge/React-19-blue)

## 🌌 Project Overview
Xorr combines a traditional Uniswap-style Decentralized Exchange with a powerful visual DAG-based AI Agent Builder. Built with a cyberpunk neon lime and deep dark aesthetic, it provides users with premium quant trading tools powered by AI and Mantle's lightning-fast execution.

## ✨ Hackathon Features
- 🧠 **Autonomous AI Quant Bots**: Drag-and-drop strategy builder powered by a visual DAG editor.
- ⚡ **Mantle Network**: High-performance execution on Mantle Mainnet with minimal gas fees.
- 📈 **Bybit API Integration**: Real-time signal processing and order execution directly linked to on-chain liquidity.
- 🧬 **ERC-8004 Agent NFTs**: Tokenize and trade your winning AI Agent strategies on our built-in marketplace.
- 💾 **Persistent Memory**: Supabase, IPFS, and Arweave integration for decentralized agent state and memory storage.
- 🔄 **Hybrid Execution**: Combine Python off-chain inference with robust Solidity smart contracts.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
Create `.env.local`:
```bash
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
```

### 3. Start Development Server
```bash
npm run dev
```

Visit: **http://localhost:3000**

## 🏗️ Architecture
- **Frontend**: Next.js 15, React 19, Tailwind CSS (Neon Lime/Dark theme), shadcn/ui, Zustand, React Flow (for DAG).
- **Web3**: Wagmi, Viem, ConnectKit.
- **Backend/Agents**: Python ATS (Algorithmic Trading System) with Bybit connectors.
- **Smart Contracts**: Mantle Mainnet (Solidity).

## 🎨 Design System
Xorr utilizes a custom high-contrast design:
- **Primary Accent**: Neon Lime (`#39FF14`)
- **Background**: Deep Dark (`#0A0A0A`)
- **Micro-interactions**: Glowing shadows and fluid animations for an immersive, premium experience.
