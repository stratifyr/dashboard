# Account Service

User authentication and profiles.

| # | Method | Backend Path | Request | Response | Type | Route |
|---|--------|-------------|---------|----------|------|-------|
| 1 | POST | `/login` | Body: `{ userName, password }` | `{ token: string }` | Server Action | `/login` |
| 2 | POST | `/login` | Body: `{ playUser: true }` | `{ token: string }` | Server Action | `/login` |
| 3 | POST | `/login` | Body: `{ authProvider, authProviderParams }` | `{ token: string }` | Server Action | `/auth/[provider]` |
| 4 | GET | `/me` | — | `User \| null` | RSC | `(dashboard)/layout`, `/explore/data-jobs`, `/explore/securities` |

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
```
