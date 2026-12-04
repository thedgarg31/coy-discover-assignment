# Coy Discover

A standalone, full-stack prototype of a swipe-based **Discover** tab for Coy, built for the Coy SDE Intern take-home assignment.

It adds Bumble/Tinder-style discovery while keeping Coy's core promise intact: **you never find out who liked you unless the like is mutual.**

![Discover, desktop](screenshots/01-discover-desktop-light.png)

<p align="center">
  <img src="screenshots/07-mobile-discover.png" width="240" alt="Mobile discover" />
  <img src="screenshots/08-mobile-match.png" width="240" alt="Mobile match screen" />
  <img src="screenshots/09-mobile-matches.png" width="240" alt="Mobile matches" />
</p>

---

## Contents

1. [Overview](#1-overview)
2. [Assignment context](#2-assignment-context)
3. [Problem statement](#3-problem-statement)
4. [Product objectives](#4-product-objectives)
5. [Features](#5-features)
6. [Screenshots](#6-screenshots)
7. [Tech stack](#7-tech-stack)
8. [Architecture](#8-architecture)
9. [Database schema](#9-database-schema)
10. [API](#10-api)
11. [Matching algorithm](#11-matching-algorithm)
12. [Privacy design](#12-privacy-design)
13. [Requirements](#13-requirements)
14. [Installation](#14-installation)
15. [Environment variables](#15-environment-variables)
16. [Migrations](#16-migrations)
17. [Seeding and reset](#17-seeding-and-reset)
18. [Running locally](#18-running-locally)
19. [Testing](#19-testing)
20. [Known limitations](#20-known-limitations)
21. [Future improvements](#21-future-improvements)

## 1. Overview

|           |                                                                                                                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What**  | A Home + Discover tab app. Discover shows one profile card at a time; swipe right (or tap ♥) to like, left (or tap ✕) to pass. Mutual likes trigger an "It's a match!" screen and appear under Matches. |
| **Stack** | Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Framer Motion · Prisma 7 · SQLite                                                                                           |
| **Data**  | 32 seeded profiles with illustrated portraits; 5 of them have privately liked the demo user.                                                                                                            |
| **Tests** | 47 Vitest tests (unit, API, component) + 12 Playwright end-to-end tests (desktop and mobile).                                                                                                           |

## 2. Assignment context

Coy is an anonymous, mutual-interest social app. The assignment asks for a swipe-based Discover feature as a new tab next to the existing experience. Since Coy's source is private, this is a standalone app with its own backend and seeded data. Home is intentionally a blank placeholder, as requested.

Part A (product suggestions) is in [FINAL_SUBMISSION.md](FINAL_SUBMISSION.md).

## 3. Problem statement

Swipe apps work because liking is cheap. Coy works because liking is safe. The Discover tab needs both: fast, enjoyable discovery of new people, without ever leaking one-sided interest through the UI, the API, or the data model.

## 4. Product objectives

- **Airtight double-blind matching.** A match exists only when both sides liked each other, enforced on the server.
- **No re-shows.** Anyone you've swiped on never comes back, enforced in the database query, not just in client state.
- **App-like feel.** Natural drag gestures on mobile, buttons and keyboard on desktop, smooth animation, clear feedback.
- **Honest states.** Loading, empty, error, duplicate, and reload all behave predictably.

## 5. Features

- **Tab bar:** Home (placeholder) and Discover. Bottom bar on mobile, side rail on desktop.
- **Card stack:** the top card plus two peeking behind it, with photo, name, age, city, bio, and interests.
- **Swiping:** drag with mouse or touch (distance or flick velocity threshold, snap-back below it), Like/Pass buttons, and ← / → keys. Rotating card with LIKE / PASS stamps, plus a heart or ✕ pulse on commit.
- **Double-submit protection:** one swipe animation at a time on the client; a unique constraint and transaction on the server.
- **Match celebration:** both portraits, both names, an animated heart, "View matches" and "Keep discovering". Shown once, only for the swipe that created the match. Escape closes it.
- **Matches view:** grid of mutual matches with photo, name, age, city, and match time. Persists across reloads (`/discover?view=matches` is linkable).
- **States:** skeleton loader, "You're all caught up!" with _See your matches_ / _Refresh feed_, recoverable network error, toast on a failed swipe (the card returns so it can be retried).
- **Design:** warm-neutral palette with one "Coy rose" accent, Plus Jakarta Sans + Fraunces, automatic light/dark theme, reduced-motion support, visible focus rings, ARIA roles and labels.
- **Desktop extras:** a side panel with recent matches, the privacy promise, and keyboard shortcuts.

## 6. Screenshots

All screenshots are real captures of the running app, generated by Playwright (`npm run screenshots`).

| Discover (light)                               | Discover (dark)                               |
| ---------------------------------------------- | --------------------------------------------- |
| ![](screenshots/01-discover-desktop-light.png) | ![](screenshots/01-discover-desktop-dark.png) |

| Profile card mid-drag                     | Like / Pass controls             |
| ----------------------------------------- | -------------------------------- |
| ![](screenshots/02-profile-card-drag.png) | ![](screenshots/03-controls.png) |

| Match celebration                   | Matches                               |
| ----------------------------------- | ------------------------------------- |
| ![](screenshots/04-match-light.png) | ![](screenshots/05-matches-light.png) |
| ![](screenshots/04-match-dark.png)  | ![](screenshots/05-matches-dark.png)  |

| Empty state                         | Mobile                                  |
| ----------------------------------- | --------------------------------------- |
| ![](screenshots/06-empty-state.png) | ![](screenshots/07-mobile-discover.png) |

## 7. Tech stack

| Layer   | Choice                                              | Why                                                                                      |
| ------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| UI      | Next.js 16 App Router, React 19, Tailwind CSS 4     | One deployable app for frontend and API; server-rendered first paint                     |
| Motion  | Framer Motion                                       | Reliable pointer-based drag, springs, and exit animations                                |
| API     | Next.js Route Handlers                              | `/api/feed`, `/api/swipe`, `/api/matches` (also served at `/feed`, `/swipe`, `/matches`) |
| Data    | Prisma 7 + SQLite (`better-sqlite3` driver adapter) | Real relational constraints and transactions, zero setup, persistent file                |
| Tests   | Vitest, React Testing Library, Playwright           | Fast logic and API tests on a real DB, plus real-browser E2E                             |
| Quality | ESLint, Prettier, strict TypeScript, GitHub Actions |                                                                                          |

## 8. Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[DiscoverClient<br/>card stack, matches, modal]
  end
  subgraph Next.js server
    Page[/discover page<br/>server render/]
    R1[GET /api/feed]
    R2[POST /api/swipe]
    R3[GET /api/matches]
    S[lib/discover.ts<br/>getFeed · recordSwipe · getMatches]
    V[lib/validation.ts]
    U[lib/session.ts<br/>getCurrentUserId]
  end
  DB[(SQLite<br/>dev.db)]

  UI -- fetch --> R1 & R2 & R3
  Page --> S
  R2 --> V
  R1 & R2 & R3 --> U
  R1 & R2 & R3 --> S
  S -- Prisma --> DB
```

- **Route handlers stay thin.** They parse input, resolve the user, call the service, and map errors to status codes.
- **`lib/discover.ts` holds every rule** (feed filtering, matching, idempotency, serialisation), so it is tested directly against a real SQLite database.
- **Serialisers are allow-lists.** `toPublicProfile` and `toMatchProfile` copy named fields only, so a new DB column can never leak by accident.
- **The user ID never comes from the client.** `getCurrentUserId()` returns the demo user on the server; replacing it with a session lookup is the only change needed for real auth.

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 9. Database schema

```mermaid
erDiagram
  User ||--o{ Swipe : makes
  User ||--o{ Match : has
  User ||--o{ IncomingInterest : "is liked by (private)"
  Profile ||--o{ Swipe : receives
  Profile ||--o{ Match : in
  Profile ||--o{ IncomingInterest : sends

  User { string id PK  string name  datetime createdAt }
  Profile { string id PK  string name  int age  string photo  string bio  string city  string interests "JSON array" }
  Swipe { string id PK  string userId FK  string profileId FK  string action "LIKE|PASS"  datetime createdAt }
  Match { string id PK  string userId FK  string profileId FK  datetime createdAt }
  IncomingInterest { string id PK  string profileId FK  string userId FK  datetime createdAt }
```

Key constraints: `Swipe @@unique([userId, profileId])` (one swipe per pair, ever), `Match @@unique([userId, profileId])` (no duplicate matches), `IncomingInterest @@unique([profileId, userId])`. See [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).

## 10. API

| Method | Path                        | Success                                                                         | Errors                                                   |
| ------ | --------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `GET`  | `/feed` (`/api/feed`)       | `200 { profiles: Profile[] }`                                                   | `500`                                                    |
| `POST` | `/swipe` (`/api/swipe`)     | `201 { success, matched, match? }`, or `200 { …, duplicate: true }` if repeated | `400` invalid JSON/payload, `404` unknown profile, `500` |
| `GET`  | `/matches` (`/api/matches`) | `200 { matches: { id, profile, matchedAt }[] }`                                 | `500`                                                    |

```bash
curl localhost:3000/feed
curl -X POST localhost:3000/swipe -H "content-type: application/json" \
     -d '{"profileId":"profile_002","action":"LIKE"}'
# → {"success":true,"matched":true,"match":{"id":"…","profile":{"id":"profile_002","name":"Priya","age":24,"photo":"/avatars/profile_002.svg","city":"Mumbai"}}}
curl localhost:3000/matches
```

Full reference: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

## 11. Matching algorithm

```mermaid
sequenceDiagram
  participant C as Client
  participant API as POST /swipe
  participant DB as SQLite (transaction)
  C->>API: { profileId, action }
  API->>API: validate body, resolve user server-side
  API->>DB: profile exists?
  alt unknown profile
    API-->>C: 404
  end
  API->>DB: BEGIN
  API->>DB: INSERT Swipe (unique userId+profileId)
  alt unique violation (already swiped)
    DB-->>API: P2002 → rollback
    API->>DB: read existing Match (if any)
    API-->>C: 200 { …same outcome, duplicate: true }
  else action = PASS
    API->>DB: COMMIT
    API-->>C: 201 { success, matched: false }
  else action = LIKE
    API->>DB: SELECT IncomingInterest(profile → user)
    alt they liked the user
      API->>DB: UPSERT Match (unique userId+profileId)
      API->>DB: COMMIT
      API-->>C: 201 { success, matched: true, match }
    else one-sided
      API->>DB: COMMIT
      API-->>C: 201 { success, matched: false }
    end
  end
```

The response for a one-sided like is byte-for-byte identical to a pass, so the client learns nothing about who liked them. 8 concurrent identical requests produce exactly one swipe and one match (covered by a test). See [docs/MATCHING_LOGIC.md](docs/MATCHING_LOGIC.md).

## 12. Privacy design

1. Incoming likes live in their own table (`IncomingInterest`), read only inside the swipe transaction and never serialised.
2. The feed is identical for profiles that did and did not like you: same fields, same order (by ID), no flags. Tests assert this.
3. Matches only come from the `Match` table, which is written only when both likes exist.
4. A PASS on someone who liked you is final and silent. Retrying as a LIKE returns `matched: false`.
5. Input is validated with an allow-list; Prisma parameterises every query; errors are generic and stack traces stay in server logs.

See [docs/PRIVACY_DESIGN.md](docs/PRIVACY_DESIGN.md) and [SECURITY.md](SECURITY.md).

## 13. Requirements

- Node.js **20.19+** (CI uses 22)
- npm 10+
- No external services or API keys

## 14. Installation

```bash
git clone https://github.com/thedgarg31/coy-discover-assignment.git
cd coy-discover-assignment
npm install            # also runs `prisma generate`
cp .env.example .env
npm run setup          # migrate + generate + seed
```

## 15. Environment variables

| Name           | Default         | Purpose                                                  |
| -------------- | --------------- | -------------------------------------------------------- |
| `DATABASE_URL` | `file:./dev.db` | SQLite file used by the app, migrations and seed scripts |

## 16. Migrations

Migrations live in `prisma/migrations`. `npm run setup` applies them with `prisma migrate deploy`. To change the schema during development, run `npm run db:migrate`.

## 17. Seeding and reset

- `npm run db:seed` upserts the demo user, 32 profiles, and the private incoming likes. It is safe to run repeatedly and never duplicates rows.
- `npm run db:reset` deletes all swipes and matches and re-seeds, so you can demo again. It refuses to run with `NODE_ENV=production`.
- `npm run avatars` regenerates the SVG portraits in `public/avatars`.

Profiles that have already liked the demo user: `profile_002` (Priya), `profile_005` (Kiran), `profile_009` (Vikram), `profile_014` (Riya), `profile_021` (Rahul). Liking any of them creates a match; liking anyone else does not.

## 18. Running locally

```bash
npm run dev            # http://localhost:3000/discover
# or production mode
npm run build && npm start
```

Restarting the server keeps all swipes and matches: they are stored in `dev.db`.

## 19. Testing

```bash
npm test               # Vitest: unit + API + component (47 tests)
npm run build && npm run test:e2e   # Playwright: desktop + mobile E2E, plus screenshot capture
npm run lint && npm run typecheck && npm run format:check
```

Vitest runs each file against its own temporary SQLite database built from the real migrations. Playwright runs the production build on port 3100 against `e2e.db` and resets it before every test. See [docs/TESTING.md](docs/TESTING.md) for the full list.

## 20. Known limitations

- **Single demo user, no authentication.** The user ID is fixed server-side. This is a prototype, not a production auth model (see [SECURITY.md](SECURITY.md)).
- **Seeded profiles don't act.** Incoming likes are static seed data; there is no second real user who can like you live.
- **No chat, undo, or unmatch.** These are out of scope for the assignment.
- **SQLite** is ideal for this demo but would be replaced by Postgres for multi-instance deployments.
- **Feed order is deterministic** (by ID) so the demo and tests are reproducible; there is no ranking.

## 21. Future improvements

Ranking by shared interests and recency, real sessions/auth, rate limiting, blocking and reporting, undo for the last pass, photo galleries, and push notifications for new matches. See [docs/FUTURE_ROADMAP.md](docs/FUTURE_ROADMAP.md).

---

Further reading: [ENGINEERING_DECISIONS](docs/ENGINEERING_DECISIONS.md) · [CONTRIBUTING](CONTRIBUTING.md) · [CHANGELOG](CHANGELOG.md) · [ASSIGNMENT_COMPLIANCE_REPORT](ASSIGNMENT_COMPLIANCE_REPORT.md) · License: [MIT](LICENSE)
