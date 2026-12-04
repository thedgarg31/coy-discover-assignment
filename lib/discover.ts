/**
 * Discover domain service.
 *
 * All feed / swipe / match logic lives here so that the route handlers stay
 * thin and the rules can be unit-tested directly against a real SQLite DB.
 *
 * Privacy invariant: nothing returned from this module ever reveals whether a
 * profile has liked the user, unless both sides liked each other (a Match).
 */
import { Prisma, type PrismaClient } from "@prisma/client";
import type { MatchItem, MatchProfile, MatchResult, PublicProfile, SwipeAction } from "@/lib/types";

type ProfileRow = {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  interests: string;
};

/** Converts a DB row into the only shape the client is ever allowed to see. */
export function toPublicProfile(p: ProfileRow): PublicProfile {
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    photo: p.photo,
    bio: p.bio,
    city: p.city,
    interests: parseInterests(p.interests),
  };
}

function toMatchProfile(p: ProfileRow): MatchProfile {
  return { id: p.id, name: p.name, age: p.age, photo: p.photo, city: p.city };
}

function parseInterests(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

/** Profiles the user has not swiped on yet. Exclusion is enforced in SQL. */
export async function getFeed(db: PrismaClient, userId: string): Promise<PublicProfile[]> {
  const profiles = await db.profile.findMany({
    where: {
      id: { not: userId },
      swipedBy: { none: { userId } },
    },
    orderBy: { id: "asc" },
  });
  return profiles.map(toPublicProfile);
}

/** Confirmed mutual matches only, newest first. */
export async function getMatches(db: PrismaClient, userId: string): Promise<MatchItem[]> {
  const matches = await db.match.findMany({
    where: { userId },
    include: { profile: true },
    orderBy: { createdAt: "desc" },
  });
  return matches.map((m) => ({
    id: m.id,
    profile: toPublicProfile(m.profile),
    matchedAt: m.createdAt.toISOString(),
  }));
}

export class ProfileNotFoundError extends Error {
  constructor() {
    super("Profile not found");
    this.name = "ProfileNotFoundError";
  }
}

export type SwipeOutcome = (
  { success: true; matched: false } | { success: true; matched: true; match: MatchResult }
) & { duplicate: boolean };

/**
 * Records a swipe and, for a LIKE, creates a match only when the profile has
 * independently liked the user. Everything happens inside one transaction:
 *
 * - The unique (userId, profileId) constraint on Swipe makes the first request
 *   win; any concurrent or repeated request hits P2002 and is treated as a
 *   duplicate, returning the already-recorded outcome without new writes.
 * - The unique (userId, profileId) constraint on Match makes a duplicate match
 *   impossible even if the code path ran twice.
 */
export async function recordSwipe(
  db: PrismaClient,
  userId: string,
  profileId: string,
  action: SwipeAction
): Promise<SwipeOutcome> {
  if (profileId === userId) throw new ProfileNotFoundError();

  const profile = await db.profile.findUnique({ where: { id: profileId } });
  if (!profile) throw new ProfileNotFoundError();

  try {
    return await db.$transaction(async (tx) => {
      await tx.swipe.create({ data: { userId, profileId, action } });

      if (action !== "LIKE") return { success: true, matched: false, duplicate: false };

      const theyLikedMe = await tx.incomingInterest.findUnique({
        where: { profileId_userId: { profileId, userId } },
        select: { id: true },
      });
      if (!theyLikedMe) return { success: true, matched: false, duplicate: false };

      const match = await tx.match.upsert({
        where: { userId_profileId: { userId, profileId } },
        update: {},
        create: { userId, profileId },
      });
      return {
        success: true,
        matched: true,
        duplicate: false,
        match: { id: match.id, profile: toMatchProfile(profile) },
      };
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return existingOutcome(db, userId, profile);
    }
    throw err;
  }
}

/** Replays the outcome of a swipe that was already recorded (idempotency). */
async function existingOutcome(db: PrismaClient, userId: string, profile: ProfileRow): Promise<SwipeOutcome> {
  const match = await db.match.findUnique({
    where: { userId_profileId: { userId, profileId: profile.id } },
    select: { id: true },
  });
  if (match) {
    return {
      success: true,
      matched: true,
      duplicate: true,
      match: { id: match.id, profile: toMatchProfile(profile) },
    };
  }
  return { success: true, matched: false, duplicate: true };
}
