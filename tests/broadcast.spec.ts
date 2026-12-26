import { test, expect } from "@playwright/test";
import { start, send, tick } from "../src/game";

test("Broadcast training is isolated and operator bindings work in a live shift", async ({
  page: p,
}) => {
  const errors: string[] = [];
  p.on("pageerror", (err) => errors.push(err.message));
  await p.addInitScript(() => (localStorage.musicSource = "score"));
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Broadcast settings").click();
  const desk = p.locator("dialog.airDesk");
  for (const label of [
    "Try a call",
    "Dock fire",
    "Scout",
    "Guard ·",
    "Send Guard",
    "Finish lesson",
  ]) {
    await desk.locator("button").filter({ hasText: label }).click();
  }
  await desk.locator("select").nth(2).selectOption("J");
  await desk.locator("select").nth(1).selectOption("D");
  await desk.getByRole("checkbox", { name: "City effects" }).uncheck();
  await p.keyboard.press("Escape");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await expect(p.locator(".airMap")).toHaveCount(0);
  await p.keyboard.press("j");
  await expect(p.locator(".airRow")).toHaveCount(3);
  await p.locator(".airQueue section>button").first().click();
  await expect(p.locator(".airQueue")).toContainText("Time left");
  await p.locator(".airRow").filter({ hasText: "Dock fire" }).click();
  await p.keyboard.press("1");
  await p.keyboard.press("d");
  await expect(p.locator(".airRow")).toHaveCount(2);
  await p.keyboard.press("b");
  await expect(desk).toBeVisible();
  const time = await p.locator(".clock").innerText();
  await p.waitForTimeout(1200);
  await expect(p.locator(".clock")).toHaveText(time);
  await desk.getByText("Restore defaults").click();
  await p.keyboard.press("Escape");
  await expect(p.locator(".airMap")).toBeVisible();
  await p.keyboard.press("q");
  await expect(p.locator(".airRow")).toHaveCount(0);
  await p.getByTitle("Settings and help").click();
  await p.locator(".airLaunch").click();
  await expect(desk).toBeVisible();
  expect(errors).toEqual([]);
});

test("Broadcast recap reflects a saved shift", async ({ page: p }) => {
  const career = start("Career", undefined, 123);
  career.state = "Live";
  const c = career.calls[0];
  send(career, c.id, [0]);
  c.phase = "Working";
  c.left = 0.01;
  tick(career);
  career.calls = [];
  career.clock = 120;
  career.state = "Break";
  await p.addInitScript((career) => {
    localStorage.musicSource = "off";
    localStorage.setItem(
      "beacon-pending",
      JSON.stringify({
        career,
        run: null,
        version: 1,
        revision: "air",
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
  await p.getByRole("tab", { name: "Broadcast" }).click();
  await expect(p.locator(".airRecap")).toContainText(career.log[0].title);
  await expect(p.locator(".airRecap i")).toHaveCount(1);
  await p.getByRole("tab", { name: "Overview" }).click();
  await expect(p.getByText("Next shift")).toBeVisible();
});

test("Broadcast returns to the active field exercise without consuming time", async ({
  page: p,
}) => {
  await p.addInitScript(() => (localStorage.musicSource = "off"));
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.locator(".trainingLaunch").click();
  for (const i of [0, 6]) {
    await p
      .locator(i === 6 ? ".training>button" : ".training>div button")
      .first()
      .click();
    if (i === 6) await p.keyboard.press("ArrowRight");
    const timer = p
      .locator(
        "dialog:not(.airDesk) " + (i === 0 ? "progress" : ".integrity b"),
      )
      .first();
    await expect(timer).toBeAttached();
    await p.keyboard.press("b");
    await expect(p.locator(".airDesk")).toBeVisible();
    const time = async () =>
      i === 0 ? timer.getAttribute("value") : timer.textContent();
    const before = await time();
    await p.waitForTimeout(1250);
    expect(await time()).toBe(before);
    await p.keyboard.press("Escape");
    await expect(p.locator(".airDesk")).toHaveCount(0);
    await expect(timer).toBeAttached();
    await expect.poll(time).not.toBe(before);
    await p.keyboard.press("Escape");
  }
});
