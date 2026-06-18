"use client";

// Browser agent wallet panel — generate / unlock a Sui keypair that lives
// only in this browser (encrypted with a passphrase). Once unlocked it's held
// in memory so autonomous builder nodes (e.g. DeepBook trade nodes) can sign
// trades. The private key is never sent to any server.

import { useEffect, useState } from "react";
import {
  createAgentWallet,
  unlockAgentWallet,
  saveAgentWallet,
  loadStoredAgentWallet,
  clearAgentWallet,
  setActiveAgentKeypair,
  getActiveAgentKeypair,
  type StoredAgentWallet,
} from "@/lib/agent-builder/sui-agent-wallet";

export function AgentWalletPanel() {
  const [stored, setStored] = useState<StoredAgentWallet | null>(null);
  const [pass, setPass] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setStored(loadStoredAgentWallet());
    setUnlocked(getActiveAgentKeypair() !== null);
  }, []);

  async function create() {
    try {
      const w = await createAgentWallet(pass);
      saveAgentWallet(w);
      setStored(w);
      setMsg("Agent wallet created. Now unlock + fund it.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    }
  }

  async function unlock() {
    if (!stored) return;
    try {
      const kp = await unlockAgentWallet(stored, pass);
      setActiveAgentKeypair(kp);
      setUnlocked(true);
      setMsg("Unlocked — the agent can now sign trades this session.");
      setPass("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    }
  }

  function reset() {
    clearAgentWallet();
    setActiveAgentKeypair(null);
    setStored(null);
    setUnlocked(false);
    setMsg("Cleared.");
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-200">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Browser Agent Wallet</h3>
        <span className={`rounded px-2 py-0.5 text-xs ${unlocked ? "bg-emerald-900 text-emerald-300" : stored ? "bg-amber-900 text-amber-300" : "bg-zinc-800 text-zinc-400"}`}>
          {unlocked ? "unlocked" : stored ? "locked" : "none"}
        </span>
      </div>

      {stored && (
        <p className="mt-2 break-all text-xs text-zinc-400">
          {stored.address}
          {" · "}
          <a
            className="text-indigo-400 underline"
            href={`https://faucet.sui.io/?address=${stored.address}`}
            target="_blank"
            rel="noreferrer"
          >
            fund (testnet)
          </a>
        </p>
      )}

      <input
        type="password"
        value={pass}
        onChange={(e) => setPass(e.target.value)}
        placeholder="passphrase (min 6 chars)"
        className="mt-3 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs"
      />

      <div className="mt-2 flex gap-2">
        {!stored ? (
          <button onClick={create} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium">
            Create agent wallet
          </button>
        ) : (
          <button onClick={unlock} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium">
            Unlock
          </button>
        )}
        {stored && (
          <button onClick={reset} className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300">
            Reset
          </button>
        )}
      </div>

      {msg && <p className="mt-2 text-xs text-zinc-400">{msg}</p>}
      <p className="mt-2 text-[11px] text-zinc-600">
        Key is encrypted (PBKDF2 + AES-GCM) in this browser only — never sent to a server.
      </p>
    </div>
  );
}
