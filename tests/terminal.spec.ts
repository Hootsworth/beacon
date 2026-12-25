import { test, expect } from "@playwright/test";
import { start } from "../src/game";
test("callsign, dashboard, recruitment, graph and resume", async ({
  page: p,
  browserName,
}) => {
  const career = start("Career");
  career.rankXP = 6;
  await p.addInitScript((career) => {
    if (sessionStorage.created) return;
    sessionStorage.created = "1";
    localStorage.setItem(
      "beacon-pending",
      JSON.stringify({
        career,
        run: null,
        version: 1,
        revision: "rank2",
        time: Date.now(),
        base: "",
        best: 0,
        owner: "",
      }),
    );
  }, career);
  await p.goto("http://127.0.0.1:4173/");
  await p.getByLabel("Enter your callsign").waitFor();
  await p.evaluate(() => document.fonts.ready);
  const capture = async (k: string) =>
    p.screenshot({
      path: "test-results/" + browserName + k + ".png",
      animations: "disabled",
    });
  await capture("login");
  await p.getByLabel("Enter your callsign").fill("One! 23 # 🌀");
  await p.keyboard.press("Enter");
  await expect(p.locator(".hubTop")).toContainText("One! 23 # 🌀");
  await p.evaluate(async () => {
    let a = new Image();
    a.src = "/modes.png";
    await a.decode();
  });
  await capture("dashboard");
  await p.getByText("Hero roster").click();
  await expect(p.locator(".axis")).toHaveCount(5);
  await capture("icons");
  await p.getByText(/Reserves & recruits/).click();
  await p.getByText("Recruit Geode").click();
  await expect(p.locator(".welcome")).toContainText("Geode");
  await capture("joined");
  await p.keyboard.press("Escape");
  await expect(p.locator(".welcome")).toHaveCount(0);
  await expect(p.locator(".identity")).toContainText("Reserve");
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Career" }).click();
  await p.getByTitle("Dashboard").click();
  await p.getByRole("button", { name: "Endless" }).click();
  await expect(p.locator(".mode")).toContainText("Endless");
  await p.getByTitle("Dashboard").click();
  await p.getByTitle("Log out").click();
  await p.getByRole("button", { name: "Log in" }).click();
  await expect(p.locator(".hubTop")).toContainText("Operator");
});
