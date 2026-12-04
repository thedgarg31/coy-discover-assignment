# Privacy design

Coy's product promise: **a like is invisible unless it's mutual.** Discover must not weaken that, even though it shows strangers.

## Threat model (what a curious user might try)

| Attempt                                     | Defence                                                                                                                                                                       |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inspect `/feed` JSON for a "liked you" flag | The feed is built by `toPublicProfile`, an allow-list of 7 fields. No flag exists to leak. Tested: `never contains incoming-like or matching metadata`.                       |
| Compare likers vs. non-likers in the feed   | Same fields, same deterministic order (by ID), no "boost". Tested: `is identical for profiles that did and did not like the user`.                                            |
| Infer from the swipe response               | One-sided LIKE and PASS return identical bodies and status. Tested: `returns the same shape for PASS whether or not they liked the user`.                                     |
| Pass someone, then retry as LIKE to probe   | The first swipe is final; the retry is a duplicate that only reads `Match`. Returns `matched: false`. Tested: `does not reveal a past PASS on a profile that liked the user`. |
| Look in `/matches`                          | Built only from the `Match` table. Before any mutual like it's empty, even though 5 profiles liked the user.                                                                  |
| Read the page source / RSC payload          | The server page uses the same service functions and serialisers. The E2E test scans the HTML and every API response for `incoming`, `likedBy`, etc.                           |
| Spoof another user via the request          | The user ID isn't accepted from the client; it's resolved server-side in `lib/session.ts`.                                                                                    |
| Send malformed or hostile input             | Allow-list validation (`lib/validation.ts`), Prisma parameterised queries, generic error messages.                                                                            |

## Data-model choices

- **Separate `IncomingInterest` table** rather than a column on `Profile`. Private data must be explicitly joined; it can't ride along with a profile row.
- **Single read site.** Only `recordSwipe` reads `IncomingInterest`, inside the transaction. `grep incomingInterest lib app` shows that one use (plus seeding).
- **Matches are derived, not inferred client-side.** The client never decides a match; it renders what the server returns.

## UX choices

- Pass is silent and permanent: no "they liked you, are you sure?" prompt.
- The match modal and side panel restate the promise ("Only the two of you know", "Passing is silent").
- No "likes you" counter, teaser, or blurred grid, which are common in swipe apps but would break Coy's model.

## Limits

This prototype has one demo user and no authentication, so "privacy" here means _the API and UI never disclose unmatched interest_, not _users are authenticated_. See [SECURITY.md](../SECURITY.md).
