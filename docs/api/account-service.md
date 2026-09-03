# Account Service

User authentication, profiles, subscriptions, payments, and broker connections.

| # | Method | Backend Path | Request | Response | Type | Route |
|---|--------|-------------|---------|----------|------|-------|
| 1 | POST | `/api/account-service/login` | Body: `{ userName, password }` | `{ token: string }` | Server Action | `/login` |
| 2 | POST | `/api/account-service/login` | Body: `{ email, otp }` | `{ token: string }` | Server Action | `/login` |
| 3 | POST | `/api/account-service/login` | Body: `{ playUser: true }` | `{ token: string }` | Server Action | `/login` |
| 4 | POST | `/api/account-service/login` | Body: `{ authProvider, authProviderParams }` | `{ token: string }` | Server Action | `/auth/[provider]` |
| 5 | POST | `/api/account-service/reset-password` | Body: `{ oldPassword, newPassword }` | `null` | Server Action | `(dashboard)/*` |
| 6 | POST | `/api/account-service/signup` | Body: `{ name, userName, password, email, otp }` | `{ token: string }` | Server Action | `/signup` |
| 7 | GET | `/api/account-service/me` | — | `User \| null` | RSC | `(dashboard)/layout`, `/connect/[broker]`, `/explore/plans`, `/explore/securities`, `/explore/metrics` |
| 8 | GET | `/api/account-service/plans` | — | `Plan[] \| null` | RSC | `/explore/plans` |
| 9 | POST | `/api/account-service/user-brokers` | Body: `{ userId, broker, params }` | `UserBroker \| null` | Server Action | `/connect/[broker]` |
| 10 | POST | `/api/account-service/payments` | Body: `{ plan }` | `Payment \| null` | Route Handler | `POST /api/upgrade-plan` |
| 11 | POST | `/api/account-service/payments/{id}/verify` | Body: `{ gatewayPaymentId, gatewayOrderId, signature }` | `Payment \| null` | Route Handler | `POST /api/verify-payment` |
| 12 | POST | `/api/account-service/otp/email-verification` | Body: `{ email }` | — | Client | `/signup` |
| 13 | POST | `/api/account-service/otp/login` | Body: `{ email }` | — | Client | `/login` |

## Types

```ts
type User = {
  id: number;
  name: string;
  userName: string;
  email?: string;
  role: "ADMIN" | "PLAY" | "MEMBER";
  plan: {
    name: string;
    tier: number;
    details: { maxPortfolios: number; securitiesCount: number; metricsCount: number };
    features: string[];
  };
  userBrokers: UserBroker[] | null;
  createdAt: string;
};

type Plan = {
  name: string;
  description: string;
  tier: number;
  mrp: number;
  price: number;
  features: string[];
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

type Payment = {
  id: number;
  userId: number;
  type: string;
  amount: string;
  transactionId: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  status: "STARTED" | "COMPLETED" | "FAILED" | "REFUNDED";
  createdAt: string;
  updatedAt: string;
  completedAt: string;
};
```
