import { test, expect } from "vitest";
import {
  start,
  setup,
  tick,
  send,
  command,
  target,
  deployment,
  restTime,
  brief,
  upgrade,
  type Game,
  type Call,
} from "./game";
import { chains, at, movingPoint } from "./crossed";
function live(day = 1) {
  const g = start("Career", undefined, 42);
  g.day = day;
  setup(g);
  g.state = "Live";
  g.heroes.forEach((h) => h.stats.fill(10));
  return g;
}
function finish(g: Game, c: Call) {
  c.phase = "Working";
  c.left = 0.01;
  tick(g);
  expect(g.log[0].ok).toBe(true);
}
for (const [k, chain] of chains.entries()) {
  for (const j of [0, 1])
    test(chain.name + " first site " + j, () => {
      const g = live(k + 1),
        first = g.calls[j * 2],
        second = g.calls[2 - j * 2];
      expect(send(g, first.id, [0])).toBe(true);
      second.left = 0.2;
      finish(g, first);
      expect(brief(second)).toEqual(chain.changes[j]);
      expect(second.left).toBeGreaterThan(8);
      const restored: Game = JSON.parse(JSON.stringify(g));
      upgrade(restored);
      const next = restored.calls.find((c) => c.id === second.id)!;
      expect(send(restored, next.id, [1])).toBe(true);
      finish(restored, next);
      expect(restored.results.length).toBe(2);
      expect(restored.ops.shortcut).toBe(true);
      expect(restored.ops.outcomes.map((o) => o.ok)).toEqual([true, true]);
      expect(restored.calls.filter((c) => c.special === "Bonus")).toHaveLength(
        1,
      );
    });
}
test("split teams lock objectives", () => {
  const g = live(2),
    [a, , b] = g.calls,
    goal = target(g, b);
  send(g, a.id, [0]);
  send(g, b.id, [1]);
  finish(g, a);
  expect(target(g, b)).toEqual(goal);
  expect(brief(b)[0]).toBe("Hospital blackout");
  finish(g, b);
  expect(g.ops.shortcut).toBe(true);
});
test("returning teammates can split once and pay individual recovery", () => {
  const g = live(),
    [a, b, c] = g.calls;
  send(g, a.id, [0, 1]);
  finish(g, a);
  tick(g);
  const origin = at(a);
  expect(send(g, c.id, [0, 2])).toBe(false);
  expect(send(g, c.id, [0])).toBe(true);
  expect(c.route[0]).toEqual(origin);
  expect(a.team).toEqual([1]);
  finish(g, c);
  expect(send(g, b.id, [0])).toBe(false);
  expect(restTime(g, c, 0)).toBe(15);
});
test("threat carries until a heist is stopped", () => {
  const g = live();
  for (let i = 0; i < 2; i++) {
    const [a, , b] = g.calls;
    a.left = 0.01;
    tick(g);
    b.left = 0.01;
    tick(g);
    const follow = g.calls.filter((c) => c.special);
    expect(follow).toHaveLength(1);
    expect(follow[0].special).toBe(i ? "Heist" : "Recovery");
    if (!i) {
      setup(g);
      g.state = "Live";
      expect(g.ops.threat).toBe(2);
    } else {
      send(g, follow[0].id, [1]);
      finish(g, follow[0]);
      expect(g.ops.threat).toBe(0);
    }
  }
});
test("commands, moving target continuity and intercept survive save", () => {
  const g = live(),
    c = g.calls[1],
    m = c.chase!;
  const startPos = movingPoint(m, g.clock);
  for (let i = 0; i < 40; i++) tick(g);
  const p = movingPoint(m, g.clock);
  expect(p).not.toEqual(startPos);
  const endBefore = m.end,
    eta = deployment(g, c, [1]).eta;
  expect(command(g, c, "scan")).toBe(true);
  expect(command(g, c, "scan")).toBe(false);
  expect(command(g, c, "close")).toBe(true);
  expect(movingPoint(m, g.clock)[0]).toBeCloseTo(p[0], 6);
  expect(movingPoint(m, g.clock)[1]).toBeCloseTo(p[1], 6);
  expect(m.end).toBeCloseTo(endBefore + 6);
  expect(g.ops.charges).toBe(0);
  expect(command(g, g.calls[0], "close")).toBe(false);
  expect(deployment(g, g.calls[0], [1]).delayed).toBe(false);
  expect(eta).toBeGreaterThan(0);
  const plan = deployment(g, c, [1]);
  expect(send(g, c.id, [1])).toBe(true);
  expect(c.chase?.spot).toEqual(plan.spot);
  expect(c.left).toBeCloseTo(plan.eta);
  const r: Game = JSON.parse(JSON.stringify(g));
  upgrade(r);
  expect(r.ops.charges).toBe(0);
  expect(r.calls[1].chase?.spot).toEqual(plan.spot);
  while (r.calls[1].phase === "Outbound") tick(r);
  expect(r.calls[1].phase).toBe("Working");
});
test("closure adds three seconds to a ground response", () => {
  const g = live(),
    c = g.calls[0],
    eta = deployment(g, c, [0]).eta;
  command(g, c, "close");
  expect(deployment(g, c, [0]).eta).toBeCloseTo(eta + 3);
});
test("legacy chase save with windows migrates via upgrade", () => {
  const g = live(),
    c = g.calls[1];
  const raw = JSON.parse(JSON.stringify(g));
  raw.calls[1].chase = {
    path: c.chase!.path,
    start: 0,
    windows: [12, 30],
    pick: 1,
    redirected: false,
  };
  upgrade(raw);
  expect(raw.calls[1].chase.end).toBe(30);
  expect(movingPoint(raw.calls[1].chase, 15)).toEqual(
    movingPoint({ ...raw.calls[1].chase, resume: undefined }, 15),
  );
});

test("an expired pursuit leaves its report where the target escaped", () => {
  const g = live();
  const target = g.calls[1];
  const end = movingPoint(target.chase!, target.chase!.end);
  g.clock = target.chase!.end - 0.05;
  target.left = 0.05;
  tick(g);
  expect(g.log.find((r) => r.id === target.id)?.pos).toEqual(end);
});
