# Assignment compliance report

Verified on 2026-12-04 by running the test suites, lint, typecheck and production build locally (Windows 11, Node 22.14).

| #   | Requirement                                                                                 | Status | Evidence                                                                                         |
| --- | ------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------ |
| 1   | Tab bar with Home and Discover                                                              | ✅     | `components/AppNav.tsx`; E2E `tab bar shows Home and Discover`                                   |
| 2   | Home is a blank placeholder                                                                 | ✅     | `app/page.tsx`                                                                                   |
| 3   | ≥30 seeded profiles with id, name, age, photo, bio, city, interests                         | ✅ 32  | `lib/seed-data.ts`; unit `seeds at least 30 profiles`                                            |
| 4   | Some profiles already liked the user (internal relation, not a profile field)               | ✅ 5   | `IncomingInterest` table; `SEEDED_INCOMING_LIKES`                                                |
| 5   | One card at a time, swipe right = like, left = pass                                         | ✅     | `SwipeCard.tsx`; E2E `drag gestures swipe right to like and left to pass`                        |
| 6   | Mobile drag gestures                                                                        | ✅     | E2E `mobile: bottom tab bar and touch swipe` (Pixel 7 emulation)                                 |
| 7   | Desktop Like/Pass buttons (plus keyboard)                                                   | ✅     | E2E `liking…`, `passing…`, `keyboard arrows`                                                     |
| 8   | Rotation, LIKE/PASS indicators, feedback animation                                          | ✅     | `screenshots/02-profile-card-drag.png`                                                           |
| 9   | No repeated submissions while a swipe is processing                                         | ✅     | client `swipeLock`; server unique constraint; unit concurrency test                              |
| 10  | Swiped profiles never reappear (backend-enforced)                                           | ✅     | `getFeed` filters `swipedBy: { none }` in SQL; unit `excludes liked and passed`; E2E reload test |
| 11  | Match only on mutual like; none on pass or one-sided like                                   | ✅     | unit tests for all four cases                                                                    |
| 12  | No duplicate matches; race-safe; transactional                                              | ✅     | `$transaction` + `UNIQUE`; 8 concurrent LIKEs → 1 swipe, 1 match                                 |
| 13  | Match screen: "It's a match!", both photos, both names, animation, Continue, View Matches   | ✅     | `MatchModal.tsx`; E2E checks heading, both images, name; `screenshots/04-*`                      |
| 14  | Celebration shown once per match event                                                      | ✅     | modal only when `matched && !duplicate`; duplicate API test                                      |
| 15  | Matches view: photo, name, age, city, timestamp; confirmed matches only                     | ✅     | `MatchesView.tsx`; component test; E2E                                                           |
| 16  | `GET /feed` schema; no `likedCurrentUser` / incoming / hidden metadata; empty feed          | ✅     | API tests; E2E privacy scan                                                                      |
| 17  | `POST /swipe` request/response schema; validation; 400; 404; idempotent                     | ✅     | API tests                                                                                        |
| 18  | `GET /matches` confirmed only; persists                                                     | ✅     | API + integration tests                                                                          |
| 19  | SQLite + Prisma with PKs, FKs, unique constraints, indexes                                  | ✅     | `prisma/schema.prisma`, migration SQL                                                            |
| 20  | Persists across reloads and restarts; seed doesn't duplicate; intentional reset             | ✅     | integration test with fresh client; seed is upserts; `npm run db:reset`                          |
| 21  | Empty, no-matches, network-error, duplicate, invalid-id, invalid-action, reload states      | ✅     | `States.tsx`, `MatchesView.tsx`; API + E2E tests                                                 |
| 22  | No stack traces to clients; env config; no secrets                                          | ✅     | generic errors; `.env.example`; `SECURITY.md`                                                    |
| 23  | Unit, API, integration, E2E tests, actually run                                             | ✅     | Vitest 47/47, Playwright 12/12 E2E (+8 screenshot runs)                                          |
| 24  | Lint, typecheck, production build                                                           | ✅     | `npm run lint`, `npm run typecheck`, `npm run build` all clean                                   |
| 25  | README + docs/ + SECURITY, CONTRIBUTING, CHANGELOG, LICENSE, .env.example, FINAL_SUBMISSION | ✅     | repository root and `docs/`                                                                      |
| 26  | Mermaid diagrams: architecture, matching flow, DB relationships, swipe lifecycle            | ✅     | README, `docs/ARCHITECTURE.md`, `docs/MATCHING_LOGIC.md`, `docs/DATABASE_SCHEMA.md`              |
| 27  | Real screenshots (discover, card, controls, match, matches, empty, mobile)                  | ✅     | `screenshots/` (Playwright captures)                                                             |
| 28  | GitHub Actions                                                                              | ✅     | `.github/workflows/ci.yml`                                                                       |

## Results

```
npm test           → Test Files 5 passed (5) · Tests 47 passed (47)
npx playwright test → 20 passed (12 E2E desktop/mobile + 8 screenshot captures)
npm run lint       → no problems
npm run typecheck  → no errors
npm run build      → compiled successfully; /discover and /api/* dynamic
```

## Remaining limitations

- Single demo user, no authentication (documented in `SECURITY.md`).
- Incoming likes are static seed data.
- No chat, undo, unmatch, or ranking (out of scope).
- On Windows inside OneDrive, a stale `.next` folder can make `next build` fail with `EPERM`. Deleting `.next` fixes it; this is an environment issue, not a code issue.
