import { test, expect, type Page } from "@playwright/test";
import { start, type Game } from "../src/game";
import { finish } from "../src/season";
async function login(p: Page, run?: Game) {
  if (run)
    await p.addInitScript((run) => {
      if (sessionStorage.created) return;
      sessionStorage.created = "1";
      localStorage.setItem(
        "beacon-pending",
        JSON.stringify({
          career: run,
          run,
          version: 1,
          revision: "season",
          time: Date.now(),
          base: "",
          best: 0,
          owner: "",
        }),
      );
    }, run);
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
}
test("briefing, live contract, reloading, practice and records", async ({
  page: p,
  browserName,
}) => {
  await login(p);
  const shot = (name: string) =>
    p.screenshot({
      path: "test-results/" + browserName + "-" + name + ".png",
      animations: "disabled",
    });
  await shot("hub3");
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.getByText("Briefing", { exact: true }).click();
  await expect(p.locator(".draw button")).toHaveCount(3);
  await p.locator(".draw button").first().click();
  await shot("brief3");
  const code = await p.locator("code").innerText();
  await p.getByText("Begin shift").click();
  await p.reload();
  await expect(p.locator(".resume")).toBeVisible();
  await p.getByTitle("Dashboard").click();
  await p.getByText("Challenges", { exact: true }).click();
  await shot("daily3");
  await p.getByLabel("Shift code").fill(code);
  await p.getByText("Start practice").click();
  await expect(p.locator(".mode")).toContainText("Practice");
  await p.getByText("Begin shift").click();
  await p.getByTitle("Dashboard").click();
  await p.getByText("Records", { exact: true }).click();
  await shot("records3");
  await p.keyboard.press("Escape");
  await p.getByText("Challenges", { exact: true }).click();
  await p.getByText("Play daily").click();
  await expect(p.locator(".mode")).toContainText("Daily");
  await p.keyboard.press("Escape");
  await p.getByTitle("Dashboard").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await expect(p.locator(".resume")).toBeVisible();
});
test("draft a run card after reroll", async ({ page: p, browserName }) => {
  const g = start("Roguelike", undefined, 57);
  g.state = "Break";
  g.completed = 5;
  finish(g);
  await login(p, g);
  await p.getByRole("button", { name: "Roguelike", exact: true }).click();
  await p.getByText(/Reroll · 1 left/).click();
  await p.screenshot({
    path: "test-results/" + browserName + "-draft.png",
    animations: "disabled",
  });
  await p.locator(".draw button").first().click();
  await expect(p.locator(".shift")).toContainText("Shift 02");
});
test("endless checkpoint suspends and resumes", async ({ page: p }) => {
  const g = start("Endless");
  g.clock = 179.7;
  g.state = "Live";
  await login(p, g);
  await p.getByRole("button", { name: "Endless", exact: true }).click();
  await p.locator(".resume").click();
  await expect(p.locator(".draw button")).toHaveCount(3);
  await p.locator(".draw button").first().click();
  await expect(p.locator(".shift")).toContainText("SCORE 500");
});
