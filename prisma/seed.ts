/**
 * Seeds the database. Safe to run repeatedly (everything is an upsert).
 *   npm run db:seed
 */
import "dotenv/config";
import { createPrismaClient } from "../lib/db-client";
import { seedDatabase } from "./seed-db";
import { SEED_PROFILES } from "../lib/seed-data";

const db = createPrismaClient();

seedDatabase(db)
  .then(() => console.log(`Seeded demo user and ${SEED_PROFILES.length} profiles.`))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
