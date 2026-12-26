import {settle,away} from "./offDuty";
import type { Call, Game } from "./game";
import {
  evaluateMemo,
  needsBreak,
  pickMemo,
  type ShiftMemo,
} from "./workplace";
export const contracts = [
  ["Clean sweep", "Resolve every call", 800],
  ["Ground operations", "Complete the shift without flying", 400],
  ["Community first", "Save the lowest-trust district", 500],
  ["Dynamic duo", "Win with three distinct pairs", 450],
  ["Under pressure", "Win five calls dispatched in the last 8 seconds", 650],
  ["No one left behind", "Finish without new injuries", 500],
  ["Specialist", "Complete four solo missions", 350],
] as const;
export const cards = [
  ["Express routes", "15% faster travel", "Common"],
  ["Field supplies", "One extra kit per shift", "Common"],
  ["Overtime", "Five more seconds to accept each call", "Common"],
  ["Fast recovery", "Rest two seconds less", "Common"],
  ["Relay station", "One extra diversion per trip", "Rare"],
  ["Field hospital", "Half recovery, one fewer hero on duty", "Rare"],
  ["Shared intelligence", "Scan reveals two attributes", "Rare"],
  ["Double agent", "One extra command per shift", "Rare"],
  [
    "Second chance",
    "Retry the first failed crew check once per shift",
    "Legendary",
  ],
  ["Emergency protocol", "Clear rest once below 30 reputation", "Legendary"],
  ["Dream team", "Two techniques per pair per shift", "Legendary"],
  ["Time dilation", "Plan at 10% speed", "Legendary"],
] as const;
export const pressures = [
  ["Blackout", "Hide scout overlays. Scans still work."],
  ["Marathon", "Close two more roads each round."],
  ["Heatwave", "Extend rest by 3s."],
  ["Crime surge", "Generate calls 15% faster."],
  ["Radio outage", "Lose one command per round."],
  ["Supply shortage", "Lose one available kit."],
  ["Civil unrest", "Lose 3 extra trust per miss."],
];
export const challenges = [
  ["Midnight protocol", "Night lighting and reduced scouting."],
  ["Skeleton crew", "Only four active heroes."],
  ["Grounded", "Flight suspended."],
  ["Double trouble", "Another linked pair follows each chain."],
  ["Perfect record", "One miss ends the attempt."],
  ["Rush hour", "Calls arrive 30% faster."],
  ["Rookie squad", "Level one squad without training."],
];
export function mix(x: number) {
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return (x ^ (x >>> 16)) >>> 0;
}
export function options(
  n: number,
  seed: number,
  skip: number[] = [],
  weighted = false,
) {
  const pool = Array.from({ length: n }, (_, i) => i).filter(
    (i) => !skip.includes(i),
  );
  return pool
    .map((i) => ({
      i,
      key: Math.pow(
        (mix(seed + i) + 1) / 4294967297,
        weighted ? [0.2, 0.5, 1][Math.floor(i / 4)] : 1,
      ),
    }))
    .sort((a, b) => b.key - a.key)
    .slice(0, 3)
    .map((x) => x.i);
}
export type Consequence = {
  id: string;
  choice: 0 | 1;
  day: number;
  season: number;
  speaker: number;
  callbackDone: boolean;
};
export function season(seed: number) {
  return {
    seed,
    events: mix(seed),
    signed: -1,
    offers: options(contracts.length, seed),
    district: 0,
    communityCall: 0,
    paid: 0,
    flown: false,
    pairs: [] as string[],
    solo: 0,
    late: 0,
    local: 0,
    perks: [] as number[],
    reroll: true,
    draft: false,
    retry: true,
    emergency: true,
    pressure: [] as number[],
    checkpoint: 180,
    choice: [] as number[],
    challenge: -1,
    date: "",
    practice: false,
    opening: "",
    intercepts: 0,
    startScore: 0,
    elapsed: 0,
    finished: false,
    morale: true,
    fatigue: Array(16).fill(0) as number[],
    spirit: Array(16).fill(0) as number[],
    recorded: false,
    awards: [] as string[],
    rules: 3,
    decisions: [] as string[],
    dilemma: -1,
    dilemmaUsed: [] as string[],
    consequences: [] as Consequence[],
    gridShield: 0,
    intelBonus: 0,
    blackCircuitSurge: false,
    memo: null as ShiftMemo | null,
    refreshed: [] as number[],
    pulseBonusUsed: false,
  };
}
export const has = (g: Game, k: number) => g.seasonal.perks.includes(k);
export const stacks = (g: Game, k: number) =>
  g.seasonal.pressure.filter((i) => i === k).length;
export const capacity = (g: Game) =>
  g.seasonal.challenge === 1 ? 4 : has(g, 5) ? 7 : 8;
export const activeLine = (g: Game) => g.line.slice(0, capacity(g));
export const charges = (g: Game) =>
  Math.max(
    0,
    2 +
      Number(has(g, 7)) +
      g.agency.rooms[4] +
      Number((g.seasonal.intelBonus ?? 0) > 0) -
      stacks(g, 4),
  );
export const blind = (g: Game) => g.seasonal.challenge === 0 || !!stacks(g, 0);
export function nextRound(g: Game) {
  const p = g.seasonal;
  const completedRound = p.finished;
  if (p.finished) p.seed = mix(p.seed + g.day + g.season * 16);
  const fresh = season(p.seed);
  Object.assign(p, {
    ...fresh,
    perks: p.perks,
    reroll: p.reroll,
    challenge: p.challenge,
    date: p.date,
    practice: p.practice,
    morale: p.morale,
    fatigue: p.fatigue,
    spirit: p.spirit,
    dilemmaUsed: p.dilemmaUsed ?? [],
    consequences: (p.consequences ?? []).slice(-8),
    gridShield: completedRound
      ? Math.max(0, (p.gridShield ?? 0) - 1)
      : (p.gridShield ?? 0),
    intelBonus: completedRound
      ? Math.max(0, (p.intelBonus ?? 0) - 1)
      : (p.intelBonus ?? 0),
    blackCircuitSurge: !!p.blackCircuitSurge,
    refreshed: completedRound ? (p.refreshed ?? []) : (p.refreshed ?? []),
    pulseBonusUsed: false,
    memo: null as ShiftMemo | null,
  });
  p.startScore = g.score;
  p.district = g.trust.indexOf(Math.min(...g.trust));
  g.seed = p.seed;
  g.ops.charges = charges(g);
  p.memo = g.mode === "Career" && !p.practice ? pickMemo(g) : null;
}
export function accept(g: Game, n: number) {
  const p = g.seasonal;
  if (
    g.mode !== "Career" ||
    g.state !== "Ready" ||
    p.practice ||
    !(n === -1 || p.offers.includes(n))
  )
    return false;
  p.signed = n;
  return true;
}
export function contractProgress(g: Game) {
  const p = g.seasonal;
  const count =
    [
      +(!g.missed && !!g.completed),
      +(!p.flown && !!g.completed),
      p.local,
      p.pairs.length,
      p.late,
      +(!g.agency.shift.injuries && !!g.completed),
      p.solo,
    ][p.signed] ?? 0;
  const need = [1, 1, 1, 3, 5, 1, 4][p.signed] ?? 1;
  return { count, need, met: count >= need };
}
export function track(g: Game, c: Call, ok: boolean) {
  const p = g.seasonal;
  if (c.team.length)
    p.elapsed += Math.round((g.clock - (c.sentAt ?? g.clock)) * 20);
  if (!ok) return;
  if (c.chase) p.intercepts++;
  if (
    c.site === p.district &&
    c.sentAt !== undefined &&
    c.id === p.communityCall
  )
    p.local++;
  if (c.urgent) p.late++;
  if (c.team.length === 1) p.solo++;
  if (c.team.length === 2) {
    const key = c.team
      .slice()
      .sort((a, b) => a - b)
      .join("-");
    if (!p.pairs.includes(key)) p.pairs.push(key);
  }
}
export function finish(g: Game) {
  const p = g.seasonal;
  if (p.finished) return;
  p.finished = true;
  if (g.mode === "Career" && !p.practice) {
    if (p.signed >= 0 && contractProgress(g).met) {
      p.paid = contracts[p.signed][2];
      g.money += p.paid;
      g.agency.shift.pay += p.paid;
    }
    if (p.morale) {
      const nextRefreshed: number[] = [];
      const groveWorked = g.agency.shift.reports.some(
        (r) => r.crew?.includes(10) && (r.crew?.length ?? 0) >= 2,
      );
      const calmOnDuty = activeLine(g).some(i=>[10,4].includes(i)&&!away(g,i));
      g.heroes.forEach((h) => {
        const row = g.agency.shift.rows[h.id],
          worked = row.away >= 1;
        const wasBurnedOut = needsBreak(g, h.id);
        const pairs = g.agency.shift.reports.filter(
          (r) => r.ok && r.crew?.includes(h.id) && r.crew.length > 1,
        ).length;
        const losses = g.agency.shift.reports.filter(
          (r) => !r.ok && r.crew?.includes(h.id),
        ).length;
        if (wasBurnedOut && !worked) {
          p.fatigue[h.id] = 0;
          p.spirit[h.id] = Math.max(0, p.spirit[h.id]);
          nextRefreshed.push(h.id);
          return;
        }
        const injured = g.agency.shift.reports.some(r=>r.injured===h.id);
        const extraFatigue =
          h.id === 15 && worked && !calmOnDuty ? 1 : 0;
        const groveRelief =
          groveWorked &&
          worked &&
          h.id !== 10 &&
          g.agency.shift.reports.some(
            (r) => r.crew?.includes(h.id) && r.crew?.includes(10),
          )
            ? 1
            : 0;
        p.fatigue[h.id] = Math.max(
          0,
          Math.min(
            5,
            p.fatigue[h.id] + Number(injured) +
              (worked
                ? Math.max(0, (row.away >= 60 ? 2 : 1) + extraFatigue - groveRelief)
                : -3),
          ),
        );
        const spiritDelta =
          h.id === 8 ? Math.max(0, Math.sign(pairs - losses)) : Math.sign(pairs - losses);
        p.spirit[h.id] = Math.max(
          -2,
          Math.min(2, p.spirit[h.id] + spiritDelta),
        );
      });
      p.refreshed = nextRefreshed;
    }
    evaluateMemo(g);
    settle(g);
  }
  if (g.mode === "Roguelike" && g.state === "Break") {
    p.draft = true;
    g.choices = options(cards.length, mix(p.seed + 19), p.perks, true);
  }
}
export function reroll(g: Game) {
  const p = g.seasonal;
  if (!p.draft || !p.reroll || g.state !== "Break") return false;
  g.choices = options(
    cards.length,
    mix(p.seed + 91),
    [...p.perks, ...g.choices],
    true,
  );
  p.reroll = false;
  return true;
}
export function checkpoint(g: Game) {
  const p = g.seasonal;
  if (g.mode === "Endless" && g.clock >= p.checkpoint && !p.choice.length) {
    p.choice = options(
      pressures.length,
      mix(p.seed + p.checkpoint),
      [0, 1, 4, 5].filter(
        (k) => stacks(g, k) >= (k === 0 ? 1 : k === 1 ? 4 : 2),
      ),
    );
  }
}
export function blockRoads(g: Game) {
  const count = 2 * stacks(g, 1);
  const roads = Array.from(
    { length: count },
    (_, k) => (k * 5 + g.ops.round) % 12,
  );
  for (const i of roads)
    if (!g.ops.closures.includes(i)) g.ops.closures.push(i);
}
export function escalate(g: Game, i: number) {
  const p = g.seasonal;
  if (g.mode !== "Endless" || !p.choice.includes(i)) return false;
  p.pressure.push(i);
  p.choice = [];
  p.checkpoint += 180;
  g.score += 500;
  if (i === 1) blockRoads(g);
  if (i === 4) g.ops.charges = Math.max(0, g.ops.charges - 1);
  if (i === 5) g.kits = Math.max(0, g.kits - 1);
  return true;
}
export const today = () => new Date().toISOString().slice(0, 10);
export const dailySeed = (date: string) =>
  mix(Number(date.replaceAll("-", "")));
export function code(g: Game) {
  const p = g.seasonal;
  return ["BCN3", p.seed.toString(36), g.day, g.season, p.challenge + 1]
    .join("-")
    .toUpperCase();
}
export function decode(value: string) {
  const m = /^BCN3-([0-9a-z]{1,7})-(\d{1,2})-(\d{1,5})-([0-7])$/i.exec(
    value.trim(),
  );
  if (
    !m ||
    +m[2] < 1 ||
    +m[2] > 15 ||
    +m[3] < 1 ||
    parseInt(m[1], 36) > 0xffffffff
  )
    return;
  return {
    seed: parseInt(m[1], 36),
    day: +m[2],
    season: +m[3],
    challenge: +m[4] - 1,
  };
}
