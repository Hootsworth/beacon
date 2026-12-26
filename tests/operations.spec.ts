import { test, expect, type Page } from "@playwright/test";
async function login(p: Page) {
  await p.addInitScript(() => (localStorage.musicSource = "off"));
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
}
async function grid(p: Page) {
  for (const [index, degree] of [
    [0, 90],
    [1, 180],
    [4, 0],
    [5, 180],
    [8, 0],
  ]) {
    const tile = p.locator(".wiring button").nth(index);
    for (let i = 0; i < 4; i++) {
      if (await p.locator(".fieldDone").count()) return;
      const angle = await tile
        .locator("i")
        .first()
        .evaluate((x) => (x as HTMLElement).style.transform);
      if (angle === "rotate(" + degree + "deg)") break;
      await tile.click();
    }
  }
}
test("all field simulations and fortress are playable without changing the case", async ({
  page: p,
}) => {
  await login(p);
  await p.locator(".trainingLaunch").click();
  for (let i = 0; i < 6; i++) {
    await p.locator(".training>div button").nth(i).click();
    if (i === 0) {
      for (let j = 0; j < 3; j++)
        for (let t = 0; t < 4; t++) {
          if (await p.locator(".fieldDone").count()) break;
          const b = p.locator(".tri button").nth(j);
          if ((await b.getAttribute("class"))?.includes("lit")) break;
          await b.click();
        }
    }
    if (i === 1) {
      for (const x of await p.locator(".pads b").allTextContents())
        await p.keyboard.press(String("◆▲✚●".indexOf(x) + 1));
    }
    if (i === 2) {
      for (
        let j = 0;
        j < 110 && !(await p.locator(".fieldDone").count());
        j++
      ) {
        const rect = await p
          .locator(".tracker svg")
          .first()
          .boundingBox({ timeout: 600 })
          .catch(() => null);
        if (rect)
          await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
        await p.waitForTimeout(50);
      }
    }
    if (i === 3) {
      for (const label of await p.locator(".tuner label").all()) {
        const range = label.locator("input");
        await range.focus();
        for (let j = 0; j < 10; j++) {
          if (
            (await p.locator(".fieldDone").count()) ||
            (await label.locator("svg").count())
          )
            break;
          await range.press("ArrowRight");
        }
      }
    }
    if (i === 4) await grid(p);
    if (i === 5) {
      const badge = await p.locator(".cams p b").innerText();
      for (let j = 0; j < 3; j++) {
        await p.locator(".cams>div button").nth(j).click();
        const b = p.locator(".cams section button").filter({ hasText: badge });
        if (await b.count()) {
          await b.click();
          break;
        }
      }
    }
    await expect(p.locator(".fieldDone")).toContainText("Signal secured");
    await p.locator(".fieldDone button").click();
  }
  await p.locator(".training>button").click();
  const mirrored = await p
    .locator(".tile")
    .nth(2)
    .evaluate((el) => (el as HTMLElement).style.top === "100%");
  for (const k of "dwaddsesdwewdseded") {
    await p.keyboard.press(
      mirrored && k === "w" ? "s" : mirrored && k === "s" ? "w" : k,
    );
    if (k === "e") {
      await expect(p.locator(".decode strong")).toHaveCount(4);
      for (const arrow of await p.locator(".decode strong").allTextContents())
        await p.keyboard.press("wdsa"["↑→↓←".indexOf(arrow)]);
    }
  }
  await expect(p.locator(".endCode")).toContainText("UPLINK RESTORED");
  await p.locator(".endCode button").click();
  await p.keyboard.press("Escape");
  await expect(p.locator(".wantedLaunch")).toContainText("0/3");
});
test("live field tool freezes shift, maps the pursuit, and banks evidence", async ({
  page: p,
}) => {
  await login(p);
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.locator(".marker.marked").first().click();
  await p.locator(".fieldPanel button").first().click();
  await grid(p);
  await p.locator(".fieldDone button").click();
  await expect(p.locator(".fieldPanel")).toContainText("Support online");
  await p.keyboard.press("Escape");
  await p.locator(".casePin").click();
  await expect(p.locator(".caseLinks .found")).toHaveCount(1);
});
import { start } from "../src/game";
import { evidence } from "../src/manhunt";
test("a prepared case launches two live sites, with a separate fortress charge and independent teams", async ({
  page: p,
}) => {
  const career = start("Career", undefined, 37);
  for (const clue of ["Camera", "Report", "Relay"])
    evidence(career, career.calls[1], clue);
  career.ops.hacked = true;
  career.ops.hackSettled = true;
  await p.addInitScript((career) => {
    if (sessionStorage.created) return;
    sessionStorage.created = "yes";
    localStorage.setItem(
      "beacon-pending",
      JSON.stringify({
        career,
        run: null,
        version: 1,
        revision: "ops",
        time: Date.now(),
        base: "",
        best: 0,
        owner: "",
      }),
    );
  }, career);
  await login(p);
  await p.locator(".wantedLaunch").click();
  await p.getByText(/Launch raid/).click();
  await p.getByTitle("Blackout · Hideout", { exact: true }).click();
  await p.getByText(/Fortress relay/).click();
  await expect(p.locator(".tile")).toHaveCount(17);
  await p.keyboard.press("Escape");
  await p.keyboard.press("1");
  await p.keyboard.press("2");
  await p.keyboard.press("Enter");
  await p.getByTitle("Blackout · Intercept", { exact: true }).click();
  await expect(p.getByText(/Fortress relay/)).toHaveCount(0);
  await expect(p.locator(".card").first()).toBeDisabled();
  await p.keyboard.press("3");
  await p.keyboard.press("4");
  await p.keyboard.press("Enter");
  await expect(p.locator(".card.Busy")).toHaveCount(4);
});
