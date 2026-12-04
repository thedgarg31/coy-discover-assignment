# Testing

| Suite                        | Runner                                   | Location                                          | Count |
| ---------------------------- | ---------------------------------------- | ------------------------------------------------- | ----- |
| Unit: domain logic           | Vitest                                   | `tests/unit/discover.test.ts`                     | 14    |
| Unit: validation, formatting | Vitest                                   | `tests/unit/validation.test.ts`, `format.test.ts` | 15    |
| API + integration            | Vitest                                   | `tests/api/routes.test.ts`                        | 16    |
| Component                    | Vitest + React Testing Library (jsdom)   | `tests/components/MatchesView.test.tsx`           | 2     |
| End-to-end                   | Playwright (Chromium, desktop + Pixel 7) | `tests/e2e/discover.spec.ts`, `mobile.spec.ts`    | 12    |
| Screenshot capture           | Playwright                               | `tests/e2e/screenshots.spec.ts`                   | 8     |

## How the database is handled

- **Vitest**: `tests/helpers/db.ts` creates a temporary SQLite file per test file, applies the real SQL from `prisma/migrations`, and seeds it. `resetDemoState` runs before each test. Route-handler tests point the app's Prisma singleton at that file through `DATABASE_URL` before importing the routes.
- **Playwright**: the web server runs the **production build** (`next start -p 3100`) against `e2e.db`. An auto fixture resets the DB before every test.

Nothing touches `dev.db`.

## Commands

```bash
npm test                    # all Vitest suites
npm run test:coverage       # with V8 coverage
npm run build && npm run test:e2e        # all Playwright projects (E2E + screenshots)
npx playwright test --project=desktop --project=mobile   # E2E only
```

## What is covered

**Matching and feed (unit)**: seed has ≥30 profiles and ≥5 incoming likes · stable feed order · liked and passed profiles excluded · only public fields · empty feed · one-sided LIKE doesn't match · PASS never matches · mutual LIKE matches · duplicate swipes don't change state · PASS can't be probed by a later LIKE · 8 concurrent LIKEs create exactly 1 swipe and 1 match · unknown profile and self are rejected · matches newest-first, mutual only.

**API**: `GET /feed` schema, no-store header, no forbidden keys, likers indistinguishable · `POST /swipe` 201 non-match, 201 match payload, identical PASS bodies, duplicate → 200 + flag, 400 for malformed JSON / missing or invalid fields, 404 unknown profile · `GET /matches` empty despite incoming likes, confirmed only · **integration**: match, then the profile leaves the feed, then state survives a brand-new DB connection (restart) · other incoming likes stay hidden.

**E2E**: Home/Discover tab bar · like without match · pass a liker without match · mutual like → modal (both photos, names) → Keep discovering → Matches shows name/age/city/time · mouse drag right/left · small drag snaps back with no write · keyboard arrows · reload restores feed position and matches · exhaust the feed → caught-up state, Refresh keeps it empty, Like disabled, link to Matches · no private keys in HTML or API traffic · `/feed`, `/swipe`, `/matches` rewrites incl. 400/404 · mobile bottom nav + touch drag.

## Latest local run (2026-12-04, Windows, Node 22)

```
Vitest      Test Files  5 passed (5)   Tests  47 passed (47)
Playwright  20 passed (12 E2E + 8 screenshot captures)
```
