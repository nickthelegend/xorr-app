// DeepBook V3 trade helper for the agent builder.
//
// Builds a DeepBookClient for the browser agent wallet and places spot orders
// on a DeepBook pool. Works against testnet (built-in pools/coins) or the local
// DeepBook sandbox (localnet) — see ../../deepbook-sandbox.
//
// Patterns follow sui-deepbook-skills/skills/deepbookv3-sdk{,-orders,-balance-manager}.

import { DeepBookClient, testnetCoins, testnetPools } from "@mysten/deepbook-v3";
import { SuiJsonRpcClient, getJsonRpcFullnodeUrl } from "@mysten/sui/jsonRpc";
import { Transaction } from "@mysten/sui/transactions";
import type { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";

export type DeepBookEnv = "testnet" | "localnet";

const SANDBOX_RPC = "http://localhost:9000";

function rpcClient(env: DeepBookEnv): SuiJsonRpcClient {
  const url = env === "localnet" ? SANDBOX_RPC : getJsonRpcFullnodeUrl("testnet");
  return new SuiJsonRpcClient({ url, network: "testnet" });
}

/** A DeepBookClient bound to the agent wallet, with its BalanceManager registered. */
export function makeDeepBookClient(params: {
  env: DeepBookEnv;
  agentAddress: string;
  balanceManagerId: string;
}): DeepBookClient {
  return new DeepBookClient({
    client: rpcClient(params.env) as never,
    address: params.agentAddress,
    network: "testnet",
    balanceManagers: { AGENT: { address: params.balanceManagerId } },
    coins: testnetCoins,
    pools: testnetPools,
  });
}

export interface DeepBookMarketOrder {
  env: DeepBookEnv;
  poolKey: string;        // e.g. "SUI_DBUSDC"
  side: "buy" | "sell";
  quantity: number;       // standard decimal base units
  balanceManagerId: string;
  payWithDeep?: boolean;
}

/** Place a DeepBook market order signed by the agent wallet; returns the tx digest. */
export async function placeDeepBookMarketOrder(
  order: DeepBookMarketOrder,
  keypair: Ed25519Keypair,
): Promise<{ digest: string }> {
  const agentAddress = keypair.toSuiAddress();
  const db = makeDeepBookClient({ env: order.env, agentAddress, balanceManagerId: order.balanceManagerId });

  const tx = new Transaction();
  db.deepBook.placeMarketOrder({
    poolKey: order.poolKey,
    balanceManagerKey: "AGENT",
    clientOrderId: String(Date.now()),
    quantity: order.quantity,
    isBid: order.side === "buy",
    payWithDeep: order.payWithDeep ?? true,
  })(tx);
  tx.setSender(agentAddress);

  const res = await rpcClient(order.env).signAndExecuteTransaction({
    signer: keypair,
    transaction: tx,
    options: { showEffects: true },
  });
  if (res.effects?.status?.status !== "success") {
    throw new Error(`DeepBook order failed: ${JSON.stringify(res.effects?.status)}`);
  }
  return { digest: res.digest };
}
