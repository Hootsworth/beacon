// A signal travels only along connected edges. Direction codes repair gaps.
export const arrows = ["↑", "→", "↓", "←"];
export const nodes = [
  [0, 2],
  [1, 2],
  [1, 0],
  [3, 0],
  [3, 2],
  [3, 4],
  [5, 4],
  [5, 2],
  [5, 0],
  [7, 0],
  [7, 2],
  [7, 4],
  [9, 2],
];
export const links = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [1, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [9, 10],
  [7, 10],
  [10, 11],
  [11, 6],
  [10, 12],
];
export const gates = [4, 7, 10];
export const packets = [3, 6, 9];
export const gaps = [5, 11, 14];
export function sequence(seed: number, node: number) {
  let n = (seed ^ Math.imul(node, 2654435761)) >>> 0;
  return Array.from(
    { length: 4 },
    () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) >>> 30,
  );
}
export function signal() {
  return {
    at: 0,
    built: [] as number[],
    data: [] as number[],
    step: 0,
    coding: false,
    errors: 0,
    message: "Collect 3 shards, build 3 paths, then reach the uplink.",
  };
}
export type Signal = ReturnType<typeof signal>;
export function direction(a: number, b: number) {
  const [x, y] = nodes[a],
    [u, v] = nodes[b];
  return x === u ? (v > y ? 2 : 0) : u > x ? 1 : 3;
}
export function connected(s: Signal, i: number) {
  const k = gaps.indexOf(i);
  return k < 0 || s.built.includes(gates[k]);
}
export function input(s: Signal, d: number, seed: number): Signal {
  if (s.at === 12 || s.errors >= 3) return s;
  if (s.coding) {
    if (d === -1)
      return { ...s, coding: false, step: 0, message: "Sequence cancelled." };
    if (sequence(seed, s.at)[s.step] !== d)
      return {
        ...s,
        step: 0,
        errors: s.errors + 1,
        message: "Signal lost. Repeat the sequence.",
      };
    return s.step === 3
      ? {
          ...s,
          step: 0,
          coding: false,
          built: [...s.built, s.at],
          message: "Path connected.",
        }
      : { ...s, step: s.step + 1, message: "Building path…" };
  }
  if (d === -1 && gates.includes(s.at) && !s.built.includes(s.at))
    return { ...s, coding: true, message: "Match the arrows in order." };
  for (const [i, edge] of links.entries()) {
    if (!edge.includes(s.at)) continue;
    const next = edge[0] === s.at ? edge[1] : edge[0];
    if (direction(s.at, next) !== d) continue;
    if (!connected(s, i))
      return { ...s, message: "Activate the hammer relay to bridge the gap." };
    if (next === 12 && (s.data.length < 3 || s.built.length < 3))
      return {
        ...s,
        message:
          "Uplink locked. Collect all shards and repair all three bridges.",
      };
    const pickup = packets.includes(next) && !s.data.includes(next);
    return {
      ...s,
      at: next,
      data: pickup ? [...s.data, next] : s.data,
      message: pickup
        ? "Data shard recovered."
        : gates.includes(next) && !s.built.includes(next)
          ? "Press E to build a path."
          : "Follow the signal lines.",
    };
  }
  return s;
}

// Move one edge along the shortest connected path, never across a gap.
export function pursue(s: Signal, from: number) {
  const queue = [s.at],
    seen = new Set(queue);
  for (const at of queue) {
    for (const [i, pair] of links.entries()) {
      if (!connected(s, i) || !pair.includes(at)) continue;
      const to = pair[0] === at ? pair[1] : pair[0];
      if (to === from) return at;
      if (!seen.has(to)) {
        queue.push(to);
        seen.add(to);
      }
    }
  }
  return from;
}
