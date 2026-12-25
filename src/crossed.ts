import type { Call, Game, Point } from "./game";

export const chains = [
  {
    name: "Harbour blackout",
    sites: [0, 2],
    types: [0, 2],
    changes: [
      [
        "Lifeboat launch",
        "The fire crew found the ferry. Launch a lifeboat and haul the passengers aboard.",
        "Launch the boat|Pull passengers clear",
        "15322",
      ],
      [
        "Dock evacuation",
        "The ferry lights reveal a clear exit. Guide the trapped workers to the pier.",
        "Guide the workers|Reach the pier",
        "12352",
      ],
    ],
  },
  {
    name: "Critical current",
    sites: [3, 4],
    types: [3, 12],
    changes: [
      [
        "Generator delivery",
        "Rail service is back. Unload the generator before the hospital battery dies.",
        "Lift the generator|Connect the power",
        "26213",
      ],
      [
        "Train evacuation",
        "Emergency power stopped the train. Lead passengers out of the tunnel.",
        "Calm passengers|Guide them out",
        "12262",
      ],
    ],
  },
  {
    name: "Rising tide",
    sites: [9, 6],
    types: [9, 6],
    changes: [
      [
        "Crane override",
        "The tunnel is dry. Find the crane controller and release the brake remotely.",
        "Trace the cable|Override the controls",
        "12225",
      ],
      [
        "Spillway sprint",
        "The crane is holding the gate. Cross the exposed spillway before it drops.",
        "Reach the gate|Brace the valve",
        "13512",
      ],
    ],
  },
];
export type Chase = {
  path: Point[];
  start: number;
  windows: number[];
  pick: number;
  redirected: boolean;
  ride?: number;
  resume?: { point: Point; time: number; segment: number };
};
export function operations(threat = 0, round = 0) {
  return {
    charges: 2,
    outcomes: [] as { site: number; ok: boolean }[],
    threat,
    round,
    shortcut: false,
    closures: [] as number[],
    link: undefined as
      | undefined
      | {
          kind: number;
          ids: number[];
          sites: number[];
          won: number;
          lost: number;
        },
    event: "",
    until: 0,
    nextPair: 120,
  };
}
export function notice(g: Game, text: string) {
  g.ops.event = text;
  g.ops.until = g.clock + 8;
}
export function road(g: Game, route: Point[], sites: Point[]) {
  if (route.length === 2) return false;
  return g.ops.closures.some((site) => {
    const [x, y] = sites[site];
    return route.slice(1).some(([u, v], i) => {
      const [a, b] = route[i],
        dx = u - a,
        dy = v - b;
      const t = Math.min(
        1,
        Math.max(0, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)),
      );
      return (
        Math.max(Math.abs(a + t * dx - x), Math.abs(b + t * dy - y)) <= 0.51
      );
    });
  });
}
export function chasePath([x, y]: Point, clock: number, left: number): Chase {
  const dx = x > 0 ? -1 : 1,
    dy = y >= 1 ? -1 : 1;
  return {
    path: [
      [x, y],
      [x + dx, y + dy],
      [x + 2 * dx, y + dy * 1.55],
    ],
    start: clock,
    windows: [clock + left * 0.43, clock + left],
    pick: 0,
    redirected: false,
  };
}
export function movingPoint(m: Chase, clock: number): Point {
  const k = clock < m.windows[0] ? 0 : 1,
    resume = m.resume?.segment === k ? m.resume : undefined,
    start = resume?.time ?? (k ? m.windows[0] : m.start);
  const t = Math.min(1, Math.max(0, (clock - start) / (m.windows[k] - start)));
  return (resume?.point ?? m.path[k]).map(
    (v, i) => v + (m.path[k + 1][i] - v) * t,
  ) as Point;
}
// Interpolate in the same projected coordinates that the map uses.
export function along(route: Point[], fraction: number): Point {
  const lengths = route.slice(1).map(([x, y], i) => {
    const dx = x - route[i][0],
      dy = y - route[i][1];
    return Math.hypot(126 * dx - 76 * dy, 34 * dx + 72 * dy);
  });
  let d = lengths.reduce((a, b) => a + b, 0) * Math.max(0, fraction);
  for (let k = 0; k < lengths.length; k++) {
    if (lengths[k] && d <= lengths[k])
      return route[k].map(
        (v, i) => v + ((route[k + 1][i] - v) * d) / lengths[k],
      ) as Point;
    d -= lengths[k];
  }
  return route[route.length - 1];
}
export function at(c: Call, offset = 0) {
  const time = c.phase === "Outbound" ? (c.chase?.ride ?? c.total) : c.total;
  return along(c.route, Math.min(1, (c.total - c.left + offset) / time));
}
