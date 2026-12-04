/**
 * Shared E2E helpers. The test process talks to the same SQLite file as the
 * server so every test can start from a clean, freshly seeded state.
 */
import { test as base, expect, type Page } from "@playwright/test";
import type { PrismaClient } from "@prisma/client";
import { createPrismaClient } from "../../lib/db-client";
import { resetDemoState } from "../../prisma/seed-db";
import { DEMO_USER_ID } from "../../lib/constants";

const E2E_DATABASE_URL = "file:./e2e.db";

export const test = base.extend<{ db: PrismaClient }>({
  // Auto fixture: every test starts from a clean, freshly seeded database.
  db: [
    async ({}, use) => {
      const db = createPrismaClient(E2E_DATABASE_URL);
      await resetDemoState(db);
      await use(db);
      await db.$disconnect();
    },
    { auto: true },
  ],
});

export { expect };

export const topCard = (page: Page) => page.getByTestId("top-card");

export async function openDiscover(page: Page) {
  await page.goto("/discover");
  await expect(topCard(page)).toBeVisible();
}

/** Clicks Like/Pass and waits until the backend has recorded the swipe. */
export async function swipeWithButton(page: Page, action: "Like" | "Pass") {
  const id = await topCard(page).getAttribute("data-profile-id");
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/api/swipe") && r.request().method() === "POST"
  );
  await page.getByRole("button", { name: action, exact: true }).click();
  await response;
  return id;
}

/** Records swipes directly in the DB (fast setup for long scenarios). */
export async function preSwipe(db: PrismaClient, profileIds: string[], action: "LIKE" | "PASS" = "PASS") {
  for (const profileId of profileIds) {
    await db.swipe.create({ data: { userId: DEMO_USER_ID, profileId, action } });
  }
}
