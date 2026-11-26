# ADR-0002: Next.js + NestJS in a pnpm monorepo

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

A personal Kanban app, built solo in 15-20 hours per week. The MVP is E1-E3
(auth, boards/columns/cards, drag and drop with ordering). More features are
expected after the MVP. I already know NestJS well and have a documented
stack and conventions for it (STACK.md, ARCHITECTURE.md).

## Decision

- `apps/web`: Next.js (App Router).
- `apps/api`: NestJS 12 (ESM) as a standalone API.
- `packages/contracts`: shared Zod schemas, the source of truth at the API boundary.
- One pnpm workspace monorepo with one CI pipeline.
- Details of layering and dependency direction: ARCHITECTURE.md.

## Alternatives rejected

- **Next.js alone** (Route Handlers and Server Actions with a service layer):
  fewer moving parts, but the backend structure (modules, DI, validation,
  error handling) would have to be invented and policed manually, and that
  discipline erodes over time when working alone. Rejected because the
  project is expected to grow after the MVP.

## Consequences

- More setup: two apps, two lint toolchains, a built `contracts` package.
  Story 1.1 is larger than planned and may be split.
- Auth must work across two services. ADR-0003 handles this.
- A clean backend from day one, and the web and api stay decoupled
  through `contracts`.
