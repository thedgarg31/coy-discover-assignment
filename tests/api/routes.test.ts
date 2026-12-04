/**
 * Exercises the real route handlers (request in, Response out) against an
 * isolated SQLite database, including persistence and response privacy.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import type { PrismaClient } from "@prisma/client";
import { createTestDatabase } from "../helpers/db";
import { resetDemoState } from "@/prisma/seed-db";
import { SEEDED_INCOMING_LIKES } from "@/lib/constants";
import { SEED_PROFILES } from "@/lib/seed-data";
import { createPrismaClient } from "@/lib/db-client";

type Routes = {
  feed: typeof import("@/app/api/feed/route");
  swipe: typeof import("@/app/api/swipe/route");
  matches: typeof import("@/app/api/matches/route");
};

const LIKER = SEEDED_INCOMING_LIKES[1];
const STRANGER = SEED_PROFILES.find((p) => !SEEDED_INCOMING_LIKES.includes(p.id))!.id;
const FORBIDDEN_KEYS = /liked|incoming|interestsSent|interest_|userId|matchedBy|score/i;

let db: PrismaClient;
let url: string;
let cleanup: () => Promise<void>;
let routes: Routes;

beforeAll(async () => {
  ({ db, url, cleanup } = await createTestDatabase());
  process.env.DATABASE_URL = url; // read by lib/prisma when the routes import it
  routes = {
    feed: await import("@/app/api/feed/route"),
    swipe: await import("@/app/api/swipe/route"),
    matches: await import("@/app/api/matches/route"),
  };
});
afterAll(async () => {
  // Release the app singleton's handle on the test DB before deleting it.
  const { prisma } = await import("@/lib/prisma");
  await prisma.$disconnect();
  await cleanup();
});
beforeEach(() => resetDemoState(db));

function swipe(body: unknown, raw?: string) {
  return routes.swipe.POST(
    new NextRequest("http://localhost/api/swipe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: raw ?? JSON.stringify(body),
    })
  );
}

const feedIds = async () =>
  ((await (await routes.feed.GET()).json()) as { profiles: { id: string }[] }).profiles.map((p) => p.id);

function collectKeys(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((v) => collectKeys(v, keys));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      keys.add(k);
      collectKeys(v, keys);
    }
  }
  return keys;
}

describe("GET /feed", () => {
  it("returns all seeded profiles with the documented schema", async () => {
    const res = await routes.feed.GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = (await res.json()) as { profiles: unknown[] };
    expect(body.profiles.length).toBeGreaterThanOrEqual(30);
    expect(body.profiles[0]).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      age: expect.any(Number),
      photo: expect.stringMatching(/^\//),
      bio: expect.any(String),
      city: expect.any(String),
      interests: expect.any(Array),
    });
  });

  it("never contains incoming-like or matching metadata", async () => {
    const keys = [...collectKeys(await (await routes.feed.GET()).json())];
    expect(keys.filter((k) => FORBIDDEN_KEYS.test(k))).toEqual([]);
  });

  it("is identical for profiles that did and did not like the user", async () => {
    const body = (await (await routes.feed.GET()).json()) as { profiles: Record<string, unknown>[] };
    const liker = body.profiles.find((p) => p.id === LIKER)!;
    const stranger = body.profiles.find((p) => p.id === STRANGER)!;
    expect(Object.keys(liker).sort()).toEqual(Object.keys(stranger).sort());
  });
});

describe("POST /swipe", () => {
  it("returns 201 { success, matched:false } for a one-sided like", async () => {
    const res = await swipe({ profileId: STRANGER, action: "LIKE" });
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ success: true, matched: false });
  });

  it("returns the match payload for a mutual like", async () => {
    const res = await swipe({ profileId: LIKER, action: "LIKE" });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body).toEqual({
      success: true,
      matched: true,
      match: {
        id: expect.any(String),
        profile: {
          id: LIKER,
          name: expect.any(String),
          age: expect.any(Number),
          photo: expect.any(String),
          city: expect.any(String),
        },
      },
    });
  });

  it("returns the same shape for PASS whether or not they liked the user", async () => {
    const a = await (await swipe({ profileId: LIKER, action: "PASS" })).json();
    const b = await (await swipe({ profileId: STRANGER, action: "PASS" })).json();
    expect(a).toEqual(b);
  });

  it("handles a duplicate swipe idempotently and flags it", async () => {
    await swipe({ profileId: LIKER, action: "LIKE" });
    const res = await swipe({ profileId: LIKER, action: "LIKE" });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ success: true, matched: true, duplicate: true });
    expect(await db.match.count()).toBe(1);
  });

  it.each([
    ["malformed JSON", undefined, "{not json"],
    ["missing action", { profileId: STRANGER }, undefined],
    ["invalid action", { profileId: STRANGER, action: "SUPERLIKE" }, undefined],
    ["missing profileId", { action: "LIKE" }, undefined],
  ])("returns 400 for %s", async (_, body, raw) => {
    const res = await swipe(body, raw);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: expect.any(String) });
  });

  it("returns 404 for an unknown profile", async () => {
    const res = await swipe({ profileId: "profile_999", action: "LIKE" });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Profile not found" });
  });
});

describe("GET /matches", () => {
  it("is empty even though seeded profiles have liked the user", async () => {
    expect(await (await routes.matches.GET()).json()).toEqual({ matches: [] });
  });

  it("lists confirmed matches only", async () => {
    await swipe({ profileId: LIKER, action: "LIKE" });
    await swipe({ profileId: STRANGER, action: "LIKE" });
    const body = (await (await routes.matches.GET()).json()) as {
      matches: { id: string; profile: { id: string }; matchedAt: string }[];
    };
    expect(body.matches.map((m) => m.profile.id)).toEqual([LIKER]);
    expect(body.matches[0].matchedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect([...collectKeys(body)].filter((k) => FORBIDDEN_KEYS.test(k))).toEqual([]);
  });
});

describe("integration: full flow and persistence", () => {
  it("matches, removes the profile from the feed, and survives a new DB connection", async () => {
    expect(await feedIds()).toContain(LIKER);
    const res = await (await swipe({ profileId: LIKER, action: "LIKE" })).json();
    expect(res.matched).toBe(true);
    expect(await feedIds()).not.toContain(LIKER);

    // Simulate a server restart: a brand-new client on the same SQLite file.
    const fresh = createPrismaClient(url);
    try {
      expect(await fresh.swipe.count({ where: { profileId: LIKER } })).toBe(1);
      expect(await fresh.match.count({ where: { profileId: LIKER } })).toBe(1);
    } finally {
      await fresh.$disconnect();
    }
    const matches = (await (await routes.matches.GET()).json()) as { matches: { profile: { id: string } }[] };
    expect(matches.matches.map((m) => m.profile.id)).toEqual([LIKER]);
  });

  it("keeps other unmatched incoming likes hidden after a match", async () => {
    await swipe({ profileId: LIKER, action: "LIKE" });
    const matches = (await (await routes.matches.GET()).json()) as { matches: { profile: { id: string } }[] };
    const hiddenLikers = SEEDED_INCOMING_LIKES.filter((id) => id !== LIKER);
    for (const id of hiddenLikers) expect(matches.matches.map((m) => m.profile.id)).not.toContain(id);
  });
});
