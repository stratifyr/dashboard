export type Index = {
  id: number;
  name: string;
  value: number;
  previousClose: number;
  createdAt: string;
  updatedAt: string;
  marketData?: {
    date: string;
    open: string;
    close: string;
    high: string;
    low: string;
  };
  constituents: {
    id: number;
    indexId: number;
    securityId: number;
    isin: string;
    symbol: string;
    industry: string;
    name: string;
    image: string;
    ltp: number;
    volume: number;
    freeFloatShares: number;
    previousClose: number;
  }[];
};
