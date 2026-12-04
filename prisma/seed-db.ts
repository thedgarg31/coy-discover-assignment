/**
 * Idempotent seeding + reset helpers, shared by the CLI scripts and the tests.
 */
import type { PrismaClient } from "@prisma/client";
import { SEED_PROFILES } from "../lib/seed-data";
import { DEMO_USER_ID, DEMO_USER_NAME, SEEDED_INCOMING_LIKES } from "../lib/constants";

/** Upserts the demo user, all profiles and the private incoming likes. */
export async function seedDatabase(db: PrismaClient): Promise<void> {
  await db.user.upsert({
    where: { id: DEMO_USER_ID },
    update: { name: DEMO_USER_NAME },
    create: { id: DEMO_USER_ID, name: DEMO_USER_NAME },
  });

  for (const p of SEED_PROFILES) {
    const data = {
      name: p.name,
      age: p.age,
      photo: p.photo,
      bio: p.bio,
      city: p.city,
      interests: JSON.stringify(p.interests),
    };
    await db.profile.upsert({ where: { id: p.id }, update: data, create: { id: p.id, ...data } });
  }

  for (const profileId of SEEDED_INCOMING_LIKES) {
    await db.incomingInterest.upsert({
      where: { profileId_userId: { profileId, userId: DEMO_USER_ID } },
      update: {},
      create: { profileId, userId: DEMO_USER_ID },
    });
  }
}

/** Wipes the user's swipes and matches, then re-seeds. Development only. */
export async function resetDemoState(db: PrismaClient): Promise<void> {
  await db.$transaction([db.match.deleteMany({}), db.swipe.deleteMany({})]);
  await seedDatabase(db);
}
