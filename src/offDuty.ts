import type { Game, Report, Call } from "./game";
import { bondKey } from "./partners";

export const personalities = [
  ["Methodical", "I want to run point. I've mapped every exit twice."],
  ["Protective", "Let me take backup duty. Nobody gets left in there."],
  ["Independent", "Give me a clean approach. One quiet win is all I need."],
  ["Steadfast", "Put me between the trouble and a teammate."],
  ["Compassionate", "I can take the lead today. Let me get someone home."],
  ["Diplomatic", "Pair me up. I'll handle the talking."],
  ["Watchful", "Let me call the shots on one job. I know these streets."],
  ["Competitive", "Put me on a team. First one there buys dinner."],
  ["Unshakable", "Give me the lead. I can hold the line."],
  ["Curious", "Two signals. One route. Shall we fly together?"],
  ["Patient", "I'd like to lead a call. Let's do this carefully."],
  ["Reckless", "Bet we can get a win together before the coffee gets cold."],
  ["Precise", "I have a plan. I'll need the lead on one call."],
  ["Impulsive", "Pair me with someone who can keep up."],
  ["Expressive", "Let me take the lead. I want them to hear a familiar voice."],
  ["Intense", "Send someone with me. I'll keep the heat off them."],
] as const;
// Milestones use the hero's specialty, independent of the current inbox.
export const goals: [
  string,
  (c: Call, k: number, rescue: boolean) => boolean,
][] = [
  ["Lead a team", (c, k) => k === 0 && c.team.length > 1],
  ["Back up a teammate", (_, k) => k > 0],
  ["Win a solo call", (c) => c.team.length === 1],
  ["Protect an extraction", (_, __, rescue) => rescue],
  ["Complete an extraction", (_, __, rescue) => rescue],
  ["Win with a partner", (c) => c.team.length > 1],
  ["Secure a linked site", (c) => !!c.linked],
  ["Catch a moving target", (c) => !!c.chase],
  ["Hold the lead", (_, k) => k === 0],
  ["Win a pursuit", (c) => !!c.chase],
  [
    "Help a team extract civilians",
    (c, _, rescue) => rescue && c.team.length > 1,
  ],
  ["Beat odds of 70% or less", (c) => c.odds <= 70],
  ["Win a scanned or mapped call", (c) => c.scan !== undefined || !!c.mapped],
  ["Win an urgent dispatch", (c) => !!c.urgent],
  ["Win with a three-hero team", (c) => c.team.length >= 3],
  ["Contain a fire or meteor", (c) => c.type === 0 || c.type === 11],
];
export type RequestKind = "lead" | "pair" | "leave" | "assist";
export type RequestNote = {
  hero: number;
  partner?: number;
  kind: RequestKind;
  shift: string;
  state: "open" | "promised" | "declined" | "kept" | "broken" | "expired";
};
export function offDuty() {
  return {
    inbox: [] as RequestNote[],
    shift: "",
    radioUsed: false,
    strain: {} as Record<string, number>,
    files: Array.from({ length: 16 }, () => ({
      streak: 0,
      best: 0,
      rescues: 0,
      kept: 0,
      signature: 0,
      foil: false,
      highlight: "",
      lowest: 101,
    })),
  };
}
export const inCareer = (g: Game) =>
  g.mode === "Career" && !g.seasonal.practice;
export const stamp = (g: Game) =>
  "S" + g.season + " / " + String(g.day).padStart(2, "0");
export const currentNotes = (g: Game) =>
  g.duty.inbox.filter((n) => n.shift === stamp(g));
export const waiting = (g: Game) =>
  currentNotes(g).filter((n) => n.state === "open").length;
export const away = (g: Game, i: number) =>
  inCareer(g) &&
  currentNotes(g).some(
    (n) => n.hero === i && n.kind === "leave" && n.state === "promised",
  );
export function mail(g: Game) {
  if (!inCareer(g) || g.duty.shift === stamp(g) || g.state !== "Ready") return;
  const d = g.duty;
  d.shift = stamp(g);
  d.radioUsed = false;
  const line = g.line;
  const start = (((g.season - 1) * 15 + g.day - 1) * 2) % line.length;
  const tired = line.find(
    (i) =>
      g.seasonal.morale &&
      (g.seasonal.fatigue[i] >= 4 || g.seasonal.spirit[i] <= -2),
  );
  const first = tired ?? line[start];
  const second =
    line.find((i, k) => k >= start + 1 && i !== first) ??
    line.find((i) => i !== first);
  const requests: RequestNote[] = [];
  for (const i of [first, second]) {
    if (i === undefined) continue;
    const kind = i === tired ? "leave" : i % 2 ? "pair" : "lead";
    const candidates = line.filter((j) => j !== i && j !== tired);
    const partner =
      kind === "pair" ? candidates[(g.day - 1) % candidates.length] : undefined;
    requests.push({ hero: i, shift: d.shift, kind, partner, state: "open" });
  }
  d.inbox = [...requests, ...d.inbox].slice(0, 48);
}
export function spirit(g: Game, i: number, n: number) {
  if (g.seasonal.morale)
    g.seasonal.spirit[i] = Math.max(-2, Math.min(2, g.seasonal.spirit[i] + n));
}
export function reply(
  g: Game,
  n: RequestNote,
  choice: "yes" | "no" | "counter",
) {
  if (
    !inCareer(g) ||
    !currentNotes(g).includes(n) ||
    n.state !== "open" ||
    !["Ready", "Live"].includes(g.state)
  )
    return false;
  if (choice === "no") {
    n.state = "declined";
    return true;
  }
  if (n.kind === "leave" && (g.state !== "Ready" || choice === "counter"))
    return false;
  if (
    n.kind !== "leave" &&
    (!g.line.includes(n.hero) ||
      (choice === "yes" &&
        n.partner !== undefined &&
        !g.line.includes(n.partner)))
  )
    return false;
  if (choice === "counter") {
    n.kind = "assist";
    delete n.partner;
  }
  n.state = "promised";
  return true;
}
export const strain = (g: Game, i: number, j: number) =>
  inCareer(g) ? (g.duty.strain[bondKey(i, j)] ?? 0) : 0;
export const mastered = (g: Game, i: number) =>
  inCareer(g) && g.duty.files[i].signature >= 3;
export function fileReport(
  g: Game,
  r: Report,
  rescue: boolean,
  c: Call,
  names: string[],
) {
  if (!inCareer(g)) return;
  const team = r.crew ?? [];
  for (const [k, i] of team.entries()) {
    const f = g.duty.files[i];
    for (const j of team.slice(k + 1)) {
      const key = bondKey(i, j);
      g.duty.strain[key] = Math.max(
        0,
        Math.min(2, strain(g, i, j) + (r.ok ? -1 : 1)),
      );
    }
    f.streak = r.ok ? f.streak + 1 : 0;
    f.best = Math.max(f.best, f.streak);
    if (!r.ok) continue;
    if (rescue) f.rescues++;
    if (r.odds < f.lowest) {
      f.lowest = r.odds;
      f.highlight = r.title + " · " + stamp(g);
    }
    if (goals[i][1](c, k, rescue)) {
      f.signature++;
      if (f.signature === 3)
        (r.earned ??= []).push(names[i] + " · Quick recovery");
    }
    for (const n of currentNotes(g)) {
      if (n.hero !== i || n.state !== "promised") continue;
      if (
        (n.kind === "lead" && k === 0) ||
        (n.kind === "pair" && team.includes(n.partner!)) ||
        n.kind === "assist"
      ) {
        n.state = "kept";
        f.kept++;
        spirit(g, i, 1);
        if (n.kind !== "assist")
          g.seasonal.fatigue[i] = Math.max(0, g.seasonal.fatigue[i] - 1);
        r.note += " · " + names[i] + " · Promise kept";
        if (f.kept === 3)
          (r.earned ??= []).push(names[i] + " · Midnight print");
      }
    }
  }
}
export function settle(g: Game) {
  if (!inCareer(g)) return;
  for (const n of currentNotes(g)) {
    if (n.state === "open") n.state = "expired";
    if (n.state !== "promised") continue;
    const i = n.hero;
    if (n.kind === "leave" && g.agency.shift.rows[i].away === 0) {
      n.state = "kept";
      g.duty.files[i].kept++;
      g.seasonal.fatigue[i] = 0;
      spirit(g, i, 1);
    } else {
      n.state = "broken";
      spirit(g, i, -1);
    }
  }
}
// A single voluntary backup response per shift, separate from paired techniques.
export function fieldReply(
  g: Game,
  lead: number,
  helper: number,
  answer: "accept" | "decline" | "redirect",
) {
  if (
    !inCareer(g) ||
    g.state !== "Live" ||
    g.duty.radioUsed ||
    helper === lead ||
    ![lead, helper].every((i) => g.line.includes(i) && !away(g, i))
  )
    return;
  g.duty.radioUsed = true;
  const key = bondKey(lead, helper);
  if (answer === "accept") {
    g.duty.strain[key] = Math.max(0, strain(g, lead, helper) - 1);
    spirit(g, helper, 1);
  } else if (answer === "decline")
    g.duty.strain[key] = Math.min(2, strain(g, lead, helper) + 1);
  else if (g.seasonal.morale)
    g.seasonal.fatigue[helper] = Math.max(0, g.seasonal.fatigue[helper] - 1);
}
