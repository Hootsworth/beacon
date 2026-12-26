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
export const fortressNodes = [...nodes, [8, 2], [0, 0], [0, 4], [9, 4]];
const fortressLinks = [
  ...links.slice(0, 14),
  [10, 13],
  [13, 12],
  [2, 14],
  [0, 15],
  [15, 5],
  [11, 16],
];
export const edges = (s: Signal) => (s.fortress ? fortressLinks : links);
export const bridge = (s: Signal, i: number) =>
  gates.includes(i) || (s.fortress && i === 13);
export function signal(fortress = false) {
  return {
    fortress,
    cache: false,
    burned: false,
    at: 0,
    built: [] as number[],
    data: [] as number[],
    step: 0,
    coding: false,
    errors: 0,
    message: fortress
      ? "Fortress · 4 bridges. Gold caches pay extra. Red nodes damage the link."
      : "Collect 3 shards, build 3 paths, then reach the uplink.",
  };
}
export type Signal = ReturnType<typeof signal>;
export function direction(a: number, b: number) {
  const [x, y] = fortressNodes[a],
    [u, v] = fortressNodes[b];
  return x === u ? (v > y ? 2 : 0) : u > x ? 1 : 3;
}
export function connected(s: Signal, i: number) {
  if (s.fortress && i === 15) return s.built.includes(13);
  if (s.burned && i === 5) return false;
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
  if (d === -1 && bridge(s, s.at) && !s.built.includes(s.at))
    return { ...s, coding: true, message: "Match the arrows in order." };
  for (const [i, edge] of edges(s).entries()) {
    if (!edge.includes(s.at)) continue;
    const next = edge[0] === s.at ? edge[1] : edge[0];
    if (direction(s.at, next) !== d) continue;
    if (s.fortress && i === 5 && next === 4)
      return { ...s, message: "One-way bridge · return through the center." };
    if (s.fortress && i === 5 && s.burned)
      return { ...s, message: "Bridge expired · take the center route." };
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
      burned: s.burned || (s.fortress && i === 5),
      cache: s.cache || next === 14 || next === 16,
      errors: s.errors + Number(next === 15),
      data: pickup ? [...s.data, next] : s.data,
      message:
        next === 15
          ? "Corruption · lost one link"
          : next === 14 || next === 16
            ? "Cache secured · $100 on success"
            : pickup
              ? "Data shard recovered."
              : bridge(s, next) && !s.built.includes(next)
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
    for (const [i, pair] of edges(s).entries()) {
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
