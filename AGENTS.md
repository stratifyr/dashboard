# AGENTS.md

Next.js 15 (App Router) + React 19 + TS dashboard for Stratifyr. Sibling dirs
(`account-service`, `portfolio-service`, `api-gateway`, ...) are Go backends,
out of scope and unreadable (`external_directory: deny` in `.opencode/opencode.json`).

## Commands
- `npm run dev` — :3000; requires API gateway at `API_HOST` (`.env`: localhost:8000), else every page fails
- `npm run lint` — `next lint`; only linter available
- Always run `npm run lint` after making code changes; fix any reported issues before finishing
- `npm run build` — actual verification step (runs tsc); there is no separate typecheck
- `npm run start` — serves the production build on :3000 (run `build` first)
- No test framework exists — do not invent test commands

## Git / deploy
- Default branch is `development`; pushing to it triggers CI that builds & pushes a Docker image to GHCR (`.github/workflows/cicd.yaml`)

## Architecture (BFF)
- RSC pages call `lib/api/*` directly; `lib/api/utils/serverFetch.ts` attaches JWT from httpOnly `token` cookie
- `serverFetch` contract: no token or 401 -> redirect("/login"); 404 -> notFound(); non-ok -> throws Error with backend message; 204 -> null; returns unwrapped `res.data`
- Backend envelope: success `{ data }`, failure `{ error: { message } }`
- Backend paths are service-prefixed under API_HOST (`/api/portfolio-service/...`, `/api/account-service/...`)
- Mutations: Server Actions in `lib/actions/*` — zod-parse FormData via schemas in `lib/types/*`, return `FormState` (`{ success?, message?, redirect? }` from `lib/types/form-state.ts`; OAuth flow returns `{ redirect }` for client-side nav)
- Unauthenticated OTP endpoints (login, email verification) are Server Actions (`sendLoginOtp`, `sendEmailVerificationOtp`); other unauthenticated endpoints would be proxied in `app/api/*/route.tsx` handlers
- Post-login redirect depends on portfolio count (`lib/actions/auth.ts`): 0 -> /explore/securities, 1 -> /portfolios/[id]/treemap, else /portfolios/treemap

## Conventions
- shadcn/ui new-york style, zinc base (`components.json`); primitives in `components/ui/*`; a shadcn skill is installed at `.opencode/skills/shadcn` — use it for UI work
- Tailwind v4 — theme tokens in `app/globals.css`, no tailwind.config file
- API route files use `route.tsx` (not `.ts`)
- recharts (charts), TanStack Table (tables), dnd-kit (drag & drop), react-hook-form + zod (forms)
- `@typescript-eslint/no-explicit-any` is intentionally off
