import { test, expect, type Page } from "@playwright/test";
import { start, type Game } from "../src/game";

async function seed(p: Page, career: Game) {
  await p.addInitScript((career) => {
    if (sessionStorage.created) return;
    sessionStorage.created = "1";
    localStorage.setItem(
      "beacon-pending",
      JSON.stringify({
        career,
        run: null,
        version: 1,
        revision: "feat",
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
}

test("Hard Call modal interrupts, pauses shift, and resolves via choice", async ({
  page: p,
  browserName,
}) => {
  const g = start("Career", undefined, 42);
  g.day = 2;
  g.state = "Live";
  g.clock = 42;
  g.seasonal.dilemma = 0;
  await seed(p, g);
  await expect(p.getByRole("dialog", { name: "Priority intercept" })).toBeVisible();
  await expect(p.getByText("Chopper Over Pier Nine")).toBeVisible();
  await p.screenshot({
    path: "test-results/" + browserName + "-hard-call.png",
    animations: "disabled",
  });
  await p.keyboard.press("1");
  await expect(p.getByRole("dialog", { name: "Priority intercept" })).toHaveCount(0);
  await expect(p.locator(".notice")).toContainText("Media crew saved");
});

test("Rivalry flips to Flashpoint when resolved and Station Drawer controls work", async ({
  page: p,
}) => {
  const g = start("Career", undefined, 42);
  g.rivalries["0-1"] = 3;
  await seed(p, g);

  // Resolved rivalry shows Flashpoint technique button
  await p.getByTitle("Dock fire", { exact: true }).click();
  await p.keyboard.press("1");
  await p.keyboard.press("2");
  await expect(p.getByRole("button", { name: /Send with Flashpoint/ })).toBeVisible();
  await p.keyboard.press("Escape");

  // Station Drawer presets, toggle, queue next, and reset
  await p.getByRole("button", { name: "Open station drawer" }).click();
  const drawer = p.getByRole("dialog", { name: "Dispatch Radio station deck" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("button", { name: /Night Shift/ }).click();
  await expect(drawer).toContainText("10 / 10 in rotation");
  await drawer.getByRole("checkbox").first().click();
  await expect(drawer).toContainText("9 / 10 in rotation");
  await drawer.getByRole("button", { name: /Queue .* next/ }).nth(1).click();
  await expect(drawer).toContainText("1 skipped");
  await drawer.getByRole("button", { name: /Restore all/ }).click();
  await expect(drawer).toContainText("10 / 10 in rotation");
  await p.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
});
