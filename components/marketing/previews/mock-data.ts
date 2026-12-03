import type { BackTest } from "@/lib/types/backtest";
import type { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import type { Universe } from "@/lib/types/universe";

type HoldingSeed = {
  symbol: string;
  name: string;
  industry: string;
  quantity: number;
  averagePrice: number;
  ltp: number;
  previousClose: number;
  zRank: number;
};

const holdingSeeds: HoldingSeed[] = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries",
    industry: "Energy",
    quantity: 120,
    averagePrice: 2450,
    ltp: 2890,
    previousClose: 2860,
    zRank: 1,
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    industry: "IT",
    quantity: 60,
    averagePrice: 4350,
    ltp: 4120,
    previousClose: 4090,
    zRank: 2,
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank",
    industry: "Financials",
    quantity: 180,
    averagePrice: 1450,
    ltp: 1685,
    previousClose: 1672,
    zRank: 3,
  },
  {
    symbol: "INFY",
    name: "Infosys",
    industry: "IT",
    quantity: 90,
    averagePrice: 1500,
    ltp: 1780,
    previousClose: 1765,
    zRank: 4,
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank",
    industry: "Financials",
    quantity: 200,
    averagePrice: 980,
    ltp: 1240,
    previousClose: 1228,
    zRank: 5,
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel",
    industry: "Telecom",
    quantity: 100,
    averagePrice: 900,
    ltp: 1420,
    previousClose: 1402,
    zRank: 6,
  },
  {
    symbol: "SBIN",
    name: "State Bank of India",
    industry: "Financials",
    quantity: 250,
    averagePrice: 620,
    ltp: 810,
    previousClose: 805,
    zRank: 7,
  },
  {
    symbol: "ITC",
    name: "ITC",
    industry: "Consumer",
    quantity: 300,
    averagePrice: 500,
    ltp: 465,
    previousClose: 462,
    zRank: 8,
  },
  {
    symbol: "LT",
    name: "Larsen & Toubro",
    industry: "Industrials",
    quantity: 40,
    averagePrice: 2900,
    ltp: 3650,
    previousClose: 3610,
    zRank: 9,
  },
  {
    symbol: "KOTAKBANK",
    name: "Kotak Mahindra Bank",
    industry: "Financials",
    quantity: 80,
    averagePrice: 1700,
    ltp: 1790,
    previousClose: 1782,
    zRank: 10,
  },
  {
    symbol: "AXISBANK",
    name: "Axis Bank",
    industry: "Financials",
    quantity: 120,
    averagePrice: 950,
    ltp: 1160,
    previousClose: 1152,
    zRank: 11,
  },
  {
    symbol: "ASIANPAINT",
    name: "Asian Paints",
    industry: "Consumer",
    quantity: 50,
    averagePrice: 2900,
    ltp: 2450,
    previousClose: 2438,
    zRank: 12,
  },
  {
    symbol: "SUNPHARMA",
    name: "Sun Pharmaceutical",
    industry: "Healthcare",
    quantity: 80,
    averagePrice: 1250,
    ltp: 1720,
    previousClose: 1705,
    zRank: 13,
  },
  {
    symbol: "MARUTI",
    name: "Maruti Suzuki",
    industry: "Auto",
    quantity: 12,
    averagePrice: 13200,
    ltp: 12400,
    previousClose: 12310,
    zRank: 14,
  },
  {
    symbol: "TITAN",
    name: "Titan Company",
    industry: "Consumer",
    quantity: 35,
    averagePrice: 3200,
    ltp: 3380,
    previousClose: 3360,
    zRank: 15,
  },
];

const totalInvested = holdingSeeds.reduce(
  (sum, holding) => sum + holding.quantity * holding.averagePrice,
  0,
);

const totalMarketValue = holdingSeeds.reduce(
  (sum, holding) => sum + holding.quantity * holding.ltp,
  0,
);

export const mockHoldings: PortfolioHolding[] = holdingSeeds.map(
  (holding, index) => {
    const invested = holding.quantity * holding.averagePrice;
    const marketValue = holding.quantity * holding.ltp;

    return {
      universeSecurityId: index + 1,
      securityId: index + 101,
      symbol: holding.symbol,
      industry: holding.industry,
      name: holding.name,
      image: `/securities/${holding.symbol}.svg`,
      ltp: holding.ltp,
      previousClose: holding.previousClose,
      zRank: holding.zRank,
      zScore: Number((3.1 - index * 0.12).toFixed(2)),
      quantity: holding.quantity,
      averagePrice: holding.averagePrice,
      exchange: "NSE",
      currency: "INR",
      forexRate: 1,
      idealAllocation: Number((100 / holdingSeeds.length).toFixed(2)),
      currentAllocation: Number(
        ((marketValue / totalMarketValue) * 100).toFixed(2),
      ),
      invested,
      marketValue,
      pl: marketValue - invested,
    };
  },
);

export const mockPortfolio: Portfolio = {
  id: 1,
  userId: 1,
  name: "Nifty Momentum",
  cashBalance: 45000,
  invested: totalInvested,
  marketValue: totalMarketValue,
  pl: totalMarketValue - totalInvested,
  createdAt: "2025-01-12T09:30:00.000Z",
  updatedAt: "2026-12-01T10:15:00.000Z",
  universe: { id: 1, name: "NIFTY 100", size: 100 },
  strategy: {
    id: 1,
    name: "Momentum",
    rebalanceInterval: 30,
    noOfHoldings: holdingSeeds.length,
  },
  holdings: mockHoldings,
};

export const mockUniverse: Universe = {
  id: 1,
  portfolioId: mockPortfolio.id,
  name: mockPortfolio.universe.name,
  createdAt: mockPortfolio.createdAt,
  updatedAt: mockPortfolio.updatedAt,
  universeSecurities: mockHoldings.map((holding, index) => ({
    id: index + 1,
    universeId: 1,
    securityId: holding.securityId,
    symbol: holding.symbol,
    industry: holding.industry,
    name: holding.name,
    image: holding.image,
    ltp: holding.ltp,
    previousClose: holding.previousClose,
    zRank: holding.zRank,
    zScore: holding.zScore,
    quantity: holding.quantity,
    averagePrice: holding.averagePrice,
    exchange: holding.exchange,
    currency: holding.currency,
    forexRate: holding.forexRate,
    createdAt: mockPortfolio.createdAt,
    updatedAt: mockPortfolio.updatedAt,
  })),
};

const snapshotDates = [
  "2024-01-01",
  "2024-02-01",
  "2024-03-01",
  "2024-04-01",
  "2024-05-01",
  "2024-06-01",
  "2024-07-01",
  "2024-08-01",
  "2024-09-01",
  "2024-10-01",
  "2024-11-01",
  "2024-12-01",
  "2025-01-01",
  "2025-02-01",
  "2025-03-01",
  "2025-04-01",
  "2025-05-01",
  "2025-06-01",
  "2025-07-01",
  "2025-08-01",
  "2025-09-01",
  "2025-10-01",
  "2025-11-01",
  "2025-12-01",
];

const portfolioNav = [
  100, 102.4, 101.6, 104.9, 103.8, 107.2, 106.4, 109.8, 111.2, 110.4, 113.9,
  115.6, 114.2, 117.8, 119.4, 118.1, 121.6, 120.4, 123.9, 125.2, 124.1,
  127.6, 126.4, 128.2,
];

const benchmarkNav = [
  100, 100.9, 101.4, 102.8, 102.1, 103.7, 104.2, 105.6, 106.1, 105.4, 107.2,
  108.4, 107.9, 109.6, 110.8, 110.1, 111.9, 111.2, 113.4, 114.1, 113.5,
  115.2, 114.6, 113.2,
];

const lastIndex = snapshotDates.length - 1;

export const mockBackTest: BackTest = {
  startDate: snapshotDates[0],
  endDate: snapshotDates[lastIndex],
  trades: 48,
  tradeDays: 24,
  stt: "12450",
  investment: String(Math.round(totalInvested)),
  value: String(
    Math.round((totalInvested * portfolioNav[lastIndex]) / 100),
  ),
  pl: (portfolioNav[lastIndex] - 100).toFixed(2),
  nav: String(portfolioNav[lastIndex]),
  benchMarks: [
    {
      name: "Nifty 50",
      value: String(
        Math.round((totalInvested * benchmarkNav[lastIndex]) / 100),
      ),
      pl: (benchmarkNav[lastIndex] - 100).toFixed(2),
      nav: String(benchmarkNav[lastIndex]),
    },
  ],
  snapshots: snapshotDates.map((date, index) => ({
    date,
    cashBalance: "45000",
    stt: "12450",
    invested: String(Math.round(totalInvested)),
    value: String(
      Math.round((totalInvested * portfolioNav[index]) / 100),
    ),
    pl: (portfolioNav[index] - 100).toFixed(2),
    nav: String(portfolioNav[index]),
    benchMarks: [
      {
        name: "Nifty 50",
        value: String(
          Math.round((totalInvested * benchmarkNav[index]) / 100),
        ),
        pl: (benchmarkNav[index] - 100).toFixed(2),
        nav: String(benchmarkNav[index]),
      },
    ],
  })),
};
