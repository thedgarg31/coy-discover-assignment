# Database schema

SQLite via Prisma 7 (`prisma/schema.prisma`), connected through the `@prisma/adapter-better-sqlite3` driver adapter. A single migration (`prisma/migrations/*_init`) creates everything.

```mermaid
erDiagram
  User ||--o{ Swipe : makes
  User ||--o{ Match : has
  User ||--o{ IncomingInterest : receives
  Profile ||--o{ Swipe : "is swiped in"
  Profile ||--o{ Match : "is matched in"
  Profile ||--o{ IncomingInterest : sends
```

## Tables

### `User`

| Column      | Type     | Notes                          |
| ----------- | -------- | ------------------------------ |
| `id`        | TEXT PK  | Stable demo ID `demo_user_001` |
| `name`      | TEXT     |                                |
| `createdAt` | DATETIME | default now                    |

### `Profile`

| Column                                | Type    | Notes                                                                              |
| ------------------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `id`                                  | TEXT PK | `profile_001` … `profile_032`                                                      |
| `name`, `age`, `photo`, `bio`, `city` |         | `photo` is a local path under `/avatars`                                           |
| `interests`                           | TEXT    | JSON-encoded `string[]` (SQLite has no arrays); parsed defensively when serialised |

### `Swipe`

| Column      | Type         | Notes                                              |
| ----------- | ------------ | -------------------------------------------------- |
| `id`        | TEXT PK      | cuid                                               |
| `userId`    | FK → User    | cascade on delete                                  |
| `profileId` | FK → Profile | cascade on delete                                  |
| `action`    | TEXT         | `LIKE` or `PASS`, validated in `lib/validation.ts` |
| `createdAt` | DATETIME     |                                                    |

- `UNIQUE (userId, profileId)`: one swipe per pair, forever. This is the idempotency and race-condition guard.
- `INDEX (profileId)`: supports the feed's `NOT EXISTS` filter.

### `Match`

| Column                | Type     | Notes                     |
| --------------------- | -------- | ------------------------- |
| `id`                  | TEXT PK  | cuid                      |
| `userId`, `profileId` | FKs      |                           |
| `createdAt`           | DATETIME | shown as "Matched 5m ago" |

- `UNIQUE (userId, profileId)`: a duplicate match is impossible.
- `INDEX (userId, createdAt)`: supports newest-first listing.

### `IncomingInterest` (private)

| Column      | Type         | Notes                 |
| ----------- | ------------ | --------------------- |
| `id`        | TEXT PK      |                       |
| `profileId` | FK → Profile | the profile who liked |
| `userId`    | FK → User    | the user they liked   |
| `createdAt` | DATETIME     |                       |

- `UNIQUE (profileId, userId)`, `INDEX (userId)`.
- Read in exactly one place: inside the `recordSwipe` transaction. Never selected by the feed or matches queries, and never serialised.

## Why a separate table for incoming likes?

A boolean like `Profile.likedCurrentUser` would sit on the same row the feed reads, so one careless `select *` or spread would leak it. A separate relation makes the private data opt-in to query, and the allow-list serialisers make it impossible to return by accident.

## Persistence

The database is a file (`dev.db` by default). It is never reset on server start. Seeding is all upserts. Resetting is an explicit `npm run db:reset`.
