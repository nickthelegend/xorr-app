import { describe, it, expect, beforeAll } from "vitest";
import fs from "fs";
import path from "path";
import { SuiJsonRpcClient as SuiClient } from "@mysten/sui/jsonRpc";
import { Transaction } from "@mysten/sui/transactions";
import { decodeSuiPrivateKey } from "@mysten/sui/cryptography";
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import dotenv from "dotenv";

// Load dotenv to get SUI_DEPLOYER_PRIVATE_KEY
dotenv.config();

// Attempt to load sandbox manifest
const getSandboxManifest = () => {
  try {
    const manifestPath = path.resolve(
      process.cwd(),
      "../deepbook-sandbox/sandbox/deployments/localnet.json"
    );
    if (fs.existsSync(manifestPath)) {
      return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    }
  } catch (e) {
    // Ignore errors
  }
  return null;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to pad/normalize a Sui address to exactly 64 hex characters
function padAddress(addr: string): string {
  const clean = addr.startsWith("0x") ? addr.slice(2) : addr;
  return "0x" + clean.padStart(64, "0");
}

// Faucet helper to request SUI/DEEP/USDC from sandbox faucet
async function fundAddress(address: string, token: "SUI" | "DEEP" | "USDC", amount: number = 2000) {
  try {
    const padded = padAddress(address);
    const payload = token === "SUI" 
      ? { address: padded, token } 
      : { address: padded, token, amount };

    const res = await fetch("http://localhost:9009/faucet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      console.warn(`Faucet request failed for ${token}: ${res.statusText}`);
    }
  } catch (e) {
    console.warn(`Faucet connection error for ${token}:`, e);
  }
}

describe("DeepBook V3 & Margin — E2E Sandbox Integration Tests (No Mocks)", () => {
  let manifest: any;
  let suiClient: SuiClient;
  let keypair: Ed25519Keypair;
  let address: string;

  let DEEPBOOK_PKG: string;
  let MARGIN_PKG: string;
  let DEEP_COIN_TYPE: string;
  let USDC_COIN_TYPE: string;
  let SUI_COIN_TYPE = "0x2::sui::SUI";

  let SUI_USDC_POOL: string;
  let DEEP_SUI_POOL: string;

  let balanceManagerId: string;
  let marginManagerId: string;
  let deepbookRegistryId: string;
  let marginRegistryId: string;
  let deepbookAdminCapId: string;

  beforeAll(async () => {
    manifest = getSandboxManifest();
    expect(manifest).toBeDefined();
    expect(manifest.network.rpcUrl).toBe("http://127.0.0.1:9000");

    suiClient = new SuiClient({ url: manifest.network.rpcUrl });

    // Load private key
    const privateKey = process.env.SUI_DEPLOYER_PRIVATE_KEY;
    expect(privateKey).toBeDefined();

    const decoded = decodeSuiPrivateKey(privateKey!);
    keypair = Ed25519Keypair.fromSecretKey(decoded.secretKey);
    address = keypair.toSuiAddress();

    DEEPBOOK_PKG = manifest.packages.deepbook.packageId;
    MARGIN_PKG = manifest.packages.deepbook_margin.packageId;
    DEEP_COIN_TYPE = manifest.pools.DEEP_SUI.baseCoinType;
    USDC_COIN_TYPE = manifest.pools.SUI_USDC.quoteCoinType;

    SUI_USDC_POOL = manifest.pools.SUI_USDC.poolId;
    DEEP_SUI_POOL = manifest.pools.DEEP_SUI.poolId;

    const dbRegistryObj = manifest.packages.deepbook.objects.find(
      (obj: any) => obj.objectType.endsWith("::registry::Registry")
    );
    expect(dbRegistryObj).toBeDefined();
    deepbookRegistryId = dbRegistryObj.objectId;

    const marginRegistryObj = manifest.packages.deepbook_margin.objects.find(
      (obj: any) => obj.objectType.endsWith("::margin_registry::MarginRegistry")
    );
    expect(marginRegistryObj).toBeDefined();
    marginRegistryId = marginRegistryObj.objectId;

    const dbAdminCapObj = manifest.packages.deepbook.objects.find(
      (obj: any) => obj.objectType.endsWith("::registry::DeepbookAdminCap")
    );
    expect(dbAdminCapObj).toBeDefined();
    deepbookAdminCapId = dbAdminCapObj.objectId;

    // Fund SUI from faucet for the deployer address
    await fundAddress(address, "SUI");
    await sleep(1000);

    // Rebalance DEEP and USDC from MM to Deployer
    try {
      const mmDecoded = decodeSuiPrivateKey("suiprivkey1qrg4rdez8uj0hazxr32empywx89z7nekadncp7wedhp3px8243vg6slxl04");
      const mmKeypair = Ed25519Keypair.fromSecretKey(mmDecoded.secretKey);
      const mmAddress = mmKeypair.toSuiAddress();
      console.log("MM ADDRESS:", mmAddress);

      // Check deployer's balances
      const deployerDeepCoins = await suiClient.getCoins({ owner: address, coinType: DEEP_COIN_TYPE });
      const deployerUsdcCoins = await suiClient.getCoins({ owner: address, coinType: USDC_COIN_TYPE });
      const totalDeployerDeep = deployerDeepCoins.data.reduce((acc, c) => acc + BigInt(c.balance), 0n);
      const totalDeployerUsdc = deployerUsdcCoins.data.reduce((acc, c) => acc + BigInt(c.balance), 0n);

      console.log("DEPLOYER DEEP:", totalDeployerDeep.toString(), "USDC:", totalDeployerUsdc.toString());

      if (totalDeployerDeep < 5000000000n || totalDeployerUsdc < 5000000000n) {
        console.log("Deployer needs funds. Rebalancing from MM...");
        const rebalanceTx = new Transaction();

        if (totalDeployerDeep < 5000000000n) {
          const mmDeepCoins = await suiClient.getCoins({ owner: mmAddress, coinType: DEEP_COIN_TYPE });
          console.log("MM DEEP Coins count:", mmDeepCoins.data.length);
          if (mmDeepCoins.data.length > 0) {
            const sorted = [...mmDeepCoins.data].sort((a, b) => Number(b.balance) - Number(a.balance));
            const coinToTransfer = rebalanceTx.splitCoins(
              rebalanceTx.object(sorted[0].coinObjectId),
              [rebalanceTx.pure.u64(10000000000n)] // 10,000 DEEP
            );
            rebalanceTx.transferObjects([coinToTransfer], rebalanceTx.pure.address(address));
          }
        }

        if (totalDeployerUsdc < 5000000000n) {
          const mmUsdcCoins = await suiClient.getCoins({ owner: mmAddress, coinType: USDC_COIN_TYPE });
          console.log("MM USDC Coins count:", mmUsdcCoins.data.length);
          if (mmUsdcCoins.data.length > 0) {
            const sorted = [...mmUsdcCoins.data].sort((a, b) => Number(b.balance) - Number(a.balance));
            const coinToTransfer = rebalanceTx.splitCoins(
              rebalanceTx.object(sorted[0].coinObjectId),
              [rebalanceTx.pure.u64(10000000000n)] // 10,000 USDC
            );
            rebalanceTx.transferObjects([coinToTransfer], rebalanceTx.pure.address(address));
          }
        }

        if (rebalanceTx.getData().commands.length > 0) {
          // Fund MM address with SUI from faucet first to pay for gas
          await fundAddress(mmAddress, "SUI");
          await sleep(1500);

          const rebalanceResult = await suiClient.signAndExecuteTransaction({
            transaction: rebalanceTx,
            signer: mmKeypair,
            options: { showEffects: true }
          });
          console.log("REBALANCE TX RESULT STATUS:", rebalanceResult.effects?.status.status);
          await sleep(2000);
        }
      }
    } catch (e) {
      console.warn("Rebalance failed:", e);
    }

    // Dynamically authorize MarginApp in deepbook registry if not already authorized
    try {
      const authTx = new Transaction();
      authTx.moveCall({
        target: `${DEEPBOOK_PKG}::registry::authorize_app`,
        typeArguments: [`${MARGIN_PKG}::margin_manager::MarginApp`],
        arguments: [
          authTx.object(deepbookRegistryId),
          authTx.object(deepbookAdminCapId)
        ]
      });
      await suiClient.signAndExecuteTransaction({
        transaction: authTx,
        signer: keypair,
      });
      await new Promise((resolve) => setTimeout(resolve, 1500));
    } catch (e) {
      // Ignore if already authorized or setup errors
    }
  });

  it("Step 1: Instantiates a new BalanceManager and shares it on localnet", async () => {
    const tx = new Transaction();
    
    // Create new balance manager
    const [bm] = tx.moveCall({
      target: `${DEEPBOOK_PKG}::balance_manager::new`
    });

    // Share balance manager
    tx.moveCall({
      target: "0x2::transfer::public_share_object",
      typeArguments: [`${DEEPBOOK_PKG}::balance_manager::BalanceManager`],
      arguments: [bm]
    });

    const result = await suiClient.signAndExecuteTransaction({
      transaction: tx,
      signer: keypair,
      options: { showEffects: true }
    });

    console.log("STEP 1 RESULT:", JSON.stringify(result, null, 2));

    expect(result.effects?.status.status).toBe("success");

    // Extract the shared BalanceManager object ID from created effects
    const bmObj = result.effects?.created?.find(
      (c: any) => c.owner && typeof c.owner === "object" && "Shared" in c.owner
    );
    expect(bmObj).toBeDefined();
    balanceManagerId = bmObj!.reference.objectId;
    expect(balanceManagerId.startsWith("0x")).toBe(true);
  });

  it("Step 2: Deposits DEEP tokens into the BalanceManager", async () => {
    await sleep(3500);
    // Get DEEP coins owned by address
    const deepCoins = await suiClient.getCoins({
      owner: address,
      coinType: DEEP_COIN_TYPE
    });
    expect(deepCoins.data.length).toBeGreaterThan(0);
    const sortedDeepCoins = [...deepCoins.data].sort((a, b) => Number(b.balance) - Number(a.balance));
    const targetCoin = sortedDeepCoins[0].coinObjectId;

    const tx = new Transaction();
    tx.moveCall({
      target: `${DEEPBOOK_PKG}::balance_manager::deposit`,
      typeArguments: [DEEP_COIN_TYPE],
      arguments: [
        tx.object(balanceManagerId),
        tx.object(targetCoin)
      ]
    });

    const result = await suiClient.signAndExecuteTransaction({
      transaction: tx,
      signer: keypair,
      options: { showEffects: true }
    });

    expect(result.effects?.status.status).toBe("success");
  });

  it("Step 3: Places a limit SUI buy order (Bid) using deposited BalanceManager SUI/USDC", async () => {
    await sleep(3500);
    // Top up BalanceManager with USDC first
    const usdcCoins = await suiClient.getCoins({
      owner: address,
      coinType: USDC_COIN_TYPE
    });
    expect(usdcCoins.data.length).toBeGreaterThan(0);
    const sortedUsdcCoins = [...usdcCoins.data].sort((a, b) => Number(b.balance) - Number(a.balance));
    const usdcCoin = sortedUsdcCoins[0].coinObjectId;

    const depositTx = new Transaction();
    depositTx.moveCall({
      target: `${DEEPBOOK_PKG}::balance_manager::deposit`,
      typeArguments: [USDC_COIN_TYPE],
      arguments: [
        depositTx.object(balanceManagerId),
        depositTx.object(usdcCoin)
      ]
    });

    const depResult = await suiClient.signAndExecuteTransaction({
      transaction: depositTx,
      signer: keypair,
      options: { showEffects: true }
    });
    expect(depResult.effects?.status.status).toBe("success");
    await sleep(3500);

    // Print BalanceManager dynamic fields to check current balances
    try {
      const dfs = await suiClient.getDynamicFields({ parentId: balanceManagerId });
      console.log("BalanceManager Dynamic Fields:", JSON.stringify(dfs, null, 2));
      for (const field of dfs.data) {
        const obj = await suiClient.getObject({ id: field.objectId, options: { showContent: true } });
        console.log("Field Name:", JSON.stringify(field.name, null, 2));
        console.log("Field Content:", JSON.stringify(obj.data, null, 2));
      }
    } catch (e) {
      console.warn("Failed to query BalanceManager fields:", e);
    }

    // Place a limit bid: buy SUI with USDC
    const limitTx = new Transaction();
    
    // We buy 5 SUI (in MIST = 5,000,000,000) at 1.25 USDC (in USDC units = 1.25 * 1e6 = 1,250,000)
    // Wait, on-chain price representation is base/quote scaled by ticks.
    // Price units are scaled to 1e9 multiplier. So 1.25 is 1,250,000,000.
    const priceMist = 1250000000n; // 1.25 scaled by 1e9
    const qtyMist = 5000000000n; // 5 SUI

    const [proof] = limitTx.moveCall({
      target: `${DEEPBOOK_PKG}::balance_manager::generate_proof_as_owner`,
      arguments: [limitTx.object(balanceManagerId)]
    });

    limitTx.moveCall({
      target: `${DEEPBOOK_PKG}::pool::place_limit_order`,
      typeArguments: [SUI_COIN_TYPE, USDC_COIN_TYPE],
      arguments: [
        limitTx.object(SUI_USDC_POOL),
        limitTx.object(balanceManagerId),
        proof,
        limitTx.pure.u64(9999), // clientOrderId
        limitTx.pure.u8(0), // order_type: limit order
        limitTx.pure.u8(0), // self_matching_option: allow
        limitTx.pure.u64(priceMist),
        limitTx.pure.u64(qtyMist),
        limitTx.pure.bool(true), // is_bid = true (Buy)
        limitTx.pure.bool(false), // pay_with_deep = false
        limitTx.pure.u64(Date.now() + 86400000), // expiration
        limitTx.object("0x6") // clock
      ]
    });

    const result = await suiClient.signAndExecuteTransaction({
      transaction: limitTx,
      signer: keypair,
      options: { showEffects: true }
    });

    expect(result.effects?.status.status).toBe("success");
  });

  it("Step 4: Withdraws DEEP from the BalanceManager back to the wallet", async () => {
    await sleep(3500);
    const tx = new Transaction();
    
    // Withdraw 10 DEEP (10 * 1e6 = 10,000,000)
    const coin = tx.moveCall({
      target: `${DEEPBOOK_PKG}::balance_manager::withdraw`,
      typeArguments: [DEEP_COIN_TYPE],
      arguments: [
        tx.object(balanceManagerId),
        tx.pure.u64(10000000)
      ]
    });

    tx.transferObjects([coin], tx.pure.address(address));

    const result = await suiClient.signAndExecuteTransaction({
      transaction: tx,
      signer: keypair,
      options: { showEffects: true }
    });

    expect(result.effects?.status.status).toBe("success");
  });

  it("Step 5: Creates a shared MarginManager associated with the SUI_USDC pool", async () => {
    await sleep(3500);
    const tx = new Transaction();

    // Create and share MarginManager
    tx.moveCall({
      target: `${MARGIN_PKG}::margin_manager::new`,
      typeArguments: [SUI_COIN_TYPE, USDC_COIN_TYPE],
      arguments: [
        tx.object(SUI_USDC_POOL),
        tx.object(deepbookRegistryId),
        tx.object(marginRegistryId),
        tx.object("0x6") // clock
      ]
    });

    const result = await suiClient.signAndExecuteTransaction({
      transaction: tx,
      signer: keypair,
      options: { showEffects: true }
    });

    expect(result.effects?.status.status).toBe("success");

    // Extract the shared MarginManager ID from created effects
    const mmObj = result.effects?.created?.find(
      (c: any) => c.owner && typeof c.owner === "object" && "Shared" in c.owner
    );
    expect(mmObj).toBeDefined();
    marginManagerId = mmObj!.reference.objectId;
    expect(marginManagerId.startsWith("0x")).toBe(true);
  });
});
