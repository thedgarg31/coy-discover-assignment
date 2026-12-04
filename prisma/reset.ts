/**
 * Clears all swipes and matches for a fresh demo, then re-seeds.
 *   npm run db:reset
 */
import "dotenv/config";
import { createPrismaClient } from "../lib/db-client";
import { resetDemoState } from "./seed-db";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to reset demo data with NODE_ENV=production.");
  process.exit(1);
}

const db = createPrismaClient();

resetDemoState(db)
  .then(() => console.log("Demo state reset: swipes and matches cleared, seed data restored."))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
