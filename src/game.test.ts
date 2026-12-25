import { test, expect } from "vitest";
import {
  advance,
  coverage,
  start,
  tick,
  send,
  setup,
  decide,
  spawn,
  stats,
  slots,
  type Game,
} from "./game";
function steps(g: Game, n: number) {
  for (let i = 0; i < n; i++) tick(g);
}
test("duplicate dispatch, overlapping assignment, deterministic recovery", () => {
  const g = start("Career", undefined, 42);
  g.state = "Live";
  expect(send(g, 1, [0, 0])).toBe(false);
  expect(send(g, 1, [1, 3])).toBe(true);
  expect(send(g, 1, [2])).toBe(false);
  expect(send(g, 2, [3])).toBe(false);
  steps(g, 20);
  const copy = JSON.parse(JSON.stringify(g));
  steps(g, 580);
  steps(copy, 580);
  expect(copy).toEqual(g);
  expect(g.log.length).toBe(1);
  expect(g.calls.some((c) => c.team.includes(3))).toBe(false);
});
test("coverage handles crossing outlines and caps", () => {
  expect(coverage([2, 2, 2, 2, 2], [4, 4, 4, 4, 4])).toBe(0.25);
  expect(coverage([8, 8, 8, 8, 8], [4, 4, 4, 4, 4])).toBe(1);
  const a = [1, 9, 1, 9, 5],
    b = [9, 1, 9, 1, 5];
  expect(coverage(a, b)).toBeCloseTo(coverage(b, a));
  expect(stats(start("Career"), [0, 1, 2, 3, 4, 5, 6, 7])).toEqual([
    10, 10, 10, 10, 10,
  ]);
});
test("season rollover preserves agency progress, no double advance", () => {
  const g = start("Career");
  g.money = 1234;
  g.rankXP = 8;
  g.heroes[0].level = 2;
  for (let i = 1; i <= 15; i++) {
    g.state = "Live";
    steps(g, 4000);
    expect(g.state).toBe("Break");
    advance(g);
    advance(g);
  }
  expect([g.season, g.day, g.money, g.rankXP, g.heroes[0].level]).toEqual([
    2, 1, 1234, 8, 2,
  ]);
});
test("Endless is an isolated copy and ends at zero", () => {
  const g = start("Career"),
    before = structuredClone(g),
    e = start("Endless", g);
  e.heroes[2].level++;
  e.state = "Live";
  steps(e, 9000);
  expect(e.state).toBe("Lost");
  expect(e.rep).toBe(0);
  expect(g).toEqual(before);
});
function final() {
  const g = start("Roguelike", undefined, 23);
  g.day = 7;
  setup(g);
  g.state = "Live";
  g.heroes.forEach((h) => h.stats.fill(10));
  return g;
}
test("missing primary and fallback ends run before reputation hits zero", () => {
  const g = final();
  steps(g, 1300);
  expect(g.state).toBe("Lost");
  expect(g.rep).toBeGreaterThan(0);
});
test.each([true, false])("protect all sites with recovery %s", (fallback) => {
  const g = final();
  for (let i = 0; i < 3000 && g.state === "Live"; i++) {
    for (const c of g.calls) {
      if (c.phase === "Decision") decide(g, c, 4);
      if (c.phase === "Open" && (!fallback || c.id !== 4)) {
        const free = g.line.filter(
          (h) =>
            g.heroes[h].rest === 0 && !g.calls.some((a) => a.team.includes(h)),
        );
        if (free.length) send(g, c.id, [free[0]]);
      }
    }
    tick(g);
  }
  expect(g.saved).toBe(3);
  expect(g.state).toBe("Won");
  expect(g.missed).toBe(fallback ? 1 : 0);
});
test("random boosts are restricted to offered choices", () => {
  const g = start("Roguelike");
  g.state = "Break";
  g.choices = [0, 2, 3];
  advance(g, 1);
  expect(g.day).toBe(1);
  advance(g, 3);
  expect(g.boost).toEqual([3]);
});
test("every hero can reveal a power and unlock training", () => {
  for (let i = 0; i < 16; i++) {
    const g = start("Career");
    g.state = "Live";
    g.line = [i];
    g.heroes[i].stats.fill(10);
    expect(send(g, 1, [i])).toBe(true);
    steps(g, 520);
    expect(g.results[0].revealed).toEqual([i]);
    expect(g.heroes[i].wins).toBe(1);
  }
});
test("all emergency follow-ups address the site that failed", () => {
  const g = final();
  steps(g, 1060);
  expect(
    g.calls.filter((c) => c.rescue).map((c) => [c.type, c.critical]),
  ).toEqual([
    [15, "Hospital"],
    [16, "Transit hub"],
    [17, "Water supply"],
  ]);
});
