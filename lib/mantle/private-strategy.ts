/**
 * Strategy Privacy Layer — AES-256-GCM (Sui-only, no Mantle).
 *
 * Encrypts a compiled strategy graph and returns a self-contained sealed blob.
 * The ciphertext is carried inside `rootHash` (base64) so no external storage
 * (formerly Mantle Storage) is required — the encrypted logic round-trips
 * through Supabase's existing columns. The plaintext graph never touches the DB.
 *
 *   STRATEGY_ENCRYPTION_KEY — 64 hex chars (32 bytes). Generate: openssl rand -hex 32
 *   Envelope: [ 12-byte IV ][ 16-byte GCM authTag ][ N-byte ciphertext ]
 */

export interface StrategyDraftPayload {
  nodes: unknown[]
  edges: unknown[]
  [key: string]: unknown
}

export interface EncryptedPayloadMarker {
  encrypted: true
  rootHash: string
}

export interface SealResult {
  /** base64(ciphertext) — self-contained encrypted blob (DB `mantle_root_hash`). */
  rootHash: string
  markerPayload: EncryptedPayloadMarker
  encryptedSize: number
}

const IV_BYTES = 12
const TAG_BYTES = 16

function getEncryptionKey(): Buffer {
  const hex = process.env.STRATEGY_ENCRYPTION_KEY
  if (!hex || hex.length !== 64) {
    throw new Error(
      'STRATEGY_ENCRYPTION_KEY must be a 64-character hex string (32 bytes). ' +
        'Generate one with: openssl rand -hex 32',
    )
  }
  return Buffer.from(hex, 'hex')
}

function encrypt(plaintext: string): Buffer {
  const crypto = require('crypto') as typeof import('crypto')
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(IV_BYTES)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()
  return Buffer.concat([iv, authTag, ciphertext])
}

function decrypt(blob: Uint8Array): string {
  const crypto = require('crypto') as typeof import('crypto')
  const key = getEncryptionKey()
  const buf = Buffer.from(blob)
  if (buf.length < IV_BYTES + TAG_BYTES + 1) throw new Error('Encrypted blob too short — corrupted.')
  const iv = buf.subarray(0, IV_BYTES)
  const authTag = buf.subarray(IV_BYTES, IV_BYTES + TAG_BYTES)
  const ciphertext = buf.subarray(IV_BYTES + TAG_BYTES)
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(authTag)
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
}

/** Seal a strategy payload: AES-encrypt, return a self-contained marker + blob. */
export async function sealStrategyPayload(payload: StrategyDraftPayload): Promise<SealResult> {
  const blob = encrypt(JSON.stringify(payload))
  const rootHash = blob.toString('base64')
  const markerPayload: EncryptedPayloadMarker = { encrypted: true, rootHash }
  return { rootHash, markerPayload, encryptedSize: blob.length }
}

/** Reverse of sealStrategyPayload — server-only; never bundled to the client. */
export async function unsealStrategyPayload(rootHash: string): Promise<StrategyDraftPayload> {
  const blob = Buffer.from(rootHash, 'base64')
  return JSON.parse(decrypt(blob)) as StrategyDraftPayload
}

/** Plain-English description of a strategy graph (local, no LLM/Mantle Compute). */
export async function generateHumanSummary(payload: StrategyDraftPayload): Promise<string> {
  const nodes = Array.isArray(payload.nodes) ? payload.nodes : []
  const edges = Array.isArray(payload.edges) ? payload.edges : []
  const types = nodes
    .map((n) => (n as { type?: string; data?: { type?: string } })?.type ?? (n as { data?: { type?: string } })?.data?.type)
    .filter(Boolean) as string[]
  const counts = types.reduce<Record<string, number>>((m, t) => ((m[t] = (m[t] ?? 0) + 1), m), {})
  const parts = Object.entries(counts).map(([t, c]) => `${c}× ${t}`)
  return `Strategy with ${nodes.length} node(s) and ${edges.length} connection(s): ${parts.join(', ') || 'empty graph'}.`
}
