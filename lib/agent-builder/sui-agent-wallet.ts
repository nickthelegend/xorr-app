// Browser-side Sui agent wallet.
//
// Generates an Ed25519 keypair for an autonomous agent, encrypts the secret
// key with a user passphrase (PBKDF2 + AES-256-GCM via WebCrypto), and stores
// ONLY the ciphertext in localStorage. The plaintext key never leaves the
// browser and is never sent to any server. Trades for browser-based agents are
// signed locally with this keypair.
//
// Crypto is WebCrypto (works in browsers and Node 20+ for tests). localStorage
// access is guarded so this module is import-safe during SSR.

import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import { SuiJsonRpcClient, getJsonRpcFullnodeUrl } from "@mysten/sui/jsonRpc";
import { fromBase64, toBase64 } from "@mysten/sui/utils";

const STORAGE_KEY = "xorr.agentWallet.v1";
const PBKDF2_ITERS = 210_000;

export interface StoredAgentWallet {
  address: string;
  /** base64 — PBKDF2 salt (16 bytes). */
  salt: string;
  /** base64 — AES-GCM iv (12 bytes). */
  iv: string;
  /** base64 — AES-GCM ciphertext of the 32-byte ed25519 secret key. */
  ct: string;
  createdAt: number;
}

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey("raw", enc.encode(passphrase), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: PBKDF2_ITERS, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

/** Generate a fresh agent wallet, encrypting the secret under `passphrase`. */
export async function createAgentWallet(passphrase: string): Promise<StoredAgentWallet> {
  if (!passphrase || passphrase.length < 6) throw new Error("passphrase must be at least 6 chars");
  const kp = Ed25519Keypair.generate();
  const secret = kp.getSecretKey(); // Bech32 `suiprivkey1...`
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const ctBuf = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    new TextEncoder().encode(secret) as BufferSource,
  );
  return {
    address: kp.toSuiAddress(),
    salt: toBase64(salt),
    iv: toBase64(iv),
    ct: toBase64(new Uint8Array(ctBuf)),
    createdAt: Date.now(),
  };
}

/** Decrypt a stored agent wallet back into a usable keypair. */
export async function unlockAgentWallet(
  stored: StoredAgentWallet,
  passphrase: string,
): Promise<Ed25519Keypair> {
  const key = await deriveKey(passphrase, fromBase64(stored.salt));
  let plainBuf: ArrayBuffer;
  try {
    plainBuf = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(stored.iv) as BufferSource },
      key,
      fromBase64(stored.ct) as BufferSource,
    );
  } catch {
    throw new Error("wrong passphrase or corrupted wallet");
  }
  const secret = new TextDecoder().decode(plainBuf);
  const kp = Ed25519Keypair.fromSecretKey(secret);
  if (kp.toSuiAddress() !== stored.address) throw new Error("address mismatch after unlock");
  return kp;
}

// ── localStorage persistence (browser-only) ──────────────────────────────────

export function saveAgentWallet(w: StoredAgentWallet): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(w));
}

export function loadStoredAgentWallet(): StoredAgentWallet | null {
  if (typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as StoredAgentWallet) : null;
}

export function clearAgentWallet(): void {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function agentSuiClient(): SuiJsonRpcClient {
  return new SuiJsonRpcClient({ url: getJsonRpcFullnodeUrl("testnet"), network: "testnet" });
}

// ── Session-held unlocked keypair ────────────────────────────────────────────
// After the user unlocks the agent wallet, the keypair is held in memory for
// the session so autonomous builder nodes can sign trades without re-prompting.
// Never persisted in plaintext.
let _active: Ed25519Keypair | null = null;
export function setActiveAgentKeypair(kp: Ed25519Keypair | null): void {
  _active = kp;
}
export function getActiveAgentKeypair(): Ed25519Keypair | null {
  return _active;
}
