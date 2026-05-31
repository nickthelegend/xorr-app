export type OrderSide = 'bid' | 'ask';
export type OrderType = 'limit' | 'market';
export type SelfMatchingOption = 'allow' | 'cancel_taker' | 'cancel_maker';

export interface OrderBookLevel {
  price: number;
  quantity: number;
  total: number;
}

export interface OrderBookSnapshot {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  bestBid: number;
  bestAsk: number;
  spread: number;
  midPrice: number;
}

export interface OpenOrder {
  orderId: string;
  poolId: string;
  side: OrderSide;
  price: number;
  originalQuantity: number;
  remainingQuantity: number;
  filledQuantity: number;
  status: 'open' | 'partially_filled' | 'filled' | 'cancelled';
  timestamp: number;
}

export interface TradeHistoryEntry {
  orderId: string;
  side: OrderSide;
  price: number;
  quantity: number;
  fee: number;
  timestamp: number;
  txDigest: string;
}

export interface BalanceManagerState {
  baseBalance: number;
  quoteBalance: number;
  lockedBase: number;
  lockedQuote: number;
  hasTradeCap: boolean;
}

export interface PredictMarket {
  marketId: string;
  question: string;
  resolutionTime: number;
  yesPrice: number;
  noPrice: number;
  totalVolume: number;
  status: 'open' | 'resolved' | 'voided';
  outcome?: boolean;
}
