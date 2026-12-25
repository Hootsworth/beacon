import { test, expect } from "vitest";
import {
  start,
  send,
  tick,
  setup,
  stats,
  chance,
  scoutCall,
  upgrade,
  type Game,
} from "./game";
import {
  QUIRKS,
  mentorshipPair,
  needsBreak,
  isRefreshed,
  pickMemo,
  evaluateMemo,
  nimbusIgnoresStorm,
  alloyInjuryImmune,
  veilAutoScout,
} from "./workplace";
import { easActive, pickNewsFlash } from "./broadcast";
import { finish } from "./season";

function live(): Game {
  const g = start("Career", undefined, 42);
  g.state = "Live";
  g.heroes.forEach((h) => h.stats.fill(10));
  return g;
}

test("all 16 heroes have workplace quirks and key quirk rules work", () => {
  expect(Object.keys(QUIRKS)).toHaveLength(16);
  const g = live();
  const c = g.calls[0];
  c.type = 2; // Signal lost
  expect(veilAutoScout(c, [2])).toBe(true);
  expect(scoutCall(g, [2], c)).toBe(true);
  c.type = 6; // Crane collapse
  expect(alloyInjuryImmune(c, 3)).toBe(true);
  g.weather = 1;
  expect(nimbusIgnoresStorm(g, [9, 7])).toBe(true);
  expect(nimbusIgnoresStorm(g, [9, 1])).toBe(false);

  // Rumble door tax on raid win
  g.money = 100;
  c.type = 7;
  expect(send(g, c.id, [1])).toBe(true);
  c.phase = "Working";
  c.left = 0;
  tick(g);
  expect(g.money).toBe(175); // +100 win - 25 door repair
  expect(g.log[0].note).toContain("door repair");
});

test("mentorship grants +1 bonus XP to rookie paired with Lv4+ veteran", () => {
  const g = live();
  g.heroes[0].level = 5;
  g.heroes[1].level = 1;
  g.heroes[1].xp = 0;
  const m = mentorshipPair(g, [0, 1]);
  expect(m).toEqual({ mentor: 0, rookie: 1 });
  const c = g.calls[0];
  expect(send(g, c.id, [0, 1])).toBe(true);
  c.phase = "Working";
  c.left = 0;
  tick(g);
  expect(g.log[0].mentorship).toEqual([0, 1]);
  expect(g.heroes[1].xp).toBe(2); // 1 normal + 1 mentorship bonus
});

test("break requests trigger at max fatigue and benching grants Refreshed +1", () => {
  const g = start("Career", undefined, 10);
  g.seasonal.fatigue[2] = 5;
  expect(needsBreak(g, 2)).toBe(true);
  g.state = "Break";
  finish(g);
  expect(isRefreshed(g, 2)).toBe(true);
  expect(g.seasonal.fatigue[2]).toBe(0);
  const boosted = stats(g, [2]);
  const copy = structuredClone(g);
  copy.seasonal.refreshed = [];
  const normal = stats(copy, [2]);
  expect(boosted[0]).toBe(normal[0] + 1);
  // Ensure chance() doesn't break with quirks
  expect(chance(g, g.calls[0], [2])).toBeGreaterThanOrEqual(5);
});

test("pre-shift sticky memo never pays on 0-win shift and pays when honored", () => {
  const g = start("Career", undefined, 12);
  g.day = 2;
  setup(g);
  const memo = pickMemo(g);
  expect(memo).not.toBeNull();
  g.seasonal.memo = memo;
  const moneyBefore = g.money;
  evaluateMemo(g);
  expect(memo!.done).toBe(false);
  expect(g.money).toBe(moneyBefore);

  // Force Pulse zero-injury memo and complete 1 call cleanly
  g.seasonal.memo = {
    id: "pulse-no-solo",
    hero: 4,
    title: "No solo riots",
    note: "test",
    reward: "+1 Med kit",
    done: false,
    failed: false,
  };
  g.completed = 1;
  g.agency.shift.injuries = 0;
  const kitsBefore = g.kits;
  evaluateMemo(g);
  expect(g.seasonal.memo.done).toBe(true);
  expect(g.kits).toBe(kitsBefore + 1);
});

test("EAS override and reactive FM 94.7 news flashes work", () => {
  const g = live();
  expect(easActive(g)).toBe(false);
  g.calls[0].critical = "Hospital";
  expect(easActive(g)).toBe(true);

  g.seasonal.consequences.push({
    id: "heli-substation",
    choice: 0,
    day: 2,
    season: 1,
    speaker: 0,
    callbackDone: false,
  });
  const seen = new Set<string>();
  const f1 = pickNewsFlash(g, seen);
  expect(f1?.tag).toBe("FM 94.7 NEWS");
  expect(f1?.text).toContain("Pier Nine");
  expect(pickNewsFlash(g, seen)?.id).not.toBe(f1?.id);

  // Legacy migration check
  const old = start("Career", undefined, 7);
  delete (old.seasonal as Partial<typeof old.seasonal>).memo;
  delete (old.seasonal as Partial<typeof old.seasonal>).refreshed;
  delete (old.seasonal as Partial<typeof old.seasonal>).pulseBonusUsed;
  upgrade(old);
  expect(old.seasonal.memo).toBeNull();
  expect(old.seasonal.refreshed).toEqual([]);
  expect(old.seasonal.pulseBonusUsed).toBe(false);
});
