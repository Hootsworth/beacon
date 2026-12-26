import { test, expect } from "@playwright/test";
test("Beacon map, Dispatch Radio, selection, captions and mute", async ({
  page: p,
  browserName,
}) => {
  const files: string[] = [];

  p.on("response", (r) => {
    if (r.ok() && r.url().startsWith("http://127.0.0.1:4173"))
      files.push(new URL(r.url()).pathname);
  });
  // Keep the station deterministic even when WebKit bypasses network routing.
  await p.addInitScript(() => {
    const nativeFetch = window.fetch.bind(window);
    const requests: string[] = [];
    Object.assign(window, { itunesRequests: requests });
    window.fetch = async (input, init) => {
      const url = input instanceof Request ? input.url : String(input);
      if (!url.startsWith("https://itunes.apple.com/"))
        return nativeFetch(input, init);
      requests.push(url);
      return Response.json({
        resultCount: 2,
        results: [
          {
            trackId: 1640300200,
            trackName: "Radio",
            artistName: "Bershy",
            previewUrl: "http://127.0.0.1:4173/cue0.wav",
          },
          {
            trackId: 1533848809,
            trackName: "Kissing Someone Else",
            artistName: "Caroline Kingsbury",
            previewUrl: "http://127.0.0.1:4173/cue1.wav",
          },
        ],
      });
    };
  });
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await expect
    .poll(() => p.evaluate(() => (window as any).itunesRequests[0]))
    .toContain("https://itunes.apple.com/lookup?id=");
  await expect(p.locator(".radioBar.radio-hub")).toContainText(
    "Dispatch Radio",
  );
  const firstTrack = await p
    .locator(".radioBar.radio-hub strong")
    .textContent();
  await p.getByRole("button", { name: "Next track" }).first().click();
  await expect(p.locator(".radioBar.radio-hub strong")).not.toHaveText(
    firstTrack!,
  );
  await p.getByRole("button", { name: "Settings", exact: true }).click();
  await p.getByRole("slider", { name: "Music" }).fill("0.12");
  await p.getByLabel("Subtitles").check();
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await expect(p.locator("header .brand svg.wordmark")).toBeVisible();
  await expect(p.locator("header .radioBar.radio-header")).toBeVisible();
  await expect(p.locator(".map .radioBar")).toHaveCount(0);
  expect(files).not.toContain("/bay.mp3");
  expect(files).not.toContain("/shift.mp3");
  await p.screenshot({ path: "test-results/" + browserName + "-beacon.png" });
  await p.locator(".marker").first().click();
  await p.keyboard.press("1");
  await expect(p.locator(".caption")).toContainText("Lux");
  await expect.poll(() => files).toContain("/hero0-0.wav");
  await p.keyboard.press("Escape");
  await p.locator('[title="Settings and help"]').click();
  await p.getByRole("button", { name: "Game music" }).click();
  await expect.poll(() => files).toContain("/shift.mp3");
  await p.getByRole("button", { name: "Music off", exact: true }).click();
  await expect(
    p.getByRole("button", { name: "Music off", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await p.getByRole("button", { name: "Dispatch Radio", exact: true }).click();
  await p.getByLabel("Mute").check();
  await p.keyboard.press("Escape");
  await p.locator(".marker").first().click();
  await p.keyboard.press("2");
  await expect(p.locator(".caption")).toContainText("Rumble");
  expect(files).not.toContain("/hero1-0.wav");
  await p.keyboard.press("Escape");
  await p.reload();
  await p.locator('[title="Settings and help"]').click();
  await expect(p.getByRole("slider", { name: "Music" })).toHaveValue("0.12");
  await expect(p.getByLabel("Mute")).toBeChecked();
});

test("rapid hero picks silence the previous speaker immediately", async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    const Native = window.Audio;
    const clips: HTMLAudioElement[] = [];
    Object.assign(window, {
      clips,
      Audio: class extends Native {
        constructor(src?: string) {
          super(src);
          if (src?.includes("hero")) clips.push(this);
        }
      },
    });
  });
  await p.goto("http://127.0.0.1:4173/");
  await p.getByText("Continue as guest").click();
  await p.getByRole("button", { name: "Career", exact: true }).click();
  await p.getByTitle("Dock fire", { exact: true }).click();
  for (const key of ["5", "6", "4", "3"]) await p.keyboard.press(key);
  const active = () =>
    p.evaluate(() =>
      (window as any).clips
        .filter((a: HTMLAudioElement) => !a.paused)
        .map((a: HTMLAudioElement) => new URL(a.src).pathname),
    );
  await expect.poll(active).toEqual(["/hero2-0.wav"]);
  await p.keyboard.press("3");
  await expect.poll(active).toEqual([]);
  await p.keyboard.press("2");
  await p.keyboard.press("Enter");
  await expect.poll(active).toEqual(["/hero1-0.wav"]);
  await expect(p.locator(".card.Busy")).not.toHaveCount(0);
});
