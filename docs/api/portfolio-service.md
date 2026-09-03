# Portfolio Service

Portfolios, holdings, universes, strategies, and backtests.

| # | Method | Backend Path | Request | Response | Type | Route |
|---|--------|-------------|---------|----------|------|-------|
| 1 | GET | `/api/portfolio-service/portfolios` | — | `Portfolio[] \| null` | RSC | `(dashboard)/layout`, `/portfolios/allocation`, `/portfolios/treemap`, `/portfolios/holdings` |
| 2 | GET | `/api/portfolio-service/portfolios/{id}` | Path: `id` | `Portfolio \| null` | RSC | `/portfolios/[id]/allocation`, `/portfolios/[id]/strategy`, `/portfolios/[id]/treemap`, `/portfolios/[id]/universe`, `/portfolios/[id]/backtest`, `/portfolios/[id]/holdings`, `GET /api/portfolios/[id]/backtest` |
| 3 | POST | `/api/portfolio-service/portfolios` | Body: `{ name, universeId, strategyId, rebalanceInterval, noOfHoldings, initialInvestment }` | `Portfolio \| null` | Server Action | `(dashboard)/*` |
| 4 | PATCH | `/api/portfolio-service/portfolios/{id}` | Path: `id`. Body: `{ name?, universeId?, strategyId?, rebalanceInterval?, cashBalance?, addFunds?, withdrawFunds? }` | `Portfolio \| null` | Server Action | `/portfolios/[id]/allocation`, `/portfolios/[id]/holdings`, `/portfolios/[id]/treemap` |
| 5 | DELETE | `/api/portfolio-service/portfolios/{id}` | Path: `id` | `null` (204) | Server Action | `/portfolios/[id]/allocation`, `/portfolios/[id]/holdings`, `/portfolios/[id]/treemap` |
| 6 | GET | `/api/portfolio-service/portfolios/{id}/universe` | Path: `id` (portfolio ID) | `PortfolioUniverse \| null` | RSC | `/portfolios/[id]/universe`, `/portfolios/[id]/holdings` |
| 7 | POST | `/api/portfolio-service/portfolio-securities` | Body: `{ portfolioId, securityId }` | `PortfolioSecurity \| null` | Server Action | `/portfolios/[id]/holdings` |
| 8 | PATCH | `/api/portfolio-service/portfolio-securities/{id}` | Path: `id`. Body: `{ fixedAllocation?, quantity?, averagePrice?, buyQty?, buyPrice?, sellQty?, sellPrice?, exitPrice?, replacementSecurityId?, replacementQty?, replacementPrice? }` | `PortfolioSecurity \| null` | Server Action | `/portfolios/[id]/holdings`, `/portfolios/holdings` |
| 9 | DELETE | `/api/portfolio-service/portfolio-securities/{id}` | Path: `id` | `null` (204) | Server Action | `/portfolios/[id]/holdings` |
| 10 | GET | `/api/portfolio-service/universes` | Query: `?includeDefault=true` | `Universe[] \| null` | RSC | `(dashboard)/layout` |
| 11 | POST | `/api/portfolio-service/universes` | Body: `{ name, securityIds: number[] }` | `Universe \| null` | Server Action | `/explore/securities` |
| 12 | PATCH | `/api/portfolio-service/universes/{id}` | Path: `id`. Body: `{ name }` | `Universe \| null` | Server Action | `/portfolios/[id]/universe` |
| 13 | POST | `/api/portfolio-service/universe-securities` | Body: `{ universeId, securityId }` | `UniverseSecurity \| null` | Server Action | `/portfolios/[id]/universe` |
| 14 | DELETE | `/api/portfolio-service/universe-securities/{id}` | Path: `id` | `null` (204) | Server Action | `/portfolios/[id]/universe` |
| 15 | GET | `/api/portfolio-service/strategies` | Query: `?includeDefault=true` | `Strategy[] \| null` | RSC | `(dashboard)/layout` |
| 16 | POST | `/api/portfolio-service/strategies` | Body: `{ name, strategyMetrics: { metricId, weight }[] }` | `Strategy \| null` | Server Action | `/explore/metrics` |
| 17 | PATCH | `/api/portfolio-service/strategies/{id}` | Path: `id`. Body: `{ name?, strategyMetrics?: { metricId, weight }[] }` | `Strategy \| null` | Server Action | `/portfolios/[id]/strategy`, `/portfolios/[id]/universe` |
| 18 | POST | `/api/portfolio-service/back-tests` | Body: `{ universeId, strategyId, rebalanceInterval, noOfHoldings, buffer, startDate, endDate }` | `BackTest \| null` | RSC | `/portfolios/[id]/backtest` |
| 19 | POST | `/api/portfolio-service/back-tests/pdf` | Body: `{ universeId, strategyId, rebalanceInterval, noOfHoldings, buffer, startDate, endDate }` | `ArrayBuffer \| null` (binary PDF) | Route Handler | `GET /api/portfolios/[id]/backtest` |

## Types

```ts
type Portfolio = {
  id: number;
  userId: number;
  universeId: number;
  strategyId: number;
  name: string;
  rebalanceInterval: number;
  noOfHoldings: number;
  initialInvestment: string;
  cashFlows: string;
  cashBalance: string;
  holdingsInvestedAmount: string;
  holdingsMarketValue: string;
  profitLoss: string;
  createdAt: string;
  updatedAt: string;
  universe: { name: string; noOfSecurities: number };
  strategy: { name: string; metrics: StrategyMetric[] };
  portfolioSecurities: PortfolioSecurity[];
};

type PortfolioUniverse = {
  universeId: number;
  strategyId: number;
  userId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
  universeSecurities: UniverseSecurity[];
};

type PortfolioSecurity = {
  id: number;
  securityId: number;
  isin: string;
  symbol: string;
  industry: string;
  name: string;
  image: string;
  quantity: number;
  averagePrice: string;
  ltp: string;
  previousClose: string;
  fixedAllocation: string;
  idealAllocation: string;
  currentAllocation: string;
  invested: string;
  marketValue: string;
  profitLoss: string;
  zScore: string;
  zRank: number;
  marketData?: {
    date: string; open: string; close: string; high: string; low: string; volume: number;
    metrics: { name: string; type: string; weight: string; value: string; normalizedValue: string; zNormalizedValue: string }[];
  };
  suggestions?: { type: "BUY" | "REPLACE"; securityId: number; symbol: string; quantity: number; ltp: string }[];
};

type Universe = {
  id: number;
  userId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};

type UniverseSecurity = {
  id: number;
  securityId: number;
  status: string;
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
    date: string; open: string; close: string; high: string; low: string; volume: number;
    metrics: { id: number; name: string; type: string; weight: string; value: string; normalizedValue: string; zNormalizedValue: string }[];
  };
};

type Strategy = {
  id: number;
  userId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
  strategyMetrics: StrategyMetric[];
};

type StrategyMetric = {
  id: number;
  metricId: number;
  name: string;
  type: "SMA" | "EMA" | "RSI" | "ROC" | "VMA" | "ATR";
  period: number;
  indicator: "Trend" | "Momentum" | "Volume" | "Volatility";
  weight: string;
};

type BackTest = {
  startDate: string;
  endDate: string;
  trades: number;
  tradeDays: number;
  stt: string;
  investment: string;
  value: string;
  pl: string;
  benchMarks: { name: string; symbol: string; quantity: number; invested: string; value: string; pl: string }[];
  snapshots: { date: string; cashBalance: string; stt: string; invested: string; value: string; pl: string; benchMarks: { name: string; symbol: string; quantity: number; invested: string; value: string; pl: string }[] }[];
};
```
