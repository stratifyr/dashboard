# dashboard

Next.js 15 (App Router), React 19, and TypeScript frontend for Stratifyr. The backend is the Go modular monolith in https://github.com/stratifyr/platform-apis.

## Layout

```text
app/                  # App Router pages, layouts, and BFF route handlers
  (auth)/             # sign-in and OAuth callback pages
  (dashboard)/        # authenticated pages
    explore/          # market data pages 
    portfolios/       # shared shell layout + consolidated/single portfolio groups
  (home)/             # public home/landing pages
  api/                # client-facing proxy route handlers
components/           # UI, grouped to mirror the routes that own it
  ui/                 # shadcn/ui primitives
  (auth)/             # mirrors app/(auth): sign-in and OAuth callback components
  (home)/             # mirrors app/(home): public landing page components
  (dashboard)/        # mirrors app/(dashboard): shell + route components
    *.tsx             # authenticated shell: sidebar, nav, header, guides
    explore/          # explore pages, grouped by route (data-jobs, holidays, metrics, ...)
    portfolios/       # portfolio pages, grouped by section (holdings, strategy, ...)
  *.tsx               # components shared across features
lib/
  api/                # server-side backend clients built on serverFetch
  actions/            # Server Actions for mutations and auth
  hooks/              # shared client hooks (tables, forms, visibility)
  types/              # Zod schemas and shared TypeScript models
docs/api.md           # BFF call types and backend endpoint reference
```

## Build & verify

Requires Node.js 20+ and a running `platform-apis` backend.

```sh
make install    # npm ci
make verify     # lint + build (TypeScript check)
```

## Architecture (BFF)

The browser talks only to the Next.js server; the server talks to `platform-apis`.

```text
RSC page/layout → lib/api/* → serverFetch → platform-apis
Client component → Server Action / app/api route → lib/api/* → serverFetch
```

- `lib/api/*` holds one module per backend resource and is the only place that calls `serverFetch`.
- `lib/actions/*` contains Server Actions for mutations and auth flows.
- `app/api/**/route.tsx` handlers exist only for client-facing endpoints that proxy server-side calls.
- `docs/api.md` lists the backend services and which call types each endpoint uses.

## Styling & UI

- Tailwind CSS v4 with theme tokens in `app/globals.css` (no `tailwind.config`).
- Semantic color utilities such as `text-profit`, `text-loss`, and `text-destructive` are defined in the theme so responsive/dark variants work automatically.
- shadcn/ui (new-york, zinc base) primitives live in `components/ui/*`; feature components live under the matching route folder in `components/*` (including route groups such as `components/(dashboard)/*`), with shared components at the `components/` root.

See [`AGENTS.md`](./AGENTS.md) for coding rules and conventions.
