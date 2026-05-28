'use client';

export function Logo() {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1A1A]/80 border border-[#2A2A2A] backdrop-blur-lg shadow-lg">
      <span className="text-xl font-extrabold text-[#CCFF00] tracking-wider uppercase" style={{ fontFamily: "var(--font-display)", letterSpacing: "0.1em" }}>
        XORR
      </span>
      <sup className="text-[9px] font-bold text-[#CCFF00] bg-[rgba(204,255,0,0.15)] px-1 rounded">BETA</sup>
    </div>
  );
}
