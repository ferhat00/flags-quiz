import { test } from "@playwright/test";
import { addPlayer, clickCorrect, expectContrast, expectNoSidewaysScroll, expectTargets } from "./helpers";

test("phone and desktop screens keep 64 px targets and AA contrast", async ({ page }) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await addPlayer(page, "Zoe");
    await expectNoSidewaysScroll(page);
    await expectTargets(page);
    await expectContrast(page);

    await page.getByRole("button", { name: "Fox Zoe" }).click();
    await expectNoSidewaysScroll(page);
    await expectTargets(page);
    await expectContrast(page);

    await page.getByRole("button", { name: /^Easy/ }).click();
    await expectNoSidewaysScroll(page);
    await expectTargets(page);
    await expectContrast(page);
    await clickCorrect(page);
    await expectNoSidewaysScroll(page);
    await expectTargets(page);
    await expectContrast(page);

    for (let index = 0; index < 9; index += 1) {
      await page.getByRole("button", { name: "Next flag" }).click();
      await clickCorrect(page);
    }
    await page.getByRole("button", { name: "See my score" }).click();
    await expectNoSidewaysScroll(page);
    await expectTargets(page);
    await expectContrast(page);
    await page.getByRole("button", { name: "Leaderboard" }).click();
    await expectNoSidewaysScroll(page);
    await expectTargets(page);
    await expectContrast(page);
  }
});
