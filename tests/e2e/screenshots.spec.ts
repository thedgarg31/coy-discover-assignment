/**
 * Captures the real application into screenshots/ for the README.
 *   npm run build && npm run screenshots
 */
import { devices } from "@playwright/test";
import { SEED_PROFILES } from "../../lib/seed-data";
import { expect, openDiscover, preSwipe, swipeWithButton, test, topCard } from "./fixtures";

const OUT = "screenshots";
const settle = (page: import("@playwright/test").Page) => page.waitForTimeout(700);

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme, viewport: { width: 1440, height: 900 } });

    test(`desktop discover (${scheme})`, async ({ page }) => {
      await openDiscover(page);
      await settle(page);
      await page.screenshot({ path: `${OUT}/01-discover-desktop-${scheme}.png` });
    });

    test(`match celebration and matches (${scheme})`, async ({ page, db }) => {
      await preSwipe(db, ["profile_004", "profile_009", "profile_014"], "LIKE");
      await db.match.createMany({
        data: ["profile_009", "profile_014"].map((profileId) => ({ userId: "demo_user_001", profileId })),
      });
      await openDiscover(page);
      await swipeWithButton(page, "Pass");
      await swipeWithButton(page, "Like");
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/04-match-${scheme}.png` });

      await page.getByRole("button", { name: "View matches" }).click();
      await expect(page.getByTestId("match-item")).toHaveCount(3);
      await settle(page);
      await page.screenshot({ path: `${OUT}/05-matches-${scheme}.png` });
    });
  });
}

test("profile card with LIKE indicator mid-drag", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDiscover(page);
  const box = (await topCard(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2, { steps: 8 });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: `${OUT}/02-profile-card-drag.png`,
    clip: { x: box.x - 60, y: box.y - 40, width: box.width + 120, height: box.height + 160 },
  });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
  await page.mouse.up();
});

test("like / pass controls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDiscover(page);
  await settle(page);
  const like = (await page.getByRole("button", { name: "Like", exact: true }).boundingBox())!;
  await page.screenshot({
    path: `${OUT}/03-controls.png`,
    clip: { x: like.x - 220, y: like.y - 150, width: 520, height: 260 },
  });
});

test("empty state", async ({ page, db }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await preSwipe(
    db,
    SEED_PROFILES.map((p) => p.id)
  );
  await page.goto("/discover");
  await expect(page.getByTestId("empty-feed")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: `${OUT}/06-empty-state.png` });
});

test.describe("mobile", () => {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = devices["iPhone 13"];
  test.use({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent });

  test("mobile discover and matches", async ({ page }) => {
    await openDiscover(page);
    await settle(page);
    await page.screenshot({ path: `${OUT}/07-mobile-discover.png` });
    await swipeWithButton(page, "Pass");
    await swipeWithButton(page, "Like");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/08-mobile-match.png` });
    await page.getByRole("button", { name: "View matches" }).click();
    await settle(page);
    await page.screenshot({ path: `${OUT}/09-mobile-matches.png` });
  });
});
