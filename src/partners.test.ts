import { expect, test } from "vitest";
import {
  start,
  send,
  tick,
  restTime,
  setup,
  upgrade,
  chance,
  chemistry,
  synergy,
  deployment,
  type Call,
  type Game,
} from "./game";
import { partner, medals, mastery, travelFactor } from "./partners";
function live() {
  const g = start("Career", undefined, 12);
  g.state = "Live";
  g.heroes.forEach((h) => h.stats.fill(10));
  return g;
}
function win(g: Game, c: Call) {
  c.phase = "Working";
  c.left = 0;
  tick(g);
  expect(g.log[0].ok).toBe(true);
}
test("fifth joint win unlocks once, counts existing bonds, and normal dispatch preserves technique", () => {
  const g = live();
  g.bonds["0-7"] = 4;
  const a = g.calls[0];
  expect(send(g, a.id, [7, 0], true)).toBe(false);
  expect(send(g, a.id, [0, 7])).toBe(true);
  win(g, a);
  expect(g.log[0].earned).toContain("Lux + Jet · Skywatch unlocked");
  const r: Game = JSON.parse(JSON.stringify(g));
  upgrade(r);
  expect(partner(r, [7, 0])).toMatchObject({ wins: 5, used: false });
  setup(r);
  r.state = "Live";
  expect(send(r, r.calls[0].id, [7, 0], true)).toBe(true);
  expect(r.calls[2].mapped).toBe(true);
  const restored = JSON.parse(JSON.stringify(r));
  upgrade(restored);
  expect(partner(restored, [0, 7])?.used).toBe(true);
  setup(restored);
  expect(partner(restored, [0, 7])?.used).toBe(false);
});
test("Skywatch cannot consume a power without a second site", () => {
  const g = live();
  g.bonds["0-7"] = 5;
  g.calls.length = 1;
  expect(send(g, g.calls[0].id, [0, 7], true)).toBe(false);
  expect(g.spentPairs).toEqual([]);
});
test("Guardian protects a crew and removes an injury", () => {
  const g = live();
  g.bonds["3-4"] = 5;
  g.heroes[3].injury = 50;
  const c = g.calls[0];
  expect(send(g, c.id, [3, 4], true)).toBe(true);
  win(g, c);
  expect(g.heroes[3].injury).toBe(0);
  expect(c.move).toBe("guard");
});
test("supply kit awarded once and shared wins are isolated from Career", () => {
  const g = live();
  g.bonds["1-3"] = 5;
  const e = start("Endless", g);
  e.state = "Live";
  const c = e.calls[0];
  expect(send(e, c.id, [1, 3], true)).toBe(true);
  win(e, c);
  tick(e);
  expect(e.kits).toBe(3);
  expect(g.kits).toBe(2);
  expect(g.bonds["1-3"]).toBe(5);
  expect(g.heroes[1].feats).toBeUndefined();
});
test("Second wind trades the chemistry bonus for shorter recovery", () => {
  const g = live();
  g.bonds["1-5"] = 5;
  const c = g.calls[0];
  g.heroes.forEach((h) => h.stats.fill(1));
  const normal = chance(g, c, [1, 5]);
  expect(send(g, c.id, [1, 5], true)).toBe(true);
  expect(c.odds).toBe(normal - 10);
  expect(restTime(g, c, 1)).toBe(5);
});
test("multiple feats unlock individual rewards, gold and travel tradeoffs", () => {
  const g = live(),
    c = g.calls[0],
    h = g.heroes[0];
  h.feats = [2, 2, 3];
  c.scan = 2;
  send(g, c.id, [0]);
  win(g, c);
  expect(medals(h)).toBe(3);
  expect(h.variant).toBe(true);
  expect(g.log[0].earned?.join()).toMatch(/Recovery stance.*Gold portrait/);
  const base = deployment(g, g.calls[2], [1]).eta;
  g.heroes[1].pace = 1;
  expect(deployment(g, g.calls[2], [1]).eta).toBeCloseTo(base * 0.85);
  expect(restTime(g, c, 1)).toBe(13);
});
test("Slipstream requires three late interceptions and a partner", () => {
  const g = live(),
    jet = g.heroes[7],
    c = g.calls[1];
  c.margin = 4;
  mastery(jet, c, [2, 2, 2, 2, 2]);
  expect(jet.feats?.[0]).toBe(0);
  c.margin = 2;
  for (let i = 0; i < 3; i++) mastery(jet, c, [2, 2, 2, 2, 2]);
  expect(travelFactor(g, [7])).toBe(1);
  expect(travelFactor(g, [7, 1])).toBe(0.85);
});
test("rival pairs start at -5% chemistry and resolve after 3 clutch saves", () => {
  const g = live();
  expect(chemistry(g, 0, 1)).toBe(-5);
  expect(synergy(g, [0, 1])).toBe(-5);
  expect(partner(g, [0, 1])?.unlocked).toBe(false);
  g.rivalries["0-1"] = 2;
  const c = g.calls[0]; // linked call -> clutch
  expect(send(g, c.id, [0, 1], true)).toBe(false);
  expect(send(g, c.id, [0, 1])).toBe(true);
  win(g, c);
  expect(g.rivalries["0-1"]).toBe(3);
  expect(g.log[0].rivalryResolved).toBe("0-1");
  expect(g.log[0].earned?.join()).toMatch(/Rivalry resolved.*Flashpoint/);
  expect(chemistry(g, 0, 1)).toBeGreaterThanOrEqual(8);
  expect(partner(g, [0, 1])).toMatchObject({
    move: "flashpoint",
    unlocked: true,
    used: false,
  });
});
test("Flashpoint maps nearest call and adds +15% odds even solo site", () => {
  const g = live();
  g.rivalries["0-1"] = 3;
  g.heroes.forEach((h) => h.stats.fill(2));
  const c = g.calls[0];
  const base = chance(g, c, [0, 1]) - chemistry(g, 0, 1);
  expect(send(g, c.id, [0, 1], true)).toBe(true);
  expect(c.move).toBe("flashpoint");
  expect(c.odds).toBe(Math.min(100, base + 15));
  expect(g.calls[2].mapped).toBe(true);
});
test("Interceptor cuts travel by 20% and rest by 7s", () => {
  const g = live();
  g.rivalries["6-7"] = 3;
  const c = g.calls[0];
  const normalEta = deployment(g, c, [6, 7]).eta;
  expect(send(g, c.id, [6, 7], true)).toBe(true);
  expect(c.total).toBeCloseTo(normalEta * 0.8);
  expect(restTime(g, c, 6)).toBe(3);
});
test("Controlled Burn heals injury and grants +1 med kit on success", () => {
  const g = live();
  g.line = [10, 15, 0, 1, 2, 3, 4, 5];
  g.owned = g.line.slice();
  g.rivalries["10-15"] = 3;
  g.heroes[10].injury = 45;
  const kitsBefore = g.kits;
  const c = g.calls[0];
  expect(send(g, c.id, [10, 15], true)).toBe(true);
  win(g, c);
  expect(g.heroes[10].injury).toBe(0);
  expect(g.kits).toBe(kitsBefore + 1);
});
