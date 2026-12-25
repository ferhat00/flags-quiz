import { expect, test } from "@playwright/test";
import { addPlayer, clickCorrect, clickWrong, startLevel } from "./helpers";

test("plays an Easy round with buttons, points, a star and a device leaderboard", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") outside.push(request.url());
    expect(request.url().includes("Maya")).toBe(false);
  });

  await page.goto("/");
  await addPlayer(page, "Maya");
  await startLevel(page, "Maya", "Easy");
  await expect(page.locator("input, textarea")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /hint/i })).toHaveCount(0);
  await expect(page.locator("iframe")).toHaveCount(0);

  const bands: number[] = [];
  const codes: string[] = [];
  for (let index = 0; index < 10; index += 1) {
    await expect(page.locator("button[data-code]")).toHaveCount(3);
    const flag = page.locator("[data-flag-code]");
    bands.push(Number(await flag.getAttribute("data-band")));
    codes.push((await flag.getAttribute("data-flag-code")) ?? "");
    const src = await page.locator("img.flag").getAttribute("src");
    expect(src ?? "").not.toMatch(/^https?:\/\//);
    await clickCorrect(page);
    await page.getByRole("button", { name: index === 9 ? "See my score" : "Next flag" }).click();
  }

  // The hardest Easy band holds five flags, so the tenth right answer uses the nearest band still left.
  expect(bands).toEqual([0, 1, 2, 3, 4, 4, 4, 4, 4, 3]);
  expect(new Set(codes).size).toBe(10);
  await expect(page.getByRole("heading", { name: "140 points" })).toBeVisible();
  await expect(page.getByText("10 of 10 right")).toBeVisible();
  await expect(page.getByText("Star", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Try Medium next" })).toBeVisible();

  await page.getByRole("button", { name: "Leaderboard" }).click();
  const today = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
  await expect(page.getByText("Fox Maya")).toBeVisible();
  await expect(page.getByText("140", { exact: true })).toBeVisible();
  await expect(page.getByText(today)).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.getByText("Fox Maya")).toBeVisible();
  await expect(page.getByText("140", { exact: true })).toBeVisible();
  expect(outside).toEqual([]);

  await page.getByRole("button", { name: "Home" }).click();
  const reset = page.getByRole("button", { name: "Hold to reset all players and scores" });
  await reset.focus();
  await page.keyboard.down("Enter");
  await page.waitForTimeout(1500);
  await page.keyboard.up("Enter");
  await expect(page.getByRole("button", { name: /Maya/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.getByText("No scores on Easy yet.")).toBeVisible();
});

test("a miss shows the right country and does not take points", async ({ page }) => {
  await page.goto("/");
  await addPlayer(page, "Leo");
  await startLevel(page, "Leo", "Easy");
  await clickWrong(page);
  await expect(page.getByText(/^It is /)).toBeVisible();
  await expect(page.getByText("0 points")).toBeVisible();
  await expect(page.locator("img.flag")).toBeVisible();
});
