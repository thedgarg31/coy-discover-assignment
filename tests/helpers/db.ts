/**
 * Creates an isolated, fully migrated and seeded SQLite database for a test file.
 * Migrations are applied from prisma/migrations, so tests run the real schema.
 */
import Database from "better-sqlite3";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createPrismaClient } from "@/lib/db-client";
import { seedDatabase } from "@/prisma/seed-db";

const MIGRATIONS_DIR = path.resolve(__dirname, "../../prisma/migrations");

export function applyMigrations(file: string): void {
  const sqlite = new Database(file);
  const dirs = fs
    .readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  for (const dir of dirs) {
    sqlite.exec(fs.readFileSync(path.join(MIGRATIONS_DIR, dir, "migration.sql"), "utf8"));
  }
  sqlite.close();
}

export async function createTestDatabase() {
  const file = path.join(
    fs.mkdtempSync(path.join(os.tmpdir(), "coy-test-")),
    `test-${process.pid}-${Date.now()}.db`
  );
  applyMigrations(file);
  const url = `file:${file}`;
  const db = createPrismaClient(url);
  await seedDatabase(db);

  return {
    db,
    url,
    async cleanup() {
      await db.$disconnect();
      try {
        fs.rmSync(path.dirname(file), { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
      } catch {
        // Windows can hold the file briefly; the OS temp dir is cleaned eventually.
      }
    },
  };
}
