# AGENTS.md

Coding guidance for agents working in `dashboard` (Next.js 15 App Router + React 19 + TypeScript). For setup, scripts, environment variables, and deployment, see [`README.md`](./README.md).

## Verification

- Always run `npm run lint` after code changes and fix every reported issue.
- Run `npm run build` to verify types; it is the only typecheck.
- There is no test framework — do not invent test commands.

## Architecture (BFF)

- RSC pages and layouts call `lib/api/*` directly. Mutations use Server Actions in `lib/actions/*`. Use `app/api/**/route.tsx` handlers only for client-facing endpoints that proxy server-side calls.
- All backend calls go through `lib/api/utils/serverFetch.ts`. Its contract: attaches the JWT from the httpOnly `token` cookie, redirects to `/signin` when the token is missing or the backend returns 401, calls `notFound()` on 404, throws the backend message on other errors, returns `null` for 204, and unwraps `res.data`. Backend responses use `{ data }` on success and `{ error: { message } }` on failure.
- `platform-apis` is the source of truth for routes and payloads. Backend paths are root-level and unprefixed (`/portfolios`, `/jobs`, `/me`), with no `/api` or service prefix.
- Server Actions validate `FormData` with zod schemas from `lib/types/*` and return `FormState` (`{ success?, message?, redirect? }` in `lib/types/form-state.ts`). OAuth actions return `{ redirect }` for client-side navigation.
- Keep `lib/api/*` and `lib/types/*` names aligned with backend resources (for example `jobs`, `job-types`, `portfolios`) rather than stale service or legacy names.

## UI conventions

- shadcn/ui new-york style with zinc base (`components.json`). Primitives live in `components/ui/*`; a shadcn skill is available at `.opencode/skills/shadcn` — use it for UI work.
- Tailwind v4: theme tokens are in `app/globals.css`; there is no `tailwind.config` file.
- Use `route.tsx` (not `.ts`) for API route files.
- Libraries: recharts for charts, TanStack Table for tables, dnd-kit for drag and drop, react-hook-form + zod for forms.
- `@typescript-eslint/no-explicit-any` is intentionally disabled.

## Git

- Default branch is `main`. Pushing to it triggers CI/CD (see `README.md`).
