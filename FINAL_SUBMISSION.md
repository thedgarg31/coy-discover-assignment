# Final submission: Coy SDE Intern assignment

**Repository:** https://github.com/thedgarg31/coy-discover-assignment

---

## Part A: Two core feature suggestions

Coy offers anonymous, mutual-interest discovery among people you already know; Discover introduces strangers. These suggestions improve the existing product without repeating Part B or proposing features Coy already has.

### Feature 1: Private communities and controlled invite circles

Introduce private communities that let users create or join invite-only circles based on their college, workplace or social group. Users share unique invitation links with people they know and discover potential connections within that circle without making their identity or crush activity publicly visible.

Each circle could have configurable invitation expiry, member limits and access controls. Users participate without revealing whom they have added as a crush. Matching stays double-blind, and no member can see another person's activity unless a mutual match occurs.

**Why it's needed:** Coy currently relies heavily on users knowing about the platform and adding people individually. Private communities would encourage organic growth through colleges, workplaces and friend groups while creating more relevant opportunities for connection. Invitation links also become a controlled community-building mechanism rather than a way to bring in one user at a time.

### Feature 2: Time-bound crush management and privacy controls

Introduce a time-bound crush management system. Users could set an optional expiry for an interest, get a private reminder before it expires, and choose to renew or remove it. Controls could also let users pause new crush additions or manage their available crush slots.

All of these actions stay completely private. The other person is never notified when a crush expires, is removed or is renewed, and their interest is revealed only when both users have independently expressed it.

**Why it's needed:** Anonymous interest can otherwise stay in the system indefinitely, even after someone's feelings or circumstances change. Giving users control over the lifecycle of their crushes keeps the platform relevant, reduces stale interactions and encourages users to keep their lists current, while strengthening Coy's privacy-first approach without compromising double-blind matching.

---

## Part B: Discover tab

A standalone Next.js + TypeScript + SQLite app implementing the requested swipe-based Discover tab.

- **Tabs:** Home (blank placeholder) and Discover; Discover switches between _Discover_ and _Matches_.
- **APIs:** `GET /feed`, `POST /swipe`, `GET /matches`, exactly as specified (also under `/api`).
- **Matching:** a match only when both sides liked each other, recorded in one transaction guarded by unique constraints. Race-safe and idempotent.
- **Privacy:** unmatched incoming likes never reach the client. One-sided likes and passes return identical responses.
- **Persistence:** SQLite file; swipes and matches survive reloads and restarts.
- **Data:** 32 seeded profiles; profiles 2, 5, 9, 14 and 21 have already liked the demo user.
- **Tests:** 47 Vitest tests plus 12 Playwright E2E tests, all passing locally; CI on GitHub Actions.

Run it:

```bash
npm install && cp .env.example .env && npm run setup && npm run dev
# open http://localhost:3000/discover
```

See [README.md](README.md) for architecture, screenshots and full documentation.
