import { expect, test } from "@playwright/test";
import { addPlayer, clickWrong, startLevel } from "./helpers";

test("the speaker reads the question, a miss is read aloud, and mutes stay off", async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    const sounds: number[] = [];
    Object.assign(window, { __spoken: spoken, __sounds: sounds });
    const synth = window.speechSynthesis;
    const original = synth.speak.bind(synth);
    synth.speak = (utterance: SpeechSynthesisUtterance) => {
      spoken.push(utterance.text);
      return original(utterance);
    };
    const Original = window.AudioContext;
    function WrappedContext(this: AudioContext) {
      const ctx = new Original();
      const create = ctx.createOscillator.bind(ctx);
      ctx.createOscillator = () => {
        const osc = create();
        const start = osc.start.bind(osc);
        osc.start = ((when?: number) => {
          sounds.push(osc.frequency.value);
          return start(when);
        }) as OscillatorNode["start"];
        return osc;
      };
      return ctx;
    }
    window.AudioContext = WrappedContext as unknown as typeof AudioContext;
  });

  await page.goto("/");
  await addPlayer(page, "Ava");
  await startLevel(page, "Ava", "Easy");
  const names = await page.locator("button[data-code]").allTextContents();
  await page.getByRole("button", { name: "Hear it" }).click();
  const spoken = await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);
  expect(spoken.some((line) => line.includes("Which country is this?"))).toBe(true);
  for (const name of names) expect(spoken.join(" ")).toContain(name.trim());

  const beforeMiss = spoken.length;
  await clickWrong(page);
  const afterMiss = await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);
  expect(afterMiss.length).toBeGreaterThan(beforeMiss);
  expect(afterMiss.at(-1)).toMatch(/^Not this time\. It is .+\.$/);
  const sounds = await page.evaluate(() => (window as unknown as { __sounds: number[] }).__sounds);
  expect(sounds.length).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await page.getByRole("button", { name: "Sound on" }).click();
  await page.getByRole("button", { name: "Voice on" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Sound off" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Voice off" })).toBeVisible();

  await startLevel(page, "Ava", "Easy");
  await expect(page.getByRole("button", { name: "Hear it" })).toBeDisabled();
  const countBefore = await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.length);
  const soundBefore = await page.evaluate(() => (window as unknown as { __sounds: number[] }).__sounds.length);
  await clickWrong(page);
  const countAfter = await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.length);
  const soundAfter = await page.evaluate(() => (window as unknown as { __sounds: number[] }).__sounds.length);
  expect(countAfter).toBe(countBefore);
  expect(soundAfter).toBe(soundBefore);
});
