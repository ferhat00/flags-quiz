import { expect, test } from "@playwright/test";
import { addPlayer } from "./helpers";

test("names stop at 12 characters, the ninth player is refused, and only a hold deletes", async ({ page }) => {
  await page.goto("/");
  const name = page.getByLabel("Player name");
  await name.fill("ABCDEFGHIJKLM");
  await expect(name).toHaveValue("ABCDEFGHIJKL");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: "Fox ABCDEFGHIJKL" })).toBeVisible();

  for (const player of ["Leo", "Mia", "Noa", "Ava", "Eli", "Zoe", "Ian"]) {
    await addPlayer(page, player);
  }
  await expect(page.getByRole("button", { name: "Add", exact: true })).toBeDisabled();
  await name.fill("Rex");
  await expect(page.getByRole("button", { name: /Rex/ })).toHaveCount(0);

  const leo = page.getByRole("button", { name: "Panda Leo" });
  await leo.click();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(leo).toBeVisible();

  const hold = page.getByRole("button", { name: "Hold to delete Leo" });
  await hold.click();
  await expect(leo).toBeVisible();
  await hold.focus();
  await page.keyboard.down("Enter");
  await page.waitForTimeout(1500);
  await page.keyboard.up("Enter");
  await expect(leo).toHaveCount(0);
});
