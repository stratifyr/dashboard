# AGENTS.md

Coding guidance for agents working in `dashboard`, the Stratifyr frontend built with Next.js 15 (App Router), React 19, and TypeScript. See [`README.md`](./README.md) for layout, architecture, and build commands.

## Commands

```sh
npm run lint    # ESLint (next lint) — run after every change
npm run build   # production build + TypeScript check
```

There is no test framework — do not invent test commands.

## Rules

1. **Backend access stays on the server.** RSC pages and layouts call `lib/api/*` directly, mutations use Server Actions in `lib/actions/*`, and `app/api/**/route.tsx` handlers exist only for client-facing endpoints that proxy server-side calls. Client components must never call `platform-apis` directly; backend URLs, `API_HOST`, and auth tokens are never exposed to the browser.
2. **`serverFetch` is the single gateway.** All backend calls go through `lib/api/utils/serverFetch.ts`. Its contract: attaches the JWT from the httpOnly `token` cookie, redirects to `/signin` when the token is missing or the backend returns 401, calls `notFound()` on 404, throws the backend message on other errors, returns `null` for 204, and unwraps `res.data`. Backend responses use `{ data }` on success and `{ error: { message } }` on failure.
3. **`platform-apis` is the source of truth.** Backend paths are root-level and unprefixed (`/portfolios`, `/jobs`, `/me`), with no `/api` or service prefix. Keep `lib/api/*` and `lib/types/*` names aligned with backend resources (for example `jobs`, `job-types`, `portfolios`) rather than stale service or legacy names.
4. **Server Actions validate input.** Validate `FormData` with zod schemas from `lib/types/*` and return `FormState` (`{ success?, message?, redirect? }` in `lib/types/form-state.ts`). OAuth actions return `{ redirect }` for client-side navigation.
5. **Layouts own shared page chrome.** Route-level layouts own the page shell, padding, safe-area insets, header cards, gaps, and loading boundaries. Group routes under a shared layout when they share the same header and structure instead of repeating wrapper markup in each page; keep single-use headers in their page.
6. **Consolidate shared UI and state.** Repeated cards, calculations, and client state belong in one shared component or provider (for example `PortfolioSummaryCard` and `PortfolioSummaryProvider`) rather than duplicated variants. Server components by default; use `"use client"` only for interactivity, browser APIs, or shared client state.
7. **Responsive on every screen.** Every page must work across mobile, tablet, and desktop. Secondary details (legends, subtitles, extra stats, percentages) may be hidden or simplified on smaller screens instead of crowding or wrapping awkwardly. Keep grid tracks and column counts in sync with conditionally visible items so hidden elements don't leave empty space.
8. **Use semantic colors.** Use theme tokens and utilities from `app/globals.css` (`text-profit`, `text-loss`, `text-destructive`, `bg-profit/10`, etc.) instead of raw palette classes. Define new semantic colors in `@theme inline` so variants like `lg:text-profit` and dark mode work automatically.
9. **Follow the UI stack.** shadcn/ui new-york style with zinc base (`components.json`); primitives live in `components/ui/*` and a shadcn skill is available at `.opencode/skills/shadcn` — use it for UI work. Tailwind v4 has theme tokens in `app/globals.css` and no `tailwind.config` file. Use `route.tsx` (not `.ts`) for API route files. Libraries: recharts for charts, TanStack Table for tables, dnd-kit for drag and drop, react-hook-form + zod for forms. `@typescript-eslint/no-explicit-any` is intentionally disabled.
10. **Git.** Default branch is `main`. Pushing to it triggers CI/CD (see `README.md`).
