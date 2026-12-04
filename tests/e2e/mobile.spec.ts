import { expect, openDiscover, test, topCard } from "./fixtures";

test("mobile: bottom tab bar and touch swipe", async ({ page, db }) => {
  await openDiscover(page);
  const nav = page.getByRole("navigation", { name: "Primary" }).last();
  await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Discover" })).toBeVisible();

  // Synthesise a horizontal touch drag on the card (pointer events, as on a phone).
  const box = (await topCard(page).boundingBox())!;
  const y = box.y + box.height / 2;
  const startX = box.x + box.width / 2;
  const res = page.waitForResponse((r) => r.url().endsWith("/api/swipe"));
  await page.mouse.move(startX, y);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(startX + i * 22, y);
  await page.mouse.up();
  await res;

  await expect(topCard(page)).toHaveAttribute("data-profile-id", "profile_002");
  expect(await db.swipe.count({ where: { action: "LIKE" } })).toBe(1);
});
