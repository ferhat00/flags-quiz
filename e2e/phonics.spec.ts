import { expect, test, type Page } from "@playwright/test";
import { addPlayer, answerPhonicsRight, answerPhonicsWrong, openPlayer, phonicsQuestion, startPhonics } from "./helpers";

// The ask: a second tab with a gamified phonics game for ages 5 to 8,
// getting harder from 3 letter to 4 letter to 5 letter words.

async function nextWord(page: Page, index: number) {
  await page.getByRole("button", { name: index === 9 ? "See my score" : "Next word" }).click();
}

test("the Phonics tab plays a 3 letter round with points, a star, stickers and a leaderboard", async ({ page }) => {
  await page.goto("/");
  await addPlayer(page, "Maya");
  await expect(page.getByRole("tab", { name: /Flags/ })).toHaveAttribute("aria-selected", "true");
  await startPhonics(page, "Maya", "3 letters");

  const kinds: string[] = [];
  const words: string[] = [];
  for (let index = 0; index < 10; index += 1) {
    const { kind, word } = await phonicsQuestion(page);
    kinds.push(kind);
    words.push(word);
    await answerPhonicsRight(page);
    await expect(page.getByRole("status")).toContainText(`Yes! ${word}.`);
    await nextWord(page, index);
  }
  expect(kinds).toEqual(["first", "first", "gap", "gap", "build", "build", "build", "read", "read", "read"]);
  expect(words.every((word) => word.length === 3)).toBe(true);
  expect(new Set(words).size).toBe(10);

  // 10 a word, plus 5 from the third right answer in a row.
  await expect(page.getByRole("heading", { name: "140 points" })).toBeVisible();
  await expect(page.getByText("10 of 10 right")).toBeVisible();
  await expect(page.getByText("Star", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "10 new stickers" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Try 4 letters next" })).toBeVisible();

  await page.getByRole("button", { name: /Sticker book/ }).click();
  await expect(page.getByText("Maya has 10 of 97 stickers.", { exact: false })).toBeVisible();
  for (const word of words) await expect(page.getByText(word, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();

  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.getByRole("tab", { name: "3 letters" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Fox Maya")).toBeVisible();
  await expect(page.getByText("140", { exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole("tab", { name: /Phonics/ }).click();
  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.getByText("140", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Home" }).click();
  await openPlayer(page, "Maya");
  await expect(page.getByRole("button", { name: /Sticker book/ })).toContainText("10 of 97");

  // The flags quiz is one tab away and still starts a round.
  await page.getByRole("button", { name: "Back" }).click();
  await page.getByRole("tab", { name: /Flags/ }).click();
  await openPlayer(page, "Maya");
  await page.getByRole("button", { name: /^Easy/ }).click();
  await expect(page.locator("button[data-code]")).toHaveCount(3);
});

test("4 and 5 letter rounds use longer words with more choices and spare tiles", async ({ page }) => {
  await page.goto("/");
  await addPlayer(page, "Leo");
  for (const [level, letters, spares] of [
    ["4 letters", 4, 1],
    ["5 letters", 5, 2],
  ] as const) {
    if (level === "4 letters") await startPhonics(page, "Leo", level);
    else await page.getByRole("button", { name: /^5 letters/ }).click();
    for (let index = 0; index < 10; index += 1) {
      const { kind, word, answer } = await phonicsQuestion(page);
      expect(word.length, word).toBe(letters);
      if (kind === "build") {
        await expect(page.locator("button[data-tile]")).toHaveCount(answer.split(" ").length + spares);
      } else {
        await expect(page.locator("button[data-choice]")).toHaveCount(4);
      }
      await answerPhonicsRight(page);
      await nextWord(page, index);
    }
    await expect(page.getByText("10 of 10 right")).toBeVisible();
    await page.getByRole("button", { name: "Home" }).click();
    await openPlayer(page, "Leo");
  }
});

test("a miss shows the word, and a wrong tile still builds the word for no points", async ({ page }) => {
  await page.goto("/");
  await addPlayer(page, "Ava");
  await startPhonics(page, "Ava", "3 letters");

  const first = await phonicsQuestion(page);
  await answerPhonicsWrong(page);
  await expect(page.getByRole("status")).toContainText(`Not this time. It is ${first.word}.`);
  await expect(page.getByText("0 points")).toBeVisible();
  await nextWord(page, 0);

  for (let index = 1; index < 4; index += 1) {
    await answerPhonicsRight(page);
    await nextWord(page, index);
  }
  // 10, 10, then 15 for the third right answer in a row.
  await expect(page.getByText("35 points")).toBeVisible();

  const build = await phonicsQuestion(page);
  expect(build.kind).toBe("build");
  await answerPhonicsWrong(page);
  await expect(page.locator("button[data-tile]")).toHaveCount(3);
  await answerPhonicsRight(page);
  await expect(page.getByRole("status")).toContainText(`You built ${build.word}. No points after a wrong tile.`);
  await expect(page.getByText("35 points")).toBeVisible();
});

test("the speaker says the word to hear, but not the word to read", async ({ page }) => {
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
  const spoken = () => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);

  await page.goto("/");
  await addPlayer(page, "Eli");
  await startPhonics(page, "Eli", "3 letters");
  const first = await phonicsQuestion(page);
  await page.getByRole("button", { name: "Hear it" }).click();
  expect((await spoken()).at(-1)).toBe(`${first.word}. What sound does ${first.word} start with?`);

  for (let index = 0; index < 7; index += 1) {
    await answerPhonicsRight(page);
    await nextWord(page, index);
  }
  const read = await phonicsQuestion(page);
  expect(read.kind).toBe("read");
  await page.getByRole("button", { name: "Hear it" }).click();
  const line = (await spoken()).at(-1) ?? "";
  expect(line).toBe("Read the word. Which picture is it?");
  expect(line).not.toContain(read.word);
});
