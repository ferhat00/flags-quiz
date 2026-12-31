import { expect, type Page } from "@playwright/test";

export async function addPlayer(page: Page, name: string) {
  await page.getByLabel("Player name").fill(name);
  await page.getByRole("button", { name: "Add", exact: true }).click();
}

export async function openPlayer(page: Page, name: string) {
  await page.getByRole("button", { name: new RegExp(`^(Fox|Panda|Frog|Lion|Penguin|Koala|Tiger|Rabbit) ${name}$`) }).click();
}

export async function startLevel(page: Page, name: string, level: "Easy" | "Medium" | "Hard") {
  await openPlayer(page, name);
  await page.getByRole("button", { name: new RegExp(`^${level}`) }).click();
}

export async function clickCorrect(page: Page) {
  const code = await page.locator("[data-flag-code]").getAttribute("data-flag-code");
  await page.locator(`button[data-code="${code}"]`).click();
}

export async function clickWrong(page: Page) {
  const code = await page.locator("[data-flag-code]").getAttribute("data-flag-code");
  const buttons = page.locator("button[data-code]");
  const count = await buttons.count();
  for (let index = 0; index < count; index += 1) {
    const choice = await buttons.nth(index).getAttribute("data-code");
    if (choice !== code) {
      await buttons.nth(index).click();
      return;
    }
  }
  throw new Error("No wrong choice");
}

export async function startPhonics(page: Page, name: string, level: "3 letters" | "4 letters" | "5 letters") {
  await page.getByRole("tab", { name: /Phonics/ }).click();
  await openPlayer(page, name);
  await page.getByRole("button", { name: new RegExp(`^${level}`) }).click();
}

export async function phonicsQuestion(page: Page) {
  const section = page.locator("[data-kind]");
  return {
    kind: (await section.getAttribute("data-kind")) ?? "",
    answer: (await section.getAttribute("data-answer")) ?? "",
    word: (await section.getAttribute("data-word")) ?? "",
  };
}

export async function answerPhonicsRight(page: Page) {
  const { kind, answer } = await phonicsQuestion(page);
  if (kind === "build") {
    for (const part of answer.split(" ")) await page.locator(`button[data-tile="${part}"]`).first().click();
  } else {
    await page.locator(`button[data-choice="${answer}"]`).click();
  }
}

export async function answerPhonicsWrong(page: Page) {
  const { kind, answer } = await phonicsQuestion(page);
  const selector = kind === "build" ? "button[data-tile]" : "button[data-choice]";
  const attribute = kind === "build" ? "data-tile" : "data-choice";
  const right = kind === "build" ? answer.split(" ")[0] : answer;
  const buttons = page.locator(selector);
  const count = await buttons.count();
  for (let index = 0; index < count; index += 1) {
    if ((await buttons.nth(index).getAttribute(attribute)) !== right) {
      await buttons.nth(index).click();
      return;
    }
  }
  throw new Error("No wrong choice");
}

export async function startFootball(page: Page, name: string, level: "Easy" | "Medium" | "Hard") {
  await page.getByRole("tab", { name: /Football/ }).click();
  await openPlayer(page, name);
  await page.getByRole("button", { name: new RegExp(`^${level}`) }).click();
}

export async function footballQuestion(page: Page) {
  const section = page.locator("[data-kind]");
  return {
    kind: (await section.getAttribute("data-kind")) ?? "",
    club: (await section.getAttribute("data-club")) ?? "",
    rank: Number(await section.getAttribute("data-rank")),
  };
}

export async function answerFootballRight(page: Page) {
  const { club } = await footballQuestion(page);
  await page.locator(`button[data-club="${club}"]`).click();
}

export async function answerFootballWrong(page: Page) {
  const { club } = await footballQuestion(page);
  await page.locator(`button[data-club]:not([data-club="${club}"])`).first().click();
}

export async function expectNoSidewaysScroll(page: Page) {
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  expect(overflows).toBe(false);
}

export async function expectTargets(page: Page) {
  const buttons = page.getByRole("button").or(page.getByRole("tab"));
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const box = await buttons.nth(index).boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(64);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(64);
  }
}

export async function expectContrast(page: Page) {
  const samples = page.locator("h1, h2, p, button, label");
  const count = await samples.count();
  for (let index = 0; index < count; index += 1) {
    const sample = await samples.nth(index).evaluate((el) => {
      function parts(color: string) {
        return color.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? null;
      }
      function channel(value: number) {
        const scaled = value / 255;
        return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
      }
      function luminance(rgb: number[]) {
        return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
      }
      let node: Element | null = el;
      let background = "rgba(0, 0, 0, 0)";
      while (node) {
        const color = getComputedStyle(node).backgroundColor;
        const numbers = color.match(/[\d.]+/g)?.map(Number) ?? [];
        if (numbers.length === 3 || (numbers.length >= 4 && numbers[3] >= 0.9)) {
          background = color;
          break;
        }
        node = node.parentElement;
      }
      const foreground = getComputedStyle(el).color;
      const fg = parts(foreground);
      const bg = parts(background);
      if (!fg || !bg) return { ratio: 0, text: el.textContent ?? "" };
      const hi = Math.max(luminance(fg), luminance(bg));
      const lo = Math.min(luminance(fg), luminance(bg));
      return { ratio: (hi + 0.05) / (lo + 0.05), text: (el.textContent ?? "").trim().slice(0, 40) };
    });
    if (!sample.text) continue;
    expect(sample.ratio, sample.text).toBeGreaterThanOrEqual(4.5);
  }
}
