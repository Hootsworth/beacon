import { test, expect } from "vitest";
import {
  start,
  send,
  tick,
  advance,
  upgrade,
  stats,
  reinforce,
  scout,
  readyIn,
  setup,
} from "./game";
import { train, buy, leaders } from "./agency";
test("existing training becomes a first node, then scouts see through fog", () => {
  const old = JSON.parse(JSON.stringify(start("Career")));
  delete old.agency;
  delete old.heroes[0].tier;
  old.heroes[0].train = 1;
  old.heroes[0].wins = 3;
  const g = upgrade(old),
    h = g.heroes[0];
  expect(h.tier).toBe(1);
  g.weather = 2;
  expect(scout(g, [0])).toBe(false);
  expect(train(h, 2)).toBe(false);
  expect(train(h, 1)).toBe(true);
  expect(scout(g, [0])).toBe(true);
  expect(train(h, 1)).toBe(false);
  expect(upgrade(g).heroes[0].tier).toBe(2);
});
test("reinforcement, harness and every build have consistent previews", () => {
  for (let id = 0; id < 16; id++)
    for (let path = 1; path <= 2; path++)
      for (let gear = 0; gear <= 6; gear++) {
        const g = start("Career", undefined, 42),
          c = g.calls[0],
          h = g.heroes[id];
        g.line = [id, id ^ 1];
        h.wins = 6;
        h.gear = gear;
        for (let k = 0; k < 3; k++) expect(train(h, path)).toBe(true);
        g.state = "Live";
        send(g, c.id, [id]);
        const preview = stats(g, [id, id ^ 1], c);
        expect(reinforce(g, c, id ^ 1)).toBe(true);
        expect(stats(g, c.team, c)).toEqual(preview);
        if (gear === 1)
          expect(readyIn(g, id) - readyIn(g, id ^ 1)).toBeCloseTo(3);
        while (!g.results.length) tick(g);
        expect(g.results[0].team).toEqual(preview);
      }
});
test("recovery report credits one rescue, assist and unlock despite reload", () => {
  const g = start("Career", undefined, 42);
  g.state = "Live";
  send(g, 1, [1]);
  while (g.calls[0].phase === "Outbound") tick(g);
  g.heroes[2].stats.fill(10);
  reinforce(g, g.calls[0], 2);
  while (!g.results.length) tick(g);
  const copy = upgrade(JSON.parse(JSON.stringify(g)));
  tick(copy);
  const s = copy.agency.shift;
  expect([
    s.pay,
    s.rows[2].assists,
    s.rows[1].wins,
    s.rows[1].xp,
    copy.agency.recovered,
  ]).toEqual([100, 1, 1, 1, 1]);
  expect(s.rows[2].away).toBeGreaterThan(0);
  expect(leaders(copy)[0]).toBe(2);
  expect(s.reports).toEqual(g.results);
});
test("rooms, recruitment progress and cosmetics survive season changes while counters reset", () => {
  const g = start("Career");
  g.day = 15;
  g.money = 2000;
  g.state = "Break";
  g.agency.rescued = 29;
  g.agency.chain[0] = 1;
  expect(buy(g, 0)).toBe(true);
  expect(buy(g, 1)).toBe(true);
  expect(buy(g, 2)).toBe(true);
  expect(buy(g, 2)).toBe(false);
  setup(g);
  g.heroes[0].stats.fill(10);
  g.state = "Live";
  send(g, g.calls[0].id, [0]);
  while (!g.results.length) tick(g);
  expect(g.agency.earned).toContain(2);
  g.state = "Break";
  advance(g);
  const copy = upgrade(JSON.parse(JSON.stringify(g)));
  expect([
    copy.kits,
    copy.agency.drills,
    copy.agency.rooms[2],
    copy.agency.rescued,
    copy.money,
    copy.season,
  ]).toEqual([3, 1, 1, 0, 600, 2]);
  expect(copy.agency.earned).toContain(2);
  expect(copy.agency.chain[0]).toBe(2);
  const side = start("Endless", copy);
  side.heroes[0].gear = 4;
  expect(copy.heroes[0].gear).toBe(0);
  expect(buy(side, 0)).toBe(false);
});
