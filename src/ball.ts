import type { Point } from "./game";
export const center: Point = [140, 118];
export function vertex(i: number, r: number): Point {
  const t = (i * 2 * Math.PI) / 5;
  return [140 + Math.sin(t) * r, 118 - Math.cos(t) * r];
}
const shape = (a: number[]) => a.map((v, i) => vertex(i, v * 8.6));
export function inside(p: Point, a: number[]) {
  const poly = shape(a);
  let hit = false;
  poly.forEach(([x, y], i) => {
    const [u, v] = poly[(i + 1) % 5];
    if (y > p[1] !== v > p[1] && p[0] < x + ((p[1] - y) * (u - x)) / (v - y))
      hit = !hit;
  });
  return hit;
}
// Use one saved roll for the odds, then place its centre in the matching
// part of the target. Prefer clear separation from the team boundary.
export function landing(
  team: number[],
  target: number[],
  win: boolean,
  seed: number,
): Point {
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const points = shape(target);
  const area = target.map((v, i) => v * target[(i + 1) % 5]);
  const total = area.reduce((a, b) => a + b, 0);
  let candidate: Point | undefined;
  for (let n = 0; n < 150; n++) {
    let r = random() * total,
      i = 0;
    while (i < 4 && (r -= area[i]) > 0) i++;
    const t = random(),
      s = Math.sqrt(random());
    const p = center.map(
      (c, j) =>
        c +
        s * ((points[i][j] - c) * t + (points[(i + 1) % 5][j] - c) * (1 - t)),
    ) as Point;
    if (inside(p, team) !== win) continue;
    candidate = p;
    if (
      [
        [4, 0],
        [-4, 0],
        [0, 4],
        [0, -4],
      ].every(([dx, dy]) => inside([p[0] + dx, p[1] + dy], team) === win)
    )
      return p;
  }
  if (candidate) return candidate;
  if (win) return center;
  const i = target.findIndex((v, i) => v > team[i]);
  return vertex(i, (team[i] + target[i]) * 4.3);
}
// Trace the path backwards from the saved point. Reflect the velocity at
// each pentagon wall and play the path forward with a decelerating clock.
export function trajectory(end: Point, seed: number) {
  const walls = shape([10, 10, 10, 10, 10]);
  const path: Point[] = [end];
  let [x, y] = end,
    dx = Math.cos(seed),
    dy = Math.sin(seed);
  for (let n = 0; n < 540; n++) {
    x += dx;
    y += dy;
    walls.forEach(([u, v], i) => {
      const [a, b] = walls[(i + 1) % 5],
        l = Math.hypot(a - u, b - v);
      const nx = (v - b) / l,
        ny = (a - u) / l,
        depth = (x - u) * nx + (y - v) * ny;
      const dot = dx * nx + dy * ny;
      if (depth < 0 && dot < 0) {
        x -= 2 * depth * nx;
        y -= 2 * depth * ny;
        dx -= 2 * dot * nx;
        dy -= 2 * dot * ny;
      }
    });
    path.push([x, y]);
  }
  return path;
}
