export type PortfolioUniverse = {
  userId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
  universeSecurities: UniverseSecurity[];
};

export type UniverseSecurity = {
  id: number;
  securityId: number;
  isin: string;
  symbol: string;
  industry: string;
  name: string;
  image: string;
  ltp: string;
  previousClose: string;
  zScore: string;
  zRank: number;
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
      weight: string;
      value: string;
      normalizedValue: string;
      zNormalizedValue: string;
    }[];
  };
};
