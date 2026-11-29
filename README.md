# Kanban

A personal Kanban board for managing my own work: boards, columns and cards, with drag and drop.

It is built for a single user (me), so the goal is a fast, focused tool rather than a team product.
A card is one unit of work the size of a user story, and a new board starts with four columns:
**Backlog**, **To Do**, **In Progress** and **Done**.

## Status

> **Early development.** The foundation is in place (monorepo, API and web skeletons, local database,
> tooling). There are no user-facing features yet.

| Epic | Scope                         | Status      |
| ---- | ----------------------------- | ----------- |
| E1   | Foundation and authentication | In progress |
| E2   | Boards, columns and cards     | Planned     |
| E3   | Drag and drop with ordering   | Planned     |
| E4   | Card details                  | Planned     |
| E5   | Polish and data               | Planned     |

The **MVP is E1 to E3**.

## Tech stack

| Area        | Tools                                                                               |
| ----------- | ----------------------------------------------------------------------------------- |
| Frontend    | Next.js (App Router), React, Tailwind CSS                                           |
| Backend     | NestJS 12 (ESM), Zod                                                                |
| Database    | PostgreSQL 18 (via Docker Compose). Drizzle ORM is planned                          |
| Shared code | `@repo/contracts`: Zod schemas and inferred types used by both apps                 |
| Tooling     | pnpm workspaces, TypeScript, SWC, Biome (web, contracts), Oxlint and Prettier (api) |

## Architecture

```text
Browser ──► Next.js (web, :3000) ──/api/*──► NestJS (api, :3001) ──► PostgreSQL (:5432)
                  │                                  │
                  └────────── @repo/contracts ───────┘
                         (shared Zod schemas)
```

- The browser only talks to the web origin. Next.js forwards `/api/*` to the API, so the (planned) auth cookie
  stays same-site.
- `web` and `api` never import from each other. Everything they share lives in `packages/contracts`.
- The reasoning behind these choices is recorded in [`docs/adr/`](docs/adr/).

## Getting started

### Prerequisites

- **Node.js** 20.9 or newer (the current LTS is recommended)
- **pnpm** 10 or newer
- **Docker** with Compose v2, running
- Free ports: `3000` (web), `3001` (api) and `5432` (PostgreSQL)

### Quick start

```bash
git clone <repository-url>
cd kanban-app
pnpm install
pnpm dev
```

`pnpm dev` starts the local database, builds `@repo/contracts` once, then runs `contracts`, `api` and `web`
in watch mode. When the logs settle:

- Web: <http://localhost:3000>
- Health check through the proxy: `curl http://localhost:3000/api/health` (returns a JSON body with `status: "ok"`)

Stop everything with `Ctrl+C`. The database container keeps running, so stop it with `pnpm db:down`.

To work without the database (for example on the frontend only), use `pnpm dev:app` instead.

### Environment variables

Each app has its own `.env.example`. Copy it to `.env` and adjust the values if needed. `.env` files are never committed.

| Variable                                            | App | Default                 | Purpose                                                                                                 |
| --------------------------------------------------- | --- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `PORT`                                              | api | `3001`                  | Port the API listens on                                                                                 |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | api | see `.env.example`      | Credentials for the local database container                                                            |
| `DATABASE_URL`                                      | api | see `.env.example`      | Connection string (used from the database story onwards). Keep it in sync with the three values above   |
| `API_URL`                                           | web | `http://localhost:3001` | Where Next.js forwards `/api/*`. Optional: copy `apps/web/.env.example` only if you change the API port |

The database variables live in `apps/api/.env`, and the `db:*` scripts read them from there.

## Scripts

Run everything from the repository root.

| Command             | What it does                                               |
| ------------------- | ---------------------------------------------------------- |
| `pnpm dev`          | Database, then `contracts`, `api` and `web` in watch mode  |
| `pnpm dev:app`      | Same as `dev` without starting the database                |
| `pnpm build`        | Builds every package, `contracts` first                    |
| `pnpm check`        | `typecheck`, `lint` and `format:check` across all packages |
| `pnpm typecheck`    | TypeScript type checking                                   |
| `pnpm lint`         | Linting                                                    |
| `pnpm format`       | Formats the code                                           |
| `pnpm format:check` | Verifies formatting without changing files                 |
| `pnpm db:up`        | Starts PostgreSQL and waits until it is healthy            |
| `pnpm db:down`      | Stops PostgreSQL (data is kept)                            |
| `pnpm db:reset`     | Stops PostgreSQL and **deletes its data**                  |
| `pnpm db:psql`      | Opens a `psql` session in the database container           |

To run a script in one package: `pnpm --filter @repo/api <script>`.

## Project structure

```text
.
├── apps
│   ├── api              # NestJS REST API
│   │   └── src
│   │       ├── config   # environment loading and validation (Zod)
│   │       └── modules  # one folder per feature
│   └── web              # Next.js frontend
│       └── src/app      # routes
├── packages
│   ├── config           # shared base tsconfig
│   └── contracts        # shared Zod schemas and types
├── docs
│   ├── adr              # architecture decision records
│   └── prd.md           # product requirements
├── compose.yaml         # local PostgreSQL
└── pnpm-workspace.yaml
```

## Development workflow

- Work is planned in GitHub Issues and Projects. An epic is an issue labeled `epic`, a story is a sub-issue
  labeled `story` (the board card), and tasks are a checklist inside the story.
- The board has four columns (Backlog, To Do, In Progress, Done) with a work-in-progress limit of 2.
- Short-lived branches, one pull request per story that closes its issue (`Closes #N`), squash merge into a
  protected `main`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/).
- Run `pnpm check` before opening a pull request.

## Troubleshooting

| Symptom                                                               | Cause and fix                                                                                           |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `couldn't find env file .../apps/api/.env` or `node: .env: not found` | The env file is missing. Run `cp apps/api/.env.example apps/api/.env`                                   |
| `Cannot connect to the Docker daemon`                                 | Docker is not running. Start it (Linux: `sudo systemctl start docker`)                                  |
| `permission denied ... docker.sock`                                   | Your user is not in the `docker` group (Linux). Add it, then log out and back in                        |
| `address already in use` on port 5432                                 | Another PostgreSQL is running. Stop it, or change the host port in `compose.yaml` and in `DATABASE_URL` |
| `/api/health` returns an error while `localhost:3001/health` works    | The API is not on port 3001. Set `API_URL` in `apps/web/.env`                                           |
| The database rejects a changed password                               | The password is only read when the volume is first created. Run `pnpm db:reset` (this deletes the data) |

## Documentation

- [Product requirements](docs/prd.md)
- Architecture decision records:
  - [ADR-0001: Record architecture decisions](docs/adr/0001-record-architecture-decisions.md)
  - [ADR-0002: Next.js and NestJS in a pnpm monorepo](docs/adr/0002-stack-nextjs-nestjs-monorepo.md)
  - [ADR-0003: Authentication](docs/adr/0003-authentication.md)
