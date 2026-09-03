# BFF Proxy Routes

Unauthenticated endpoints proxied through `app/api/` for client-side use.

| Method | Local Path | Proxies To | Route |
|--------|-----------|------------|-------|
| POST | `/api/login-otp` | `account-service/otp/login` | `/login` |
| POST | `/api/email-verification-otp` | `account-service/otp/email-verification` | `/signup` |
| POST | `/api/upgrade-plan` | `account-service/payments` | `/explore/plans` |
| POST | `/api/verify-payment` | `account-service/payments/{id}/verify` | `/explore/plans` |
| GET | `/api/portfolios/[id]/backtest` | `portfolio-service/back-tests/pdf` + `portfolio-service/portfolios/{id}` | PDF download trigger |
