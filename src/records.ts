import type { Game } from "./game";
import { today } from "./season";
type Result = { saved: number; time: number; injuries: number; won: boolean };
export function records() {
  return {
    wins: 0,
    best: 0,
    perfect: 0,
    safe: 0,
    intercepts: 0,
    rogue: 0,
    longest: 0,
    upset: false,
    districts: [] as number[],
    daily: {} as Record<string, Result>,
    badges: [] as string[],
    style: 0,
  };
}
export function streak(g: Game) {
  const d = g.records.daily;
  let n = 0,
    date = Date.parse(today());
  if (!d[today()]?.won) date -= 86400000;
  while (d[new Date(date).toISOString().slice(0, 10)]?.won) {
    date -= 86400000;
    n++;
  }
  return n;
}
export const badges = [
  "First responder",
  "Flawless",
  "Against all odds",
  "Better together",
  "Untouchable",
  "City of heroes",
  "The long night",
  "Beacon of hope",
];
export const goals = [
  "Resolve a call",
  "Perfect shift",
  "Win below 20%",
  "Unlock 10 techniques",
  "5 injury-free shifts",
  "Sign 16 heroes",
  "Survive 30 minutes",
  "Win a catastrophe run",
];
export function award(g: Game) {
  const a = g.records;
  const earned = [
    a.wins > 0,
    a.perfect > 0,
    a.upset,
    Object.values(g.bonds).filter((n) => n >= 5).length >= 10,
    a.safe >= 5,
    g.owned.length === 16,
    a.longest >= 1800,
    a.rogue > 0,
  ];
  earned.forEach((x, i) => {
    if (x && !a.badges.includes(badges[i])) a.badges.push(badges[i]);
  });
}
export function logShift(career: Game, g: Game) {
  const a = career.records,
    p = g.seasonal;
  if (p.practice) {
    if (p.date) {
      const r = {
        saved: g.completed,
        time: p.elapsed,
        injuries: g.agency.shift.injuries,
        won: g.state !== "Lost" && g.completed > g.missed,
      };
      const old = a.daily[p.date];
      if (
        !old ||
        +r.won > +old.won ||
        (r.won === old.won &&
          (r.saved > old.saved ||
            (r.saved === old.saved &&
              (r.time < old.time ||
                (r.time === old.time && r.injuries < old.injuries)))))
      )
        a.daily[p.date] = r;
    }
    return;
  }
  if (p.recorded) return;
  p.recorded = true;
  const before = a.badges.length;
  a.wins += g.completed;
  a.intercepts += p.intercepts;
  a.best = Math.max(a.best, g.score - p.startScore);
  if (g.completed > 0 && g.state !== "Lost") {
    if (!g.missed) a.perfect++;
    if (!g.agency.shift.injuries) a.safe++;
  }
  if (g.state === "Won") a.rogue++;
  if (g.mode === "Endless") a.longest = Math.max(a.longest, g.clock);
  for (const r of g.agency.shift.reports)
    if (r.ok) {
      if (r.odds > 0 && r.odds < 20) a.upset = true;
      if (r.site !== undefined && !a.districts.includes(r.site))
        a.districts.push(r.site);
    }
  award(career);
  p.awards = a.badges.slice(before);
}
