# BFF Proxy Routes

Authenticated endpoints proxied through `app/api/` for client-side use.
Unauthenticated OTP endpoints (login, email verification) are Server Actions
in `lib/actions/*` — they get automatic CSRF protection.

| Method | Local Path | Proxies To | Route |
|--------|-----------|------------|-------|
| GET | `/api/portfolios/[id]/backtest` | `portfolio-service/back-tests/pdf` + `portfolio-service/portfolios/{id}` | PDF download trigger |
