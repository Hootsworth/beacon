import { test, expect } from "vitest";
import {
  start,
  tick,
  send,
  stats,
  reinforce,
  readyIn,
  chemistry,
  treat,
  scout,
  trustSeconds,
  spawn,
  upgrade,
} from "./game";
import { inside, landing, trajectory } from "./ball";
test("bounce stays within the scale and its final position settles the report", () => {
  for (let seed = 0; seed < 90; seed++) {
    const team = [2, 4, 1, 7, 2],
      goal = [7, 3, 8, 6, 1];
    const hit = !!(seed % 2),
      end = landing(team, goal, hit, seed);
    expect(inside(end, team)).toBe(hit);
    expect(inside(end, goal)).toBe(true);
    expect(
      trajectory(end, seed).every((p) => inside(p, [10, 10, 10, 10, 10])),
    ).toBe(true);
  }
});
test("reinforces an escalation only once and earns chemistry on success", () => {
  const g = start("Career", undefined, 42);
  g.state = "Live";
  const c = g.calls[0];
  send(g, 1, [1]);
  while (c.phase === "Outbound") tick(g);
  expect(c.complication).toBeTruthy();
  g.heroes[2].stats.fill(10);
  expect(reinforce(g, c, 2)).toBe(true);
  expect(reinforce(g, c, 4)).toBe(false);
  expect(readyIn(g, 2)).toBeGreaterThan(c.left);
  while (!g.results.length) tick(g);
  expect(g.results[0].ok).toBe(true);
  expect(chemistry(g, 1, 2)).toBe(2);
  expect(g.trust[c.site]).toBe(56);
  expect(g.heroes[1].wins).toBe(1);
  expect(g.state).toBe("Live");
});
test("injury temporarily reduces stats and medical kit restores them", () => {
  const g = start("Career");
  const h = g.heroes[1];
  h.injury = 55;
  h.rest = 4;
  expect(stats(g, [1])[0]).toBe(5);
  expect(treat(g, 1)).toBe(true);
  expect(h.rest).toBe(0);
  expect(stats(g, [1])[0]).toBe(6);
  expect(treat(g, 1)).toBe(false);
  expect(g.kits).toBe(1);
  h.injury = 0.04;
  g.state = "Live";
  tick(g);
  expect(h.injury).toBe(0);
});
test("weather cycles, grounds flight, disables scouts and reduces vigor", () => {
  const g = start("Career");
  g.heroes[7].wins = 1;
  g.heroes[0].wins = 1;
  g.state = "Live";
  const clear = structuredClone(g);
  send(clear, 1, [7]);
  expect(clear.calls[0].route.length).toBe(2);
  g.clock = 39.95;
  tick(g);
  expect(g.weather).toBe(1);
  send(g, 1, [7]);
  expect(g.calls[0].total).toBeGreaterThan(clear.calls[0].total);
  expect(g.calls[0].route.length).toBe(5);
  g.clock = 79.95;
  tick(g);
  expect(scout(g, [0])).toBe(false);
  g.clock = 119.95;
  tick(g);
  expect(stats(g, [1])[1]).toBe(4);
});
test("old saves get defaults and trust changes a new deadline", () => {
  const g = start("Career");
  const old = JSON.parse(JSON.stringify(g));
  delete old.trust;
  delete old.bonds;
  delete old.weather;
  delete old.kits;
  expect(upgrade(old)).toEqual(g);
  g.trust[3] = 80;
  spawn(g, 3, 0);
  expect(trustSeconds(g, 3)).toBe(3);
  expect(g.calls[3].left).toBeCloseTo(g.calls[0].left + 3);
});
