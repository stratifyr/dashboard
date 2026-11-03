# Account Service

User authentication, profiles, and broker connections.

| # | Method | Backend Path | Request | Response | Type | Route |
|---|--------|-------------|---------|----------|------|-------|
| 1 | POST | `/api/account-service/login` | Body: `{ userName, password }` | `{ token: string }` | Server Action | `/login` |
| 2 | POST | `/api/account-service/login` | Body: `{ playUser: true }` | `{ token: string }` | Server Action | `/login` |
| 3 | POST | `/api/account-service/login` | Body: `{ authProvider, authProviderParams }` | `{ token: string }` | Server Action | `/auth/[provider]` |
| 4 | GET | `/api/account-service/me` | — | `User \| null` | RSC | `(dashboard)/layout`, `/connect/[broker]`, `/explore/data-jobs`, `/explore/securities` |
| 5 | POST | `/api/account-service/user-brokers` | Body: `{ userId, broker, params }` | `UserBroker \| null` | Server Action | `/connect/[broker]` |

## Types

```ts
type User = {
  id: number;
  name: string;
  userName: string;
  email?: string;
  role: "SUPER_ADMIN" | "ADMIN" | "PLAY" | "MEMBER";
  createdAt: string;
};

type UserBroker = {
  id: number;
  broker: "Zerodha" | "AngelOne";
  redirectURL: string;
  token?: string;
  tokenExpiry?: string;
  createdAt: string;
  updatedAt: string;
};
```
