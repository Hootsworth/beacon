import {away} from "./offDuty";
import type { Call, Game } from "./game";
import { mix } from "./season";

export type HeroQuirk = { name: string; summary: string };

export const QUIRKS: Record<number, HeroQuirk> = {
  0: {
    name: "By the manual",
    summary: "+5% odds on intellect-led calls.",
  },
  1: {
    name: "Door tax",
    summary: "+6% odds on raids & standoffs, −$25 repair fee on Career wins.",
  },
  2: {
    name: "Camera shy",
    summary: "Auto-scouts signal & impostor calls; −4% odds on crowd crushes.",
  },
  3: {
    name: "Heavy plating",
    summary: "Immune to crane & debris injuries; +5% odds when reinforcing.",
  },
  4: {
    name: "Double espresso",
    summary: "Recovers +1 med kit on first clean extraction win each shift.",
  },
  5: {
    name: "Local favorite",
    summary: "+2 extra district trust on Career rescues.",
  },
  6: {
    name: "Field marshal",
    summary: "+5% odds when deployed with a partner on linked calls.",
  },
  7: {
    name: "Speed freak",
    summary: "+6% odds when intercepting moving targets.",
  },
  8: {
    name: "Thick skin",
    summary: "Never loses morale on failed calls.",
  },
  9: {
    name: "Clear sky",
    summary: "Ignores Thunderstorm travel slowdown for fast flyers.",
  },
  10: {
    name: "Quiet recovery",
    summary: "Reduces shift fatigue gain by 1 for squadmates who worked with Grove.",
  },
  11: {
    name: "Side bet",
    summary: "+$35 bonus cash on Career wins with ≤70% odds.",
  },
  12: {
    name: "Cold trace",
    summary: "+5% odds on scanned or mapped calls.",
  },
  13: {
    name: "Clutch wire",
    summary: "+6% odds when dispatched in the last 8 seconds.",
  },
  14: {
    name: "Loudspeaker",
    summary: "+6% odds on crowd, hostage & impostor calls.",
  },
  15: {
    name: "Runs hot",
    summary: "+6% odds on fires & meteors; +1 fatigue unless Grove or Pulse is on duty.",
  },
};

export function quirkOdds(
  g: Game,
  c: Call,
  ids: number[],
  goal: number[],
): number {
  let bonus = 0;
  const top = Math.max(...goal);
  if (ids.includes(0) && goal[4] === top) bonus += 5;
  if (ids.includes(1) && (c.type === 7 || c.type === 8)) bonus += 6;
  if (ids.includes(2) && c.type === 4) bonus -= 4;
  if (ids.includes(3) && c.support === 3) bonus += 5;
  if (ids.includes(6) && c.linked && ids.length >= 2) bonus += 5;
  if (ids.includes(7) && c.chase) bonus += 6;
  if (ids.includes(12) && (c.scan !== undefined || c.mapped)) bonus += 5;
  if (ids.includes(13) && (c.left <= 8 || c.urgent)) bonus += 6;
  if (ids.includes(14) && (c.type === 4 || c.type === 8 || c.type === 10))
    bonus += 6;
  if (ids.includes(15) && (c.type === 0 || c.type === 11)) bonus += 6;
  void g;
  return bonus;
}

export const veilAutoScout = (c: Call, ids: number[]) =>
  ids.includes(2) && (c.type === 2 || c.type === 10);

export const alloyInjuryImmune = (c: Call, id: number) =>
  id === 3 && (c.type === 6 || c.type === 11);

export const nimbusIgnoresStorm = (g: Game, ids: number[]) =>
  g.weather === 1 &&
  ids.includes(9) &&
  ids.every((i) => i === 9 || i === 7 || i === 15);

export function mentorshipPair(
  g: Game,
  ids: number[],
): { mentor: number; rookie: number } | null {
  if (ids.length < 2) return null;
  const mentors = ids
    .filter((i) => g.heroes[i].level >= 4)
    .sort((a, b) => g.heroes[b].level - g.heroes[a].level);
  const rookies = ids
    .filter((i) => g.heroes[i].level <= 2)
    .sort((a, b) => g.heroes[a].level - g.heroes[b].level);
  if (!mentors.length || !rookies.length || mentors[0] === rookies[0])
    return null;
  return { mentor: mentors[0], rookie: rookies[0] };
}

export const MENTOR_BANTER: [string, string][] = [
  [
    "Watch the corners first — paperwork only hurts when you miss a door.",
    "Copy that. Taking notes at fifty miles an hour.",
  ],
  [
    "Breathe on entry, clear left, then brag on comms.",
    "Got it: breathe, clear, brag. Love the order.",
  ],
  [
    "Stick on my shoulder and don't try anything cute until we're inside.",
    "Define 'cute.' Like flipping over the railing?",
  ],
  [
    "Good instincts out there. Let me take the paperwork hit this shift.",
    "Okay, maybe the veterans actually know a trick or two.",
  ],
];

export const needsBreak = (g: Game, id: number) =>
  g.mode === "Career" &&
  !g.seasonal.practice &&
  g.seasonal.morale &&
  ((g.seasonal.fatigue[id] ?? 0) >= 5 || (g.seasonal.spirit[id] ?? 0) <= -2);

export const isRefreshed = (g: Game, id: number) =>
  g.mode === "Career" &&
  !g.seasonal.practice &&
  (g.seasonal.refreshed ?? []).includes(id);

export const BREAK_GRUMBLES = [
  "I literally left a sticky note asking for one shift off.",
  "Sure, send me out on fumes. Tell my coffee I miss it.",
  "If I yawn into an open mic, that's on Dispatch.",
  "My knees filed a complaint with Civic Hall ten minutes ago.",
  "Going. Slowly. Under loud protest.",
  "Reminder: I am running on spite and stale granola right now.",
];

export type ShiftMemo = {
  id: string;
  hero: number;
  title: string;
  note: string;
  reward: string;
  done: boolean;
  failed: boolean;
};

type MemoDef = {
  id: string;
  hero: number;
  title: string;
  note: string;
  reward: string;
  check: (g: Game) => boolean;
  apply: (g: Game) => void;
};

const MEMO_DEFS: MemoDef[] = [
  {
    id: "rumble-bus",
    hero: 1,
    title: "Niece's bus route",
    note: "Hey boss, my niece's bus cuts through today's opening shift. Get me 2 clean rescues and I'll buy the good coffee.",
    reward: "+$180 & +1 Rumble morale",
    check: (g) => g.completed > 0 && g.agency.shift.rows[1].wins >= 2,
    apply: (g) => {
      g.money += 180;
      g.agency.shift.pay += 180;
      g.seasonal.spirit[1] = Math.min(2, g.seasonal.spirit[1] + 1);
    },
  },
  {
    id: "pulse-no-solo",
    hero: 4,
    title: "No solo riots",
    note: "Running on double espresso today. Finish with zero new injuries and I'll restock an extra med kit for next shift.",
    reward: "+1 Med kit & +1 Pulse morale",
    check: (g) => g.completed > 0 && g.agency.shift.injuries === 0,
    apply: (g) => {
      g.kits++;
      g.seasonal.spirit[4] = Math.min(2, g.seasonal.spirit[4] + 1);
    },
  },
  {
    id: "jet-bet",
    hero: 7,
    title: "Breakroom bet",
    note: "Bet Sentry fifty bucks I clear two calls before clock-out. Back me up and we split the pot.",
    reward: "+$200 & +1 Jet morale",
    check: (g) => g.completed > 0 && g.agency.shift.rows[7].wins >= 2,
    apply: (g) => {
      g.money += 200;
      g.agency.shift.pay += 200;
      g.seasonal.spirit[7] = Math.min(2, g.seasonal.spirit[7] + 1);
    },
  },
  {
    id: "lux-clean",
    hero: 0,
    title: "Clean blotter",
    note: "Civic Hall is reading today's report line by line. Resolve at least 3 calls with zero misses and they'll cut a bonus.",
    reward: "+$220 & +1 Lux morale",
    check: (g) => g.completed >= 3 && g.missed === 0,
    apply: (g) => {
      g.money += 220;
      g.agency.shift.pay += 220;
      g.seasonal.spirit[0] = Math.min(2, g.seasonal.spirit[0] + 1);
    },
  },
  {
    id: "veil-stealth",
    hero: 2,
    title: "Keep it quiet",
    note: "Don't ask why, just send me out on one call with a partner today. I'll pay back the favor from my intel drawer.",
    reward: "+$160 & +1 Veil morale",
    check: (g) =>
      g.completed > 0 &&
      g.agency.shift.reports.some(
        (r) => r.ok && r.crew?.includes(2) && (r.crew?.length ?? 0) >= 2,
      ),
    apply: (g) => {
      g.money += 160;
      g.agency.shift.pay += 160;
      g.seasonal.spirit[2] = Math.min(2, g.seasonal.spirit[2] + 1);
    },
  },
  {
    id: "solstice-pairs",
    hero: 5,
    title: "Team bonding",
    note: "Two partnered wins this shift! Everybody's been way too tense around the microwave lately.",
    reward: "+$180 & +1 Solstice morale",
    check: (g) =>
      g.completed > 0 &&
      g.agency.shift.reports.filter((r) => r.ok && (r.crew?.length ?? 0) >= 2)
        .length >= 2,
    apply: (g) => {
      g.money += 180;
      g.agency.shift.pay += 180;
      g.seasonal.spirit[5] = Math.min(2, g.seasonal.spirit[5] + 1);
    },
  },
];

export function pickMemo(g: Game): ShiftMemo | null {
  if (g.mode !== "Career" || g.seasonal.practice) return null;
  const pool = MEMO_DEFS.filter((m) => g.line.includes(m.hero) && !away(g,m.hero));
  if (!pool.length) return null;
  const def = pool[mix(g.seasonal.seed + g.day * 53 + g.season * 17) % pool.length];
  return {
    id: def.id,
    hero: def.hero,
    title: def.title,
    note: def.note,
    reward: def.reward,
    done: false,
    failed: false,
  };
}

export function evaluateMemo(g: Game) {
  const memo = g.seasonal.memo;
  if (!memo || memo.done || memo.failed) return;
  const def = MEMO_DEFS.find((m) => m.id === memo.id);
  if (!def) return;
  if (def.check(g)) {
    memo.done = true;
    def.apply(g);
  } else if (g.completed > 0 || g.missed > 0) {
    memo.failed = true;
  }
}
