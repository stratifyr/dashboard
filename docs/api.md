# API Reference

All backend calls go through `lib/api/*` via `serverFetch`, which attaches a JWT from the httpOnly `token` cookie and prepends `API_HOST`. Responses use the envelope `{ data }` on success and `{ error: { message } }` on failure. 204 responses return `null`.

## Call Types

| Type | Meaning |
|------|---------|
| **RSC** | Server-side — called directly in a page/layout during server render |
| **Server Action** | Server-side — called inside a `"use server"` action triggered by a client component |
| **Route Handler** | Server-side — called in an `app/api/` route handler |
| **Client** | Client-side — direct `fetch()` from a `'use client'` component |

## Services

| Service | Endpoints | Description |
|---------|-----------|-------------|
| [account-service](./api/account-service.md) | 13 | Authentication, profiles, subscriptions, payments, broker connections |
| [portfolio-service](./api/portfolio-service.md) | 19 | Portfolios, holdings, universes, strategies, backtests |
| [security-service](./api/security-service.md) | 2 | Securities and technical metrics data |
| [bff-routes](./api/bff-routes.md) | 5 | Unauthenticated proxy routes for client-side use |
