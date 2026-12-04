# Contributing

## Setup

```bash
npm install
cp .env.example .env
npm run setup
npm run dev
```

## Before opening a PR

```bash
npm run lint
npm run typecheck
npm run format:check   # or: npm run format
npm test
npm run build && npx playwright test --project=desktop --project=mobile
```

CI (`.github/workflows/ci.yml`) runs the same checks.

## Conventions

- **Business rules go in `lib/discover.ts`**, not in route handlers or components. Add a unit test next to any rule you change.
- **Never return a Prisma row directly.** Map it through `toPublicProfile` / `toMatchProfile`.
- **Never read `IncomingInterest` outside `recordSwipe`.** If you need it elsewhere, that's a privacy review.
- Schema changes: edit `prisma/schema.prisma`, then `npm run db:migrate -- --name <change>`, and commit the migration.
- Styling: use the tokens in `app/globals.css` (`bg-surface`, `text-muted`, `bg-accent`, …) rather than raw colours, so dark mode keeps working.
- Commits: short imperative subject ("Add undo for last pass").
