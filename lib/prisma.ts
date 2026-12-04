/**
 * App-wide Prisma singleton, reused across hot reloads in development.
 */
import type { PrismaClient } from "@prisma/client";
import { createPrismaClient } from "@/lib/db-client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
