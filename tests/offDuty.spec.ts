import { test, expect } from "@playwright/test";
test("crew room, recorded conversations, agreements and live volunteer", async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    localStorage.musicSource = "off";
  });
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.locator(".odLaunch").click();
  await expect(p.locator(".odBody em")).toHaveText("2");
  await p.getByText("Approve", { exact: true }).click();
  const clip = p.waitForResponse(
    (r) => r.url().endsWith("/comms-hq-coffee-mystery-0.mp3") && r.ok(),
  );
  await p.getByLabel("Play recording").click();
  await clip;
  await expect(p.locator(".odTape p")).toContainText("Lux");
  await p.getByLabel("Stop recording").click();
  await p.locator(".odDesk").getByText("Bonds").click();
  await expect(p.locator(".odPair")).toHaveCount(7);
  await p.locator(".odDesk").getByText("Records").click();
  await expect(p.locator(".odContent")).toContainText("Quick recovery");
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.reload();
  await expect(p.locator(".card").first()).toContainText("Promise");
  await p.getByTitle("Dock fire", { exact: true }).click();
  await p.keyboard.press("1");
  await p.locator(".odInvite").getByText("Join").click();
  await expect(p.locator(".card.picked")).toHaveCount(2);
  await p.keyboard.press("Enter");
  await expect(p.locator(".card.Busy")).toHaveCount(2);
  await p
    .getByText(/Off duty/)
    .first()
    .click();
  await p.locator(".odBody aside button").nth(1).click();
  await expect(p.locator(".odMeter.m0 b")).toHaveText("+1");
});

import { start } from "../src/game";
test("midnight print survives a reload and appears on the duty card", async ({
  page: p,
}) => {
  const career = start("Career");
  career.duty.files[0].kept = 3;
  await p.addInitScript((career) => {
    localStorage.musicSource = "off";
    if (sessionStorage.created) return;
    sessionStorage.created = "1";
    localStorage.setItem(
      "beacon-pending",
      JSON.stringify({
        career,
        run: null,
        version: 1,
        revision: "night",
        time: Date.now(),
        base: "",
        best: 0,
        owner: "",
      }),
    );
  }, career);
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.locator(".odLaunch").click();
  await p.locator(".odDesk").getByText("Records").click();
  await p.getByText("Equip midnight print").click();
  await expect(p.locator(".odPhoto")).toHaveCSS("background-image", /302950/);
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.reload();
  await expect(p.locator(".card .face").first()).toHaveCSS(
    "background-image",
    /302950/,
  );
  await p.getByText("Manage team").click();
  await expect(p.locator(".identity .pose")).toHaveCSS(
    "background-image",
    /302950/,
  );
});
