import type { Game, Call, Hero, Report } from "./game";
export const roles =
  "Scout Vanguard Scout Vanguard Medic Negotiator Scout Responder Vanguard Responder Medic Vanguard Scout Responder Negotiator Responder".split(
    " ",
  );
export const gear = [
  "Standard • no modifiers",
  "Harness • +2 vigor on extractions, +3s rest",
  "Jets • +2 mobility, −1 vigor",
  "Plating • +2 vigor, −1 mobility",
  "Relay • +2 intellect, −1 combat",
  "Diplomat • +2 charisma, −1 intellect",
  "Gauntlets • +2 combat, −1 charisma",
  "Prototype • +3 intellect, −2 vigor",
  "Exosuit • +3 vigor, −2 mobility",
  "Vector • +3 mobility, −2 combat",
];
const changes = [
  [0, 0, 0, 0, 0],
  [0, 2, 0, 0, 0],
  [0, -1, 2, 0, 0],
  [0, 2, -1, 0, 0],
  [-1, 0, 0, 0, 2],
  [0, 0, 0, 2, -1],
  [2, 0, 0, -1, 0],
  [0, -2, 0, 0, 3],
  [0, 3, -2, 0, 0],
  [-2, 0, 3, 0, 0],
];
export const extraction = (c: Call) =>
  c.extraction ?? [0, 4, 6, 8, 13, 16].includes(c.type);
export const speciality = (i: number) =>
  [4, 0, 2, 1, 4, 3, 4, 2, 1, 2, 1, 0, 4, 2, 3, 0][i];
export const gates = [1, 3, 6];
export function train(h: Hero, path: number) {
  const t = h.tier ?? 0;
  if (
    (h.train && h.train !== path) ||
    ![1, 2].includes(path) ||
    t >= 3 ||
    h.wins < gates[t]
  )
    return false;
  h.train = path;
  h.tier = t + 1;
  return true;
}
export function modifier(h: Hero, j: number, reinforced: boolean, c?: Call) {
  const tier = h.tier ?? 0;
  return (
    (h.gear === 1 && (!c || !extraction(c)) ? 0 : changes[h.gear ?? 0][j]) +
    Number(tier >= 2 && j === (h.train === 1 ? speciality(h.id) : 2)) +
    (tier === 3 && h.train === 2 && j === speciality(h.id) && reinforced
      ? 2
      : 0)
  );
}
export const rooms = [
  "Clinic",
  "Training room",
  "Intelligence",
  "Transport",
  "Communications",
  "Research lab",
  "Recruitment",
  "Public relations",
];
export const perks = [
  ["+1 kit", "+2 kits", "+3 kits"],
  ["1 extra drill", "2 extra drills", "3 extra drills"],
  [
    "10s weather warning",
    "20s warning and double scans",
    "30s warning and triple scans",
  ],
  ...[
    "5% faster ground travel",
    "1 extra command",
    "1 experimental loadout",
    "10% hiring discount",
    "+1 local trust per win",
  ].map((name, i) => [
    name,
    [
      "10% faster ground travel",
      "2 extra commands",
      "2 experimental loadouts",
      "20% hiring discount",
      "+2 local trust per win",
    ][i],
    [
      "15% faster ground travel",
      "3 extra commands",
      "3 experimental loadouts",
      "30% hiring discount",
      "+3 local trust per win",
    ][i],
  ]),
];
export const objectives = [
  "Cover all districts",
  "Recover escalations",
  "Complete rescues",
];
export const rewards = ["Gilded frame", "Indigo map", "Star badge"];
export function shift() {
  return {
    pay: 0,
    injuries: 0,
    trust: Array<number>(12).fill(0),
    reports: [] as Report[],
    rows: Array.from({ length: 16 }, () => ({
      sites: 0,
      wins: 0,
      assists: 0,
      away: 0,
      xp: 0,
    })),
  };
}
export function agency() {
  return {
    rooms: rooms.map(() => 0),
    drills: 0,
    chain: [0, 0, 0],
    turn: 0,
    covered: [] as number[],
    rescued: 0,
    recovered: 0,
    earned: [] as number[],
    shift: shift(),
  };
}
export function buy(g: Game, i: number) {
  const a = g.agency,
    l = a.rooms[i],
    cost = (l + 1) * 500;
  if (g.mode !== "Career" || g.state === "Live" || !(l < 3) || g.money < cost)
    return false;
  g.money -= cost;
  a.rooms[i]++;
  if (g.state === "Ready") {
    if (i === 0) g.kits++;
    if (i === 1) a.drills++;
    if (i === 4) g.ops.charges++;
  }
  return true;
}
export function progress(g: Game) {
  const a = g.agency;
  return [
    [a.covered.length, 12],
    [a.recovered, 3],
    [a.rescued, 30],
  ];
}
export function record(g: Game, c: Call, r: Report) {
  const a = g.agency,
    s = a.shift;
  s.reports.unshift(r);
  s.reports.length = Math.min(s.reports.length, 150);
  if (!r.ok) return;
  c.team.forEach((i, k) => {
    const row = s.rows[i];
    row.wins++;
    row.xp++;
    if (k > 0) row.assists++;
    if (c.critical) row.sites++;
  });
  if (g.mode !== "Career") return;
  if (!a.covered.includes(c.site)) a.covered.push(c.site);
  if (c.complication) a.recovered++;
  a.rescued++;
  progress(g).forEach(([n, max], i) => {
    if (n >= max && !a.earned.includes(i)) a.earned.push(i);
  });
}
export function leaders(g: Game) {
  const rows = g.agency.shift.rows;
  return g.owned
    .slice()
    .sort(
      (i, j) =>
        rows[j].sites - rows[i].sites ||
        rows[j].wins - rows[i].wins ||
        rows[j].assists - rows[i].assists,
    );
}
