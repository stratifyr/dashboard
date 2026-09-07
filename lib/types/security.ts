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
  createdAt: string;
  updatedAt: string;
  marketData?: {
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
};
