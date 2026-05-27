import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Xorr",
  description: "The next-generation decentralized exchange on Mantle",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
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
