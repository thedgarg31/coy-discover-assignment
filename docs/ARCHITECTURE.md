# Architecture

## System overview

```mermaid
flowchart TB
  subgraph Client["Browser (React 19)"]
    DC[app/discover/DiscoverClient.tsx]
    SC[components/discover/SwipeCard.tsx]
    MM[MatchModal / MatchesView / SideRail / States]
    AC[lib/api-client.ts]
    DC --> SC & MM
    DC --> AC
  end

  subgraph Server["Next.js 16 server"]
    P["app/discover/page.tsx<br/>(server component, per request)"]
    F[app/api/feed/route.ts]
    SW[app/api/swipe/route.ts]
    M[app/api/matches/route.ts]
    SVC[lib/discover.ts]
    VAL[lib/validation.ts]
    SES[lib/session.ts]
    PR[lib/prisma.ts → lib/db-client.ts]
  end

  DB[(SQLite file)]

  AC -->|GET /api/feed| F
  AC -->|POST /api/swipe| SW
  AC -->|GET /api/matches| M
  P --> SVC
  F & SW & M --> SES
  SW --> VAL
  F & SW & M --> SVC
  SVC --> PR --> DB
```

`next.config.ts` rewrites `/feed`, `/swipe` and `/matches` to the `/api/*` handlers so both the paths in the assignment and conventional `/api` paths work.

## Layers

| Layer          | Files                                          | Responsibility                                                                                               |
| -------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Pages          | `app/page.tsx`, `app/discover/page.tsx`        | Home placeholder; Discover server-renders the initial feed and matches (`connection()` keeps it per-request) |
| Client state   | `app/discover/DiscoverClient.tsx`              | View switching, swipe lock, optimistic stack updates, match modal, keyboard shortcuts                        |
| Presentational | `components/**`                                | Cards, modal, grids, empty/error/loading states, nav, toasts                                                 |
| HTTP           | `app/api/*/route.ts`                           | Parse and validate, resolve the user, call the service, map errors to status codes                           |
| Domain         | `lib/discover.ts`                              | Feed filtering, transactional matching, idempotency, allow-list serialisation                                |
| Data           | `lib/db-client.ts`, `lib/prisma.ts`, `prisma/` | Prisma 7 client on the better-sqlite3 adapter, schema, migrations, seed                                      |

## Swipe lifecycle (client)

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Dragging: pointer down on top card
  Dragging --> Idle: released under threshold (spring back)
  Dragging --> FlyingOut: distance > 110px or flick > 600px/s
  Idle --> FlyingOut: Like/Pass button or ← / →
  FlyingOut --> Posting: animation done (or 450 ms fallback)
  Posting --> Idle: next card is already on top
  Posting --> Celebrating: matched && !duplicate
  Posting --> Restored: network or server error (card put back, toast)
  Celebrating --> Idle: Keep discovering / Escape
  Celebrating --> Matches: View matches
```

- **Lock:** `swipeLock` (a ref) allows one fly-out at a time, so a double tap or a drag plus a key press can't fire twice. The lock is released as soon as the card leaves, so fast swipers aren't blocked by network latency.
- **Optimistic advance:** the card is removed before the request resolves. If the request fails, it is put back on top.
- **Fallback timer:** the swipe completes even if animation frames are paused (background tab, reduced motion).
- **Server is the source of truth:** on reload the page re-reads the feed and matches from SQLite.

## Rendering

`/discover` is a dynamic server component. The first paint already contains the cards, so there is no loading flash. Later refreshes (empty-state _Refresh feed_, the Matches tab) call the JSON APIs.

## Styling

Tailwind CSS 4 with design tokens defined as CSS variables in `app/globals.css` (`--bg`, `--surface`, `--ink`, `--accent`, …). They are remapped under `prefers-color-scheme: dark`, so every component supports both themes without `dark:` variants.
