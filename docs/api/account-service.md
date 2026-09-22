# Account Service

User authentication, profiles, and broker connections.

| # | Method | Backend Path | Request | Response | Type | Route |
|---|--------|-------------|---------|----------|------|-------|
| 1 | POST | `/api/account-service/login` | Body: `{ userName, password }` | `{ token: string }` | Server Action | `/login` |
| 2 | POST | `/api/account-service/login` | Body: `{ email, otp }` | `{ token: string }` | Server Action | `/login` |
| 3 | POST | `/api/account-service/login` | Body: `{ playUser: true }` | `{ token: string }` | Server Action | `/login` |
| 4 | POST | `/api/account-service/login` | Body: `{ authProvider, authProviderParams }` | `{ token: string }` | Server Action | `/auth/[provider]` |
| 5 | POST | `/api/account-service/reset-password` | Body: `{ oldPassword, newPassword }` | `null` | Server Action | `(dashboard)/*` |
| 6 | POST | `/api/account-service/signup` | Body: `{ name, userName, password, email, otp }` | `{ token: string }` | Server Action | `/signup` |
| 7 | GET | `/api/account-service/me` | — | `User \| null` | RSC | `(dashboard)/layout`, `/connect/[broker]`, `/explore/data-jobs`, `/explore/securities` |
| 8 | POST | `/api/account-service/user-brokers` | Body: `{ userId, broker, params }` | `UserBroker \| null` | Server Action | `/connect/[broker]` |
| 9 | POST | `/api/account-service/otp/email-verification` | Body: `{ email }` | — | Client | `/signup` |
| 10 | POST | `/api/account-service/otp/login` | Body: `{ email }` | — | Client | `/login` |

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
