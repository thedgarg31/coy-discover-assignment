import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { getFeed, getMatches, ProfileNotFoundError, recordSwipe } from "@/lib/discover";
import { resetDemoState } from "@/prisma/seed-db";
import { DEMO_USER_ID as USER, SEEDED_INCOMING_LIKES } from "@/lib/constants";
import { SEED_PROFILES } from "@/lib/seed-data";
import { createTestDatabase } from "../helpers/db";

const LIKER = SEEDED_INCOMING_LIKES[0]; // has privately liked the demo user
const STRANGER = SEED_PROFILES.find((p) => !SEEDED_INCOMING_LIKES.includes(p.id))!.id;

let db: PrismaClient;
let cleanup: () => Promise<void>;

beforeAll(async () => {
  ({ db, cleanup } = await createTestDatabase());
});
afterAll(() => cleanup());
beforeEach(() => resetDemoState(db));

describe("seed data", () => {
  it("seeds at least 30 profiles and several private incoming likes", async () => {
    expect(await db.profile.count()).toBeGreaterThanOrEqual(30);
    expect(await db.incomingInterest.count()).toBeGreaterThanOrEqual(5);
  });
});

describe("getFeed", () => {
  it("returns every profile before any swipe, in stable order", async () => {
    const feed = await getFeed(db, USER);
    expect(feed).toHaveLength(SEED_PROFILES.length);
    expect(feed.map((p) => p.id)).toEqual([...feed.map((p) => p.id)].sort());
  });

  it("excludes liked and passed profiles", async () => {
    await recordSwipe(db, USER, STRANGER, "LIKE");
    await recordSwipe(db, USER, LIKER, "PASS");
    const ids = (await getFeed(db, USER)).map((p) => p.id);
    expect(ids).not.toContain(STRANGER);
    expect(ids).not.toContain(LIKER);
    expect(ids).toHaveLength(SEED_PROFILES.length - 2);
  });

  it("only exposes public profile fields", async () => {
    const [first] = await getFeed(db, USER);
    expect(Object.keys(first).sort()).toEqual(
      ["age", "bio", "city", "id", "interests", "name", "photo"].sort()
    );
    expect(Array.isArray(first.interests)).toBe(true);
  });

  it("returns an empty list once everything has been swiped", async () => {
    for (const p of SEED_PROFILES) await recordSwipe(db, USER, p.id, "PASS");
    expect(await getFeed(db, USER)).toEqual([]);
  });
});

describe("recordSwipe", () => {
  it("records a LIKE without matching when the like is one-sided", async () => {
    const res = await recordSwipe(db, USER, STRANGER, "LIKE");
    expect(res).toEqual({ success: true, matched: false, duplicate: false });
    expect(await db.swipe.count({ where: { userId: USER, profileId: STRANGER, action: "LIKE" } })).toBe(1);
    expect(await db.match.count()).toBe(0);
  });

  it("records a PASS and never matches, even if they liked the user", async () => {
    const res = await recordSwipe(db, USER, LIKER, "PASS");
    expect(res.matched).toBe(false);
    expect(await db.match.count()).toBe(0);
  });

  it("creates a match when both sides liked each other", async () => {
    const res = await recordSwipe(db, USER, LIKER, "LIKE");
    expect(res.matched).toBe(true);
    if (!res.matched) throw new Error("unreachable");
    expect(res.match.profile.id).toBe(LIKER);
    expect(Object.keys(res.match.profile).sort()).toEqual(["age", "city", "id", "name", "photo"]);
    expect(await db.match.count({ where: { userId: USER, profileId: LIKER } })).toBe(1);
  });

  it("treats a repeated swipe as a duplicate without changing state", async () => {
    const first = await recordSwipe(db, USER, LIKER, "LIKE");
    const again = await recordSwipe(db, USER, LIKER, "LIKE");
    const flipped = await recordSwipe(db, USER, LIKER, "PASS");
    expect(again.duplicate).toBe(true);
    expect(flipped.duplicate).toBe(true);
    if (!first.matched || !again.matched) throw new Error("expected match");
    expect(again.match.id).toBe(first.match.id);
    expect(await db.swipe.count({ where: { profileId: LIKER } })).toBe(1);
    expect(await db.match.count()).toBe(1);
  });

  it("does not reveal a past PASS on a profile that liked the user", async () => {
    await recordSwipe(db, USER, LIKER, "PASS");
    const retry = await recordSwipe(db, USER, LIKER, "LIKE");
    expect(retry).toEqual({ success: true, matched: false, duplicate: true });
  });

  it("never creates duplicate matches under concurrent requests", async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => recordSwipe(db, USER, LIKER, "LIKE")));
    expect(results.filter((r) => !r.duplicate)).toHaveLength(1);
    expect(results.every((r) => r.matched)).toBe(true);
    expect(await db.swipe.count({ where: { profileId: LIKER } })).toBe(1);
    expect(await db.match.count()).toBe(1);
  });

  it("rejects unknown profiles and the user themself", async () => {
    await expect(recordSwipe(db, USER, "profile_999", "LIKE")).rejects.toBeInstanceOf(ProfileNotFoundError);
    await expect(recordSwipe(db, USER, USER, "LIKE")).rejects.toBeInstanceOf(ProfileNotFoundError);
  });
});

describe("getMatches", () => {
  it("returns nothing when there are only unmatched incoming likes", async () => {
    expect(await getMatches(db, USER)).toEqual([]);
  });

  it("returns only mutual matches, newest first", async () => {
    const [a, b] = SEEDED_INCOMING_LIKES;
    await recordSwipe(db, USER, a, "LIKE");
    await new Promise((r) => setTimeout(r, 5));
    await recordSwipe(db, USER, b, "LIKE");
    await recordSwipe(db, USER, STRANGER, "LIKE");

    const matches = await getMatches(db, USER);
    expect(matches.map((m) => m.profile.id)).toEqual([b, a]);
    expect(new Date(matches[0].matchedAt).toString()).not.toBe("Invalid Date");
  });
});
