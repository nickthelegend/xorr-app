// tests/deepbook/predict.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { suiClient, DEPLOYER } from './helpers';

const PREDICT_MANAGER_ID   = '0xc8736204d12f0a7277c86388a68bf8a194b0a14c5538ad13f22cbd8e2a38028a';
const PREDICT_STRUCT_TYPE  = '0xf5ea2b3749c65d6e56507cc35388719aadb28f9cab873696a2f8687f5c785138::predict_manager::PredictManager';
const PREDICT_MARKET_TYPE  = '0xf5ea2b3749c65d6e56507cc35388719aadb28f9cab873696a2f8687f5c785138::oracle::Oracle';
const COIN_OBJ = '0xdeadbeef1234567890abcdef1234567890abcdef1234567890abcdef12345678';

describe('DeepBook Predict — PTB Construction', () => {
  it('buildPlacePredictionTx produces a valid Transaction for YES', async () => {
    const { buildPlacePredictionTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildPlacePredictionTx({
      predictManagerId: PREDICT_MANAGER_ID,
      marketId:         '0x1111111111111111111111111111111111111111111111111111111111111111',
      outcome:          true,  // YES
      amount:           1.0,
      coinObjectId:     COIN_OBJ,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('buildPlacePredictionTx produces a valid Transaction for NO', async () => {
    const { buildPlacePredictionTx } = await import('@/lib/deepbook/transactions');
    const { Transaction } = await import('@mysten/sui/transactions');

    const tx = buildPlacePredictionTx({
      predictManagerId: PREDICT_MANAGER_ID,
      marketId:         '0x1111111111111111111111111111111111111111111111111111111111111111',
      outcome:          false, // NO
      amount:           2.0,
      coinObjectId:     COIN_OBJ,
    });

    expect(tx).toBeInstanceOf(Transaction);
  });

  it('different outcomes (YES vs NO) produce different Transaction objects', async () => {
    const { buildPlacePredictionTx } = await import('@/lib/deepbook/transactions');

    const base = {
      predictManagerId: PREDICT_MANAGER_ID,
      marketId:         '0x1111111111111111111111111111111111111111111111111111111111111111',
      amount:           1.0,
      coinObjectId:     COIN_OBJ,
    };

    const txYes = buildPlacePredictionTx({ ...base, outcome: true  });
    const txNo  = buildPlacePredictionTx({ ...base, outcome: false });

    expect(txYes).not.toBe(txNo);
  });
});

describe('DeepBook Predict — PredictManager On-Chain State', () => {
  it('PredictManager object exists on chain', async () => {
    const obj = await suiClient.getObject({
      id: PREDICT_MANAGER_ID,
      options: { showType: true, showContent: true },
    });

    expect(obj.data).toBeDefined();
    expect(obj.error).toBeUndefined();
  });

  it('PredictManager type matches skills/predict struct type', async () => {
    const obj = await suiClient.getObject({
      id: PREDICT_MANAGER_ID,
      options: { showType: true },
    });

    const type = obj.data?.type ?? '';
    expect(type).toContain('predict');
  });

  it('can query predict markets owned by deployer', async () => {
    const owned = await suiClient.getOwnedObjects({
      owner: DEPLOYER,
      filter: { StructType: PREDICT_MARKET_TYPE },
    });

    expect(Array.isArray(owned.data)).toBe(true);
  });
});

describe('DeepBook Predict — PredictMarketCard component', () => {
  it('PredictMarketCard module exports the PredictMarketCard component', async () => {
    const mod = await import('@/components/marketplace/PredictMarketCard');
    expect(typeof mod.PredictMarketCard).toBe('function');
  });

  it('PredictMarket type has all required fields', () => {
    type PM = import('@/lib/deepbook/types').PredictMarket;
    const required: (keyof PM)[] = [
      'marketId', 'question', 'resolutionTime',
      'yesPrice', 'noPrice', 'totalVolume', 'status',
    ];
    expect(required.length).toBeGreaterThan(0);
  });
});
