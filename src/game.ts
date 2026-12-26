import {assignedElsewhere,cases,caseReport,threat,tag,evidence,mobility,villains} from "./manhunt";
import {inCareer} from "./offDuty";
import {offDuty, mail, fileReport, away, strain, mastered} from "./offDuty";
import { variant, rival } from "./pressure";
import { records } from "./records";
import {
  season,
  charges,
  stacks,
  blockRoads,
  checkpoint,
  nextRound,
  finish,
  has,
  track,
  capacity,
  decode,
  dailySeed,
  mix,
} from "./season";
import {
  partner,
  bondKey,
  otherSite,
  mastery,
  technique,
  moves,
  travelFactor,
  medals,
  rivalryState,
  type Move,
} from "./partners";
import {
  operations,
  chains,
  notice,
  road,
  chasePath,
  chaseFrac,
  movingPoint,
  along,
  at,
  type Chase,
} from "./crossed";
import { agency, shift, modifier, record, extraction } from "./agency";
import {
  alloyInjuryImmune,
  isRefreshed,
  mentorshipPair,
  nimbusIgnoresStorm,
  quirkOdds,
  veilAutoScout,
} from "./workplace";
import { landing, inside } from "./ball";
export const names =
  "Lux Rumble Veil Alloy Pulse Solstice Sentry Jet Geode Nimbus Grove Vixen Argent Surge Echo Cinder".split(
    " ",
  );
export const skills = ["Combat", "Vigor", "Mobility", "Charisma", "Intellect"];
export const powers = [
  "Spectrum",
  "Iron fist",
  "Ghost step",
  "Overdrive",
  "Triage",
  "Rally",
  "Recon",
  "Slipstream",
  "Quartz skin",
  "Jetstream",
  "Renewal",
  "Ambush",
  "Wiretap",
  "Surge field",
  "Chorus",
  "Afterburn",
];
const traits = [4, 0, 2, 1, 5, 3, 4, 6, 1, 6, 5, 0, 4, 2, 3, 6];
export function trait(i: number) {
  return (
    [
      ...skills.map((s) => "+1 " + s),
      "Team rests twice as fast",
      "Direct flight",
    ][traits[i]] + (traits[i] === 4 ? " • Reveals targets" : "")
  );
}
const base = [
  "22536",
  "65221",
  "31554",
  "56113",
  "14246",
  "23364",
  "43415",
  "32533",
  "46123",
  "32623",
  "25343",
  "62332",
  "41326",
  "35521",
  "12266",
  "64222",
];
export type Mode = "Career" | "Endless" | "Roguelike";
export type Point = [number, number];
export const hq: Point = [0, 0];
export const sites: Point[] = [
  [-3, -2],
  [3, 0],
  [-2, 2],
  [1, -3],
  [1, 2],
  [-1, -3],
  [4, 2],
  [-4, 0],
  [2, -1],
  [0, 3],
  [-2, -1],
  [2, 3],
];
export const districts = [
  "West Quay",
  "Arc Plaza",
  "Southbank",
  "North Station",
  "Mercy Hospital",
  "Kingscourt",
  "Beacon Yards",
  "Pier Nine",
  "East Market",
  "Waterworks",
  "Civic Hall",
  "Portside",
];
export const incidents = [
  [
    "Dock fire",
    "A welding torch ignited the dry dock. Two workers are trapped under a beam.",
    "Lift the beam|Reach the crew before the roof gives way",
    "26312",
  ],
  [
    "Skyline pursuit",
    "A courier with stolen medical supplies is jumping between rooftops.",
    "Close the gap|Intercept without a fight",
    "41532",
  ],
  [
    "Signal lost",
    "The last ferry went dark. The radio keeps playing the same three notes.",
    "Decode the signal|Calm the passengers",
    "12246",
  ],
  [
    "Runaway express",
    "A train is racing toward a closed platform. Its brakes are locked.",
    "Board the train|Override the controls",
    "22515",
  ],
  [
    "Crowd crush",
    "A false alarm has sent hundreds toward a single locked exit.",
    "Direct the crowd|Hold the gate open",
    "14262",
  ],
  [
    "Rogue drones",
    "Delivery drones are dropping parcels onto traffic. Their controller is nearby.",
    "Track the controller|Disable the swarm",
    "52315",
  ],
  [
    "Crane collapse",
    "A steel boom hangs over a busy intersection. Cars are still passing beneath it.",
    "Support the load|Clear the street",
    "35232",
  ],
  [
    "Night raid",
    "A masked crew is emptying the customs warehouse. Their boat is waiting.",
    "Stop the raiders|Block the getaway",
    "63411",
  ],
  [
    "Hostage call",
    "A nervous thief has barricaded the shop. The owner is still inside.",
    "Negotiate a release|Disarm the thief",
    "42252",
  ],
  [
    "Valve failure",
    "Floodwater is rising in a service tunnel. Someone must shut the right valve.",
    "Resist the current|Read the pressure gauges",
    "15215",
  ],
  [
    "Double agent",
    "Two identical officials are giving conflicting evacuation orders.",
    "Spot the impostor|Restore public trust",
    "11155",
  ],
  [
    "Falling star",
    "A meteor fragment is shedding sparks over the harbour.",
    "Intercept in midair|Absorb the impact",
    "25512",
  ],
  [
    "Grid failure",
    "A surge has cut power to the hospital. The backup battery is draining fast.",
    "Isolate the fault|Carry a new transformer into place",
    "27517",
  ],
  [
    "Tunnel shock",
    "A tremor has cracked the station roof. Two trains are heading straight for the terminal.",
    "Reach the signal tower|Reset the emergency brakes",
    "32726",
  ],
  [
    "Reservoir breach",
    "The city main has ruptured. Floodwater is rushing into the drinking water supply.",
    "Brace the spillway|Redirect the current",
    "28416",
  ],
  [
    "Emergency power",
    "The grid is down. A field generator at this site is the last hope for the intensive care unit.",
    "Lift the generator|Synchronise the feed",
    "36318",
  ],
  [
    "Platform rescue",
    "The brakes failed. Evacuate passengers through the maintenance exit before the train hits.",
    "Keep people calm|Clear the platform fast",
    "23672",
  ],
  [
    "Last clean line",
    "The main is contaminated. A manual bypass here can save the water supply.",
    "Force open the old gate|Seal the exposed pipe",
    "67214",
  ],
];
export type Hero = {
  id: number;
  stats: number[];
  xp: number;
  level: number;
  points: number;
  train: number;
  tier?: number;
  gear?: number;
  wins: number;
  rest: number;
  restTotal?: number;
  injury?: number;
  feats?: number[];
  pace?: number;
  variant?: boolean;
};
export type Call = {
  suspect?: number;
  raidSite?: number;
  fieldWin?: boolean;
  order?: "breach"|"evacuate"|"withdraw"|"redirect"|"pursue";
  id: number;
  site: number;
  type: number;
  left: number;
  scan?: number;
  closed?: boolean;
  relay?: number;
  chase?: Chase;
  sentAt?: number;
  outcome?: string;
  options?: { from: number; to: number; shape: number[] }[];
  urgent?: boolean;
  hops?: number;
  margin?: number;
  move?: Move;
  mapped?: boolean;
  brief?: string[];
  special?: "Recovery" | "Heist" | "Bonus";
  linked?: boolean;
  extraction?: boolean;
  phase: "Open" | "Outbound" | "Working" | "Decision" | "Returning";
  team: number[];
  total: number;
  route: Point[];
  critical: string;
  rescue: boolean;
  recruit: number;
  odds: number;
  extra?: number;
  complication?: string;
  goal?: number[];
  supportDuration?: number;
  supportAt?: number;
  supportRoute?: Point[];
  support?: number;
  crossing?: number;
};
export type Report = {
  title: string;
  time?: number;
  depart?: number;
  trace?: Point[];
  kind?: number;
  backup?: Point[];
  backupAt?: number;
  comparison?: { from: number; to: number; shape: number[] };
  id?: number;
  site?: number;
  pos?: Point;
  ball?: Point;
  seed?: number;
  crew?: number[];
  ok: boolean;
  odds: number;
  team: number[];
  target: number[];
  note: string;
  revealed?: number[];
  promoted?: [number,number][];
  injured?: number;
  clutch?: boolean;
  rivalryResolved?: string;
  mentorship?: [number, number];
  earned?: string[];
};
export const heroes = (): Hero[] =>
  base.map((v, id) => ({
    id,
    stats: [...v].map(Number),
    xp: 0,
    level: 1,
    points: 0,
    train: 0,
    tier: 0,
    gear: 0,
    wins: 0,
    rest: 0,
  }));
export function fresh(mode: Mode = "Career", seed = Date.now() >>> 0) {
  return {
    mode,
    seed,
    records: records(),
    duty: offDuty(),
    cases: cases(),
    seasonal: season(seed),
    ops: operations(),
    agency: agency(),
    heroes: heroes(),
    owned: [0, 1, 2, 3, 4, 5, 6, 7],
    line: [0, 1, 2, 3, 4, 5, 6, 7],
    spentPairs: [] as string[],
    bonds: {} as Record<string, number>,
    rivalries: {} as Record<string, number>,
    trust: sites.map(() => 50),
    kits: 2,
    weather: 0,
    money: 0,
    rankXP: 0,
    season: 1,
    day: 1,
    rep: 80,
    score: 0,
    streak: 0,
    clock: 0,
    next: 10,
    serial: 0,
    calls: [] as Call[],
    log: [] as Report[],
    results: [] as Report[],
    state: "Ready" as "Ready" | "Live" | "Break" | "Won" | "Lost",
    boost: [] as number[],
    choices: [] as number[],
    saved: 0,
    completed: 0,
    missed: 0,
    tip: "",
  };
}
export type Game = ReturnType<typeof fresh>;
function rand(g: Game) {
  g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
  return g.seed / 4294967296;
}
function pick(g: Game, list: number[]) {
  return list[Math.floor(rand(g) * list.length)];
}
export const finale = (g: Game) => g.mode === "Roguelike" && g.day === 7;
export const length = (g: Game) => (finale(g) ? 105 : 120);
export const rank = (g: Game) => 1 + Math.floor(g.rankXP / 6);
export const mod = (g: Game) => (g.mode === "Career" ? (g.season - 1) % 4 : 0);
export const mods = [
  "Standard operations",
  "Crime wave · more calls",
  "Storm · longer trips",
  "Relief fund · double pay",
];
export function start(mode: Mode, career?: Game, seed?: number) {
  const g = fresh(mode, seed);
  if (mode === "Endless" && career) {
    g.heroes = structuredClone(career.heroes);
    g.bonds = { ...career.bonds };
    g.rivalries = { ...career.rivalries };
    g.trust = career.trust.slice();
    g.heroes.forEach((h) => {
      h.rest = 0;
      h.restTotal = 0;
    });
    g.owned = career.owned.slice();
    g.line = career.line.slice();
  }
  if (mode === "Roguelike") {
    const pool = names.map((_, i) => i);
    g.line = Array.from(
      { length: 8 },
      () => pool.splice(Math.floor(rand(g) * pool.length), 1)[0],
    );
    g.owned = g.line.slice();
  }
  setup(g);
  return g;
}
export const vital = ["Hospital", "Transit hub", "Water supply"];
export function setup(g: Game) {
  g.cases.raidUsed=false;
  g.spentPairs = [];
  g.ops = operations(g.ops.threat);
  nextRound(g);
  g.clock = 0;
  g.agency.shift = shift();
  g.agency.drills = g.agency.rooms[1];
  g.kits = 2 + g.agency.rooms[0] + Number(has(g, 1));
  g.weather = (g.day + g.season - 2) % 4;
  g.completed = g.missed = g.saved = 0;
  g.next = 11;
  g.state = "Ready";
  mail(g);
  g.calls = [];
  g.results = [];
  g.tip = "";
  g.heroes.forEach((h) => {
    h.rest = 0;
    h.restTotal = 0;
  });
  if (finale(g)) [4, 3, 9].forEach((s, i) => spawn(g, s, 12 + i, vital[i]));
  else {
    const kind = (g.day + g.season - 2) % chains.length;
    const pair = chains[kind];
    spawn(g, pair.sites[0], pair.types[0]);
    const [site, type] = [
      [1, 1],
      [7, 7],
      [5, 3],
    ][kind];
    spawn(g, site, type);
    const pursuit = g.calls[1];
    pursuit.chase ??= chasePath(
      sites[site],
      g.clock,
      pursuit.left,
      type === 3 ? "Rail" : "Ground",
    );
    if(inCareer(g)) tag(g,pursuit,g.cases.target);
    if (type === 7)
      pursuit.brief = [
        "Getaway van",
        "The customs raiders are speeding along the quay. Cut them off before the next junction.",
        "Block the van|Stop the crew",
        "52421",
      ];
    spawn(g, pair.sites[1], pair.types[1]);
    linkPair(g, kind, g.calls[0], g.calls[2]);
    g.seasonal.district = [...g.calls].sort(
      (a, b) => g.trust[a.site] - g.trust[b.site],
    )[0].site;
    g.seasonal.communityCall = g.calls.find(
      (c) => c.site === g.seasonal.district,
    )!.id;
  }
}
export function spawn(
  g: Game,
  site: number,
  type: number,
  critical = "",
  rescue = false,
) {
  const recruit =
    g.mode === "Career" && g.day % 3 === 0 && g.clock === 0 && !g.calls.length
      ? ([0, 1, 2]
          .map((k) => 11 + ((g.agency.turn + k) % 3))
          .find(
            (i) =>
              !g.owned.includes(i) &&
              g.agency.chain[i - 11] < (i === 13 ? 1 : 2),
          ) ?? -1)
      : -1;
  if (recruit >= 0) g.agency.turn = (recruit - 10) % 3;
  const left = critical
    ? rescue
      ? 24
      : 36 + g.calls.length * 8
    : Math.max(16, 33 + (g.calls.length % 3) * 5 - g.day * 0.6);
  const deadline =
    left + (has(g, 2) ? 5 : 0) + (critical ? 0 : trustSeconds(g, site));
  g.calls.push({
    site,
    type,
    critical,
    rescue,
    chase:
      type === 1 && !critical && !g.calls.some((v) => v.chase)
        ? chasePath(sites[site], g.clock, deadline)
        : undefined,
    id: ++g.serial,
    left: deadline,
    total: deadline,
    phase: "Open",
    team: [],
    route: [],
    recruit,
    odds: 0,
  });
}
export const slots = (c: Call) =>
  c.critical || c.raidSite!==undefined
    ? 3
    : c.linked || c.special || c.chase
      ? 2
      : c.type % 4 === 3
        ? 1
        : 2;
export function target(g: Game, c: Call) {
  if (c.goal) return c.goal;
  const scale =
    1 +
    Math.min(
      0.45,
      (g.day - 1) * 0.022 +
        (g.season - 1) * 0.03 +
        (g.mode === "Endless" ? g.clock / 1100 : 0),
    );
  return [...brief(c)[3]].map((n, j) =>
    Math.min(10, Math.round(+n * scale) + (c.extra === j ? 2 : 0)),
  );
}
export const scout = (g: Game, ids: number[]) =>
  (g.weather !== 2 ||
    ids.some(
      (i) =>
        g.heroes[i].train === 1 &&
        (g.heroes[i].tier ?? 0) >= 2 &&
        traits[i] === 4,
    )) &&
  ids.some((i) => traits[i] === 4 && g.heroes[i].wins);
export const scoutCall = (g: Game, ids: number[], c: Call) =>
  scout(g, ids) || veilAutoScout(c, ids);
export function stats(g: Game, ids: number[], c?: Call) {
  if (!ids.length) return [0, 0, 0, 0, 0];
  // Include the proposed backup in the same modifiers as a deployed team.
  const reinforced =
    c?.support !== undefined ||
    !!(c && canSupport(c) && ids.length > c.team.length);
  return skills.map((_, j) =>
    Math.min(
      10,
      Math.max(
        1,
        ids.reduce(
          (s, i) =>
            s +
            Math.max(1, g.heroes[i].stats[j] - Number(!!g.heroes[i].injury)) +
            modifier(g.heroes[i], j, reinforced, c) +
            Number(g.heroes[i].wins > 0 && traits[i] === j) +
            Number(isRefreshed(g, i)),
          0,
        ) +
          g.boost.filter((v) => v === j).length -
          Number(g.weather === 3 && j === 1),
      ),
    ),
  );
}
// Each adjacent pair of radar axes spans a triangle. Split crossing edges at their intersection.
export function coverage(a: number[], b: number[]) {
  let sum = 0,
    area = 0;
  b.forEach((x, i) => {
    const k = (i + 1) % 5,
      y = b[k],
      u = a[i],
      v = a[k];
    area += x * y;
    if ((u - x) * (v - y) >= 0) sum += Math.min(x * y, u * v);
    else {
      const t = (v * (x - u)) / (v * x - u * y);
      sum += Math.min(u, x) * y * t + Math.min(v, y) * x * (1 - t);
    }
  });
  return sum / area;
}
export function upgrade(g: Game) {
  g.records ??= records();
  g.duty ??= offDuty();
  g.cases ??= cases();
  if (!g.seasonal) {
    g.seasonal = season(g.seed);
    const priority = [...g.calls].sort(
      (a, b) => (g.trust?.[a.site] ?? 50) - (g.trust?.[b.site] ?? 50),
    )[0];
    if (priority) {
      g.seasonal.communityCall = priority.id;
      g.seasonal.district = priority.site;
    }
    g.seasonal.finished = ["Break", "Lost", "Won"].includes(g.state);
    g.seasonal.startScore = Math.max(0, g.score - g.completed * 200);
    if (g.mode === "Endless")
      g.seasonal.checkpoint = 180 * (1 + Math.floor(g.clock / 180));
  }

  if (!g.ops) {
    g.ops = operations();
    for (const c of g.calls)
      if (c.type === 1 && c.phase === "Open" && c.left > 10)
        c.chase = chasePath(sites[c.site], g.clock, c.left);
    if (
      g.state === "Ready" &&
      g.calls.length === 3 &&
      g.calls[0].site === 0 &&
      g.calls[2].site === 2 &&
      !finale(g)
    )
      linkPair(g, 0, g.calls[0], g.calls[2]);
  }
  g.spentPairs ??= [];
  g.rivalries ??= {};
  g.ops.outcomes ??= [];
  g.seasonal.dilemma ??= -1;
  g.seasonal.dilemmaUsed ??= [];
  g.seasonal.consequences ??= [];
  g.seasonal.gridShield ??= 0;
  g.seasonal.intelBonus ??= 0;
  g.seasonal.blackCircuitSurge ??= false;
  g.seasonal.memo ??= null;
  g.seasonal.refreshed ??= [];
  g.seasonal.pulseBonusUsed ??= false;
  for (const c of g.calls)
    if (c.chase) {
      const legacy = c.chase as typeof c.chase & {
        windows?: number[];
        pick?: number;
      };
      if (legacy.end === undefined && legacy.windows) {
        if (c.phase === "Open") {
          legacy.end = legacy.windows[1];
          legacy.resume = undefined;
        } else {
          legacy.end = legacy.windows[1];
          legacy.spot = legacy.path[(legacy.pick ?? 0) + 1];
          legacy.meet = g.clock + c.left;
          legacy.spotFrac = legacy.pick ? 1 : 0.5;
        }
      }
      c.chase.end ??= g.clock + c.left;
    }
  g.agency ??= agency();
  while (g.agency.rooms.length < 8) g.agency.rooms.push(0);
  g.heroes.forEach((h) => {
    h.tier ??= h.train ? 1 : 0;
    h.gear ??= 0;
  });
  g.trust ??= sites.map(() => 50);
  g.kits ??= 2;
  g.weather ??= 0;
  g.bonds ??= {};
  mail(g);
  return g;
}
export const conditions = ["Clear", "Thunderstorm", "Dense fog", "Heatwave"];
export const effects = [
  "Normal travel",
  "+35% travel • flight grounded",
  "+20% travel • advanced scouts only",
  "−1 vigor • 4s longer rest",
];
export const trustSeconds = (g: Game, site: number) =>
  Math.trunc((g.trust[site] - 50) / 10);

export function chemistry(g: Game, i: number, j: number) {
  const tension = strain(g,i,j)*2;
  const riv = rivalryState(g, i, j);
  if (riv) {
    if (!riv.resolved) return -5 - tension;
    return Math.min(14, 8 + (g.bonds[bondKey(i, j)] ?? 0) * 2) - tension;
  }
  return Math.min(
    12,
    (j === (i ^ 1) ? 5 : 0) + (g.bonds[bondKey(i, j)] ?? 0) * 2,
  ) - tension;
}
export function synergy(g: Game, ids: number[]) {
  if (ids.length < 2) return 0;
  const pairs = ids.flatMap((i, k) =>
    ids.slice(k + 1).map((j) => chemistry(g, i, j)),
  );
  if (!pairs.length) return 0;
  return pairs.some((v) => v < 0)
    ? Math.min(...pairs) + Math.max(0, ...pairs)
    : Math.max(0, ...pairs);
}
export function treat(g: Game, i: number) {
  const h = g.heroes[i];
  if (!h?.injury || !g.kits || busy(g, i)) return false;
  g.kits--;
  h.injury = 0;
  h.rest = 0;
  h.restTotal = 0;
  return true;
}
export const restTime = (g: Game, c: Call, i: number) =>
  Math.max(
    1,
    ((c.team.some((i) => traits[i] === 5 && g.heroes[i].wins) ? 5 : 10) +
      (g.weather === 3 ? 4 : 0) +
      (g.heroes[i].gear === 1 ? 3 : 0) +
      (c.relay === i ? 5 : 0) +
      (g.heroes[i].pace === 1 ? 3 : g.heroes[i].pace === 2 ? -3 : 0) -
      (c.move === "relay" ? 5 : c.move === "interceptor" ? 7 : 0) +
      stacks(g, 2) * 3 -
      (has(g, 3) ? 2 : 0) -
      Number(mastered(g,i)) +
      (g.mode === "Career" && g.seasonal.morale
        ? Math.max(0, g.seasonal.fatigue[i] - 2) - g.seasonal.spirit[i]
        : 0)) *
      (has(g, 5) ? 0.5 : 1),
  );
export function readyIn(g: Game, i: number) {
  const c = busy(g, i);
  if (!c) return g.heroes[i].rest;
  return (
    c.left +
    (c.phase === "Returning"
      ? 0
      : travel(g, {
          ...c,
          phase: "Returning",
          route: routeFor(g, destination(c), c.team).reverse(),
        })) +
    (c.phase === "Outbound" ? 6 : 0) +
    restTime(g, c, i)
  );
}
export const canSupport = (c: Call) =>
  !(c.suspect===5&&!c.mapped) &&
  ["Outbound", "Working", "Decision"].includes(c.phase) &&
  c.team.length < 3 &&
  c.support === undefined;
export function reinforce(g: Game, c: Call, i: number) {
  if (
    g.state !== "Live" ||
    !g.calls.includes(c) ||
    !canSupport(c) ||
    assignedElsewhere(g,c,i) || away(g,i) ||
    !g.line.slice(0, capacity(g)).includes(i) ||
    busy(g, i) ||
    g.heroes[i].rest
  )
    return false;
  c.team.push(i);
  if(c.raidSite!==undefined)g.cases.raid?.teams[c.raidSite].push(i);
  c.support = i;
  c.supportAt = g.clock;
  c.supportRoute = routeFor(g, destination(c), [i]);
  if (c.supportRoute.length === 2) g.seasonal.flown = true;
  recordChoice(g, "backup", c.id, [i]);
  c.crossing = travel(g, { ...c, route: c.supportRoute, team: [i] });
  if (c.phase === "Outbound") c.crossing = Math.max(c.left, c.crossing);
  c.supportDuration = c.crossing;
  if (c.phase === "Working" || c.phase === "Decision")
    c.left = c.total = Math.max(c.left, c.crossing + 2);
  c.odds = chance(g, c, c.team);
  return true;
}
export function chance(g: Game, c: Call, ids: number[]) {
  const goal = target(g, c);
  const bonus =
    (ids.some((i) => g.heroes[i].train === 1)
      ? ids.some((i) => g.heroes[i].train === 1 && g.heroes[i].tier === 3)
        ? 10
        : 6
      : 0) +
    (c.fieldWin ? 12 : 0) + (c.order==="breach"?15:c.order==="pursue"?-8:0) +
    quirkOdds(g, c, ids, goal) +
    (c.move ? (c.move === "flashpoint" ? 15 : 0) : synergy(g, ids));
  return Math.max(
    5,
    Math.min(100, Math.round(coverage(stats(g, ids, c), goal) * 100) + bonus),
  );
}
export const busy = (g: Game, i: number) =>
  g.calls.find((c) => c.team.includes(i));
export function send(g: Game, id: number, team: number[], usePair = false) {
  const c = g.calls.find((v) => v.id === id);
  if (
    g.state !== "Live" ||
    !c ||
    c.phase !== "Open" ||
    !team.length ||
    team.length > slots(c) ||
    new Set(team).size !== team.length ||
    team.some((i) => !available(g, c, i)) ||
    (team.length > 1 && team.some((i) => busy(g, i)))
  )
    return false;
  const plan = deployment(g, c, team);
  if (!plan.valid) return false;
  let interceptorBonus = false;
  if (usePair) {
    const pair = partner(g, team);
    if (!pair || !pair.unlocked || pair.used) return false;
    if (pair.move === "flyby") {
      const other = otherSite(g, c, sites);
      if (!other) return false;
      other.mapped = true;
      notice(g, "Skywatch · " + brief(other)[0] + " mapped");
    } else if (pair.move === "flashpoint") {
      const other = otherSite(g, c, sites);
      if (other) {
        other.mapped = true;
        notice(g, "Flashpoint · " + brief(other)[0] + " mapped");
      }
    } else if (pair.move === "interceptor") {
      interceptorBonus = true;
    }
    c.move = pair.move;
    g.spentPairs.push(pair.key);
  }
  const returning = busy(g, team[0]);
  if (returning) {
    c.hops = (returning.relay === team[0] ? (returning.hops ?? 1) : 0) + 1;
    c.relay = team[0];
    returning.team = returning.team.filter((i) => i !== team[0]);
    if (!returning.team.length) g.calls.splice(g.calls.indexOf(returning), 1);
  }
  c.options = team.flatMap((from, index) =>
    g.line.flatMap((to) => {
      if (team.includes(to) || busy(g, to) || !available(g, c, to)) return [];
      const alt = team.map((v, i) => (i === index ? to : v));
      if (!deployment(g, c, alt).valid) return [];
      return [{ from, to, shape: stats(g, alt, c) }];
    }),
  );
  c.sentAt = g.clock;
  c.urgent = c.left <= 8;
  if (plan.route.length === 2) g.seasonal.flown = true;
  recordChoice(g, usePair ? "technique" : "send", c.id, team);
  c.team = team.slice();
  if(c.raidSite!==undefined&&g.cases.raid)g.cases.raid.teams[c.raidSite]=team.slice();
  if(mobility(team)==="force"&&road(g,plan.route,sites)){
    g.ops.closures=g.ops.closures.filter(site=>!road(g,plan.route,sites,[site]))
    notice(g,"Route cleared · detour removed")
  }
  c.goal = target(g, c);
  c.odds = chance(g, c, team);
  c.phase = "Outbound";
  setRoute(g, c, interceptorBonus ? deployment(g, c, team, plan.route[0]) : plan);
  return true;
}
function routeFor(
  g: Game,
  end: Point,
  ids: number[],
  start: Point = hq,
): Point[] {
  const [x, y] = end;
  const fly =
    g.seasonal.challenge !== 2 &&
    g.weather !== 1 &&
    ids.some((i) => traits[i] === 6 && g.heroes[i].wins);
  if(inCareer(g)&&!fly){
    if(ids.includes(2)&&g.heroes[2].wins)return [start,end]
    if(ids.includes(10)&&Math.abs(y)>=2)return [start,[start[0],y*.8],[x,y*.8],end]
  }
  return fly
    ? [start, end]
    : [
        start,
        [start[0] + 0.5, start[1] + 0.5],
        [x + 0.5, start[1] + 0.5],
        [x + 0.5, y + 0.5],
        end,
      ];
}
export const destination = (c: Call) => c.chase?.spot ?? sites[c.site];
function travel(g: Game, c: Call) {
  const [x, y] = destination(c),
    [u, v] = c.phase === "Returning" ? hq : (c.route[0] ?? hq);
  return (
    (3 + (Math.abs(x - u) + Math.abs(y - v)) * 0.95) *
      (c.route.length === 2 ? 0.58 : 1 - g.agency.rooms[3] * 0.05) *
      (has(g, 0) ? 0.85 : 1) *
      (mod(g) === 2 ? 1.3 : 1) *
      (nimbusIgnoresStorm(g, c.team) ? 1 : [1, 1.35, 1.2, 1][g.weather]) *
      (c.team.some((i) => g.heroes[i].train === 2) ? 0.7 : 1) *
      (1 - stats(g, c.team, c)[2] * 0.038) *
      travelFactor(g, c.team) *
      (c.move === "interceptor" ? 0.8 : 1) *
      (g.ops.shortcut ? 0.75 : 1) *
      (inCareer(g)&&c.team.includes(13)?.82:1) +
    (road(g, c.route, sites) && mobility(c.team)!=="force" ? 3 : 0) +
    (threat(g,c,3)&&c.route.length>2&&mobility(c.team)!=="water"?4:0)
  );
}
export function available(g: Game, c: Call, i: number) {
  const job = busy(g, i);
  return (
    !assignedElsewhere(g,c,i) && !away(g,i) &&
    g.line.slice(0, capacity(g)).includes(i) &&
    !g.heroes[i].rest &&
    (!job ||
      (c.phase === "Open" &&
        job.phase === "Returning" &&
        (job.relay !== i || (has(g, 4) && (job.hops ?? 1) < 2))))
  );
}
export function deployment(g: Game, c: Call, team: number[], from?: Point) {
  const job = busy(g, team[0]);
  const start = from ?? (job?.phase === "Returning" ? at(job) : hq);
  if (c.chase) {
    let spotFrac = chaseFrac(c.chase, g.clock);
    let spot = along(c.chase.path, spotFrac);
    for (let i = 0; i < 3; i++) {
      const route = routeFor(g, spot, team, start);
      const eta = travel(g, {
        ...c,
        team,
        route,
        chase: { ...c.chase, spot },
      });
      spotFrac = chaseFrac(c.chase, Math.min(c.chase.end, g.clock + eta));
      spot = along(c.chase.path, spotFrac);
    }
    const route = routeFor(g, spot, team, start);
    const eta = travel(g, {
      ...c,
      team,
      route,
      chase: { ...c.chase, spot },
    });
    return {
      route,
      eta,
      wait: eta,
      valid: eta <= c.chase.end - g.clock + 1e-6,
      delayed: mobility(team)!=="force"&&road(g, route, sites),
      spot,
      spotFrac,
    };
  }
  const route = routeFor(g, destination(c), team, start);
  const eta = travel(g, { ...c, team, route });
  return {
    route,
    eta,
    wait: eta,
    valid: true,
    delayed: mobility(team)!=="force"&&road(g, route, sites),
  };
}
function setRoute(g: Game, c: Call, plan: ReturnType<typeof deployment>) {
  c.route = plan.route;
  c.total = c.left = plan.eta;
  if (c.chase && plan.spot && plan.spotFrac !== undefined) {
    c.chase.resume = { frac: chaseFrac(c.chase, g.clock), time: g.clock };
    c.chase.spot = plan.spot;
    c.chase.spotFrac = plan.spotFrac;
    c.chase.meet = g.clock + plan.eta;
    c.margin = Math.max(0, c.chase.end - (g.clock + plan.eta));
  }
}
export function command(g: Game, c: Call, action: "scan" | "close") {
  if (
    g.state !== "Live" ||
    !g.calls.includes(c) ||
    c.phase !== "Open" ||
    threat(g,c,5) ||
    g.ops.charges < 1
  )
    return false;
  if (action === "scan") {
    if (c.scan !== undefined) return false;
    const a = target(g, c);
    c.scan = a.indexOf(Math.max(...a));
  } else if (action === "close") {
    if (g.ops.closures.includes(c.site)) return false;
    g.ops.closures.push(c.site);
    c.closed = true;
    c.total += 6;
    c.left += 6;
    if (c.chase) {
      c.chase.resume = {
        frac: chaseFrac(c.chase, g.clock),
        time: g.clock,
      };
      c.chase.end += 6;
    }
  } else return false;
  recordChoice(g, action, c.id, []);
  g.ops.charges--;
  return true;
}
export function decide(g: Game, c: Call, j: number) {
  if (
    g.state === "Live" &&
    c.phase === "Decision" &&
    !c.crossing &&
    g.calls.includes(c)
  ) {
    recordChoice(g, "decide", c.id, [j]);
    resolve(
      g,
      c,
      stats(g, c.team, c)[j] >= target(g, c)[j],
      skills[j] + " check • needed " + target(g, c)[j],
    );
  }
}
function resolve(g: Game, c: Call, ok: boolean, note = "", ball?: Point) {
  const team = stats(g, c.team, c);
  track(g, c, ok);
  const previous = g.trust[c.site];
  g.trust[c.site] = Math.max(
    0,
    Math.min(100, previous + (ok ? 6 + g.agency.rooms[7] : -10)),
  );
  const delta = g.trust[c.site] - previous;
  g.agency.shift.trust[c.site] += delta;
  let injured: number | undefined;
  let rivalryResolved: string | undefined;
  let mentorship: [number, number] | undefined;
  const earned: string[] = [];
  const additions: string[] = [],
    promoted: [number,number][] = [],
    revealed: number[] = [];
  if (delta)
    additions.push(
      districts[c.site] + " trust " + (delta > 0 ? "+" : "") + delta,
    );
  const isClutch =
    ok &&
    c.team.length >= 2 &&
    (c.odds <= 70 ||
      !!c.urgent ||
      (c.margin ?? Infinity) <= 4 ||
      !!c.complication ||
      !!c.linked ||
      !!c.critical);
  if (ok) {
    if (c.move === "supply" || c.move === "wildfire") {
      g.kits++;
      additions.push(
        c.move === "wildfire"
          ? "Controlled Burn +1 kit"
          : "Supply drop +1 kit",
      );
    }
    const old = synergy(g, c.team);
    c.team.forEach((i, k) =>
      c.team.slice(k + 1).forEach((j) => {
        const key = bondKey(i, j);
        g.bonds[key] = (g.bonds[key] ?? 0) + 1;
        const riv = rivalryState(g, i, j);
        if (riv && !riv.resolved && isClutch) {
          g.rivalries ??= {};
          const nextCount = (g.rivalries[key] ?? 0) + 1;
          g.rivalries[key] = nextCount;
          if (nextCount === 3) {
            rivalryResolved = key;
            earned.push(
              "Rivalry resolved · " +
                names[i] +
                " + " +
                names[j] +
                " unlocked " +
                moves[riv.def.move][0],
            );
            if (g.seasonal.morale) {
              g.seasonal.spirit[i] = Math.min(2, g.seasonal.spirit[i] + 1);
              g.seasonal.spirit[j] = Math.min(2, g.seasonal.spirit[j] + 1);
            }
          } else {
            additions.push(
              names[i] + " + " + names[j] + " rivalry " + nextCount + "/3",
            );
          }
        } else if (!riv && g.bonds[key] === 5) {
          earned.push(
            names[i] +
              " + " +
              names[j] +
              " · " +
              moves[technique(i, j)][0] +
              " unlocked",
          );
        }
      }),
    );
    if (synergy(g, c.team) > old)
      additions.push("Chemistry +" + synergy(g, c.team) + "% next call");
    g.completed++;
    g.score += slots(c) * 100;
    g.streak = 0;
    g.rep = Math.min(100, g.rep + 4);
    if (c.critical) g.saved++;
    if (g.mode === "Career") {
      g.money += mod(g) === 3 ? 200 : 100;
      g.agency.shift.pay += mod(g) === 3 ? 200 : 100;
      g.rankXP++;
      if (c.team.includes(1) && (c.type === 7 || c.type === 8) && g.money >= 25) {
        g.money -= 25;
        additions.push("Rumble · −$25 door repair");
      }
      if (c.team.includes(5)) {
        const prevT = g.trust[c.site];
        g.trust[c.site] = Math.min(100, prevT + 2);
        if (g.trust[c.site] > prevT) {
          g.agency.shift.trust[c.site] += g.trust[c.site] - prevT;
          additions.push("Solstice · +2 trust");
        }
      }
      if (c.team.includes(11) && c.odds <= 70) {
        g.money += 35;
        g.agency.shift.pay += 35;
        additions.push("Vixen · +$35 side bet");
      }
      if (c.recruit >= 0) {
        const steps = ++g.agency.chain[c.recruit - 11];
        additions.push(
          names[c.recruit] +
            (steps > 1 || c.recruit === 13
              ? " • interview available"
              : " • rescue 1/2"),
        );
      }
    }
    if (
      c.team.includes(4) &&
      extraction(c) &&
      !g.seasonal.pulseBonusUsed
    ) {
      g.seasonal.pulseBonusUsed = true;
      g.kits++;
      additions.push("Pulse · +1 med kit");
    }
    const mentorPair = mentorshipPair(g, c.team);
    if (mentorPair) {
      mentorship = [mentorPair.mentor, mentorPair.rookie];
      const rookie = g.heroes[mentorPair.rookie];
      if (rookie.level < 31) {
        rookie.xp++;
        if (rookie.xp >= 3) {
          rookie.xp = 0;
          rookie.level++;
          promoted.push([mentorPair.rookie,rookie.level]);
          rookie.points++;
        }
      }
      additions.push("Mentorship · " + names[mentorPair.rookie] + " +1 XP");
    }
    c.team.forEach((i) => {
      const h = g.heroes[i];
      let n = medals(h);
      for (const feat of mastery(h, c, target(g, c))) {
        n++;
        earned.push(
          names[i] +
            " · " +
            feat +
            " · " +
            (n === 3
              ? "Gold portrait"
              : n === 2
                ? "Recovery stance"
                : "Sprint stance"),
        );
        if (n === 3) h.variant = true;
        if (i === 7 && feat.startsWith("Intercept"))
          earned.push("Slipstream · Jet’s team travels 15% faster");
      }
      if (++h.wins === 1) revealed.push(i);
      if (++h.xp >= 3 && h.level < 31) {
        h.xp = 0;
        h.level++;
        promoted.push([i,h.level]);
        h.points++;
        additions.push(names[i] + " level " + h.level);
      }
    });
  } else {
    if (
      c.order!=="withdraw" && c.order!=="evacuate" &&
      c.move !== "guard" &&
      c.move !== "wildfire" &&
      c.team.length &&
      rand(g) < 0.5
    ) {
      const h = g.heroes[pick(g, c.team)];
      if (!alloyInjuryImmune(c, h.id)) {
        g.agency.shift.injuries++;
        injured = h.id;
        h.injury = 55;
        additions.push(names[h.id] + " injured • −1 to each stat for 55s");
      }
    }
    g.missed++;
    g.rep = Math.max(
      0,
      g.rep - (g.mode === "Career" ? 6 : 10 + 3 * stacks(g, 6)),
    );
    g.streak++;
    if (c.critical && !c.rescue) {
      const place = sites.findIndex(
        (_, i) => !g.calls.some((v) => v.site === i),
      );
      spawn(g, place < 0 ? c.site : place, c.type + 3, c.critical, true);
      additions.push("Emergency backup needed • " + c.critical);
    }
  }
  if (c.move === "guard" || c.move === "wildfire") {
    const patient = c.team.find((i) => g.heroes[i].injury);
    if (patient !== undefined) g.heroes[patient].injury = 0;
    additions.push(
      patient !== undefined ? names[patient] + " healed" : "Crew protected",
    );
  }
  if (c.move) additions.push(moves[c.move][0]);
  if (ok && c.outcome) additions.push(c.outcome);
  if (c.critical && !c.rescue) {
    const remaining = g.calls.filter(
      (v) => v !== c && v.critical && !v.rescue && v.phase === "Open",
    );
    for (const other of remaining) {
      const bonus = ok ? 6 : -4;
      other.total += bonus;
      other.left = Math.max(1, other.left + bonus);
      if (ok && c.type === 12) other.mapped = true;
    }
    if (remaining.length)
      additions.push(
        ok ? "Mutual aid · +6s at open sites" : "Cascade · −4s at open sites",
      );
  }
  settleLink(g, c, ok, additions);
  if(c.order==="evacuate"){g.rep=Math.min(100,g.rep+5);additions.push("Civilians safe · +5 reputation")}
  if(c.order==="pursue"&&ok){g.money+=150;g.agency.shift.pay+=150;additions.push("Suspect caught · +$150")}
  if(c.fieldWin)additions.push("Field support · +12 odds")
  const report = {
    title: brief(c)[0],
    time: g.clock,
    depart: c.sentAt,
    trace: c.route.slice(),
    kind: c.type,
    backup: c.supportRoute,
    backupAt: c.supportAt,
    comparison:
      !ok && ball && c.support === undefined
        ? c.options?.find((o) => inside(ball, o.shape))
        : undefined,
    id: c.id,
    site: c.site,
    pos: c.chase ? c.chase.spot ?? movingPoint(c.chase,g.clock) : undefined,
    seed: g.seed,
    ball,
    crew: c.team.slice(),
    earned,
    injured,
    clutch:
      ok &&
      c.team.length >= 2 &&
      (c.odds <= 55 || (c.margin ?? Infinity) <= 3 || !!c.complication),
    rivalryResolved,
    mentorship,
    revealed,
    promoted,
    ok,
    team,
    target: target(g, c),
    odds: c.odds,
    note: [note, ...additions].filter(Boolean).join(" · "),
  };
  caseReport(g,c,report)
  if(!ok&&threat(g,c,7)&&c.raidSite===undefined&&g.clock<100){
    const site=sites.findIndex((_,i)=>!g.calls.some(v=>v.site===i))
    if(site>=0){spawn(g,site,6);report.note+=" · Aftershock triggered a collapse"}
  }
  fileReport(g,report,extraction(c)||!!c.rescue,c,names);
  record(g, c, report);
  g.log = [report, ...g.log].slice(0, 30);
  g.results = g.results.filter((r) => r.site !== c.site);
  g.results.push(report);
  if (!c.team.length) g.calls.splice(g.calls.indexOf(c), 1);
  else {
    c.phase = "Returning";
    c.route = routeFor(g, destination(c), c.team).reverse();
    c.total = c.left = travel(g, c);
  }
  if (has(g, 9) && g.seasonal.emergency && g.rep <= 30) {
    g.seasonal.emergency = false;
    g.heroes.forEach((h) => (h.rest = h.restTotal = 0));
    notice(g, "Emergency protocol · Rest cleared");
  }
  if (!ok && g.seasonal.challenge === 4) {
    g.state = "Lost";
    g.tip = "Perfect record broken";
    finish(g);
  }
  if ((g.mode !== "Career" && !g.rep) || (!ok && c.rescue)) {
    g.state = "Lost";
    finish(g);
    g.tip = c.rescue ? c.critical + " lost" : "Reputation exhausted";
  }
}
export function tick(g: Game) {
  if (
    g.state !== "Live" ||
    g.seasonal.choice.length ||
    (g.seasonal.dilemma ?? -1) >= 0
  )
    return;
  const previousWeatherPeriod = Math.floor(g.clock / 40);
  g.clock = Math.round((g.clock + 0.05) * 20) / 20;
  g.heroes.forEach((h) => {
    if (h.rest || busy(g, h.id)) g.agency.shift.rows[h.id].away += 0.05;
    h.rest = h.rest <= 0.050001 ? 0 : h.rest - 0.05;
    if (!h.rest) h.restTotal = 0;
    if (h.injury) h.injury = h.injury <= 0.050001 ? 0 : h.injury - 0.05;
  });
  if (Math.floor(g.clock / 40) > previousWeatherPeriod)
    g.weather = (g.weather + 1) % 4;
  for (const c of [...g.calls]) {
    if (g.state !== "Live") return;
    if (c.crossing) c.crossing = Math.max(0, c.crossing - 0.05);
    c.left -= 0.05;
    if (c.left > 1e-6) continue;
    switch (c.phase) {
      case "Open":
        resolve(g, c, false, "Call expired");
        break;
      case "Outbound":
        c.phase = "Working";
        c.total = c.left = Math.max(6, (c.crossing ?? 0) + 1);
        if (!c.critical && c.id % 5 !== 0 && rand(g) < 0.26) {
          const complications = [
            ["A second attacker appears", 0],
            ["A stairwell collapses", 1],
            ["The hazard spreads to nearby streets", 2],
            ["Onlookers panic", 3],
            ["Communications go dark", 4],
          ] as const;
          const [label, skill] =
            complications[Math.floor(rand(g) * complications.length)];
          c.extra = skill;
          c.complication = label;
          c.goal = undefined;
          c.goal = target(g, c);
          c.total = c.left = 15;
        }
        break;
      case "Working": {
        if (!c.critical && c.raidSite===undefined && !c.linked && !c.special && c.id % 5 === 0) {
          c.phase = "Decision";
          c.total = c.left = 18;
          break;
        }
        const help =
          g.mode === "Career" && g.streak >= 2 && c.odds > 0 ? 10 : 0;
        c.odds = chance(g, c, c.team);
        let roll = rand(g) * 100;
        if (has(g, 8) && g.seasonal.retry && roll >= c.odds + help) {
          g.seasonal.retry = false;
          roll = rand(g) * 100;
          c.complication = (c.complication ?? "") + " · Second chance used";
        }
        const a = stats(g, c.team, c);
        const ball = landing(a, target(g, c), roll < c.odds + help, g.seed);
        resolve(g, c, inside(ball, a), c.complication ?? "", ball);
        break;
      }
      case "Decision":
        resolve(g, c, false, "Decision expired");
        break;
      case "Returning": {
        c.team.forEach((i) => {
          const r = restTime(g, c, i);
          g.heroes[i].rest = r;
          g.heroes[i].restTotal = r;
        });
        g.calls.splice(g.calls.indexOf(c), 1);
      }
    }
  }
  if (g.state !== "Live") return;
  const endless = g.mode === "Endless";
  checkpoint(g);
  if (
    ((endless && g.clock >= g.ops.nextPair) ||
      (g.seasonal.challenge === 3 && g.clock < 95)) &&
    !g.ops.link
  ) {
    const k = (g.ops.round + 1) % chains.length,
      p = chains[k];
    if (p.sites.every((site) => !g.calls.some((c) => c.site === site))) {
      p.sites.forEach((site, j) => spawn(g, site, p.types[j]));
      linkPair(g, k, g.calls[g.calls.length - 2], g.calls[g.calls.length - 1]);
      g.spentPairs = [];
      g.ops.nextPair = g.clock + 120;
      if (endless) g.ops.hacked = g.ops.hackSettled = false;
      g.ops.charges = charges(g);
      g.ops.closures = [];
      blockRoads(g);
      g.ops.shortcut = false;
    }
  }
  if (g.clock >= g.next && (endless || g.clock < length(g) - 20)) {
    const free = sites
      .map((_, i) => i)
      .filter((i) => !g.calls.some((c) => c.site === i));
    const clear = free.filter(
      (site) => !g.agency.shift.reports.some((r) => r.site === site),
    );
    if (free.length > Number(!!g.ops.link)) {
      const pool = clear.length ? clear : free;
      const x = (g.seasonal.events = mix(g.seasonal.events + 1));
      const type = mix(x) % 12;
      spawn(g, pool[x % pool.length], type);
      const call = g.calls[g.calls.length - 1],
        index = mix(x + 1) % 8;
      if (index < 7)
        Object.assign(call, variant(type, index, incidents[type][3]));
      if (
        !call.chase &&
        [3, 5, 7].includes(type) &&
        !g.calls.some((v) => v !== call && v.chase)
      ) {
        call.chase = chasePath(
          sites[call.site],
          g.clock,
          call.left,
          type === 3 ? "Rail" : type === 5 ? "Air" : "Boat",
        );
      }
      if(inCareer(g)&&!g.cases.raid&&g.cases.files[g.cases.target].clues.length<3){
        tag(g,call,g.cases.target)
        if(g.cases.target===4&&!g.cases.raidUsed&&g.clock<20&&free.length>2){
          spawn(g,free.find(i=>i!==call.site)!,7)
          tag(g,g.calls[g.calls.length-1],4)
        }
      }
    }
    g.next =
      g.clock +
      (endless
        ? Math.max(1.5, Math.max(2, 12 - g.clock / 28) * 0.85 ** stacks(g, 3))
        : Math.max(
            7,
            15 -
              g.day * 0.35 -
              (mod(g) === 1 ? 3 : 0) -
              Math.min(3, g.season - 1),
          ) * (g.seasonal.challenge === 5 ? 0.7 : 1));
  }
  if (
    !endless &&
    g.clock >= length(g) &&
    !g.calls.some((c) => c.phase !== "Returning")
  ) {
    g.state = finale(g) ? (g.saved === 3 ? "Won" : "Lost") : "Break";
    finish(g);
  }
}
export function advance(g: Game, boost?: number) {
  if (g.state !== "Break" || g.seasonal.practice) return;
  if (g.mode === "Roguelike") {
    if (boost === undefined || !g.choices.includes(boost)) return;
    if (g.seasonal.draft) g.seasonal.perks.push(boost);
    else g.boost.push(boost);
  }
  if (++g.day > 15) {
    g.day = 1;
    g.season++;
    g.agency.covered = [];
    g.agency.rescued = g.agency.recovered = 0;
    g.seasonal.dilemmaUsed = [];
    g.seasonal.consequences = (g.seasonal.consequences ?? []).slice(-8);
  }
  setup(g);
}

export const brief = (c: Call) => c.brief ?? incidents[c.type];
function linkPair(g: Game, kind: number, a: Call, b: Call) {
  a.linked = b.linked = true;
  g.ops.round = kind;
  g.ops.outcomes = [];
  g.ops.link = {
    kind,
    ids: [a.id, b.id],
    sites: [a.site, b.site],
    won: 0,
    lost: 0,
    born: g.clock,
  };
  if (kind === 1) {
    a.brief = [
      "Signals down",
      "A lightning strike knocked out the station signals. Override the switch before two trains collide.",
      "Reach the platform|Restore the signals",
      "12316",
    ];
    b.brief = [
      "Hospital blackout",
      "The same strike knocked out intensive care. Stabilise the backup generator.",
      "Check the circuits|Keep patients safe",
      "13226",
    ];
  }
}
export function consequence(g: Game, c: Call) {
  const l = g.ops.link;
  if (!l || !l.ids.includes(c.id)) return "";
  const j = l.ids.indexOf(c.id);
  if (l.lost)
    return "A recovery call follows. Save this site to limit the damage.";
  if (l.won) return "Finish the pair to open a shortcut and a bonus rescue.";
  const other = g.calls.find((v) => v.id === l.ids[1 - j]);
  return other?.phase === "Open"
    ? "Resolve first → " +
        districts[l.sites[1 - j]] +
        " becomes " +
        chains[l.kind].changes[j][0] +
        "."
    : c.phase === "Open"
      ? "Commit now to keep this objective, or wait for the other team."
      : "Both teams committed. Two wins unlock faster routes.";
}
function allowResponse(g: Game, c: Call) {
  const soon = Math.min(
    ...g.line
      .slice(0, capacity(g))
      .filter(i=>!away(g,i))
      .map((i) => readyIn(g, i) + deployment(g, c, [i]).eta),
  );
  c.total = c.left = Math.max(c.left, Math.ceil(soon) + 8);
  if (c.chase) c.chase.end = g.clock + c.left;
}
function extraCall(
  g: Game,
  kind: NonNullable<Call["special"]>,
  pair: number[],
) {
  const candidates = sites
    .map((_, i) => i)
    .filter((i) => !g.calls.some((v) => v.site === i));
  const site =
    candidates.find((i) => !g.agency.shift.reports.some((r) => r.site === i)) ??
    candidates[0];
  if (site === undefined) return false;
  const type = kind === "Heist" ? 7 : kind === "Recovery" ? 4 : 2;
  spawn(g, site, type);
  const c = g.calls[g.calls.length - 1];
  c.special = kind;
  const where = pair.map((i) => districts[i]).join(" and ");
  const story =
    kind === "Recovery"
      ? [
          "Emergency shelter",
          "People fleeing " +
            where +
            " are crowding the shelter. Keep the exits clear.",
          "Guide the crowd|Hold the gates",
          "13252",
        ]
      : [
          "Last ferry",
          "With " +
            where +
            " secure, volunteers spotted one last stranded crew.",
          "Locate the ferry|Bring the crew home",
          "12234",
        ];
  if (kind === "Heist") {
    const [name, job, action, goal] = rival(g);
    c.brief = [
      job,
      name +
        " exploited the crisis at " +
        where +
        ". " +
        action +
        " before they escape.",
      action + "|Secure the district",
      goal,
    ];
    c.outcome = name + " disrupted";
    if (name === "Redline" || name === "Undertow") {
      c.chase = chasePath(
        sites[site],
        g.clock,
        18,
        name === "Redline" ? "Ground" : "Boat",
      );
    }
    if (
      name === "Black Circuit" &&
      (g.seasonal.gridShield ?? 0) <= 0 &&
      !g.ops.closures.includes(site)
    )
      g.ops.closures.push(site);
  } else c.brief = story;
  c.left = 18;
  allowResponse(g, c);
  return true;
}
function settleLink(g: Game, c: Call, ok: boolean, notes: string[]) {
  const ops = g.ops,
    l = ops.link;
  function say(message: string) {
    notes.push(message);
    notice(g, message);
  }
  if (c.special) {
    if (ok) {
      if (c.special === "Bonus") {
        g.score += 250;
        if (g.mode === "Career") {
          g.money += 150;
          g.agency.shift.pay += 150;
        }
      }
      if (c.special === "Heist") ops.threat = 0;
      if (c.special === "Recovery") ops.threat = Math.max(0, ops.threat - 1);
      say(
        c.special === "Bonus"
          ? "+250 points" + (g.mode === "Career" ? " · +$150" : "")
          : c.special === "Recovery"
            ? "Shelter secured"
            : "Heist stopped",
      );
    } else if (c.special === "Heist") {
      ops.threat = 1;
      say((c.outcome?.split(" disrupted")[0] ?? "Switchbacks") + " escaped");
    }
    return;
  }
  if (!l || !l.ids.includes(c.id)) return;
  ops.outcomes.push({ site: c.site, ok });
  if (ok) l.won++;
  else {
    l.lost++;
    if ((g.seasonal.gridShield ?? 0) > 0) {
      g.seasonal.gridShield = Math.max(0, g.seasonal.gridShield - 1);
      say("Grid shield absorbed Black Circuit surge");
    } else {
      ops.threat = Math.min(3, ops.threat + 1);
    }
  }
  if (g.seasonal.blackCircuitSurge) {
    g.seasonal.blackCircuitSurge = false;
    if ((g.seasonal.gridShield ?? 0) <= 0) {
      ops.threat = Math.min(3, ops.threat + 1);
      say("Black Circuit surge · +1 threat");
    } else {
      say("Substation shield blocked Black Circuit surge");
    }
  }
  const idx = l.ids.indexOf(c.id),
    other = g.calls.find((v) => v.id === l.ids[1 - idx]);
  if (l.won + l.lost === 1) {
    if (other?.phase === "Open") {
      if (ok) {
        other.brief = chains[l.kind].changes[idx];
        other.extraction = idx === 0 && l.kind !== 2;
        say(districts[other.site] + " → " + brief(other)[0]);
      } else say("Link broken · Protect " + districts[other.site]);
      allowResponse(g, other);
    } else
      say(
        ok
          ? "First site secure · Second team in the field"
          : "Link broken · Recovery pending",
      );
    return;
  }
  ops.link = undefined;
  if (l.won === 2) {
    ops.shortcut = true;
    ops.threat = 0;
    say(
      "Shortcut unlocked · −25% travel" +
        (extraCall(g, "Bonus", l.sites) ? " · Bonus rescue" : ""),
    );
  } else {
    const heist = ops.threat >= 3;
    const opened = extraCall(g, heist ? "Heist" : "Recovery", l.sites);
    say(
      opened
        ? heist
          ? rival(g)[0] + " heist · Intercept the crew"
          : "Link broken · Shelter needs help"
        : "Link lost · All districts occupied",
    );
  }
}

function recordChoice(g: Game, action: string, id: number, team: number[]) {
  const d = g.seasonal.decisions;
  d.push([g.clock, action, id, ...team].join(" "));
  if (d.length > 200) d.shift();
}
export function begin(g: Game) {
  if (g.state !== "Ready") return;
  if (!g.seasonal.opening && g.mode !== "Endless")
    g.seasonal.opening = JSON.stringify({ ...g, log: [] });
  g.state = "Live";
}
export function retry(g: Game): Game | undefined {
  if (!g.seasonal.opening) return;
  const clone: Game = JSON.parse(g.seasonal.opening);
  clone.seasonal.practice = true;
  clone.seasonal.signed = -1;
  return clone;
}
export function challengeGame(input: string, daily = false) {
  const seed = dailySeed(input);
  const rule = daily
    ? { seed, day: 1 + (seed % 12), season: 1, challenge: mix(seed) % 7 }
    : decode(input);
  if (!rule) return;
  const g = fresh("Career", rule.seed);
  g.day = rule.day;
  g.season = rule.season;
  g.seasonal.practice = true;
  g.seasonal.challenge = rule.challenge;
  g.seasonal.date = daily ? input : "";
  if (rule.challenge >= 0 && rule.challenge !== 6) {
    g.line = Array.from({ length: 16 }, (_, i) => i)
      .sort((a, b) => mix(rule.seed + a) - mix(rule.seed + b))
      .slice(0, 8);
    g.owned = g.line.slice();
    g.heroes.forEach((h) => {
      h.wins = 1;
      h.level = 2;
    });
  }
  setup(g);
  return g;
}

export function finishHack(g: Game, c: Call, won: boolean) {
  const raid = c.raidSite !== undefined;
  if (c.phase !== "Open" || !g.calls.includes(c)) return;
  if (raid) {
    if (!g.cases.raid || g.cases.fortressUsed) return;
    g.cases.fortressUsed = true;
  } else {
    if (!g.ops.hacked || g.ops.hackSettled) return;
    g.ops.hackSettled = true;
  }
  recordChoice(g, won ? "uplink" : "offline", c.id, []);
  if (!won) return;
  const restore = threat(g, c, 2) ? 8 : 0;
  c.mapped = true;
  evidence(g, c, "Relay intercept");
  c.left += 12 + restore;
  c.total += 12 + restore;
  if (c.chase) {
    c.chase.resume = { frac: chaseFrac(c.chase, g.clock), time: g.clock };
    c.chase.end += 12 + restore;
  }
}

export function raidSites(g: Game) {
  const site = g.cases.files[g.cases.target].suspectSite;
  const free = sites
    .map((_, i) => i)
    .filter((i) => !g.calls.some((c) => c.site === i));
  return free.includes(site)
    ? [site, ...free.filter((i) => i !== site)].slice(0, 2)
    : free.slice(0, 2);
}
export function launchRaid(g: Game) {
  const id = g.cases.target,
    file = g.cases.files[id],
    targets = raidSites(g);
  if (
    !inCareer(g) ||
    !["Live", "Ready"].includes(g.state) ||
    file.clues.length < 3 ||
    g.cases.raidUsed ||
    targets.length !== 2 ||
    g.clock > 95
  )
    return false;
  begin(g);
  g.cases.raidUsed = true;
  // The raid has its own relay, even if the investigation spent the shift uplink.
  g.cases.fortressUsed = false;
  g.cases.raid = { id, sites: targets, teams: [[], []], results: [null, null] };
  targets.forEach((site, k) => {
    spawn(g, site, k ? 7 : 8);
    const c = g.calls[g.calls.length - 1];
    c.raidSite = k;
    c.total = c.left = 40 + k * 8;
    c.brief = [
      villains[id][0] + (k ? " · Intercept" : " · Hideout"),
      k
        ? "Seal the escape route. The hideout team needs you to stop the convoy."
        : "Breach the hideout while a second team secures the exit.",
      k
        ? "Stop the convoy|Secure the perimeter"
        : "Secure the vault|Disarm the guards",
      k ? "44523" : "54435",
    ];
    tag(g, c, id);
  });
  return true;
}
export function intervene(g: Game, c: Call, order: NonNullable<Call["order"]>) {
  if (
    !inCareer(g) ||
    g.state !== "Live" ||
    !g.calls.includes(c) ||
    c.order ||
    !["Outbound", "Working"].includes(c.phase) ||
    c.crossing
  )
    return false;
  if (order === "evacuate" && c.raidSite !== undefined) return false;
  if (order === "redirect") {
    if (!c.chase || c.phase !== "Outbound" || c.left < 1) return false;
    const start = at(c),
      now = chaseFrac(c.chase, g.clock);
    const eta = c.left * 0.68,
      spotFrac = now + (c.chase.spotFrac! - now) * 0.68,
      spot = along(c.chase.path, spotFrac);
    setRoute(g, c, {
      route: [start, spot],
      eta,
      valid: true,
      delayed: false,
      wait: eta,
      spot,
      spotFrac,
    });
  }
  if (order === "breach") {
    if (g.money < 75) return false;
    g.money -= 75;
    g.agency.shift.pay -= 75;
  }
  c.order = order;
  if (order === "withdraw") {
    const here = c.phase === "Outbound" ? at(c) : destination(c);
    resolve(g, c, false, "Team withdrawn · no injuries");
    c.route = routeFor(g, hq, c.team, here);
    c.left = c.total = Math.max(1, Math.hypot(...here) * 1.3);
  }
  return true;
}
