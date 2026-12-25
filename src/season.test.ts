import { test, expect } from "vitest";
import {
  start,
  send,
  setup,
  begin,
  advance,
  tick,
  retry,
  challengeGame,
  restTime,
  upgrade,
  available,
  command,
  deployment,
  type Game,
} from "./game";
import {
  accept,
  finish,
  code,
  checkpoint,
  reroll,
  escalate,
  capacity,
  charges,
  contractProgress,
  track,
} from "./season";
import { logShift } from "./records";
import { buy } from "./agency";
function run(g: Game) {
  begin(g);
  for (let n = 0; n < 6000 && g.state === "Live"; n++) tick(g);
}
test("late moving dispatch is refused until a closure adds enough time", () => {
  const g = start("Career", undefined, 42);
  begin(g);
  const c = g.calls[1];
  g.clock = c.chase!.end - 0.2;
  c.left = 0.2;
  g.heroes[7].wins = 3;
  expect(send(g, c.id, [7])).toBe(false);
  expect(command(g, c, "close")).toBe(true);
  expect(send(g, c.id, [7])).toBe(true);
  expect(c.chase!.meet).toBeLessThanOrEqual(c.chase!.end);
});
test("rest and injury do not retain an extra tick at zero", () => {
  const g = start("Career");
  begin(g);
  g.heroes[0].rest = g.heroes[0].injury = 0.1;
  tick(g);
  tick(g);
  expect(g.heroes[0].rest).toBe(0);
  expect(g.heroes[0].injury).toBe(0);
});
test("contract settlement once, retry is isolated from original Career", () => {
  const g = start("Career", undefined, 20);
  const p = g.seasonal;
  p.offers = [0, 1, 2];
  expect(accept(g, 5)).toBe(false);
  expect(accept(g, 1)).toBe(true);
  begin(g);
  expect(accept(g, 0)).toBe(false);
  g.completed = 2;
  g.state = "Break";
  finish(g);
  finish(g);
  expect(g.money).toBe(400);
  const before = structuredClone(g);
  const v = retry(g)!;
  expect(v.calls).toEqual(g.calls);
  expect(v.seasonal.signed).toBe(-1);
  run(v);
  advance(v);
  logShift(g, v);
  expect(g).toEqual(before);
  expect(v.day).toBe(1);
  advance(g);
  expect(g.seasonal.signed).toBe(-1);
  expect(g.seasonal.seed).not.toBe(20);
});
test("contract progress matches pairs, urgency, risk and solo assignments", () => {
  const g = start("Career");
  g.completed = 5;
  for (const team of [[0, 1], [1, 0], [1, 2], [1, 3], [2], [1], [6], [0]]) {
    track(g, { ...g.calls[0], team, urgent: true, sentAt: 0 }, true);
  }
  for (let k = 0; k < 7; k++) {
    g.seasonal.signed = k;
    expect(contractProgress(g).met).toBe(true);
  }
  g.seasonal.signed = 3;
  expect(contractProgress(g).count).toBe(3);
});
test("daily seed and share codes recreate rosters, random calls and weather without career writes", () => {
  const g = challengeGame("2026-12-26", true)!,
    c = challengeGame(code(g))!;
  expect(c.line).toEqual(g.line);
  expect(c.weather).toBe(g.weather);
  run(g);
  run(c);
  expect(c.log).toEqual(g.log);
  expect(challengeGame("invalid")).toBeUndefined();
  const career = start("Career");
  g.completed = 50;
  g.state = "Break";
  logShift(career, g);
  g.completed = 3;
  logShift(career, g);
  expect(career.records.daily["2026-12-26"].saved).toBe(50);
  expect(career.money).toBe(0);
  expect(career.records.wins).toBe(0);
});
test("six unique drafts and one exclusive reroll reach the catastrophe", () => {
  const g = start("Roguelike", undefined, 11);
  for (let n = 0; n < 6; n++) {
    g.state = "Break";
    finish(g);
    expect(g.choices).toHaveLength(3);
    const old = g.choices.slice();
    expect(reroll(g)).toBe(n === 0);
    if (!n) expect(g.choices.some((i) => old.includes(i))).toBe(false);
    expect(g.choices.some((i) => g.seasonal.perks.includes(i))).toBe(false);
    advance(g, g.choices[0]);
  }
  expect(g.day).toBe(7);
  expect(g.calls.filter((c) => c.critical)).toHaveLength(3);
  expect(g.seasonal.perks).toHaveLength(6);
});
test("run effects change actual route, deadline, recovery, commands and usable slots", () => {
  const g = start("Roguelike", undefined, 82),
    i = g.line[0],
    t = deployment(g, g.calls[0], [i]).eta,
    deadline = g.calls[0].left;
  g.seasonal.perks = [0, 1, 2, 3, 5, 7];
  setup(g);
  expect(g.kits).toBe(3);
  expect(g.calls[0].left).toBe(deadline + 5);
  expect(g.ops.charges).toBe(3);
  expect(capacity(g)).toBe(7);
  expect(available(g, g.calls[0], g.line[7])).toBe(false);
  expect(restTime(g, g.calls[0], i)).toBe(4);
  expect(deployment(g, g.calls[0], [i]).eta).toBeCloseTo(t * 0.85);
});
test("checkpoint freezes gameplay, survives reload and grants a single reward", () => {
  const g = start("Endless");
  begin(g);
  g.clock = 180;
  checkpoint(g);
  tick(g);
  expect(g.clock).toBe(180);
  const copy = upgrade(JSON.parse(JSON.stringify(g))),
    option = copy.seasonal.choice[0];
  expect(escalate(copy, 99)).toBe(false);
  expect(escalate(copy, option)).toBe(true);
  expect(escalate(copy, option)).toBe(false);
  expect(copy.score).toBe(500);
  expect(copy.seasonal.checkpoint).toBe(360);
  tick(copy);
  expect(copy.clock).toBeGreaterThan(180);
});
test("all eight departments upgrade three times and old saves migrate", () => {
  const g = start("Career");
  g.money = 24000;
  const old = JSON.parse(JSON.stringify(g));
  delete old.records;
  delete old.seasonal;
  old.agency.rooms.length = 3;
  const v = upgrade(old);
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 3; j++) expect(buy(v, i)).toBe(true);
    expect(buy(v, i)).toBe(false);
  }
  expect(v.money).toBe(0);
  expect(charges(v)).toBe(5);
  expect(v.kits).toBe(5);
  expect(v.agency.drills).toBe(3);
});
test("fatigue and morale carry to the following shift and reserves recover", () => {
  const g = start("Career");
  g.agency.shift.rows[0].away = 70;
  g.seasonal.fatigue[0] = 3;
  g.seasonal.fatigue[9] = 4;
  g.agency.shift.reports.push({ ...g.log[0], crew: [0, 1], ok: true });
  g.state = "Break";
  finish(g);
  advance(g);
  expect(g.seasonal.fatigue[0]).toBe(5);
  expect(g.seasonal.fatigue[9]).toBe(1);
  expect(restTime(g, g.calls[0], 0)).toBe(12);
  g.seasonal.morale = false;
  expect(restTime(g, g.calls[0], 0)).toBe(10);
});
test("report viewing does not affect the shift's next incident", () => {
  const g = start("Career", undefined, 31);
  begin(g);
  g.clock = 10.95;
  const other = structuredClone(g);
  g.results = Array.from({ length: 12 }, (_, site) => ({
    site,
    title: "Unread",
    odds: 0,
    team: [],
    target: [],
    ok: false,
    note: "",
  })).slice(0, 11);
  tick(g);
  tick(other);
  expect(g.calls).toEqual(other.calls);
});
test("an upgraded pre-season save can complete Community First and earn once", () => {
  const raw = JSON.parse(JSON.stringify(start("Career")));
  delete raw.seasonal;
  const g = upgrade(raw);
  g.seasonal.offers = [2, 3, 4];
  accept(g, 2);
  begin(g);
  track(g, { ...g.calls[0], sentAt: 0, team: [0] }, true);
  g.completed = 1;
  g.state = "Break";
  finish(g);
  logShift(g, g);
  logShift(g, g);
  expect(g.money).toBe(500);
  expect(g.records.wins).toBe(1);
});
