import { test, expect } from "vitest";
import { start, tick, upgrade, setup } from "./game";
import {
  HARD_CALLS,
  checkDilemma,
  resolveDilemma,
  popCallback,
} from "./dilemmas";
import { charges } from "./season";

function engagedDay2() {
  const g = start("Career", undefined, 42);
  g.day = 2;
  setup(g);
  g.state = "Live";
  g.clock = 40;
  g.completed = 1;
  return g;
}

test("checkDilemma gates Shift 1, practice, unengaged and early shifts", () => {
  const day1 = start("Career", undefined, 42);
  day1.state = "Live";
  day1.clock = 50;
  day1.completed = 1;
  expect(checkDilemma(day1)).toBe(-1);

  const unengaged = engagedDay2();
  unengaged.completed = 0;
  expect(checkDilemma(unengaged)).toBe(-1);

  const early = engagedDay2();
  early.clock = 20;
  expect(checkDilemma(early)).toBe(-1);

  const practice = engagedDay2();
  practice.seasonal.practice = true;
  expect(checkDilemma(practice)).toBe(-1);

  const live = engagedDay2();
  const idx = checkDilemma(live);
  expect(idx).toBeGreaterThanOrEqual(0);
  expect(live.seasonal.dilemma).toBe(idx);
  // Shift clock stays paused while Hard Call is open.
  const before = live.clock;
  tick(live);
  expect(live.clock).toBe(before);
});

test("resolveDilemma applies lasting effects for all four Hard Calls", () => {
  // 0: heli-substation
  const g0a = engagedDay2();
  g0a.seasonal.dilemma = 0;
  const res0a = resolveDilemma(g0a, 0);
  expect(res0a?.title).toBe("Chopper Over Pier Nine");
  expect(g0a.trust[7]).toBe(65);
  expect(g0a.trust[10]).toBe(65);
  expect(g0a.seasonal.blackCircuitSurge).toBe(true);
  expect(g0a.seasonal.dilemma).toBe(-1);

  const g0b = engagedDay2();
  g0b.ops.threat = 2;
  g0b.seasonal.dilemma = 0;
  resolveDilemma(g0b, 1);
  expect(g0b.ops.threat).toBe(0);
  expect(g0b.seasonal.gridShield).toBe(2);
  expect(g0b.trust[7]).toBe(42);

  // 1: offbook-rescue
  const g1 = engagedDay2();
  g1.seasonal.dilemma = 1;
  const winsBefore = g1.completed;
  resolveDilemma(g1, 0);
  expect(g1.completed).toBe(winsBefore + 1);
  expect(g1.seasonal.spirit[1]).toBe(1);
  expect(g1.trust[10]).toBe(38);
  expect(g1.ops.threat).toBe(1);

  // 2: whistleblower-tap
  const g2 = engagedDay2();
  g2.seasonal.dilemma = 2;
  const baseCharges = charges(g2);
  resolveDilemma(g2, 1);
  expect(g2.seasonal.intelBonus).toBe(1);
  expect(charges(g2)).toBe(baseCharges + 1);

  // 3: blackout-triage
  const g3 = engagedDay2();
  g3.heroes[0].injury = 40;
  g3.seasonal.dilemma = 3;
  resolveDilemma(g3, 0);
  expect(g3.heroes[0].injury).toBe(0);
  expect(g3.kits).toBe(3);
  expect(g3.ops.closures).toContain(3);
});

test("popCallback fires two shifts later and marks callbackDone", () => {
  const g = engagedDay2();
  g.seasonal.dilemma = 0;
  resolveDilemma(g, 0);
  expect(popCallback(g)).toBeNull();
  g.day = 3;
  expect(popCallback(g)).toBeNull();
  g.day = 4;
  const cb = popCallback(g);
  expect(cb).not.toBeNull();
  expect(cb?.text).toBe(HARD_CALLS[0].options[0].callback);
  expect(popCallback(g)).toBeNull();
});

test("upgrade migrates legacy saves without dilemma or rivalry fields", () => {
  const old = start("Career", undefined, 9);
  delete (old as Partial<typeof old>).rivalries;
  delete (old.seasonal as Partial<typeof old.seasonal>).dilemma;
  delete (old.seasonal as Partial<typeof old.seasonal>).dilemmaUsed;
  delete (old.seasonal as Partial<typeof old.seasonal>).consequences;
  delete (old.seasonal as Partial<typeof old.seasonal>).gridShield;
  delete (old.seasonal as Partial<typeof old.seasonal>).intelBonus;
  delete (old.seasonal as Partial<typeof old.seasonal>).blackCircuitSurge;
  upgrade(old);
  expect(old.rivalries).toEqual({});
  expect(old.seasonal.dilemma).toBe(-1);
  expect(old.seasonal.dilemmaUsed).toEqual([]);
  expect(old.seasonal.consequences).toEqual([]);
  expect(old.seasonal.gridShield).toBe(0);
  expect(old.seasonal.intelBonus).toBe(0);
  expect(old.seasonal.blackCircuitSurge).toBe(false);
});
