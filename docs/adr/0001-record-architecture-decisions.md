# ADR-0001: Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

This is a solo project, but decisions made today are forgotten within weeks.
Without a record, the same questions get reopened and the reasons behind
the stack are lost.

## Decision

Significant decisions are recorded as ADRs in `docs/adr/`, one file each,
named `NNNN-short-title.md`, numbered sequentially and never renumbered.

Template: Status, Date, Context, Decision, Alternatives rejected, Consequences.

- An ADR is written when a decision is costly to reverse or when alternatives were seriously considered.
- An accepted ADR is not edited. A changed decision gets a new ADR that
  supersedes the old one, and the old one's status becomes `Superseded by ADR-NNNN`.
- Statuses: Proposed, Accepted, Superseded.

## Alternatives rejected

- No record: decisions live only in my head.
- Everything in `prd.md`: mixes requirements with decisions and has no history.

## Consequences

A small writing cost per decision. In return, every major choice has a
dated reason I can check later.
