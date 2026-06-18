// XORR confidential (dark-pool) trading config.
//
// Wires the trade UI to YOUR deployed `xorr` Move package (Phase B, live on
// testnet) and the Mysten Seal testnet key server used to encrypt order
// envelopes. The matching enclave fields (enclaveId / enclaveUrl / PCRs) stay
// empty until Phase C — you build your own Nautilus enclave on AWS and register
// it on-chain. Until then orders can be *submitted* (sealed + collateral locked)
// but nothing will *match/settle*, because no enclave is watching.
//
// Source IDs: xorr-confidential-sdk/deployments/testnet.json

export const CONFIDENTIAL_NETWORK = "testnet" as const;

/** Your published `xorr` confidential pool package. */
export const CONFIDENTIAL_PACKAGE_ID =
  "0xc90b8bc3a06c9efe254184d05cb1438f804afba6bc90a86c16fd5d19e78d3a89";

/** Shared `Pool` object created in `xorr::xorr::init`. */
export const CONFIDENTIAL_POOL_ID =
  "0xccaab40fffa95cacac412c5cef1f5d1b5fb3ca433ad506683d3116a847e1c4c1";

/** Shared `EnclaveConfig<XORR>` — holds the registered PCRs (PCR0/1 62facee5…, PCR2 21b9efbc…). */
export const CONFIDENTIAL_ENCLAVE_CONFIG_ID =
  "0xc86a89c790054cbdf24a48563214bc3367277e1302781254434ea14de8fea40e";

/** Mysten `enclave` dependency package on testnet (Nautilus framework). */
export const CONFIDENTIAL_ENCLAVE_PACKAGE_ID =
  "0x8ecf22e78c90c3e32833d76d82415d7e4227ea370bec4efdad4c4830cbda9e49";

/** Admin `Cap<XORR>` (owned by the xorr-deployer key). */
export const CONFIDENTIAL_CAP_ID =
  "0x1295058e5013746f2239adf8bfe3196b7c018c5ef52d024e315231ab38618814";

/** Phase C ✅ — registered `Enclave<XORR>` object + the enclave's HTTP endpoint. */
export const CONFIDENTIAL_ENCLAVE_ID =
  "0x017e884545aaa600e872df5e3163c2725262057982de11be633176453cca27bb";
export const CONFIDENTIAL_ENCLAVE_URL = "http://54.224.120.232:3000";

/** Enclave signing pubkey bound on-chain (Enclave<XORR>.pk), for reference. */
export const CONFIDENTIAL_ENCLAVE_PK =
  "1b250be06dd80370ff11f0b8fe17d4f32da4485005bf9d72a033933709d45777";

/** True once your enclave is built + registered (Phase C). Gate "settle" UI on this. */
export const CONFIDENTIAL_ENCLAVE_READY: boolean = CONFIDENTIAL_ENCLAVE_ID.length > 0;

/** Mysten Seal threshold-IBE key server (testnet). */
export const SEAL_KEY_SERVER = {
  objectId: "0xb012378c9f3799fb5b1a7083da74a4069e3c3f1c93de0b27212a5799ce1e1e98",
  aggregatorUrl: "https://seal-aggregator-testnet.mystenlabs.com",
  weight: 1,
} as const;

/** Key shares required to decrypt. 1 on testnet (single key server). */
export const SEAL_THRESHOLD = 1;

/** Skip key-server attestation verification on testnet; true on mainnet. */
export const SEAL_VERIFY_KEY_SERVERS = false;

/** Base asset traded confidentially (SUI for now, matching the pool). */
export const CONFIDENTIAL_BASE_COIN_TYPE = "0x2::sui::SUI";
