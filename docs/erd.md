# Entity-relationship diagram

This document describes the database schema as it is implemented now, plus the
relationships that are planned. When a migration changes a table, this file is
updated in the same pull request.

## Current schema

```mermaid
erDiagram
    users {
        uuid id PK
        text email UK "normalized: trimmed, lowercase"
        text password_hash
        timestamptz created_at
        timestamptz updated_at
    }
```

### users

| Column          | Type          | Null | Default             | Notes                                        |
| --------------- | ------------- | ---- | ------------------- | -------------------------------------------- |
| `id`            | `uuid`        | no   | `gen_random_uuid()` | Primary key                                  |
| `email`         | `text`        | no   |                     | Stored normalized: trimmed and lowercase     |
| `password_hash` | `text`        | no   |                     | Self-describing hash string; never returned  |
| `created_at`    | `timestamptz` | no   | `now()`             |                                              |
| `updated_at`    | `timestamptz` | no   | `now()`             | Set by the application on every update (UTC) |

Constraints:

| Name                           | Rule                                                  |
| ------------------------------ | ----------------------------------------------------- |
| `users_pkey`                   | Primary key on `id`                                   |
| `users_email_unique`           | `UNIQUE (email)`                                      |
| `users_email_normalized_check` | `CHECK (email = lower(btrim(email)) AND email <> '')` |

Design notes:

- **Email normalization (FR8).** The application trims and lowercases the email
  before it reaches the database, and the database enforces the result: the
  unique constraint compares the stored value, and the check constraint rejects
  anything that is not already normalized. The check is the last line of
  defence, not the main one: `btrim` removes plain spaces only, while the
  validation layer removes every kind of whitespace.
- **UUID keys.** Identifiers appear in URLs, so they must not be guessable or
  reveal how many users exist.
- **Timestamps** are stored in UTC (`timestamptz`) and converted at the edges.
- **No email verification column in v1.** Emails are not verified (see Known
  limitations in the PRD).
- **Naming.** Columns use `snake_case` in the database and `camelCase` in code.
  The database name is written explicitly in the schema
  (`passwordHash: text('password_hash')`), because Drizzle Kit does not support
  automatic case conversion in its configuration.

## Planned relationships

Not implemented yet. This only records the direction so that today's keys do
not need to change later. Columns are decided in the story that creates each
table.

```mermaid
erDiagram
    users ||--o{ sessions : "has (stories 1.6, 1.7)"
    users ||--o{ boards : "owns (E2)"
    boards ||--o{ columns : "contains (E2)"
    columns ||--o{ cards : "contains (E2)"
```

Deletion rules that the foreign keys must implement:

- Deleting a board deletes its columns and cards (PRD FR11).
- A column that still has cards cannot be deleted (PRD FR7), which the
  application checks inside the same transaction as the delete.
- Removing a user removes everything they own (done manually by the author in
  v1, since there is no account deletion).
