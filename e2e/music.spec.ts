import { expect, test, type Page } from "@playwright/test";
import { addPlayer, answerFootballRight, answerPhonicsRight, clickCorrect, startFootball, startLevel, startPhonics } from "./helpers";

// The ask: funky 80s arcade music across the whole app, which the shared sound settings can mute.

type Play = { loop: boolean; stopped: boolean };

async function listenForMusic(page: Page) {
  await page.addInitScript(() => {
    const plays: { loop: boolean; stopped: boolean }[] = [];
    const state = { plays, drawing: 0 };
    Object.assign(window, { __music: state });
    const render = OfflineAudioContext.prototype.startRendering;
    OfflineAudioContext.prototype.startRendering = function (this: OfflineAudioContext) {
      state.drawing += 1;
      const drawn = render.call(this);
      // Registered before the app's own await on the same promise, so the count drops first.
      drawn.finally(() => (state.drawing -= 1));
      return drawn;
    };
    const Original = window.AudioContext;
    function WrappedContext(this: AudioContext) {
      const ctx = new Original();
      const create = ctx.createBufferSource.bind(ctx);
      ctx.createBufferSource = () => {
        const node = create();
        const start = node.start.bind(node);
        const stop = node.stop.bind(node);
        node.start = ((...args: Parameters<AudioBufferSourceNode["start"]>) => {
          const play = { loop: node.loop, stopped: false };
          plays.push(play);
          node.stop = ((when?: number) => {
            play.stopped = true;
            return stop(when);
          }) as AudioBufferSourceNode["stop"];
          return start(...args);
        }) as AudioBufferSourceNode["start"];
        return node;
      };
      return ctx;
    }
    window.AudioContext = WrappedContext as unknown as typeof AudioContext;
  });
}

function plays(page: Page): Promise<Play[]> {
  return page.evaluate(() => (window as unknown as { __music: { plays: Play[] } }).__music.plays.map((play) => ({ ...play })));
}

// A tune that wrongly started while muted would start once its loop is drawn, so wait for any drawing to end.
async function drawingDone(page: Page) {
  await page.waitForFunction(() => (window as unknown as { __music: { drawing: number } }).__music.drawing === 0);
}

async function playingCount(page: Page): Promise<number> {
  return (await plays(page)).filter((play) => !play.stopped).length;
}

test("one looping tune starts on the first press and keeps playing through all three games", async ({ page }) => {
  await listenForMusic(page);
  await page.goto("/");
  await addPlayer(page, "Ava");
  await expect.poll(() => playingCount(page), { timeout: 15_000 }).toBe(1);
  expect((await plays(page))[0].loop).toBe(true);

  await startLevel(page, "Ava", "Easy");
  await clickCorrect(page);
  await page.getByRole("button", { name: "Next flag" }).click();
  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await startFootball(page, "Ava", "Easy");
  await answerFootballRight(page);
  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await startPhonics(page, "Ava", "3 letters");
  await answerPhonicsRight(page);
  await page.getByRole("button", { name: "Next word" }).click();

  expect(await plays(page)).toEqual([{ loop: true, stopped: false }]);
});

test("Music off stops the tune, stays off after a reload, and leaves Sound on", async ({ page }) => {
  await listenForMusic(page);
  await page.goto("/");
  await addPlayer(page, "Ava");
  await expect.poll(() => playingCount(page), { timeout: 15_000 }).toBe(1);

  await page.getByRole("button", { name: "Music on" }).click();
  await expect(page.getByRole("button", { name: "Music off" })).toBeVisible();
  await expect.poll(() => playingCount(page)).toBe(0);
  await expect(page.getByRole("button", { name: "Sound on" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Music off" })).toBeVisible();
  await startLevel(page, "Ava", "Easy");
  await clickCorrect(page);
  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await drawingDone(page);
  expect(await plays(page)).toEqual([]);

  await page.getByRole("button", { name: "Music off" }).click();
  await expect.poll(() => playingCount(page), { timeout: 15_000 }).toBe(1);
});

test("a browser that turned Sound off before the music existed starts with Music off", async ({ page }) => {
  await listenForMusic(page);
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("flags-quiz-settings", JSON.stringify({ sound: false, voice: true })));
  await page.reload();
  await expect(page.getByRole("button", { name: "Sound off" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Music off" })).toBeVisible();
  await addPlayer(page, "Ava");
  await startLevel(page, "Ava", "Easy");
  await clickCorrect(page);
  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await drawingDone(page);
  expect(await plays(page)).toEqual([]);

  await page.getByRole("button", { name: "Music off" }).click();
  await expect.poll(() => playingCount(page), { timeout: 15_000 }).toBe(1);
  await expect(page.getByRole("button", { name: "Sound off" })).toBeVisible();
});
