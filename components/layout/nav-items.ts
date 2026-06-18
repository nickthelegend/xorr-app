import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Compass,
  Cpu,
  Droplets,
  EyeOff,
  FlaskConical,
  Receipt,
  Store,
  Wallet,
  BookOpen,
} from "lucide-react";

export type AppNavItem = {
  name: string;
  url: string;
  icon: LucideIcon;
  disabled?: boolean;
};

export const APP_NAV_ITEMS: AppNavItem[] = [
  { name: "Explore", url: "/", icon: Compass },
  { name: "Trade", url: "/trade", icon: ArrowLeftRight },
  { name: "Confidential", url: "/confidential", icon: EyeOff },
  { name: "Liquidity", url: "/liquidity", icon: Droplets },
  { name: "Terminal", url: "/terminal", icon: FlaskConical, disabled: true },
  { name: "Portfolio", url: "/portfolio", icon: Wallet },
  { name: "Marketplace", url: "/marketplace", icon: Store },
  { name: "Txns", url: "/transactions", icon: Receipt },
  { name: "Builder", url: "/agent-builder", icon: Cpu },
  { name: "Research", url: "/research", icon: BookOpen },
  { name: "Docs", url: "#", icon: BookOpen },
];
