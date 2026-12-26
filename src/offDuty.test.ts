import { test, expect } from "vitest";
import {
  start,
  advance,
  upgrade,
  send,
  reinforce,
  available,
  chemistry,
  begin,
  names,
  restTime,
  retry,
  type Report,
} from "./game";
import { finish } from "./season";
import { currentNotes, away, reply, fieldReply, fileReport } from "./offDuty";
import { pickBanter } from "./banter";
function result(ok = true, crew = [0, 1]): Report {
  return {
    title: "Dock fire",
    ok,
    crew,
    team: [],
    target: [],
    note: "",
    odds: 55,
  };
}
test("inbox migrates and promises persist through a reload and pay once", () => {
  const old = JSON.parse(JSON.stringify(start("Career")));
  delete old.duty;
  const g = upgrade(old);
  expect(currentNotes(g)).toHaveLength(2);
  for (const n of currentNotes(g)) expect(reply(g, n, "yes")).toBe(true);
  const v = upgrade(JSON.parse(JSON.stringify(g)));
  begin(v);
  const c = v.calls[0];
  expect(send(v, c.id, [0, 1])).toBe(true);
  for (let i = 0; i < 4; i++) {
    const report = result();
    fileReport(v, report, true, c, names);
    expect(report.earned?.length ?? 0).toBe(i === 2 ? 2 : 0);
  }
  expect(v.duty.files[0]).toMatchObject({
    kept: 1,
    best: 4,
    rescues: 4,
    lowest: 55,
  });
  expect(v.duty.files[1].kept).toBe(1);
  expect(restTime(v, c, 0)).toBe(restTime(g, c, 0) - 2);
  expect(reply(v, currentNotes(v)[0], "no")).toBe(false);
  const practice = retry(v)!;
  const before = JSON.stringify(practice.duty);
  fileReport(practice, result(), true, c, names);
  expect(JSON.stringify(practice.duty)).toBe(before);
});
test("leave blocks selection, backup and chatter and clears next shift", () => {
  const g = start("Career");
  g.seasonal.fatigue[0] = 5;
  g.state = "Break";
  advance(g);
  const n = currentNotes(g)[0];
  expect(n.kind).toBe("leave");
  expect(reply(g, n, "yes")).toBe(true);
  begin(g);
  const c = g.calls[0];
  expect(available(g, c, 0)).toBe(false);
  expect(send(g, c.id, [0])).toBe(false);
  expect(send(g, c.id, [1])).toBe(true);
  expect(reinforce(g, c, 0)).toBe(false);
  for (let i = 0; i < 20; i++)
    expect(
      pickBanter(g, new Set(), () => i / 20)?.turns.some(
        (t) => t.speaker === 0,
      ),
    ).not.toBe(true);
  g.state = "Break";
  finish(g);
  finish(g);
  expect(g.duty.files[0].kept).toBe(1);
  expect(g.seasonal.fatigue[0]).toBe(0);
  advance(g);
  expect(away(g, 0)).toBe(false);
  expect(n.state).toBe("kept");
});
test("tension heals after a win and field replies are limited to one", () => {
  const g = start("Career");
  begin(g);
  const initial = chemistry(g, 0, 1);
  fieldReply(g, 0, 1, "decline");
  fieldReply(g, 0, 1, "decline");
  expect(chemistry(g, 0, 1)).toBe(initial - 2);
  fileReport(g, result(false), false, g.calls[0], names);
  expect(chemistry(g, 0, 1)).toBe(initial - 4);
  fileReport(g, result(), false, g.calls[0], names);
  expect(chemistry(g, 0, 1)).toBe(initial - 2);
});
test("missed commitments affect morale once and unrelated modes are isolated", () => {
  const g = start("Career");
  const [a, b] = currentNotes(g);
  reply(g, a, "counter");
  reply(g, b, "no");
  finish(g);
  finish(g);
  expect(a.state).toBe("broken");
  expect(b.state).toBe("declined");
  expect(g.seasonal.spirit.slice(0, 2)).toEqual([-1, 0]);
  for (const mode of ["Endless", "Roguelike"] as const)
    expect(start(mode, g).duty.inbox).toHaveLength(0);
});
