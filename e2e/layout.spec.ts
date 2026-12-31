import { expect, test } from "@playwright/test";
import {
  addPlayer,
  answerFootballRight,
  answerPhonicsRight,
  clickCorrect,
  expectContrast,
  expectNoSidewaysScroll,
  expectTargets,
} from "./helpers";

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

test("home screen spaces Leaderboard and Hold to reset as far apart as the other buttons", async ({ page }) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    const sound = await page.getByRole("button", { name: /^Sound/ }).boundingBox();
    const voice = await page.getByRole("button", { name: /^Voice/ }).boundingBox();
    const board = await page.getByRole("button", { name: "Leaderboard" }).boundingBox();
    const reset = await page.getByRole("button", { name: "Hold to reset all players and scores" }).boundingBox();
    if (!sound || !voice || !board || !reset) throw new Error("A home screen button is missing");
    const otherGap = voice.x - (sound.x + sound.width);
    expect(reset.y - (board.y + board.height), `width ${width}`).toBeCloseTo(otherGap, 0);
  }
});

test("phonics screens keep 64 px targets and AA contrast on phone and desktop", async ({ page }) => {
  async function check() {
    await expectNoSidewaysScroll(page);
    await expectTargets(page);
    await expectContrast(page);
  }
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await addPlayer(page, "Zoe");
    await page.getByRole("tab", { name: /Phonics/ }).click();
    await check();
    await page.getByRole("button", { name: "Fox Zoe" }).click();
    await check();

    // The 5 letter level has the longest words and the most build tiles.
    await page.getByRole("button", { name: /^5 letters/ }).click();
    for (let index = 0; index < 10; index += 1) {
      // Words 1, 3, 5 and 8 open the first sound, missing sound, build and read steps.
      if (index === 0 || index === 2 || index === 4 || index === 7) await check();
      await answerPhonicsRight(page);
      if (index === 0 || index === 4) await check();
      await page.getByRole("button", { name: index === 9 ? "See my score" : "Next word" }).click();
    }
    await check();
    await page.getByRole("button", { name: /Sticker book/ }).click();
    await check();
    await page.getByRole("button", { name: "Back" }).click();
    await page.getByRole("button", { name: "Leaderboard" }).click();
    await check();
  }
});

test("football screens keep 64 px targets and AA contrast on phone and desktop", async ({ page }) => {
  async function check() {
    await expectNoSidewaysScroll(page);
    await expectTargets(page);
    await expectContrast(page);
  }
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await addPlayer(page, "Zoe");
    await page.getByRole("tab", { name: /Football/ }).click();
    await check();
    await page.getByRole("button", { name: "Fox Zoe" }).click();
    await check();

    // Hard has four choices and the longest club names.
    await page.getByRole("button", { name: /^Hard/ }).click();
    for (let index = 0; index < 10; index += 1) {
      // Questions 1, 5 and 8 open the badge, shirt and find the shirt steps.
      if (index === 0 || index === 4 || index === 7) await check();
      await answerFootballRight(page);
      if (index === 0 || index === 7) await check();
      await page.getByRole("button", { name: index === 9 ? "See my score" : "Next question" }).click();
    }
    await check();
    await page.getByRole("button", { name: "Leaderboard" }).click();
    await check();
  }
});
