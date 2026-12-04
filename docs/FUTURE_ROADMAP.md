# Future roadmap

## Next

- **Real auth and sessions.** Replace `getCurrentUserId()` with a session lookup; scope every query by the authenticated user (already the case structurally).
- **Multi-user matching.** Drop `IncomingInterest` in favour of the other user's own `Swipe(LIKE)` row; the match query becomes a self-join on `Swipe`.
- **Rate limiting** on `POST /swipe` (per user and per IP) to stop scripted swiping.
- **Postgres** for multi-instance deployments; the transaction and unique constraints carry over unchanged.

## Product

- **Ranking:** shared interests, same city/college, recency, with no signal derived from incoming likes, so ranking can't leak them.
- **Undo last pass** (time-boxed, before the swipe is final).
- **Safety:** block and report from a card; hide blocked users in both directions.
- **Richer profiles:** photo carousel, prompts, verified badge.
- **Match notifications** (push/email), sent only to both sides of a mutual match.
- **Coy integration:** let Coy's existing anonymous crushes and Discover likes resolve to the same match.

## Engineering

- Pagination / cursor for the feed once profiles number in the thousands.
- Visual regression tests from the Playwright screenshot suite.
- Error monitoring and structured logs.
- PWA install, offline queue for swipes made without a connection.
