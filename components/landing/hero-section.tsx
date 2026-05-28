"use client";

import React from "react";
import Link from "next/link";

function LandingHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1A1A]/80 border border-[#2A2A2A] backdrop-blur-lg shadow-lg">
            <span className="text-xl font-extrabold text-[#CCFF00] tracking-wider font-basel" style={{ fontFamily: "var(--font-display)" }}>
              XORR
            </span>
            <sup className="text-[9px] font-bold text-[#CCFF00] bg-[rgba(204,255,0,0.15)] px-1 rounded">BETA</sup>
          </div>
        </Link>

        {/* Right Section - Launch App */}
        <Link
          href="/trade"
          className="flex items-center gap-2.5 rounded-full bg-[#CCFF00] px-5 py-2.5 text-sm font-extrabold text-[#111111] hover:scale-[1.04] transition-all duration-300 shadow-[0_0_16px_rgba(204,255,0,0.45)] border-none"
        >
          Launch App
        </Link>
      </div>
    </header>
  );
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen bg-[#111111] overflow-hidden flex flex-col justify-center py-20 z-10" style={{ fontFamily: "var(--font-display)" }}>
      {/* CSS Keyframes & Utilities */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes flow {
          to { stroke-dashoffset: -20; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseDot {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes orbGlow {
          0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.06; }
          50% { transform: scale(1.1) translate(10px, -10px); opacity: 0.1; }
        }
        .animate-flow {
          stroke-dasharray: 8, 4;
          animation: flow 1.5s linear infinite;
        }
        .animate-fade-up {
          opacity: 0;
          animation: fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .pulse-dot {
          animation: pulseDot 2s infinite ease-in-out;
        }
        .animate-orb {
          animation: orbGlow 8s infinite ease-in-out;
        }
        .text-glow-lime {
          text-shadow: 0 0 20px rgba(204,255,0,0.35);
        }
      `}} />

      {/* Subtle perspective grid lines */}
      <div className="absolute inset-0 opacity-20 pointer-events-none z-0" style={{
        backgroundImage: `
          linear-gradient(rgba(204,255,0,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(204,255,0,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        transform: 'perspective(500px) rotateX(60deg) translateY(-200px) scale(2)',
        transformOrigin: 'top center',
      }} />

      {/* Floating radial gradient bottom-left positioned */}
      <div className="absolute -bottom-48 -left-48 w-[600px] h-[600px] rounded-full bg-[#CCFF00] blur-[150px] opacity-8 pointer-events-none z-0 animate-orb" />

      {/* Navigation */}
      <LandingHeader />

      <div className="container mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mt-12">
        {/* Left Column: Hero Text (55% or 7 cols) */}
        <div className="lg:col-span-7 space-y-8 flex flex-col justify-center">
          
          {/* Top Badge */}
          <div className="animate-fade-up" style={{ animationDelay: "100ms" }}>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[rgba(204,255,0,0.3)] bg-[rgba(204,255,0,0.05)] text-[#CCFF00] text-xs font-semibold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#CCFF00] pulse-dot" />
              Mantle Turing Test Hackathon 2026
            </span>
          </div>

          {/* H1 Heading */}
          <div className="space-y-3 animate-fade-up" style={{ animationDelay: "200ms" }}>
            <h1 className="text-4xl sm:text-5xl md:text-[68px] font-extrabold text-white leading-[1.08] tracking-tight">
              Autonomous AI Agents.
              <br />
              <span className="text-[#CCFF00] text-glow-lime">Intelligent Trading.</span>
            </h1>
          </div>

          {/* Subheadline */}
          <p className="text-base sm:text-lg text-[#888888] max-w-[540px] leading-relaxed animate-fade-up" style={{ animationDelay: "300ms", fontFamily: "var(--font-mono)" }}>
            Build, backtest and deploy quantitative trading strategies with a visual DAG editor — powered by Mantle's execution layer.
          </p>

          {/* Two CTAs Side-by-Side */}
          <div className="flex flex-wrap items-center gap-4 pt-2 animate-fade-up" style={{ animationDelay: "400ms" }}>
            <Link
              href="/trade"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-[#CCFF00] text-[#111111] font-extrabold tracking-wide hover:scale-[1.04] transition-all duration-300 shadow-[0_0_24px_rgba(204,255,0,0.55),0_0_48px_rgba(204,255,0,0.25)] hover:shadow-[0_0_32px_rgba(204,255,0,0.7),0_0_64px_rgba(204,255,0,0.35)]"
            >
              Launch App →
            </Link>
            <Link
              href="/agent-builder"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl border border-[rgba(204,255,0,0.4)] text-[#CCFF00] font-bold tracking-wide hover:bg-[rgba(204,255,0,0.08)] transition-all duration-300"
            >
              View Agent Builder
            </Link>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-[#2A2A2A] max-w-[540px] animate-fade-up" style={{ animationDelay: "500ms" }}>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#CCFF00]">12ms</p>
              <p className="text-xs sm:text-sm text-[#888888]">Avg Execution</p>
            </div>
            <div className="border-l border-[#2A2A2A] pl-6">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#CCFF00]">ERC-8004</p>
              <p className="text-xs sm:text-sm text-[#888888]">Agent NFTs</p>
            </div>
            <div className="border-l border-[#2A2A2A] pl-6">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#CCFF00]">Mantle L2</p>
              <p className="text-xs sm:text-sm text-[#888888]">Powered By</p>
            </div>
          </div>
        </div>

        {/* Right Column: Agent DAG Preview (45% or 5 cols) */}
        <div className="lg:col-span-5 w-full flex justify-center animate-fade-up" style={{ animationDelay: "300ms" }}>
          <div className="w-full max-w-[420px] p-6 bg-[#1A1A1A] border border-[rgba(204,255,0,0.15)] rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.6)] relative overflow-hidden group">
            {/* Ambient hover glow */}
            <div className="absolute -inset-px bg-gradient-to-br from-[rgba(204,255,0,0.15)] to-transparent opacity-30 rounded-2xl group-hover:opacity-60 transition-opacity duration-500 pointer-events-none" />
            
            <div className="flex items-center justify-between mb-4 border-b border-[#2A2A2A] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#CCFF00] pulse-dot" />
                <span className="text-xs text-[#EEEEEE] font-bold tracking-widest uppercase" style={{ fontFamily: "var(--font-mono)" }}>
                  Agent DAG Preview
                </span>
              </div>
              <span className="text-[10px] text-[#CCFF00] font-bold bg-[rgba(204,255,0,0.1)] px-2 py-0.5 rounded border border-[rgba(204,255,0,0.2)]">
                LIVE
              </span>
            </div>

            {/* SVG Visual DAG Editor Simulator */}
            <svg className="w-full h-[280px]" viewBox="0 0 320 280">
              {/* Flow connections (animated stroke dash-offset) */}
              {/* Path 1: Price Feed -> AI Reasoning */}
              <path
                d="M 80 70 C 130 70, 130 140, 180 140"
                fill="none"
                stroke="url(#limeGradient)"
                strokeWidth="2"
                className="animate-flow"
              />
              {/* Path 2: Sentiment -> AI Reasoning */}
              <path
                d="M 80 210 C 130 210, 130 140, 180 140"
                fill="none"
                stroke="url(#limeGradient)"
                strokeWidth="2"
                className="animate-flow"
              />
              {/* Path 3: AI Reasoning -> Execute Order */}
              <path
                d="M 230 140 L 250 140"
                fill="none"
                stroke="url(#limeGradient)"
                strokeWidth="2"
                className="animate-flow"
              />

              {/* Gradients */}
              <defs>
                <linearGradient id="limeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#CCFF00" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#CCFF00" stopOpacity="1" />
                </linearGradient>
              </defs>

              {/* Node 1: Price Feed */}
              <g transform="translate(10, 45)">
                <rect width="80" height="50" rx="8" fill="#202020" stroke="rgba(204,255,0,0.3)" strokeWidth="1.5" />
                <text x="40" y="24" textAnchor="middle" fill="#CCFF00" fontSize="10" fontWeight="bold" fontFamily="var(--font-mono)">Price Feed</text>
                <text x="40" y="38" textAnchor="middle" fill="#888888" fontSize="8" fontFamily="var(--font-mono)">MNT/USDT</text>
                <circle cx="80" cy="25" r="4" fill="#CCFF00" />
              </g>

              {/* Node 2: Sentiment Ingestion */}
              <g transform="translate(10, 185)">
                <rect width="80" height="50" rx="8" fill="#202020" stroke="rgba(204,255,0,0.3)" strokeWidth="1.5" />
                <text x="40" y="24" textAnchor="middle" fill="#CCFF00" fontSize="10" fontWeight="bold" fontFamily="var(--font-mono)">Sentiment</text>
                <text x="40" y="38" textAnchor="middle" fill="#888888" fontSize="8" fontFamily="var(--font-mono)">Bybit Funding</text>
                <circle cx="80" cy="25" r="4" fill="#CCFF00" />
              </g>

              {/* Node 3: AI Reasoning */}
              <g transform="translate(140, 115)">
                <rect width="90" height="50" rx="8" fill="#202020" stroke="#CCFF00" strokeWidth="1.8" className="shadow-lg" />
                <text x="45" y="24" textAnchor="middle" fill="#CCFF00" fontSize="10" fontWeight="bold" fontFamily="var(--font-mono)">AI Reasoning</text>
                <text x="45" y="38" textAnchor="middle" fill="#EEEEEE" fontSize="8" fontFamily="var(--font-mono)">Qwen3 Core</text>
                <circle cx="0" cy="25" r="4" fill="#CCFF00" />
                <circle cx="90" cy="25" r="4" fill="#CCFF00" />
              </g>

              {/* Node 4: Execute Order */}
              <g transform="translate(250, 115)">
                <rect width="70" height="50" rx="8" fill="#202020" stroke="rgba(204,255,0,0.3)" strokeWidth="1.5" />
                <text x="35" y="24" textAnchor="middle" fill="#CCFF00" fontSize="10" fontWeight="bold" fontFamily="var(--font-mono)">Execute</text>
                <text x="35" y="38" textAnchor="middle" fill="#888888" fontSize="8" fontFamily="var(--font-mono)">UniswapV2</text>
                <circle cx="0" cy="25" r="4" fill="#CCFF00" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
