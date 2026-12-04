import { SEED_PROFILES } from "../../lib/seed-data";
import { SEEDED_INCOMING_LIKES } from "../../lib/constants";
import { expect, openDiscover, preSwipe, swipeWithButton, test, topCard } from "./fixtures";

// Seed order: profile_001 has NOT liked the user, profile_002 HAS.
const [STRANGER, LIKER] = ["profile_001", "profile_002"];
const matchDialog = (page: import("@playwright/test").Page) => page.getByRole("dialog");

test("tab bar shows Home and Discover, Home is a placeholder", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
  await page.getByRole("link", { name: "Discover" }).first().click();
  await expect(page).toHaveURL(/\/discover$/);
  await expect(topCard(page)).toBeVisible();
});

test("liking a profile that has not liked you records the swipe without a match", async ({ page, db }) => {
  await openDiscover(page);
  await expect(topCard(page)).toHaveAttribute("data-profile-id", STRANGER);
  await swipeWithButton(page, "Like");

  await expect(topCard(page)).toHaveAttribute("data-profile-id", LIKER);
  await expect(matchDialog(page)).toBeHidden();
  expect(await db.swipe.findFirst({ where: { profileId: STRANGER } })).toMatchObject({ action: "LIKE" });
  expect(await db.match.count()).toBe(0);
});

test("passing a profile removes it without a match, even if they liked you", async ({ page, db }) => {
  await preSwipe(db, [STRANGER]);
  await openDiscover(page);
  await expect(topCard(page)).toHaveAttribute("data-profile-id", LIKER);
  await swipeWithButton(page, "Pass");

  await expect(topCard(page)).not.toHaveAttribute("data-profile-id", LIKER);
  await expect(matchDialog(page)).toBeHidden();
  expect(await db.match.count()).toBe(0);
});

test("mutual like shows the match screen once and lands in Matches", async ({ page }) => {
  await openDiscover(page);
  await swipeWithButton(page, "Pass"); // stranger
  await swipeWithButton(page, "Like"); // liker → match

  const dialog = matchDialog(page);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "It's a match!" })).toBeVisible();
  await expect(dialog).toContainText("Priya");
  await expect(dialog.getByRole("img")).toHaveCount(2); // both photos

  await dialog.getByRole("button", { name: "Keep discovering" }).click();
  await expect(dialog).toBeHidden();
  await expect(topCard(page)).toHaveAttribute("data-profile-id", "profile_003");

  await page.getByRole("tab", { name: /Matches/ }).click();
  await expect(page.getByTestId("match-item")).toHaveCount(1);
  await expect(page.getByTestId("match-item")).toContainText("Priya, 24");
  await expect(page.getByTestId("match-item")).toContainText("Mumbai");
  await expect(page.getByTestId("match-item")).toContainText(/Matched/);
});

test("drag gestures swipe right to like and left to pass", async ({ page, db }) => {
  await openDiscover(page);
  const box = (await topCard(page).boundingBox())!;
  const cy = box.y + box.height / 2;

  async function drag(dx: number) {
    const res = page.waitForResponse((r) => r.url().endsWith("/api/swipe"));
    await page.mouse.move(box.x + box.width / 2, cy);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width / 2 + (dx * i) / 10, cy);
    await page.mouse.up();
    await res;
  }

  await drag(260); // right → LIKE on profile_001
  await expect(topCard(page)).toHaveAttribute("data-profile-id", LIKER);
  await drag(-260); // left → PASS on profile_002

  const swipes = await db.swipe.findMany({ orderBy: { createdAt: "asc" } });
  expect(swipes.map((s) => [s.profileId, s.action])).toEqual([
    [STRANGER, "LIKE"],
    [LIKER, "PASS"],
  ]);
});

test("a small drag snaps back without recording anything", async ({ page, db }) => {
  await openDiscover(page);
  const box = (await topCard(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + 200, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  await expect(topCard(page)).toHaveAttribute("data-profile-id", STRANGER);
  expect(await db.swipe.count()).toBe(0);
});

test("keyboard arrows swipe on desktop", async ({ page, db }) => {
  await openDiscover(page);
  const res = page.waitForResponse((r) => r.url().endsWith("/api/swipe"));
  await page.keyboard.press("ArrowLeft");
  await res;
  await expect(topCard(page)).toHaveAttribute("data-profile-id", LIKER);
  expect(await db.swipe.count({ where: { action: "PASS" } })).toBe(1);
});

test("state persists across reloads and swiped profiles never return", async ({ page }) => {
  await openDiscover(page);
  await swipeWithButton(page, "Like"); // stranger, no match
  await swipeWithButton(page, "Like"); // liker, match
  await page.getByRole("button", { name: "Keep discovering" }).click();

  await page.reload();
  await expect(topCard(page)).toHaveAttribute("data-profile-id", "profile_003");
  await expect(page.getByText(`${SEED_PROFILES.length - 2} people to discover`)).toBeVisible();

  await page.goto("/discover?view=matches");
  await expect(page.getByTestId("match-item")).toHaveCount(1);
  await expect(page.getByTestId("match-item")).toContainText("Priya");
});

test("exhausting the feed shows the caught-up state, and refresh keeps it empty", async ({ page, db }) => {
  const allButLast = SEED_PROFILES.slice(0, -1).map((p) => p.id);
  await preSwipe(db, allButLast);
  await openDiscover(page);
  await swipeWithButton(page, "Pass");

  const empty = page.getByTestId("empty-feed");
  await expect(empty).toBeVisible();
  await expect(empty).toContainText("You're all caught up!");
  await expect(page.getByRole("button", { name: "Like", exact: true })).toBeDisabled();

  await empty.getByRole("button", { name: "Refresh feed" }).click();
  await expect(page.getByTestId("empty-feed")).toBeVisible();
  await expect(topCard(page)).toHaveCount(0);

  await page.getByRole("button", { name: "See your matches" }).click();
  await expect(page.getByText("No matches yet")).toBeVisible();
});

test("unmatched incoming likes are never exposed to the browser", async ({ page }) => {
  const bodies: string[] = [];
  page.on("response", async (r) => {
    if (r.url().includes("/api/")) bodies.push(await r.text().catch(() => ""));
  });
  await openDiscover(page);
  await page.getByRole("tab", { name: /Matches/ }).click();
  await expect(page.getByText("No matches yet")).toBeVisible();

  const html = await page.content();
  for (const text of [...bodies, html]) {
    expect(text).not.toMatch(/incoming|likedCurrentUser|likedBy|interestsSent/i);
  }
  // Seeded likers are present in the feed but indistinguishable from others.
  const feed = await (await page.request.get("/feed")).json();
  const liker = feed.profiles.find((p: { id: string }) => p.id === SEEDED_INCOMING_LIKES[0]);
  const other = feed.profiles.find((p: { id: string }) => p.id === "profile_001");
  expect(Object.keys(liker).sort()).toEqual(Object.keys(other).sort());
});

test("assignment endpoints are served at /feed, /swipe and /matches", async ({ request }) => {
  expect((await request.get("/feed")).status()).toBe(200);
  expect((await request.get("/matches")).status()).toBe(200);
  const bad = await request.post("/swipe", { data: { profileId: "profile_001", action: "NOPE" } });
  expect(bad.status()).toBe(400);
  const missing = await request.post("/swipe", { data: { profileId: "profile_999", action: "LIKE" } });
  expect(missing.status()).toBe(404);
  const ok = await request.post("/swipe", { data: { profileId: LIKER, action: "LIKE" } });
  expect(await ok.json()).toMatchObject({ success: true, matched: true, match: { profile: { id: LIKER } } });
});
