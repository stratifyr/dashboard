export type Index = {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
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
