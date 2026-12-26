import { test, expect } from "vitest";
import { start, send, sites } from "./game";
import { chasePath } from "./crossed";
import { scripts, pickBanter } from "./banter";

test("all banter scripts have valid turns and speakers", () => {
  const ids = new Set<string>();
  for (const s of scripts) {
    expect(ids.has(s.id)).toBe(false);
    ids.add(s.id);
    expect(s.lines.length).toBeGreaterThanOrEqual(2);
    for (const [slot, text] of s.lines) {
      expect([0, 1]).toContain(slot);
      expect(text.trim().length).toBeGreaterThan(0);
    }
    if (s.pair) {
      expect(s.pair[0]).not.toBe(s.pair[1]);
      expect(s.pair[0]).toBeGreaterThanOrEqual(0);
      expect(s.pair[0]).toBeLessThan(16);
      expect(s.pair[1]).toBeGreaterThanOrEqual(0);
      expect(s.pair[1]).toBeLessThan(16);
    }
  }
});

test("pickBanter always returns two distinct active heroes", () => {
  const seen = new Set<string>();
  const career = start("Career", undefined, 42);
  for (let i = 0; i < 40; i++) {
    const res = pickBanter(career, seen, () => (i * 0.37) % 1);
    expect(res).not.toBeNull();
    const speakers = new Set(res!.turns.map((t) => t.speaker));
    expect(speakers.size).toBe(2);
    for (const sp of speakers) expect(career.line).toContain(sp);
  }
  const rogue = start("Roguelike", undefined, 99);
  const res = pickBanter(rogue, new Set());
  expect(res).not.toBeNull();
  for (const t of res!.turns) expect(rogue.line).toContain(t.speaker);
});

test("pickBanter matches weather, chase, and travel contexts", () => {
  const storm = start("Career", undefined, 1);
  storm.weather = 1;
  const stormPick = pickBanter(storm, new Set(), () => 0.1);
  expect(stormPick).not.toBeNull();
  expect(scripts.find((s) => s.id === stormPick!.id)?.weather).toBe(1);

  const chase = start("Career", undefined, 2);
  chase.calls = [chase.calls[1]];
  chase.calls[0].chase = chasePath(sites[chase.calls[0].site], 0, 30);
  const chasePick = pickBanter(chase, new Set(), () => 0.1);
  expect(chasePick).not.toBeNull();
  expect(scripts.find((s) => s.id === chasePick!.id)?.when).toBe("chase");

  const travel = start("Career", undefined, 3);
  travel.state = "Live";
  send(travel, travel.calls[0].id, [0, 1]);
  travel.calls = [travel.calls[0]];
  const travelSeen = new Set(["inc-dock-fire", "sit-quiet-jinx"]);
  const travelPick = pickBanter(travel, travelSeen, () => 0.1);
  expect(travelPick).not.toBeNull();
  expect(scripts.find((s) => s.id === travelPick!.id)?.when).toBe("travel");
  for (const t of travelPick!.turns) expect([0, 1]).toContain(t.speaker);
});

test("seen set deduplicates and cycles cleanly when exhausted", () => {
  const g = start("Career", undefined, 7);
  g.line = [2, 3];
  g.calls = [];
  g.weather = 0;
  const seen = new Set<string>();
  const picked: string[] = [];
  for (let i = 0; i < 10; i++) {
    const res = pickBanter(g, seen, () => 0.9);
    expect(res).not.toBeNull();
    picked.push(res!.id);
  }
  expect(new Set(picked).size).toBeGreaterThan(1);
});

test("reduced capacity never casts heroes outside the visible roster", () => {
  const g = start("Career", undefined, 32);
  g.seasonal.challenge = 1;
  const seen = new Set<string>();
  for (let i = 0; i < 40; ++i) {
    const conversation = pickBanter(g, seen, () => i / 41);
    expect(conversation).not.toBeNull();
    for (const line of conversation!.turns)
      expect(g.line.slice(0, 4)).toContain(line.speaker);
  }
});

test("Field hospital benches Veil during a night raid", () => {
  const g = start("Roguelike", undefined, 57);
  g.line = [1, 15, 7, 4, 5, 10, 13, 2];
  g.seasonal.perks = [5];
  g.calls = [{ ...g.calls[0], type: 7 }];
  const seen = new Set<string>();
  for (let i = 0; i < 20; i++) {
    const conversation = pickBanter(g, seen, () => i / 20);
    expect(conversation?.turns.map((t) => t.speaker) ?? []).not.toContain(2);
  }
});
