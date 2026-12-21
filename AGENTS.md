# AGENTS.md

Coding guidance for agents working in `dashboard`, the Stratifyr frontend built with Next.js 15 (App Router), React 19, and TypeScript. See [`README.md`](./README.md) for layout, architecture, and build commands.

## Commands

```sh
npm run lint    # ESLint (next lint) — run after every change
npm run build   # production build + TypeScript check
```

There is no test framework — do not invent test commands.

## Rules

### Backend access stays on the server

RSC pages and layouts call `lib/api/*` directly, mutations use Server Actions in `lib/actions/*`, and `app/api/**/route.tsx` handlers exist only for client-facing endpoints that proxy server-side calls. Client components must never call `platform-apis` directly; backend URLs, `API_HOST`, and auth tokens are never exposed to the browser.

### Backend calls go through `serverFetch`

All backend calls go through `lib/api/utils/serverFetch.ts`. Its contract: attaches the JWT from the httpOnly `token` cookie, redirects to `/signin` when the token is missing or the backend returns 401, calls `notFound()` on 404, throws the backend message on other errors, returns `null` for 204, and unwraps `res.data`. Backend responses use `{ data }` on success and `{ error: { message } }` on failure.

### Loading boundaries and skeletons

Layouts use explicit `<Suspense>` boundaries with a matching route skeleton for their own async data. Pages use route-level `loading.tsx` files with a matching skeleton instead of wrapping page content in `<Suspense>`—do not use keyed page Suspense. Every page must have a skeleton that mirrors its real layout and spacing; colocate paired skeletons as `<component>.skeleton.tsx` exporting `<Component>Skeleton` and reuse shared skeleton primitives (for example `DataTableSkeleton`) where appropriate. Whenever a component's styling, layout, spacing, or responsive classes change, check and update the corresponding skeleton in the same change.

### Component organization

Feature components live in the `components/` folder that mirrors the route that owns them (`components/(dashboard)/portfolios/*`, `components/(dashboard)/explore/*`, `components/(auth)/*`, `components/(home)/*`). The authenticated shell components live at the root of `components/(dashboard)/` matching `app/(dashboard)/layout.tsx`. Mirror route groups, brackets, and page sections with matching folders (`components/(dashboard)/portfolios/holdings/*`, `components/(dashboard)/explore/metrics/*`). Keep components shared across features at the `components/` root (for example `data-table`, `data-table-toolbar`, `form-dialog`, `group-content`) and shadcn primitives in `components/ui/*`.

Use kebab-case file names (`holdings-table.tsx`, `holdings-table.skeleton.tsx`). In component files, declare `ComponentNameProps` immediately before the exported component and keep helper functions, constants, and subcomponents below it.

### Formatting and import order

Run `make format` before committing: it runs `next lint --fix` (ESLint fixes, including import sorting) followed by Prettier (`npx prettier --write .`). Use `npm run lint:fix` for ESLint fixes alone.

Imports are grouped and sorted by `eslint-plugin-simple-import-sort` in this order: side-effect imports, React/Node built-ins, external packages, `@/lib/*`, `@/components/*`, and relative imports.

### Layouts and shared UI/state

Route-level layouts own the page shell, padding, safe-area insets, header cards, and gaps. Group routes under a shared layout when they share the same header and structure instead of repeating wrapper markup in each page; keep single-use headers in their page.

Repeated cards, calculations, and client state belong in one shared component or provider (for example `PortfolioSummaryCard` and `PortfolioSummaryProvider`) rather than duplicated variants. Server components by default; use `"use client"` only for interactivity, browser APIs, or shared client state.

### UI stack, responsiveness, and semantic colors

Every page must work across mobile, tablet, and desktop. Secondary details (legends, subtitles, extra stats, percentages) may be hidden or simplified on smaller screens instead of crowding or wrapping awkwardly. Keep grid tracks and column counts in sync with conditionally visible items so hidden elements don't leave empty space.

Use theme tokens and utilities from `app/globals.css` (`text-profit`, `text-loss`, `text-destructive`, `bg-profit/10`, etc.) instead of raw palette classes. Define new semantic colors in `@theme inline` so variants like `lg:text-profit` and dark mode work automatically.

Follow shadcn/ui new-york style with zinc base (`components.json`); primitives live in `components/ui/*` and a shadcn skill is available at `.opencode/skills/shadcn` — use it for UI work. Tailwind v4 has theme tokens in `app/globals.css` and no `tailwind.config` file. Use `route.tsx` (not `.ts`) for API route files. Libraries: recharts for charts, TanStack Table for tables, dnd-kit for drag and drop, react-hook-form + zod for forms. `@typescript-eslint/no-explicit-any` is intentionally disabled.
