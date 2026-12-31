import { expect, test, type Page } from "@playwright/test";
import {
  addPlayer,
  answerFootballRight,
  answerFootballWrong,
  footballQuestion,
  openPlayer,
  startFootball,
} from "./helpers";

// The ask: a third tab with a multiple choice quiz of increasing difficulty
// on the shirts and badges of European football clubs.

async function nextQuestion(page: Page, index: number) {
  await page.getByRole("button", { name: index === 9 ? "See my score" : "Next question" }).click();
}

async function holdReset(page: Page) {
  const reset = page.getByRole("button", { name: "Hold to reset all players and scores" });
  await reset.focus();
  await page.keyboard.down("Enter");
  await page.waitForTimeout(1500);
  await page.keyboard.up("Enter");
}

test("the Football tab plays an Easy round that climbs from badges to shirts, with points, a star and a leaderboard", async ({
  page,
}) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") outside.push(request.url());
  });

  await page.goto("/");
  await addPlayer(page, "Maya");
  await startFootball(page, "Maya", "Easy");

  const kinds: string[] = [];
  const ranks: number[] = [];
  const names: string[] = [];
  for (let index = 0; index < 10; index += 1) {
    const { kind, rank } = await footballQuestion(page);
    kinds.push(kind);
    ranks.push(rank);
    await expect(page.locator("button[data-club]")).toHaveCount(3);
    if (kind === "badge") await expect(page.getByRole("img", { name: "Club badge" })).toBeVisible();
    if (kind === "shirt") await expect(page.getByRole("img", { name: "Club shirt" })).toBeVisible();
    await answerFootballRight(page);
    await expect(page.getByRole("status")).toContainText("Yes!");
    const name = (await page.locator(".club-name").textContent()) ?? "";
    names.push(name);
    if (kind === "find") {
      // The shirt question names the club it asks about, and the reveal shows that club.
      await expect(page.getByRole("img", { name: new RegExp(`^${name} shirt: `) })).toBeVisible();
    }
    await nextQuestion(page, index);
  }
  expect(kinds).toEqual(["badge", "badge", "badge", "badge", "shirt", "shirt", "shirt", "find", "find", "find"]);
  for (let index = 1; index < ranks.length; index += 1) expect(ranks[index]).toBeGreaterThan(ranks[index - 1]);
  expect(new Set(names).size).toBe(10);

  // 10 a question, plus 5 from the third right answer in a row.
  await expect(page.getByRole("heading", { name: "140 points" })).toBeVisible();
  await expect(page.getByText("10 of 10 right")).toBeVisible();
  await expect(page.getByText("Star", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Try Medium next" })).toBeVisible();

  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.getByRole("tab", { name: "Easy" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Fox Maya")).toBeVisible();
  await expect(page.getByText("140", { exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole("tab", { name: /Football/ }).click();
  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.getByText("140", { exact: true })).toBeVisible();
  expect(outside).toEqual([]);

  // The flags quiz keeps its own board and still starts a round.
  await page.getByRole("button", { name: "Home" }).click();
  await page.getByRole("tab", { name: /Flags/ }).click();
  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.getByText("No scores on Easy yet.")).toBeVisible();
  await page.getByRole("button", { name: "Home" }).click();
  await openPlayer(page, "Maya");
  await page.getByRole("button", { name: /^Easy/ }).click();
  await expect(page.locator("button[data-code]")).toHaveCount(3);

  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await holdReset(page);
  await page.getByRole("tab", { name: /Football/ }).click();
  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.getByText("No scores on Easy yet.")).toBeVisible();
});

test("Medium and Hard offer four choices for every question", async ({ page }) => {
  await page.goto("/");
  await addPlayer(page, "Leo");
  for (const level of ["Medium", "Hard"] as const) {
    if (level === "Medium") await startFootball(page, "Leo", level);
    else await page.getByRole("button", { name: /^Hard/ }).click();
    for (let index = 0; index < 10; index += 1) {
      await expect(page.locator("button[data-club]")).toHaveCount(4);
      await answerFootballRight(page);
      await nextQuestion(page, index);
    }
    await expect(page.getByText("10 of 10 right")).toBeVisible();
    await page.getByRole("button", { name: "Home" }).click();
    await openPlayer(page, "Leo");
  }
});

test("a miss names the right club for no points, and the speaker reads the question and choices", async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.assign(window, { __spoken: spoken });
    const synth = window.speechSynthesis;
    const original = synth.speak.bind(synth);
    synth.speak = (utterance: SpeechSynthesisUtterance) => {
      spoken.push(utterance.text);
      return original(utterance);
    };
  });
  const lastSpoken = () => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.at(-1));

  await page.goto("/");
  await addPlayer(page, "Ava");
  await startFootball(page, "Ava", "Easy");
  const { club } = await footballQuestion(page);
  const right = ((await page.locator(`button[data-club="${club}"]`).textContent()) ?? "").trim();
  const names = (await page.locator("button[data-club]").allTextContents()).map((name) => name.trim());
  await page.getByRole("button", { name: "Hear it" }).click();
  expect(await lastSpoken()).toBe(`Which club has this badge? ${names.join(". ")}.`);

  await answerFootballWrong(page);
  await expect(page.getByRole("status")).toContainText("Not this time.");
  await expect(page.locator(".club-name")).toHaveText(right);
  await expect(page.getByRole("img", { name: `${right} badge` })).toBeVisible();
  await expect(page.getByText("0 points")).toBeVisible();
  expect(await lastSpoken()).toBe(`Not this time. It is ${right}.`);
});
