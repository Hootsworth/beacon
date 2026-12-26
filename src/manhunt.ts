import { chaseFrac } from "./crossed";
import type { Game, Call, Report } from "./game";
import { inCareer } from "./offDuty";

export const villains = [
  [
    "Blackout",
    "Grid saboteur",
    "A dead block hides the target profile. Restore power to lift the blackout.",
    "Substation",
    "Burnt fuse",
    "Grid vault",
    4,
  ],
  [
    "Mirage",
    "Projection artist",
    "A phantom beacon copies the call. Use the cameras to expose the real site.",
    "Mirror studio",
    "Glass sliver",
    "Projection booth",
    5,
  ],
  [
    "Overclock",
    "Time thief",
    "Shortens the response window by eight seconds. Stop the countdown at the panel.",
    "Clock tower",
    "Broken watch",
    "Timer bank",
    1,
  ],
  [
    "Undertow",
    "Harbor raider",
    "Flooded roads add four seconds to ground travel. Locate a dry crossing.",
    "Dry dock",
    "Tide chart",
    "Pump room",
    0,
  ],
  [
    "The Broker",
    "Heist planner",
    "Sends two crews to different sites. Both can carry evidence.",
    "Clearing house",
    "Marked bill",
    "Cash exchange",
    5,
  ],
  [
    "Static",
    "Signal pirate",
    "Jams reinforcements and radio commands. Tune out the interference.",
    "Radio mast",
    "Spliced tape",
    "Transmitter",
    3,
  ],
  [
    "Doppel",
    "Identity thief",
    "Forged orders hide the real objectives. Verify the suspect on camera.",
    "Archive",
    "False badge",
    "Records office",
    5,
  ],
  [
    "Aftershock",
    "Fault breaker",
    "A missed call triggers a second emergency. Stabilize the site at the panel.",
    "Old quarry",
    "Seismic log",
    "Fault line",
    1,
  ],
] as const;
export const tools = [
  "Triangulation",
  "Defuse panel",
  "Satellite lock",
  "Frequency sync",
  "Power routing",
  "Security cameras",
];
export function cases() {
  return {
    target: 0,
    fortressUsed: false,
    raidUsed: false,
    files: villains.map(() => ({
      clues: [] as { site: number; source: string; day: string }[],
      captures: 0,
      escapes: 0,
      history: [] as string[],
      suspectSite: -1,
    })),
    raid: null as null | {
      id: number;
      sites: number[];
      results: (boolean | null)[];
      teams: number[][];
    },
  };
}
export const day = (g: Game) => "S" + g.season + " · " + g.day;
export const tagged = (g: Game, c: Call) =>
  inCareer(g) && c.suspect !== undefined;
export const threat = (g: Game, c: Call, i: number) =>
  tagged(g, c) && c.suspect === i && !c.mapped && !c.fieldWin;
export function tag(g: Game, c: Call, id: number) {
  c.suspect = id;
  if (id === 2) {
    c.left = c.total = Math.max(10, c.left - 8);
    if (c.chase) c.chase.end = g.clock + c.left;
  }
}
export function trackCase(g: Game, id: number) {
  if (!inCareer(g) || !villains[id] || g.cases.raid || g.state === "Live")
    return false;
  g.cases.target = id;
  if (g.state === "Ready") {
    const lead = g.calls[1];
    if (lead?.chase && lead.phase === "Open") {
      if (lead.suspect === 2) {
        lead.left += 8;
        lead.total += 8;
        lead.chase.end += 8;
      }
      tag(g, lead, id);
    }
  }
  return true;
}
export function evidence(g: Game, c: Call, source: string) {
  if (!tagged(g, c) || c.raidSite !== undefined) return false;
  const file = g.cases.files[c.suspect!];
  if (file.clues.length >= 3) return false;
  file.clues.push({ site: c.site, source, day: day(g) });
  if (file.clues.length === 3)
    file.suspectSite = (c.site + c.suspect! + 3) % g.trust.length;
  return true;
}
export function caseReport(g: Game, c: Call, r: Report) {
  if (!tagged(g, c)) return;
  const id = c.suspect!,
    file = g.cases.files[id],
    name = villains[id][0];
  if (c.raidSite === undefined) {
    if (r.ok && c.order !== "evacuate" && evidence(g, c, villains[id][4]))
      r.note += " · " + name + " evidence " + file.clues.length + "/3";
    return;
  }
  const raid = g.cases.raid;
  if (!raid || raid.id !== id || raid.results[c.raidSite] !== null) return;
  raid.results[c.raidSite] = r.ok;
  raid.teams[c.raidSite] = r.crew ?? [];
  if (raid.results.includes(null)) {
    r.note += " · Second site pending";
    return;
  }
  const won = raid.results.every(Boolean);
  const result =
    name + (won ? " captured · +$800" : " escaped · one new clue needed");
  if (won) {
    g.money += 800;
    g.agency.shift.pay += 800;
    file.captures++;
    file.clues = [];
    g.cases.target = (id + 1) % villains.length;
    for (const other of g.calls)
      if (other.suspect === id && other.raidSite === undefined)
        delete other.suspect;
    (r.earned ??= []).push(result);
  } else {
    file.escapes++;
    file.clues = file.clues.slice(0, 2);
  }
  file.history.unshift(day(g) + " · " + (won ? "Captured" : "Escaped"));
  file.history.length = Math.min(8, file.history.length);
  file.suspectSite = -1;
  r.note += " · " + result;
  g.cases.raid = null;
}
export function fieldTool(c: Call) {
  return c.suspect !== undefined
    ? villains[c.suspect][6]
    : c.chase
      ? 2
      : ([4, 2, 3, 1, 0, 2, 4, 5, 5, 0, 5, 1, 4, 3, 0, 1, 3, 0][c.type] ?? 0);
}
export function exercise(g: Game, c: Call, won: boolean) {
  if (
    !g.calls.includes(c) ||
    c.fieldWin !== undefined ||
    c.phase === "Returning"
  )
    return;
  if (won && threat(g, c, 2) && c.phase === "Open") {
    c.left += 8;
    c.total += 8;
    if (c.chase) {
      const m = c.chase;
      m.resume = { frac: chaseFrac(m, g.clock), time: g.clock };
      m.end += 8;
    }
  }
  c.fieldWin = won;
  if (!won) return;
  c.mapped = true;
  evidence(g, c, tools[fieldTool(c)]);
}
export function mobility(ids: number[]) {
  if (ids.includes(2)) return "phase";
  if (ids.includes(13)) return "speed";
  if (ids.includes(7) || ids.includes(9) || ids.includes(15)) return "flight";
  if (ids.includes(10)) return "water";
  if (ids.includes(1) || ids.includes(3) || ids.includes(8)) return "force";
  if (ids.includes(12)) return "stealth";
  return "ground";
}

export function assignedElsewhere(g: Game, c: Call, i: number) {
  if (c.raidSite === undefined || !g.cases.raid) return false;
  return g.cases.raid.teams[1 - c.raidSite].includes(i);
}
export const routeNames = {
  ground: "Road",
  water: "Canal",
  flight: "Flight",
  phase: "Ghost step",
  speed: "Sprint",
  force: "Clear route",
  stealth: "Stealth",
};
