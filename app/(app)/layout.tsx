"use client";

import { createNetworkConfig, SuiClientProvider, WalletProvider } from "@mysten/dapp-kit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@mysten/dapp-kit/dist/index.css";

import { Header } from "@/components/layout/header";
import { BackgroundPaths } from "@/components/layout/background-paths";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ChatProvider } from "@/components/providers/chat-provider";
import { ChatbotPanel, ChatToggleButton } from "@/components/ui/chatbot-panel";
import { OnboardingGuard } from "@/components/providers/onboarding-guard";
import { DisconnectOverlay } from "@/components/onboarding/disconnect-overlay";
import { SandboxProvider } from "@/components/providers/sandbox-provider";

export const dynamic = "force-dynamic";

const queryClient = new QueryClient();
const { networkConfig } = createNetworkConfig({
  localnet: { url: "http://127.0.0.1:9000", network: "localnet" as any },
  testnet: { url: "https://fullnode.testnet.sui.io:443", network: "testnet" as any },
  mainnet: { url: "https://fullnode.mainnet.sui.io:443", network: "mainnet" as any },
});

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networkConfig} defaultNetwork="localnet">
        <WalletProvider autoConnect>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <OnboardingGuard />
            <DisconnectOverlay />
            <SandboxProvider />
            <ChatProvider>
              <BackgroundPaths />
              <div className="flex flex-col h-screen overflow-hidden">
                {/* Header - full width at top */}
                <Header />
                {/* Content area - flex row with main content and chat */}
                <div className="flex flex-1 overflow-hidden">
                  {/* Main content area - shrinks when chat opens */}
                  <main className="flex-1 overflow-y-auto transition-all duration-300">
                    {children}
                  </main>
                  {/* Chat panel - stays fixed, doesn't scroll */}
                  <ChatbotPanel />
                </div>
              </div>
              <ChatToggleButton />
            </ChatProvider>
          </ThemeProvider>
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}
