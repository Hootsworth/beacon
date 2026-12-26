import { test, expect } from "@playwright/test";
test("relay bridges obey the sequence and reward one attempt", async ({
  page: p,
  browserName,
}) => {
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.getByTitle("Dock fire", { exact: true }).click();
  await p.getByText(/Hack relay/).click();
  await p.screenshot({ path: "/tmp/relay" + browserName + ".png" });
  for (const c of "dwdsesdwewdsed") {
    await p.keyboard.press(c);
    if (c === "e") {
      await expect(p.locator(".boardTilt.zoom")).toBeVisible();
      await expect(p.locator(".tile.current")).toHaveCount(1);
      const code = await p.locator(".decode strong").allTextContents();
      expect(code).toHaveLength(4);
      for (const arrow of code)
        await p.keyboard.press("wdsa"["↑→↓←".indexOf(arrow)]);
    }
  }
  await p.getByText("Back to call →").click();
  await expect(p.locator(".hack")).toHaveCount(0);
  await expect(p.getByText("Cyan outline · Scouted targets")).toBeVisible();
});

import { start, send, tick } from "../src/game";
test("recap opens a saved miss and toggles a valid comparison", async ({
  page: p,
  browserName,
}) => {
  const career = start("Career", undefined, 123);
  career.state = "Live";
  career.heroes[0].stats.fill(1);
  career.heroes[1].stats.fill(10);
  const c = career.calls[0];
  send(career, c.id, [0]);
  c.phase = "Working";
  c.left = 0.01;
  career.seed = 1500;
  tick(career);
  career.calls = [];
  career.clock = 120;
  career.state = "Break";
  await p.addInitScript(
    (career) =>
      localStorage.setItem(
        "beacon-pending",
        JSON.stringify({
          career,
          run: null,
          version: 1,
          revision: "demo",
          time: Date.now(),
          base: "",
          best: 0,
          owner: "",
        }),
      ),
    career,
  );
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.getByText(/Replay shift/).click();
  await p.screenshot({ path: "/tmp/recap" + browserName + ".png" });
  await p.locator(".events button").first().click();
  await p.getByText(/Skip bounce/).click();
  await p.getByText(/Replay · Lux/).click();
  await expect(p.getByText(/Same landing/)).toBeVisible();
});
test("casual radio plays an actual reply without requiring subtitles", async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    const Native = window.Audio;
    const played: string[] = [];
    Object.assign(window, {
      played,
      Audio: class extends Native {
        constructor(src?: string) {
          super(src);
          this.addEventListener("playing", () => played.push(this.src));
        }
      },
    });
  });
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.getByTitle("Dock fire", { exact: true }).click();
  await p.keyboard.press("Escape");
  await expect
    .poll(
      () =>
        p.evaluate(
          () =>
            (window as any).played.filter((f: string) => f.includes("comms-"))
              .length,
        ),
      { timeout: 33000 },
    )
    .toBeGreaterThanOrEqual(2);
  await expect(p.locator(".comms")).toHaveCount(0);
});

test("rapid relay turns end on the right tile and hidden time is free", async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    localStorage.musicSource = "score";
  });
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.getByTitle("Dock fire", { exact: true }).click();
  await p.getByText(/Hack relay/).click();
  const cube = p.locator(".courier:not(.hostile) .chipCube");
  for (const k of "dwds") await p.keyboard.press(k);
  await expect(p.locator(".tile.current")).toHaveAttribute(
    "aria-label",
    "Build 5",
  );
  await expect
    .poll(() => cube.evaluate((c) => c.getAnimations().length))
    .toBe(0);
  await expect(cube).toHaveCSS("transform", /matrix/);
  const hide = async (hidden: boolean) =>
    p.evaluate((h) => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: h,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await hide(true);
  const timer = p.locator(".integrity b"),
    start = await timer.innerText();
  await p.waitForTimeout(1350);
  await hide(false);
  await p.waitForTimeout(160);
  expect(await timer.innerText()).toBe(start);
  await p.keyboard.press("Escape");
  await expect(p.locator(".relayBoard")).toHaveCount(0);
});
