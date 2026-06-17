"use client";
import { useEffect } from "react";
import { initializeSandboxPools as initClient } from "@/lib/deepbook/client";
import { initializeSandboxPools as initConfig } from "@/lib/deepbook/config";

export function SandboxProvider() {
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch("/api/sandbox-config");
        if (res.ok) {
          const data = await res.json();
          if (data && data.success && data.manifest) {
            console.info("Found local sandbox manifest. Overriding pool and coin config:", data.manifest);
            initClient(data.manifest);
            initConfig(data.manifest);
          }
        }
      } catch (e) {
        console.warn("Failed to load local sandbox manifest:", e);
      }
    };
    fetchConfig();
  }, []);

  return null;
}
