import { expect, test } from "vitest";
import { signal, input, sequence, pursue } from "./relay";
import { start, send, tick, incidents, finishHack, setup } from "./game";
import { variant } from "./pressure";
import { movingPoint } from "./crossed";
import { inside } from "./ball";

test("a bridge requires its entire code and three mistakes end an attempt", () => {
  let s = signal();
  for (const d of [1, 1, 2]) s = input(s, d, 73);
  expect(s.at).toBe(4);
  s = input(s, -1, 73);
  const seq = sequence(73, 4);
  let repaired = s;
  for (const d of seq) repaired = input(repaired, d, 73);
  expect(input(repaired, 2, 73).at).toBe(5);
  expect(pursue(repaired, 1)).toBe(4);
  for (let i = 0; i < 3; i++) s = input(s, (seq[0] + 1) % 4, 73);
  expect(input(s, seq[0], 73)).toEqual(s);
  expect(
    input({ ...signal(), at: 10, built: [4, 10], data: [3, 6, 9] }, 1, 73).at,
  ).toBe(10);
});
test("uplink cannot duplicate bonuses or move the chase backwards", () => {
  const g = start("Career", undefined, 31),
    c = g.calls[1],
    left = c.left;
  g.clock = 7;
  const pos = movingPoint(c.chase!, 7);
  g.ops.hacked = true;
  finishHack(g, c, true);
  finishHack(g, c, true);
  expect(c.left).toBe(left + 12);
  expect(movingPoint(c.chase!, 7)).toEqual(pos);
  expect(c.mapped).toBe(true);
});
test("incident library has distinct titles, two tasks and five goals", () => {
  const titles = new Set(incidents.map((x) => x[0]));
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 7; j++) {
      const { brief } = variant(i, j, incidents[i][3]);
      expect(brief[3]).toMatch(/^[1-9]{5}$/);
      expect(brief[2].split("|")).toHaveLength(2);
      titles.add(brief[0]);
    }
  expect(titles.size).toBeGreaterThanOrEqual(100);
});
test("recorded substitute was free at dispatch and covers the original miss", () => {
  const g = start("Career", undefined, 123);
  g.state = "Live";
  g.heroes[0].stats.fill(1);
  g.heroes[1].stats.fill(10);
  const c = g.calls[0];
  expect(send(g, c.id, [0])).toBe(true);
  c.phase = "Working";
  c.left = 0.01;
  g.seed = 1500;
  tick(g);
  const r = g.log[0];
  expect(r.ok).toBe(false);
  expect(r.comparison?.to).toBe(1);
  expect(inside(r.ball!, r.comparison!.shape)).toBe(true);
  expect(r.trace?.length).toBeGreaterThan(1);
  expect(g.agency.shift.reports[0].time).toBe(0.05);
});
test("a lost primary accelerates open critical deadlines", () => {
  const g = start("Roguelike", undefined, 1);
  g.day = 7;
  setup(g);
  g.state = "Live";
  const [a, b] = g.calls;
  const left = b.left;
  a.left = 0.01;
  tick(g);
  expect(b.left).toBeCloseTo(left - 4.05);
  expect(g.calls.some((c) => c.rescue)).toBe(true);
});
