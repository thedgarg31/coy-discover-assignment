# Changelog

## [1.0.0] — 2026-12-04

### Added

- Home (placeholder) and Discover tabs: bottom bar on mobile, side rail on desktop.
- Swipeable card stack with drag (distance or velocity threshold), Like/Pass buttons, keyboard arrows, LIKE/PASS stamps and commit feedback.
- Mutual matching with an "It's a match!" celebration and a Matches grid.
- `GET /feed`, `POST /swipe`, `GET /matches` (also under `/api`).
- Prisma 7 + SQLite schema with unique constraints, indexes, and cascade rules; idempotent seed of 32 profiles and 5 private incoming likes; `db:reset` script.
- Transactional, race-safe, idempotent swipe recording.
- Illustrated SVG portraits generated locally, with an initials fallback.
- Light/dark themes, reduced-motion support, skeleton, empty, error and toast states.
- Vitest unit/API/component tests (47), Playwright E2E (12), Playwright screenshot capture.
- GitHub Actions CI, ESLint, Prettier, strict TypeScript.
- Documentation set under `docs/`, plus SECURITY, CONTRIBUTING, FINAL_SUBMISSION and a compliance report.
