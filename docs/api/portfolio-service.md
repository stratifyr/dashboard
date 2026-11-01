# Portfolio Service

Portfolios, holdings, universes, strategies, and backtests.

| # | Method | Backend Path | Request | Response | Type | Route |
|---|--------|-------------|---------|----------|------|-------|
| 1 | GET | `/api/portfolio-service/portfolios` | — | `Portfolio[] \| null` | RSC | `(dashboard)/layout`, `/portfolios/allocation`, `/portfolios/treemap`, `/portfolios/holdings` |
| 2 | GET | `/api/portfolio-service/portfolios/{id}` | Path: `id` | `Portfolio \| null` | RSC | `/portfolios/[id]/allocation`, `/portfolios/[id]/strategy`, `/portfolios/[id]/treemap`, `/portfolios/[id]/universe`, `/portfolios/[id]/backtest`, `/portfolios/[id]/holdings`, `GET /api/portfolios/[id]/backtest` |
| 3 | POST | `/api/portfolio-service/portfolios` | Body: `{ name, indexId, rebalanceInterval, noOfHoldings, cashBalance }` | `Portfolio \| null` | Server Action | `(dashboard)/*` |
| 4 | PATCH | `/api/portfolio-service/portfolios/{id}` | Path: `id`. Body: `{ name?, cashBalance?, addFunds?, withdrawFunds? }` | `Portfolio \| null` | Server Action | `/portfolios/[id]/allocation`, `/portfolios/[id]/holdings`, `/portfolios/[id]/treemap` |
| 5 | DELETE | `/api/portfolio-service/portfolios/{id}` | Path: `id` | `null` (204) | Server Action | `/portfolios/[id]/allocation`, `/portfolios/[id]/holdings`, `/portfolios/[id]/treemap` |
| 6 | GET | `/api/portfolio-service/portfolios/{id}/universe` | Path: `id` (portfolio ID) | `Universe \| null` | RSC | `/portfolios/[id]/universe`, `/portfolios/[id]/holdings` |
| 7 | GET | `/api/portfolio-service/portfolios/{id}/strategy` | Path: `id` (portfolio ID) | `Strategy \| null` | RSC | `/portfolios/[id]/strategy`, `/portfolios/[id]/universe` |
| 8 | POST | `/api/portfolio-service/universe-securities` | Body: `{ universeId, securityId, quantity?, averagePrice? }` | `UniverseSecurity \| null` | Server Action | `/portfolios/[id]/universe` |
| 9 | PATCH | `/api/portfolio-service/universe-securities/{id}` | Path: `id`. Body: `{ quantity?, averagePrice?, buyQty?, buyPrice?, sellQty?, sellPrice?, exitPrice?, replacementSecurityId?, replacementQty?, replacementPrice? }` | `UniverseSecurity \| null` | Server Action | `/portfolios/[id]/holdings`, `/portfolios/holdings` |
| 10 | DELETE | `/api/portfolio-service/universe-securities/{id}` | Path: `id` | `null` (204) | Server Action | `/portfolios/[id]/universe`, `/portfolios/[id]/holdings` |
| 11 | PATCH | `/api/portfolio-service/universes/{id}` | Path: `id`. Body: `{ name }` | `Universe \| null` | Server Action | `/portfolios/[id]/universe` |
| 12 | PATCH | `/api/portfolio-service/strategies/{id}` | Path: `id`. Body: `{ name?, rebalanceInterval?, noOfHoldings?, strategyMetrics?: { metricId, weight }[] }` | `Strategy \| null` | Server Action | `/portfolios/[id]/strategy`, `/portfolios/[id]/universe` |
| 13 | POST | `/api/portfolio-service/back-tests` | Body: `{ portfolioId, rebalanceInterval, noOfHoldings, buffer, startDate, endDate }` | `BackTest \| null` | RSC | `/portfolios/[id]/backtest` |
| 14 | POST | `/api/portfolio-service/back-tests/pdf` | Body: `{ portfolioId, rebalanceInterval, noOfHoldings, buffer, startDate, endDate }` | `ArrayBuffer \| null` (binary PDF) | Route Handler | `GET /api/portfolios/[id]/backtest` |

## Types

```ts
type Portfolio = {
  id: number;
  userId: number;
  name: string;
  cashBalance: number;
  invested: number;
  marketValue: number;
  pl: number;
  createdAt: string;
  updatedAt: string;
  universe: { id: number; name: string; size: number };
  strategy: { id: number; name: string; rebalanceInterval: number; noOfHoldings: number };
  holdings: PortfolioHolding[];
};

type PortfolioHolding = {
  universeSecurityId: number;
  securityId: number;
  symbol: string;
  industry: string;
  name: string;
  image: string;
  ltp: number;
  previousClose: number;
  zRank: number;
  zScore: number;
  quantity: number;
  averagePrice: number;
  idealAllocation: number;
  currentAllocation: number;
  invested: number;
  marketValue: number;
  pl: number;
  metrics?: {
    id: number;
    metricId: number;
    name: string;
    type: string;
    weight: number;
    value: number;
    normalizedValue: number;
    zNormalizedValue: number;
  }[];
  suggestions?: {
    type: "BUY" | "REPLACE";
    securityId: number;
    symbol: string;
    quantity: number;
    ltp: number;
  }[];
};

type Universe = {
  id: number;
  portfolioId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
  universeSecurities: UniverseSecurity[];
};

type UniverseSecurity = {
  id: number;
  universeId: number;
  securityId: number;
  symbol: string;
  industry: string;
  name: string;
  image: string;
  ltp: number;
  previousClose: number;
  zRank: number;
  zScore: number;
  quantity: number | null;
  averagePrice: number | null;
  createdAt: string;
  updatedAt: string;
  metrics?: {
    id: number;
    metricId: number;
    name: string;
    type: string;
    weight: number;
    value: number;
    normalizedValue: number;
    zNormalizedValue: number;
  }[];
};

type Strategy = {
  id: number;
  portfolioId: number;
  name: string;
  rebalanceInterval: number;
  noOfHoldings: number;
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
  weight: number;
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
  nav: string;
  benchMarks: { name: string; symbol: string; quantity: number; invested: string; value: string; pl: string; nav: string }[];
  snapshots: { date: string; cashBalance: string; stt: string; invested: string; value: string; pl: string; nav: string; benchMarks: { name: string; symbol: string; quantity: number; invested: string; value: string; pl: string; nav: string }[] }[];
};
```

## Server Actions

### Holding Operations

| Action | File | Description |
|--------|------|-------------|
| `createUniverseSecurity` | `lib/actions/universe-security.ts` | Add security to universe with optional quantity/averagePrice |
| `buyHolding` | `lib/actions/universe-security.ts` | Buy units of existing holding |
| `sellHolding` | `lib/actions/universe-security.ts` | Sell units (optionally exit position) |
| `replaceHolding` | `lib/actions/universe-security.ts` | Replace holding with different security |
| `editUniverseSecurity` | `lib/actions/universe-security.ts` | Update quantity/averagePrice |
| `removeUniverseSecurity` | `lib/actions/universe-security.ts` | Delete security from universe |

### Validation Schemas

| Schema | File | Purpose |
|--------|------|---------|
| `BuyHoldingSchema(cashBalance, ltp, prevClose)` | `lib/types/universe-security.ts` | Validates buy quantity/price |
| `SellHoldingSchema(prevClose, quantity)` | `lib/types/universe-security.ts` | Validates sell quantity/price |
| `ReplaceHoldingSchema(cashBalance, securityClosePrice, quantity, replacementClosePrice)` | `lib/types/universe-security.ts` | Validates replacement with affordability check |
| `EditUniverseSecuritySchema` | `lib/types/universe-security.ts` | Validates quantity/averagePrice updates |
