import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: { default: 'Xorr — AI Trading on Sui (Built on Sui)', template: '%s | Xorr' },
  description: 'Autonomous AI Agents. Intelligent Trading. Built on Sui. Build, backtest and deploy quant bots with a visual DAG editor.',
  keywords: ['Xorr', 'AI Trading', 'Sui', 'Built on Sui', 'DEX', 'Autonomous Agents', 'DeFi'],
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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
