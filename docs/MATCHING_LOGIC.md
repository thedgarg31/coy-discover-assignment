# Matching logic

Implemented in `recordSwipe()` in `lib/discover.ts`.

## Rule

> A match exists if and only if the user LIKED the profile **and** the profile has an `IncomingInterest` towards the user.

| User action | Profile liked user? | Result                                                            |
| ----------- | ------------------- | ----------------------------------------------------------------- |
| LIKE        | yes                 | Swipe recorded, **Match created**, `matched: true`                |
| LIKE        | no                  | Swipe recorded, `matched: false`                                  |
| PASS        | yes                 | Swipe recorded, `matched: false` (silently, forever)              |
| PASS        | no                  | Swipe recorded, `matched: false`                                  |
| any, again  | —                   | Nothing written; original outcome replayed with `duplicate: true` |

## Flow

```mermaid
flowchart TD
  A[POST /swipe] --> B{valid body?}
  B -- no --> E400[400]
  B -- yes --> C{profile exists<br/>and isn't the user?}
  C -- no --> E404[404]
  C -- yes --> T[BEGIN transaction]
  T --> S[INSERT Swipe]
  S -- unique violation P2002 --> D[rollback · read existing Match]
  D --> R200["200 { …, duplicate: true }"]
  S -- ok --> L{action = LIKE?}
  L -- no --> N["COMMIT → 201 { matched: false }"]
  L -- yes --> I{IncomingInterest<br/>profile → user?}
  I -- no --> N
  I -- yes --> M[UPSERT Match] --> Y["COMMIT → 201 { matched: true, match }"]
```

## Why this is race-safe

1. **The database decides who's first.** Two concurrent requests for the same pair both try to `INSERT` a Swipe. The `UNIQUE(userId, profileId)` constraint lets exactly one succeed. The loser gets Prisma error `P2002`, its transaction rolls back, and it returns the winner's outcome.
2. **The swipe and the match are atomic.** They're written in one interactive transaction, so there's never a LIKE without its match or a match without its LIKE.
3. **Belt and braces.** `Match` has its own `UNIQUE(userId, profileId)` and is written with `upsert`, so even a logic bug couldn't create two.
4. **SQLite serialises writers**, so the `IncomingInterest` read and the `Match` write see a consistent snapshot.

The unit test `never creates duplicate matches under concurrent requests` fires 8 identical LIKEs with `Promise.all` and asserts 1 swipe, 1 match, and 7 `duplicate` replies.

## Why the response leaks nothing

- One-sided LIKE and PASS return identical bodies: `{ success: true, matched: false }`.
- A duplicate request replays only the user's own state (the `Match` table, which is already visible in `/matches`). It never consults `IncomingInterest`, so retrying a PASS as a LIKE can't be used to probe whether someone liked you.
- Status codes don't depend on the other side's interest (201 for new, 200 for duplicate, regardless).

## Showing the celebration once

The client opens the match modal only when `matched && !duplicate`. A network retry or double request can't re-trigger it, and a reload doesn't either, because celebration state isn't persisted, only matches are.

## Where incoming likes come from

In this prototype they're seed data (`SEEDED_INCOMING_LIKES` in `lib/constants.ts`: profiles 2, 5, 9, 14, 21). In a multi-user Coy, `IncomingInterest` would simply be the other user's own LIKE swipe, and the same query would apply.
