# ADR-0003: Authentication with a backend-set httpOnly cookie, no refresh token

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

A personal single-user tool with `web` (Next.js) and `api` (NestJS) as separate
apps. STACK.md and ARCHITECTURE.md already fix Passport + JWT stored in an
httpOnly cookie, with no token handled by browser JavaScript. They defer two
points: who sets the cookie, and token refresh.

## Decision

- **NestJS sets the cookie.** `POST /auth/login` verifies the password
  (bcrypt) through Passport, issues the JWT, and responds with `Set-Cookie`.
  `POST /auth/logout` clears it.
- **Same-site delivery.** The browser only talks to the web origin. Next.js
  `rewrites` (and a reverse proxy in production) forward `/api/*` to NestJS,
  so the cookie is first-party and no cross-origin credentials setup is needed.
- **Cookie attributes:** `HttpOnly`, `Secure` in production, `SameSite=Lax`, `Path=/`.
- **Server-side reads:** Server Components and Server Actions forward the
  incoming cookie to NestJS through `lib/http-client.ts`.
- **No refresh token.** A single access token with a fixed lifetime of
  7 days. When it expires, the user logs in again.
- Validation of credentials uses schemas from `packages/contracts`.

## Alternatives rejected

- **Next.js sets the cookie:** the web app would need to know the token's
  details and duplicate auth logic. Rejected.
- **Cross-origin cookie (`SameSite=None` + CORS credentials):** more
  configuration and more ways to fail. Rejected in favor of the same-site proxy.
- **Access + refresh tokens:** rotation and storage add real complexity that
  a single-user tool does not need yet. Deferred, not rejected forever.
- **Token in `localStorage`:** forbidden by STACK.md.

## Consequences

- Stateless JWT means no server-side revocation. Logout only clears the
  cookie, and a stolen token stays valid until it expires.
- Expiry forces a re-login with no silent renewal.
- Local development must also run through the same-site proxy, so the cookie
  behaves the same as in production.
- If refresh is needed later, a new ADR supersedes this one.
