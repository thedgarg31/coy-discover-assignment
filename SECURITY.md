# Security and privacy

## Guarantees this prototype provides

1. **Unmatched incoming likes are never disclosed.** No API response, server-rendered HTML, or UI element reveals that a profile liked the user unless a mutual match exists. Covered by unit, API, and E2E tests.
2. **The acting user is resolved server-side** (`lib/session.ts`). No endpoint accepts a user ID from the client.
3. **Input is validated with an allow-list.** `profileId` must match `^[A-Za-z0-9_-]{1,64}$`; `action` must be `LIKE` or `PASS`. Anything else gets a 400.
4. **Queries are parameterised** by Prisma; there is no raw SQL in request paths.
5. **Duplicate and concurrent swipes are safe**, guarded by unique constraints and a transaction (see [docs/MATCHING_LOGIC.md](docs/MATCHING_LOGIC.md)).
6. **Errors are generic.** Clients get `{ "error": "…" }`; stack traces only go to server logs.
7. **Response serialisation is an allow-list**, so new columns can't leak.
8. **No secrets in the repo.** The only configuration is `DATABASE_URL` (a local file path). `.env*` is git-ignored except `.env.example`.
9. **Baseline headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Powered-By` removed.
10. **Destructive scripts are guarded.** `npm run db:reset` refuses to run when `NODE_ENV=production`, and no reset endpoint is exposed over HTTP.

## Limitations (please read)

- **There is no authentication.** The app has a single, fixed demo user. Anyone who can reach the server acts as that user. This is deliberate for a take-home prototype and is **not** production-grade.
- **No CSRF protection or rate limiting** on `POST /swipe`. With real sessions, add SameSite cookies and/or CSRF tokens plus per-user rate limits.
- **SQLite file permissions** are whatever the host filesystem gives `dev.db`.
- Incoming likes are seeded data, not produced by other authenticated users.

## Reporting

This is an assignment repository. If you spot an issue, please open a GitHub issue (no sensitive data needed; the app has none).
