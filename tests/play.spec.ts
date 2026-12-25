import { test, expect } from "@playwright/test";
test("dispatch and resume", async ({ page: p }, info) => {
  p.on("pageerror", (e) => console.error(e));
  await p.goto("http://127.0.0.1:4173");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await expect(p.locator(".card")).toHaveCount(8);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "test-results/" + info.project.name + "map.png" });
  await p.locator(".marker").first().click();
  await p.keyboard.press("2");
  await p.keyboard.press("4");
  await expect(p.locator(".picked")).toHaveCount(2);
  await p.screenshot({
    path: "test-results/" + info.project.name + "team.png",
    animations: "disabled",
  });
  await p.keyboard.press("Enter");
  await expect(p.locator(".Busy")).toHaveCount(2);
  await p.reload();
  await expect(p.locator(".Busy")).toHaveCount(2);
  await p.locator(".resume").click();
  await p.locator(".speed button").last().click();
  await expect(p.locator(".donePin").first()).toBeVisible();
  await expect(p.locator(".result")).toHaveCount(0);
  await p.locator(".donePin").first().click();
  await expect(p.locator(".result")).toBeVisible();
  await p.getByText("Continue").click();
  await p.locator(".mode").click();
  await p.getByText("Roguelike", { exact: false }).first().click();
  await expect(p.locator(".mode")).toContainText("Roguelike");
});
test("cached offline launch and local recovery", async ({
  page: p,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium");
  await p.goto("http://127.0.0.1:4173");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.locator('[title="Cloud saves"]').click();
  await expect(p.getByText(/Offline play ready/)).toBeVisible();
  await p.keyboard.press("Escape");
  await p.locator(".marker").first().click();
  await p.keyboard.press("2");
  await p.keyboard.press("Enter");
  await expect(p.locator(".Busy")).toHaveCount(1);
  await context.setOffline(true);
  await p.reload();
  await expect(p.locator(".Busy")).toHaveCount(1);
});
test("a second tab cannot write the same career", async ({
  page: p,
  context,
}) => {
  await p.goto("http://127.0.0.1:4173");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await expect(p.locator(".card")).toHaveCount(8);
  const q = await context.newPage();
  await q.goto("http://127.0.0.1:4173");
  await expect(q.getByText(/Already running/)).toBeVisible();
  await q.close();
  await p.getByText("Manage team").click();
  await expect(p.locator(".bench button")).toHaveCount(16);
});
test("full shift with incident expirations and next shift", async ({
  page: p,
}) => {
  await p.goto("http://127.0.0.1:4173");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.clock.install();
  await p.locator(".speed button").last().click();
  await p.locator(".go").click();
  for (let i = 0; i < 50; i++) {
    await p.clock.runFor(1000);
    const next = p.getByText("Next shift");
    if (await next.isVisible()) break;
    if (await p.locator(".result").isVisible())
      await p.keyboard.press("Escape");
  }
  await p.getByText("Next shift").click();
  await expect(p.locator(".shift")).toContainText("Shift 02");
});
test("preview, drag, reinforce and replay a completed call", async ({
  page: p,
}, info) => {
  await p.goto("http://127.0.0.1:4173");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  const marker = p.locator(".marker").first();
  await marker.click();
  await p.locator(".card").nth(2).hover();
  await expect(p.locator(".ghost")).toHaveCount(1);
  await expect(p.locator(".picked")).toHaveCount(0);
  await p.keyboard.press("Escape");
  await p.locator(".card").nth(1).dragTo(marker);
  await expect(p.locator(".Busy")).toHaveCount(1);
  await marker.click();
  await p.locator(".card").nth(3).click();
  await p.getByRole("button", { name: "Reinforce", exact: true }).click();
  await expect(p.locator(".Busy")).toHaveCount(2);
  await p.locator(".speed button").last().click();
  await expect(p.locator(".donePin").first()).toBeVisible();
  await expect(p.locator(".result")).toHaveCount(0);
  await p.locator(".donePin").first().click();
  await expect(p.locator(".ball")).toBeVisible();
  await p.locator(".skip").click();
  const landing = await p.locator(".ball").getAttribute("transform");
  await p.screenshot({
    path: "test-results/" + info.project.name + "-ball.png",
  });
  await p.keyboard.press("Escape");
  await p.locator('[title="Call log"]').click();
  await p
    .locator(".dialog .caseSlip")
    .filter({ hasText: "Dock fire" })
    .first()
    .click();
  await p.locator(".skip").click();
  await expect(p.locator(".ball")).toHaveAttribute("transform", landing!);
});
