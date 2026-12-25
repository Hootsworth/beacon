import { test, expect, type Page } from "@playwright/test";
import { start, send, tick, type Game } from "../src/game";
async function enter(p: Page, career: Game) {
  await p.addInitScript((career) => {
    if (sessionStorage.created) return;
    sessionStorage.created = "1";
    localStorage.setItem(
      "beacon-pending",
      JSON.stringify({
        career,
        run: null,
        version: 1,
        revision: "pair",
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
test("Partners dossier, mastery toggle and technique", async ({
  page: p,
  browserName,
}) => {
  const g = start("Career", undefined, 42);
  g.bonds["0-7"] = 5;
  g.heroes[0].feats = [3, 3, 1];
  await enter(p, g);
  await p.getByText("Manage team").click();
  await p.getByText("Partners", { exact: true }).click();
  await p.getByText("Sprint", { exact: true }).click();
  await p.screenshot({
    path: "test-results/" + browserName + "-partners.png",
    animations: "disabled",
  });
  await p.keyboard.press("Escape");
  await p.getByTitle("Dock fire").click();
  await p.keyboard.press("1");
  await p.keyboard.press("8");
  await p.screenshot({
    path: "test-results/" + browserName + "-pair.png",
    animations: "disabled",
  });
  await p.getByText("Send with Skywatch").click();
  await p.getByTitle("Signal lost").click();
  await expect(p.getByText(/Scouted targets/)).toBeVisible();
});
test("victory report and team cheer", async ({ page: p, browserName }) => {
  const g = start("Career", undefined, 42);
  g.state = "Live";
  g.bonds["1-3"] = 4;
  g.heroes[1].stats.fill(10);
  send(g, 1, [1, 3]);
  g.calls[0].phase = "Working";
  g.calls[0].left = 0.01;
  tick(g);
  const cheers: string[] = [];
  p.on("response", (r) => {
    if (r.url().endsWith("cheer.wav") && r.ok()) cheers.push(r.url());
  });
  await enter(p, g);
  if (await p.locator(".resume").isVisible())
    await p.locator(".resume").click();
  await p.locator(".donePin").first().click();
  await p.locator(".skip").click();
  await expect(p.locator(".winBanner")).toContainText("Supply drop unlocked");
  await expect.poll(() => cheers.length).toBeGreaterThan(0);
  await p.screenshot({
    path: "test-results/" + browserName + "-mission.png",
    animations: "disabled",
  });
});
test("shift MVP and next shift", async ({ page: p, browserName }) => {
  const g = start("Career", undefined, 42);
  g.state = "Live";
  g.calls = [];
  g.ops.link = undefined;
  g.clock = 119.6;
  g.agency.shift.pay = 800;
  g.agency.shift.rows[3].xp = 5;
  g.agency.shift.rows[3].away = 78;
  g.agency.shift.rows[0].wins = 3;
  g.agency.shift.rows[0].xp = 3;
  g.agency.shift.rows[0].away = 64;
  await p.addInitScript(() => {
    localStorage.captions = "yes";
  });
  g.completed = 8;
  g.score = 1600;
  g.agency.shift.rows[3].wins = 5;
  await enter(p, g);
  await p.locator(".resume").click();
  await expect(p.locator(".caption")).toContainText("cheering and applause");
  await expect(p.locator(".champion")).toContainText("Alloy");
  await p.screenshot({
    path: "test-results/" + browserName + "-honors.png",
    animations: "disabled",
  });
  await p.getByText("Next shift").click();
  await expect(p.locator(".shift")).toContainText("Shift 02");
});
