// tests/deepbook/order-book.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { makeDeepBookClient, assertPositiveNumber } from './helpers';
import type { DeepBookClient } from '@mysten/deepbook-v3';

describe('DeepBook V3 — Order Book', () => {
  let db: DeepBookClient;

  beforeAll(() => {
    db = makeDeepBookClient();
  });

  describe('DEEP_SUI pool (DeepBook native)', () => {
    it('getLevel2TicksFromMid resolves without throwing', async () => {
      const result = await db.getLevel2TicksFromMid('DEEP_SUI', 5);
      expect(result).toBeDefined();
    });

    it('returns bids and asks arrays', async () => {
      const result = await db.getLevel2TicksFromMid('DEEP_SUI', 5);
      expect(Array.isArray(result.bid_prices)).toBe(true);
      expect(Array.isArray(result.bid_quantities)).toBe(true);
      expect(Array.isArray(result.ask_prices)).toBe(true);
      expect(Array.isArray(result.ask_quantities)).toBe(true);
    });

    it('each bid level has valid price and quantity if present', async () => {
      const result = await db.getLevel2TicksFromMid('DEEP_SUI', 5);
      for (const price of result.bid_prices ?? []) {
        assertPositiveNumber(price, 'bid_price');
      }
      for (const qty of result.bid_quantities ?? []) {
        assertPositiveNumber(qty, 'bid_quantity');
      }
    });

    it('each ask level has valid price and quantity if present', async () => {
      const result = await db.getLevel2TicksFromMid('DEEP_SUI', 5);
      for (const price of result.ask_prices ?? []) {
        assertPositiveNumber(price, 'ask_price');
      }
      for (const qty of result.ask_quantities ?? []) {
        assertPositiveNumber(qty, 'ask_quantity');
      }
    });

    it('bids are sorted descending by price (highest bid first)', async () => {
      const result = await db.getLevel2TicksFromMid('DEEP_SUI', 10);
      const prices = (result.bid_prices ?? []).map(Number);
      for (let i = 1; i < prices.length; i++) {
        expect(prices[i]).toBeLessThanOrEqual(prices[i - 1]);
      }
    });

    it('asks are sorted ascending by price (lowest ask first)', async () => {
      const result = await db.getLevel2TicksFromMid('DEEP_SUI', 10);
      const prices = (result.ask_prices ?? []).map(Number);
      for (let i = 1; i < prices.length; i++) {
        expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
      }
    });

    it('depth parameter restricts results to at most specified ticks', async () => {
      const result = await db.getLevel2TicksFromMid('DEEP_SUI', 5);
      expect((result.bid_prices ?? []).length).toBeLessThanOrEqual(5);
      expect((result.ask_prices ?? []).length).toBeLessThanOrEqual(5);
    });
  });
});
