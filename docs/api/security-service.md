# Security Service

Securities and technical metrics data.

| # | Method | Backend Path | Request | Response | Type | Route |
|---|--------|-------------|---------|----------|------|-------|
| 1 | GET | `/api/security-service/securities` | Query: `?page=1&perPage=1000` | `Security[] \| null` | RSC | `/explore/securities`, `/portfolios/[id]/universe` |
| 2 | GET | `/api/security-service/metrics` | Query: `?page=1&perPage=1000` | `Metric[] \| null` | RSC | `/explore/securities`, `/explore/metrics`, `/portfolios/[id]/strategy`, `/portfolios/[id]/universe` |

## Types

```ts
type Security = {
  id: number;
  isin: string;
  symbol: string;
  industry: string;
  name: string;
  image: string;
  ltp: string;
  previousClose: string;
  createdAt: string;
  updatedAt: string;
  marketData?: {
    date: string; open: string; close: string; high: string; low: string; volume: number;
    metrics: { id: number; name: string; type: string; period: number; value: number; normalizedValue: number }[];
  };
};

type Metric = {
  id: number;
  name: string;
  type: "SMA" | "EMA" | "RSI" | "ROC" | "VMA" | "ATR";
  period: number;
  indicator: "Trend" | "Momentum" | "Volume" | "Volatility";
};
```
