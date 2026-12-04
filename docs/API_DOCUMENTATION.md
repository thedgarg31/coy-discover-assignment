# API documentation

All endpoints act on the single demo user, resolved on the server (`lib/session.ts`). Each is available at the path in the assignment and under `/api`:

| Assignment path | Handler                    |
| --------------- | -------------------------- |
| `GET /feed`     | `app/api/feed/route.ts`    |
| `POST /swipe`   | `app/api/swipe/route.ts`   |
| `GET /matches`  | `app/api/matches/route.ts` |

Errors always use `{ "error": string }` with a generic message. Responses to `GET` requests send `Cache-Control: no-store`.

---

## `GET /feed`

Profiles the user has not liked or passed yet, ordered by ID.

**200**

```json
{
  "profiles": [
    {
      "id": "profile_001",
      "name": "Aarav",
      "age": 23,
      "photo": "/avatars/profile_001.svg",
      "bio": "Coffee, technology and weekend adventures.",
      "city": "Delhi",
      "interests": ["Technology", "Travel", "Music"]
    }
  ]
}
```

- When everything has been swiped: `{ "profiles": [] }`.
- Never contains `likedByMe`, `likedCurrentUser`, incoming likes, or any matching metadata. Profiles that liked the user have exactly the same fields as everyone else.

**500** `{ "error": "Could not load feed" }`

---

## `POST /swipe`

**Request**

```json
{ "profileId": "profile_001", "action": "LIKE" }
```

- `profileId`: 1–64 characters of `[A-Za-z0-9_-]`
- `action`: `"LIKE"` or `"PASS"` (case-sensitive)

**201: recorded, no match** (one-sided like _or_ pass; identical bodies)

```json
{ "success": true, "matched": false }
```

**201: recorded, mutual match**

```json
{
  "success": true,
  "matched": true,
  "match": {
    "id": "cmiq…",
    "profile": {
      "id": "profile_002",
      "name": "Priya",
      "age": 24,
      "photo": "/avatars/profile_002.svg",
      "city": "Mumbai"
    }
  }
}
```

**200: duplicate.** The pair was already swiped. Nothing is written; the original outcome is replayed with `"duplicate": true` so the client doesn't celebrate twice.

```json
{ "success": true, "matched": true, "match": { "...": "..." }, "duplicate": true }
```

A previous PASS stays a PASS: re-sending it as LIKE returns `{ "success": true, "matched": false, "duplicate": true }`.

| Status | When                                   | Body                                                                                               |
| ------ | -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 400    | Body isn't JSON                        | `{ "error": "Request body must be valid JSON" }`                                                   |
| 400    | Not an object / bad `profileId`        | `{ "error": "Request body must be a JSON object" }` / `"profileId must be a non-empty identifier"` |
| 400    | Bad `action`                           | `{ "error": "action must be LIKE or PASS" }`                                                       |
| 404    | Unknown profile (or the user's own ID) | `{ "error": "Profile not found" }`                                                                 |
| 500    | Unexpected                             | `{ "error": "Could not record swipe" }`                                                            |

The response never says _why_ something did or didn't match.

---

## `GET /matches`

Confirmed mutual matches, newest first.

**200**

```json
{
  "matches": [
    {
      "id": "cmiq…",
      "profile": {
        "id": "profile_002",
        "name": "Priya",
        "age": 24,
        "photo": "/avatars/profile_002.svg",
        "bio": "Literature lover who bakes sourdough on Sundays.",
        "city": "Mumbai",
        "interests": ["Reading", "Baking", "Art"]
      },
      "matchedAt": "2026-12-04T10:00:00.000Z"
    }
  ]
}
```

Unmatched incoming likes are never included. Before any mutual like, this is `{ "matches": [] }`, even though five seeded profiles have liked the user.

**500** `{ "error": "Could not load matches" }`
