# Kanban

A lightweight, self-hosted Kanban board for personal project management.
Solo project; the requirements live in `docs/prd.md` and the decisions in
`docs/adr/`.

## Stack

TypeScript everywhere, in one pnpm workspace monorepo:

- `apps/web` — Next.js (App Router), TailwindCSS, Biome
- `apps/api` — NestJS 12 (ESM), Drizzle, PostgreSQL 18, Pino, Oxlint + Prettier
- `packages/contracts` — shared Zod schemas, the source of truth at the API boundary
- `packages/config` — the shared base `tsconfig`

Why: `STACK.md`, `ARCHITECTURE.md`, `CONVENTIONS.md`, `DATABASE.md`, `docs/adr/`.

## Requirements

- Node.js 22 or newer
- pnpm 10 (`corepack enable`)
- Docker (for the local PostgreSQL)

## Getting started

```sh
pnpm install
pnpm dev
```

`pnpm dev` is the one command: it creates `.env` from `.env.example` on first
run, starts the PostgreSQL container, builds `contracts`, and runs `api`,
`web`, and the `contracts` watch in parallel.

When everything is up:

| URL | What |
|---|---|
| `http://localhost:3000` | web (Next.js) |
| `http://localhost:3000/api/health` | api through the same-site proxy |
| `http://localhost:3001/api/health` | api directly |

The proxy is the only path the browser uses (ADR-0003), so the auth cookie
behaves the same locally as in production.

## Scripts

Run from the repo root unless noted.

| Script | What it does |
|---|---|
| `pnpm dev` | db + contracts build + api/web/contracts in parallel |
| `pnpm dev:db` | PostgreSQL container only (`docker compose -f docker-compose.dev.yml up -d --wait`) |
| `pnpm build` | builds `contracts` first, then `api` and `web` (dependency order) |
| `pnpm typecheck` | `tsc` in every package |
| `pnpm lint` | Biome (`web`), Oxlint (`api`, `contracts`) |
| `pnpm format` | Biome write (`web`), Prettier write (`api`, `contracts`) |
| `pnpm db:generate` | generates a migration from the Drizzle schema |
| `pnpm db:migrate` | applies the pending migrations |

## Folder structure

```
repo/
├─ apps/
│  ├─ web/            # Next.js (App Router)
│  │  └─ src/
│  │     ├─ app/          # Routes only
│  │     ├─ features/     # One folder per feature (created when needed)
│  │     ├─ components/   # ui/ (Shadcn) and shared/
│  │     └─ lib/          # http-client, ActionResult, utils
│  └─ api/            # NestJS 12 (ESM)
│     └─ src/
│        ├─ modules/      # One folder per feature
│        ├─ database/     # Drizzle: schema/, migrations in ../drizzle
│        ├─ common/       # guards, filters, interceptors, exceptions
│        ├─ config/       # env loading, validated with Zod
│        ├─ app.module.ts
│        └─ main.ts
├─ packages/
│  ├─ contracts/      # Zod schemas, built dist consumed by web and api
│  └─ config/         # base tsconfig only
├─ scripts/           # dev tooling (ensure-env.mjs)
├─ docker-compose.dev.yml
└─ .env.example
```

Dependency direction: `apps/*` → `packages/*`; never the reverse; `web` and
`api` never import from each other. See `ARCHITECTURE.md` section 2.

## Environment variables

Copied from `.env.example` by `pnpm dev`; validated at startup by
`apps/api/src/config/env.schema.ts`, which fails the boot with a clear
message if anything is missing.

| Variable | Used by | Meaning |
|---|---|---|
| `API_PORT` | api | port NestJS listens on (default `3001`) |
| `NODE_ENV` | api | `development` (default), `test`, `production` |
| `JWT_SECRET` | api | signing secret, at least 32 characters (ADR-0003) |
| `JWT_EXPIRES_IN` | api | access token lifetime, `7d` (ADR-0003) |
| `DATABASE_URL` | api | PostgreSQL connection string |
| `API_INTERNAL_URL` | web | rewrite target for `/api/*` (default `http://localhost:3001`) |

## Database workflow

One path only (DATABASE.md section 9): edit
`apps/api/src/database/schema/`, run `pnpm db:generate`, **review the
generated SQL**, then `pnpm db:migrate`. `drizzle-kit push` is forbidden,
including locally.

## Testing

The test setup (Vitest, Supertest against a real PostgreSQL, React Testing
Library) lands with the first feature module, not before, per
CONVENTIONS.md section 1.8.
