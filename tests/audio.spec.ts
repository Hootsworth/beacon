import { test, expect } from "@playwright/test";
test("Beacon map, soundtrack, selection, captions and mute", async ({
  page: p,
  browserName,
}) => {
  const files: string[] = [];
  p.on("response", (r) => {
    if (r.ok()) files.push(new URL(r.url()).pathname);
  });
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await expect.poll(() => files).toContain("/bay.mp3");
  await p.getByRole("button", { name: "Settings", exact: true }).click();
  await p.getByLabel("Music").fill("0.12");
  await p.getByLabel("Subtitles").check();
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await expect(p.locator("header .brand svg.wordmark")).toBeVisible();
  await expect.poll(() => files).toContain("/shift.mp3");
  await p.screenshot({ path: "test-results/" + browserName + "-beacon.png" });
  await p.locator(".marker").first().click();
  await p.keyboard.press("1");
  await expect(p.locator(".caption")).toContainText("Lux");
  await expect.poll(() => files).toContain("/hero0-0.wav");
  await p.keyboard.press("Escape");
  await p.locator('[title="Settings and help"]').click();
  await p.getByLabel("Mute").check();
  await p.keyboard.press("Escape");
  await p.locator(".marker").first().click();
  await p.keyboard.press("2");
  await expect(p.locator(".caption")).toContainText("Rumble");
  expect(files).not.toContain("/hero1-0.wav");
  await p.keyboard.press("Escape");
  await p.reload();
  await p.locator('[title="Settings and help"]').click();
  await expect(p.getByLabel("Music")).toHaveValue("0.12");
  await expect(p.getByLabel("Mute")).toBeChecked();
});
