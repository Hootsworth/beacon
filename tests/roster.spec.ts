import { test, expect } from "@playwright/test";
test("hero dossier and gear persistence", async ({ page: p, browserName }) => {
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await expect(p.locator(".card")).toHaveCount(8);
  await p.getByText("Manage team").click();
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1280, 1920]) {
    await p.setViewportSize({ width, height: (width * 9) / 16 });
    await p.screenshot({
      path: "test-results/" + browserName + width + ".png",
    });
    await expect(p.locator(".bench button:visible")).toHaveCount(8);
  }
  await p.getByText("Info & gear").click();
  await p
    .getByText(/^Jets •/)
    .first()
    .click();
  await p.reload();
  await p.getByText("Manage team").click();
  await expect(p.locator(".files aside")).toContainText("Jets");
  await p.getByText(/Reserves & recruits/).click();
  await expect(p.locator(".sheet")).toContainText("Recruitment");
  await p.getByText("Agency", { exact: true }).click();
  await expect(p.locator(".sheet")).toContainText("Clinic");
});

import { start } from "../src/game";
test("migration, keyboard upgrades, agency purchase and reload", async ({
  page: p,
  browserName,
}) => {
  const career = start("Career");
  career.money = 500;
  Object.assign(career.heroes[0], {
    points: 2,
    wins: 6,
    train: 1,
    tier: undefined,
  });
  await p.addInitScript((career) => {
    if (sessionStorage.created) return;
    sessionStorage.created = "1";
    localStorage.setItem(
      "beacon-pending",
      JSON.stringify({
        career: { ...career, agency: undefined },
        run: null,
        version: 1,
        revision: "older",
        time: Date.now(),
        base: "",
        best: 0,
        owner: "",
      }),
    );
  }, career);
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await expect(p.locator(".card")).toHaveCount(8);
  await p.keyboard.press("1");
  await expect(p.locator(".identity")).toContainText("Lux");
  await p.keyboard.press("ArrowRight");
  await expect(p.locator(".identity")).toContainText("Rumble");
  await p.keyboard.press("1");
  await p.getByRole("button", { name: "Add Combat" }).click();
  await p.getByText("Confirm", { exact: true }).click();
  await p.getByText("Powers", { exact: true }).click();
  await p.getByRole("button", { name: /see through fog/ }).click();
  await p.screenshot({ path: "test-results/" + browserName + "powers.png" });
  await p.getByText("Agency", { exact: true }).click();
  await p.getByText(/Clinic 0/).click();
  await p.reload();
  await p.getByText("Manage team").click();
  await expect(p.locator(".stat").first()).toContainText("3");
  await p.getByText("Powers", { exact: true }).click();
  await expect(p.locator(".equipped")).toHaveCount(2);
  await p.getByText("Agency", { exact: true }).click();
  await expect(p.locator(".sheet")).toContainText("Clinic 1");
  await p.keyboard.press("Escape");
  await p.locator('[title="Cloud saves"]').click();
  await p.getByText("View backup").click();
  await expect(p.getByText(/^Restore /)).toBeVisible();
});
