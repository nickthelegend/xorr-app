import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Cpu,
  FlaskConical,
  Store,
  Wallet,
} from "lucide-react";

export type AppNavItem = {
  name: string;
  url: string;
  icon: LucideIcon;
  disabled?: boolean;
};

export const APP_NAV_ITEMS: AppNavItem[] = [
  { name: "Trade", url: "/trade", icon: ArrowLeftRight },
  { name: "Agent Builder", url: "/agent-builder", icon: Cpu },
  { name: "Terminal", url: "/terminal", icon: FlaskConical, disabled: true },
  { name: "Marketplace", url: "/marketplace", icon: Store },
  { name: "Portfolio", url: "/portfolio", icon: Wallet },
];
