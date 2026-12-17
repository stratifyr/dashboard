export type Security = {
  id: number;
  isin: string;
  symbol: string;
  industry: string;
  name: string;
  image: string;
  ltp: string;
  volume: number;
  freeFloatShares: number;
  previousClose: string;
  exchange: "NSE" | "NASDAQ";
  currency: "INR" | "USD";
  forexRate: number;
  createdAt: string;
  updatedAt: string;
  marketData?: MarketData;
};

export type SecurityHolding = {
  symbol: string;
  quantity: number;
  averagePrice: number;
  currency: "INR" | "USD";
};

export type MarketData = {
  date: string;
  open: string;
  close: string;
  high: string;
  low: string;
  volume: number;
  metrics: {
    id: number;
    name: string;
    type: string;
    period: number;
    value: number;
    normalizedValue: number;
  }[];
};
