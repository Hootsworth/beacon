import { test, expect } from "@playwright/test";

test("radar stays on its axes during rapid changes", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/");
  await page.getByText("Continue as guest").click();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator(".marker").first().click();
  const radar = page.locator(".focus .radar");
  await expect(radar).toBeVisible();
  await page.keyboard.press("2");
  const frames = await radar.evaluate(async (svg) => {
    const samples: number[][] = [];
    for (let n = 0; n < 20; n++) {
      await new Promise(requestAnimationFrame);
      const fill = svg.querySelector<SVGPolygonElement>(
        'polygon[fill="#ffc054bf"]',
      )!;
      if (fill.points.length !== 5 || !fill.getAttribute("stroke"))
        throw Error(
          "Team fill and outline are separate shapes: " +
            getComputedStyle(fill).clipPath,
        );
      samples.push(
        Array.from(fill.points, (p, i) => {
          const x = p.x - 140,
            y = p.y - 118,
            t = i * Math.PI * 0.4;
          if (Math.abs(x * Math.cos(t) + y * Math.sin(t)) > 0.001)
            throw Error("Vertex left its axis");
          return (x * Math.sin(t) - y * Math.cos(t)) / 8.6;
        }),
      );
      if ([2, 4, 6].includes(n))
        window.dispatchEvent(
          new KeyboardEvent("keydown", { key: n === 4 ? "2" : "4" }),
        );
    }
    return samples;
  });
  for (const stats of frames)
    for (const v of stats) {
      expect(v).toBeGreaterThan(-0.001);
      expect(v).toBeLessThan(10.001);
    }
  await expect
    .poll(() =>
      radar.evaluate((svg) =>
        Array.from(
          svg.querySelector<SVGPolygonElement>('polygon[fill="#ffc054bf"]')!
            .points,
          (p) => Math.round(Math.hypot(p.x - 140, p.y - 118) / 8.6),
        ),
      ),
    )
    .toEqual([0, 0, 0, 0, 0]);
});
test("reduced motion draws the selected hero immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:4173/");
  await page.getByText("Continue as guest").click();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator(".marker").first().click();
  await page.locator(".card").nth(1).click();
  const values = await page
    .locator('.focus .radar polygon[fill="#ffc054bf"]')
    .evaluate((el) =>
      Array.from((el as SVGPolygonElement).points, (p) =>
        Math.round(Math.hypot(p.x - 140, p.y - 118) / 8.6),
      ),
    );
  expect(values).toEqual([6, 5, 2, 2, 1]);
});
