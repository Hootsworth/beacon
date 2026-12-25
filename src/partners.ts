import type { Call, Game, Hero } from "./game";
import { roles, extraction } from "./agency";

export const bondKey = (a: number, b: number) =>
  [Math.min(a, b), Math.max(a, b)].join("-");
export const moves = {
  flyby: ["Skywatch", "Reveal the nearest other open call’s entire target."],
  guard: [
    "Guardian",
    "Prevent new injuries and clear one existing injury on return.",
  ],
  relay: ["Second wind", "Cut this crew’s recovery by five seconds."],
  supply: ["Supply drop", "Recover one medical kit on success."],
  flashpoint: [
    "Flashpoint",
    "Map the nearest open call and add +15% odds to this rescue.",
  ],
  interceptor: [
    "Interceptor",
    "Cut travel by 20% and trim crew recovery by 7 seconds.",
  ],
  wildfire: [
    "Controlled Burn",
    "Block injuries, heal one injury, and recover +1 med kit on success.",
  ],
};
export type Move = keyof typeof moves;
export type RivalryDef = {
  pair: [number, number];
  label: string;
  move: Move;
  tense: [number, string][][];
  resolved: [number, string][];
};
export const RIVALRIES: Record<string, RivalryDef> = {
  "0-1": {
    pair: [0, 1],
    label: "By the Book vs. Through the Wall",
    move: "flashpoint",
    tense: [
      [
        [0, "Try reading the blueprint before you punch the load-bearing wall."],
        [1, "Blueprint's moving too slow. I'll leave you a skylight."],
      ],
      [
        [1, "Remind me why Dispatch keeps pairing me with a walking powerpoint?"],
        [0, "Because somebody has to fill out the damage report after you sneeze."],
      ],
    ],
    resolved: [
      [0, "Okay, fine — turning that wall into a ramp actually saved twenty seconds."],
      [1, "Wait. Did you just compliment my structural editing?"],
      [0, "Never repeat it on open comms. Drinks are on you."],
    ],
  },
  "6-7": {
    pair: [6, 7],
    label: "Old School vs. Mach Speed",
    move: "interceptor",
    tense: [
      [
        [6, "Eyes on the corners, kid. Speed doesn't fix skipping the checklist."],
        [7, "I already ran the checklist twice while you finished the word 'eyes.'"],
      ],
      [
        [7, "Try keeping up with the radar, Grandpa. I'm at Pier Nine already."],
        [6, "When you overshoot into the bay, I'm charging towing fees."],
      ],
    ],
    resolved: [
      [6, "Clean cut-off back there. You finally braked before the guardrail."],
      [7, "Only because your map call saved me half a block."],
      [6, "Keep flying like that and I might let you borrow the good binoculars."],
    ],
  },
  "10-15": {
    pair: [10, 15],
    label: "Botanist vs. Walking Wildfire",
    move: "wildfire",
    tense: [
      [
        [10, "If you singe one fern on this block, I'm replacing your boots with cactus."],
        [15, "Relax, salad. I only roast the things trying to eat us."],
      ],
      [
        [15, "Do we really need moss on the barricade? It smells like wet lawn."],
        [10, "Better than smelling like a melted toaster, spark plug."],
      ],
    ],
    resolved: [
      [10, "Wait — you sealed the perimeter and missed every single tree."],
      [15, "Turns out controlled heat works great when somebody reads the wind."],
      [10, "Fine. I'll brew you tea that doesn't taste like punishment."],
    ],
  },
};
export function rivalryDef(a: number, b: number): RivalryDef | undefined {
  return RIVALRIES[bondKey(a, b)];
}
export function rivalryState(g: Game, a: number, b: number) {
  const key = bondKey(a, b);
  const def = RIVALRIES[key];
  if (!def) return undefined;
  const count = g.rivalries?.[key] ?? 0;
  return { key, def, count, resolved: count >= 3 };
}
export function technique(a: number, b: number): Move {
  const pair = [roles[a], roles[b]];
  if (pair.includes("Medic") && pair.includes("Vanguard")) return "guard";
  if (pair.includes("Scout")) return "flyby";
  if (pair.includes("Responder") || pair.includes("Negotiator")) return "relay";
  return "supply";
}
export function partner(g: Game, team: number[]) {
  if (team.length !== 2) return;
  const [a, b] = team,
    key = bondKey(a, b),
    wins = g.bonds[key] ?? 0,
    rivalry = rivalryState(g, a, b);
  const move = rivalry?.resolved ? rivalry.def.move : technique(a, b);
  const unlocked = rivalry ? rivalry.resolved : wins >= 5;
  return {
    key,
    move,
    wins,
    unlocked,
    rivalry,
    used:
      g.spentPairs.filter((k) => k === key).length >=
      (g.seasonal.perks.includes(10) ? 2 : 1),
  };
}
export function otherSite(g: Game, c: Call, sites: number[][]) {
  const [x, y] = sites[c.site];
  const distance = (v: Call) =>
    Math.hypot(sites[v.site][0] - x, sites[v.site][1] - y);
  return g.calls
    .filter((v) => v !== c && v.phase === "Open" && !v.mapped)
    .sort((a, b) => distance(a) - distance(b))[0];
}
const tasks: Record<string, string[]> = {
  Scout: [
    "Win a scanned or mapped call",
    "Secure a linked site",
    "Solve an intellect-led call",
  ],
  Vanguard: [
    "Complete an extraction",
    "Win a combat or vigor call",
    "Win with backup",
  ],
  Responder: [
    "Catch a moving target",
    "Win on a field diversion",
    "Win as backup",
  ],
  Medic: ["Win as backup", "Save a linked site", "Win an extraction"],
  Negotiator: [
    "Solve a charisma-led call",
    "Secure a linked site",
    "Win with a partner",
  ],
};
export const feats = (id: number) =>
  tasks[roles[id]].map((label, i) =>
    id === 7 && i === 0 ? "Intercept with ≤3s to spare" : label,
  );
export const medals = (h: Hero) => (h.feats ?? []).filter((x) => x >= 3).length;
export function mastery(h: Hero, c: Call, goal: number[]) {
  const top = Math.max(...goal),
    link = !!c.linked,
    assist = c.support === h.id;
  const checks: Record<string, boolean[]> = {
    Scout: [c.scan !== undefined || !!c.mapped, link, goal[4] === top],
    Vanguard: [
      extraction(c),
      Math.max(goal[0], goal[1]) === top,
      c.support !== undefined,
    ],
    Responder: [
      !!c.chase && (h.id !== 7 || (c.margin ?? Infinity) <= 3),
      c.relay === h.id,
      assist,
    ],
    Medic: [assist, link, extraction(c)],
    Negotiator: [goal[3] === top, link, c.team.length >= 2],
  };
  const progress = (h.feats ??= [0, 0, 0]),
    unlocks: string[] = [];
  checks[roles[h.id]].forEach((pass, i) => {
    if (pass && progress[i] < 3 && ++progress[i] === 3)
      unlocks.push(feats(h.id)[i]);
  });
  return unlocks;
}
export function travelFactor(g: Game, ids: number[]) {
  const jet = g.heroes[7];
  const slipstream = ids.length > 1 && ids.includes(7) && jet.feats?.[0] === 3;
  const pace = ids.some((i) => g.heroes[i].pace === 2)
    ? 1.15
    : ids.some((i) => g.heroes[i].pace === 1)
      ? 0.85
      : 1;
  return pace * (slipstream ? 0.85 : 1);
}
