import { expect, test } from "@playwright/test";
import { addPlayer, openPlayer } from "./helpers";

test("Easy, Medium and Hard stay open with their choice counts and ages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel(/age/i)).toHaveCount(0);
  await addPlayer(page, "Noa");
  await openPlayer(page, "Noa");
  await expect(page.getByText("Ages 5 to 6")).toBeVisible();
  await expect(page.getByText("Ages 7 to 8")).toBeVisible();
  await expect(page.getByText("Ages 9 to 10")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Easy/ })).toBeEnabled();
  await expect(page.getByRole("button", { name: /^Medium/ })).toBeEnabled();
  await expect(page.getByRole("button", { name: /^Hard/ })).toBeEnabled();

  await page.getByRole("button", { name: /^Easy/ }).click();
  await expect(page.locator("button[data-code]")).toHaveCount(3);
  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: /^Medium/ }).click();
  await expect(page.locator("button[data-code]")).toHaveCount(4);
  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: /^Hard/ }).click();
  await expect(page.locator("button[data-code]")).toHaveCount(4);
});
