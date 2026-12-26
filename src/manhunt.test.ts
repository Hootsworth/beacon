import { expect, test } from "vitest";
import {
  start,
  begin,
  send,
  upgrade,
  intervene,
  launchRaid,
  tick,
  finishHack,
  advance,
  command,
  canSupport,
  reinforce,
} from "./game";
import { trackCase, exercise, evidence, threat } from "./manhunt";
import { signal, input, sequence } from "./relay";
import { at } from "./crossed";

test("clues from independent sources survive reload and a two-site sting pays once", () => {
  const g = start("Career");
  begin(g);
  const lead = g.calls[1];
  exercise(g, lead, true);
  exercise(g, lead, true);
  g.ops.hacked = true;
  finishHack(g, lead, true);
  expect(g.cases.files[0].clues).toHaveLength(2);
  evidence(g, lead, "Scene search");
  const v = upgrade(JSON.parse(JSON.stringify(g)));
  expect(launchRaid(v)).toBe(true);
  expect(launchRaid(v)).toBe(false);
  const pair = v.calls.slice(-2);
  expect(pair[0].site).not.toBe(pair[1].site);
  pair.forEach((c, i) => {
    c.goal = [1, 1, 1, 1, 1];
    expect(send(v, c.id, i ? [4, 5, 6] : [0, 1, 3])).toBe(true);
    c.phase = "Working";
    c.left = 0.05;
  });
  tick(v);
  expect(v.cases.raid).toBeNull();
  expect(v.cases.files[0].captures).toBe(1);
  expect(v.money).toBeGreaterThanOrEqual(800);
  expect(v.cases.files[0].clues).toHaveLength(0);
});
test("missed raid retains two clues and the next shift permits a new attempt", () => {
  const g = start("Career");
  for (let i = 0; i < 3; i++) evidence(g, g.calls[1], "Test");
  launchRaid(g);
  g.calls.slice(-2).forEach((c) => (c.left = 0.05));
  tick(g);
  expect(g.cases.files[0].escapes).toBe(1);
  expect(g.cases.files[0].clues).toHaveLength(2);
  g.state = "Break";
  advance(g);
  expect(g.cases.raidUsed).toBe(false);
});
test("redirect starts exactly at the team's position and withdrawal protects crew", () => {
  const g = start("Career");
  begin(g);
  const c = g.calls[1];
  send(g, c.id, [0]);
  tick(g);
  const before = at(c),
    eta = c.left;
  expect(intervene(g, c, "redirect")).toBe(true);
  expect(at(c)).toEqual(before);
  expect(c.left).toBeLessThan(eta);
  expect(intervene(g, c, "breach")).toBe(false);
  const d = g.calls[0];
  send(g, d.id, [3]);
  expect(intervene(g, d, "withdraw")).toBe(true);
  expect(g.log[0].injured).toBeUndefined();
  expect(g.log[0].ok).toBe(false);
});
test("Static blocks backup and commands until a countermeasure succeeds", () => {
  const g = start("Career");
  trackCase(g, 5);
  begin(g);
  const c = g.calls[1];
  expect(threat(g, c, 5)).toBe(true);
  expect(command(g, c, "scan")).toBe(false);
  send(g, c.id, [0]);
  expect(canSupport(c)).toBe(false);
  exercise(g, c, true);
  expect(reinforce(g, c, 1)).toBe(true);
});
test("fortress has a route through all four gates and optional cache", () => {
  let s = signal(true);
  for (const k of "dwaddsesdwewdseded") {
    if (k === "e") {
      s = input(s, -1, 2);
      for (const d of sequence(2, s.at)) s = input(s, d, 2);
    } else s = input(s, "wdsa".indexOf(k), 2);
  }
  expect(s.built).toHaveLength(4);
  expect(s.cache).toBe(true);
  expect(s.at).toBe(12);
});
test("the first team cannot reroute into the second raid, even after its win", () => {
  const g = start("Career");
  for (let i = 0; i < 3; i++) evidence(g, g.calls[1], "scene");
  launchRaid(g);
  const [a, b] = g.calls.slice(-2);
  send(g, a.id, [4]);
  a.phase = "Working";
  a.left = 0.05;
  tick(g);
  expect(send(g, b.id, [4])).toBe(false);
  expect(send(g, b.id, [5])).toBe(true);
});
