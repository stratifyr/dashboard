# dashboard

Next.js 15 (App Router), React 19, and TypeScript frontend for Stratifyr. The backend is the Go modular monolith in https://github.com/stratifyr/platform-apis.

## Getting started

Requires Node.js 20+ and a running `platform-apis` backend. The dashboard reads the backend URL from `API_HOST`; the committed `.env` expects it at `http://localhost:4000` (set `HTTP_PORT=4000` in `platform-apis`).

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Restart the dev server after changing `.env`.

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server on `:3000` |
| `npm run build` | Production build and TypeScript check |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint (`next lint`) |
| `npm run format` | Format with Prettier |

## Environment

The `.env` file is committed for local development:

| Variable | Description |
|----------|-------------|
| `API_HOST` | Base URL of `platform-apis`, e.g. `http://localhost:4000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` | Google OAuth callback URL (`http://localhost:3000/auth/google`) |

## Project structure

```text
app/                  App Router pages, layouts, and BFF route handlers
  (auth)/             Sign-in and OAuth callback pages
  (dashboard)/        Authenticated portfolio and explore pages
  (home)/             Public home/landing pages
  api/                Client-facing proxy route handlers
components/           shadcn/ui primitives (ui/) and feature components
lib/api/              Server-side backend clients (serverFetch)
lib/actions/          Server Actions for mutations and auth
lib/types/            Zod schemas and shared TypeScript models
docs/                 BFF and backend endpoint reference
```

## Deployment

Pushes to the `main` branch trigger `.github/workflows/cicd.yaml`, which builds the `Dockerfile` and pushes the image to GHCR.
