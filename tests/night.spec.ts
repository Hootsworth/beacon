import { test, expect } from "@playwright/test";
import { chasePath } from "../src/crossed";
import { sites, start, send, reinforce } from "../src/game";
test("busy storm, lighting lock and radio controls", async ({
  page: p,
  browserName,
}) => {
  await p.setViewportSize({ width: 1920, height: 1080 });
  const career = start("Career", undefined, 42);
  career.state = "Live";
  career.weather = 1;
  career.clock = 106;
  const courier = career.calls[1];
  courier.chase = chasePath(sites[courier.site], career.clock, courier.left);
  career.next = 119;
  send(career, 1, [0, 1]);
  reinforce(career, career.calls[0], 2);
  send(career, 2, [3, 4]);
  send(career, 3, [5, 6]);
  await p.addInitScript((career) => {
    if (sessionStorage.created) return;
    sessionStorage.created = "1";
    localStorage.setItem(
      "beacon-pending",
      JSON.stringify({
        career,
        run: null,
        version: 1,
        revision: "busy",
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
  await p.locator('[title="Settings and help"]').click();
  for (const name of ["Mute", "Subtitles", "Lock palette"])
    await p.getByLabel(name).check();
  await p.getByText("Radio check").click();
  await expect(p.locator(".caption")).toContainText("Beacon online");
  await p.keyboard.press("Escape");
  await p.locator(".resume").click();
  await expect(p.locator(".Busy")).toHaveCount(7);
  const fps = await p.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let start = performance.now(),
          n = 0;
        function run(t: number) {
          n++;
          if (t - start > 2500) resolve((1000 * n) / (t - start));
          else requestAnimationFrame(run);
        }
        requestAnimationFrame(run);
      }),
  );
  console.log(browserName, "night fps", Math.round(fps));
  await p.screenshot({ path: "test-results/" + browserName + "night.png" });
  await p.reload();
  await p.locator('[title="Settings and help"]').click();
  for (const name of ["Mute", "Subtitles", "Lock palette"])
    await expect(p.getByLabel(name)).toBeChecked();
});
