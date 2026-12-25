import { test, expect } from "@playwright/test";
test("linked briefing, commands and moving target dispatch", async ({
  page: p,
  browserName,
}) => {
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.getByTitle("Dock fire", { exact: true }).click();
  await p.locator(".commandBox button").first().click();
  await expect(p.locator(".commandBox")).toContainText("1/2");
  await p.locator(".chainText button").click();
  await expect(p.locator(".chainText")).toContainText("Dock fire");
  await p.keyboard.press("Escape");
  await p.getByTitle("Skyline pursuit", { exact: true }).click();
  await expect(p.locator(".windows")).toHaveCount(0);
  await p.keyboard.press("1");
  await expect(p.locator(".routeCard")).toContainText("ETA");
  await p.screenshot({ path: "test-results/" + browserName + "-courier.png" });
  await p.keyboard.press("Enter");
  await p.reload();
  await expect(p.locator(".opsBar")).toHaveCount(0);
  await p.getByTitle("Dock fire", { exact: true }).click();
  await expect(p.locator(".commandBox")).toContainText("1/2");
  await p.keyboard.press("Escape");
  const courier = p.locator(".marker").filter({ hasText: "Courier" });
  await expect(courier).toBeVisible();
  await expect(courier).not.toContainText("· A");
  await expect(courier).not.toContainText("· B");
});
