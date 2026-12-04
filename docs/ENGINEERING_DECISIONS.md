# Engineering decisions

### 1. One Next.js app instead of a separate frontend and backend

The assignment needs a UI, three endpoints, and persistence. Route handlers next to the pages mean one install, one process, shared types (`lib/types.ts`), and server-rendered first paint, with no CORS or second deploy.

### 2. SQLite + Prisma rather than JSON files or in-memory state

Matching correctness depends on **unique constraints and transactions**. SQLite gives both with zero setup and a file that survives restarts. Prisma gives typed queries and migrations. Moving to Postgres is a provider change.

### 3. Prisma 7 with the better-sqlite3 driver adapter

Prisma 7 connects through driver adapters. `lib/db-client.ts` is a side-effect-free factory (used by the app, scripts, and tests); `lib/prisma.ts` is the app singleton. Keeping them separate stops tests from opening the dev DB just by importing a helper.

### 4. Let the database arbitrate races

Instead of "check, then insert" (which races), `recordSwipe` inserts first and treats `P2002` as "already swiped". This is correct under any concurrency and makes the endpoint idempotent for free.

### 5. Incoming likes in their own table

See [PRIVACY_DESIGN.md](PRIVACY_DESIGN.md). Private data is never on a row the feed reads.

### 6. Allow-list serialisers

`toPublicProfile` / `toMatchProfile` copy named fields. A future column (e.g. `email`) can't leak through a spread.

### 7. Duplicate swipe → 200 with `duplicate: true`, not 409

Retries are normal on mobile networks. Replaying the original outcome is friendlier than an error, and the flag lets the client avoid a second celebration. It reveals nothing the user can't already see in `/matches`.

### 8. Expose `/feed`, `/swipe`, `/matches` via rewrites

The spec names those paths. Handlers live under `/api` (the Next.js convention), and rewrites serve both, so neither reviewers nor conventions are surprised.

### 9. Optimistic card removal with rollback

Waiting for the server before advancing makes swiping feel sluggish. The card leaves immediately and is restored with a toast if the request fails. The client lock covers the animation only; the server constraint covers correctness.

### 10. A timer fallback for the fly-out animation

If animation frames stall (background tab, throttled device), the swipe still completes after 450 ms. Found while testing in a hidden browser pane.

### 11. Server-rendered feed with `connection()`

Without it, Next.js prerendered `/discover` at build time, which would have frozen the feed. `await connection()` makes it per-request, which matters for synchronous drivers like better-sqlite3.

### 12. Illustrated SVG portraits, generated locally

Real photos would need licensing or external URLs (which can break). `scripts/generate-avatars.mjs` produces 32 varied portraits (skin tones, hair, glasses, beards), so nothing 404s. `ProfilePhoto` still has an initials fallback.

### 13. Deterministic feed order

Ordering by ID makes demos and E2E tests reproducible and gives likers no positional tell. A real ranking is on the roadmap.

### 14. Design tokens as CSS variables

One palette defined once, remapped for dark mode, used through Tailwind's `@theme`. Every component supports both themes without duplicate `dark:` classes.
