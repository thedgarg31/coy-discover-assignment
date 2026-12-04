/**
 * Side-effect-free Prisma client factory (Prisma 7 + better-sqlite3 adapter).
 * Used by the app singleton, the seed/reset scripts and the tests.
 */
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import path from "node:path";

/** Turns `file:./dev.db` into an absolute `file:` URL so cwd never matters. */
export function resolveSqliteUrl(url = process.env.DATABASE_URL ?? "file:./dev.db"): string {
  const file = url.replace(/^file:/, "");
  return `file:${path.resolve(file)}`;
}

export function createPrismaClient(url?: string): PrismaClient {
  const adapter = new PrismaBetterSqlite3({ url: resolveSqliteUrl(url) });
  return new PrismaClient({ adapter });
}
