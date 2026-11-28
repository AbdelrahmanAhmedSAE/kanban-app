# Kanban App — Product Requirements Document

**Status:** Draft v0.1
**Owner:** Abdelrahman (solo developer, sole user)

## 1. Problem

Existing tools (Trello, Jira, Notion) are either too limited in their
free tiers, too heavy for one person, or don't fit my personal workflow.
I want a lightweight board that I fully control, shaped around how I
actually work across several projects.

## 2. Vision

A fast, minimal, self-hosted Kanban board for personal project
management, built iteratively using Agile practices adapted for a
solo developer.

## 3. Target User

One user: me. This means:

- No multi-tenancy, teams, roles, or permissions in v1.
- Simple authentication is enough.
- Optimize for speed of use, not onboarding.

## 4. Goals

- G1: Manage multiple projects as separate boards.
- G2: Move work across columns with minimal friction.
- G3: Replace my current tool for daily use within the MVP.
- G4: Practice and document a sound SDLC/Agile process.

## 5. Non-Goals (Out of Scope for MVP)

- Team collaboration, invitations, comments from other users
- Real-time sync / WebSockets
- Mobile app (responsive web only)
- Notifications and email
- Third-party integrations (GitHub, Slack, ...)
- Analytics dashboards and reports

## 6. MVP Scope

| ID  | Feature                                               | Priority |
| --- | ----------------------------------------------------- | -------- |
| F1  | Authentication (single user)                          | Must     |
| F2  | Create / rename / archive boards                      | Must     |
| F3  | Customizable columns per board (add, rename, reorder) | Must     |
| F4  | Cards: create, edit title/description, delete         | Must     |
| F5  | Drag and drop cards between and within columns        | Must     |
| F6  | Persistent card ordering                              | Must     |
| F7  | Labels and due dates on cards                         | Should   |
| F8  | Checklists inside cards                               | Should   |
| F9  | Search and filter cards                               | Could    |
| F10 | Dark mode                                             | Could    |

## 7. Non-Functional Requirements

- **Performance:** board interactions feel instant (optimistic updates).
- **Reliability:** no data loss on refresh or failed requests.
- **Maintainability:** typed end to end, tests for core logic.
- **Deployability:** one-command local setup; simple deployment.
- **Data ownership:** export all data as JSON.

## 8. Success Criteria

The MVP is successful if:

1. I use it for my real projects for 2 consecutive weeks.
2. I never need to open my previous tool for task tracking.
3. No data loss incidents.

## 9. Constraints and Assumptions

- Solo developer, limited weekly hours (to be defined in planning).
- Stack follows my existing preferences (TypeScript-based).
- Time-boxed weekly iterations; MVP target is a fixed number of weeks.

## 10. Risks

| Risk                         | Mitigation                                         |
| ---------------------------- | -------------------------------------------------- |
| Scope creep                  | Strict non-goals list; new ideas go to the Backlog |
| Drag-and-drop ordering bugs  | ADR on ordering strategy before implementation     |
| Losing motivation / stalling | Small weekly goals, always a working increment     |
| Over-documenting             | Docs only where they support a decision            |

## 11. Open Questions

- Which exact stack and hosting? (to be decided via ADR)
- Weekly time budget and target MVP date?
