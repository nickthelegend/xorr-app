import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: 'Xorr — AI Trading on Mantle', template: '%s | Xorr' },
  description: 'Autonomous AI Agents. Intelligent Trading on Mantle. Build, backtest and deploy quant bots with a visual DAG editor.',
  keywords: ['Xorr', 'AI Trading', 'Mantle', 'DEX', 'Autonomous Agents', 'DeFi'],
  icons: {
    icon: "/title-logo.png",
    apple: "/title-logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
