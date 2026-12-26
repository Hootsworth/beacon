import { Hammer, Check, RadioTower } from "lucide-react";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { connected, bridge, edges, packets, type Signal } from "./relay";
import "./network.css";

const point = ([x, y]: number[]) => ({
  left: (x * 100) / 9 + "%",
  top: y * 25 + "%",
});
function Courier({ pos, enemy = false }: { pos: number[]; enemy?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const previous = useRef(pos);
  const orient = useRef<DOMMatrix | null>(null);
  // Interpolate in board coordinates and tumble the cube 90 degrees toward each hop.
  useLayoutEffect(() => {
    const el = ref.current!,
      cube = cubeRef.current!,
      [x, y] = previous.current;
    if (x === pos[0] && y === pos[1]) return;
    previous.current = pos;
    const dxCell = pos[0] - x,
      dyCell = pos[1] - y;
    const prevMat = orient.current ?? new DOMMatrix();
    let ax = 0,
      ay = 0;
    if (Math.abs(dxCell) >= Math.abs(dyCell)) {
      ay = dxCell > 0 ? 90 : -90;
    } else {
      ax = dyCell > 0 ? -90 : 90;
    }
    const nextMat = new DOMMatrix().rotate(ax, ay, 0).multiply(prevMat);
    orient.current = nextMat;
    if (
      document.body.classList.contains("reduced") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      cube.style.transform = nextMat.toString();
      return;
    }
    const w = el.parentElement!.offsetWidth,
      h = el.parentElement!.offsetHeight;
    // Rapid turns may arrive mid-hop. Carry the rendered offset and orientation
    // forward instead of snapping to the previous destination first.
    const offset = new DOMMatrix(
      getComputedStyle(el).transform === "none"
        ? undefined
        : getComputedStyle(el).transform,
    );
    const currentRotation = new DOMMatrix(
      getComputedStyle(cube).transform === "none"
        ? undefined
        : getComputedStyle(cube).transform,
    );
    const dx = ((x - pos[0]) * w) / 9 + offset.m41,
      dy = ((y - pos[1]) * h) / 4 + offset.m42;
    const interrupted = el
      .getAnimations()
      .some((a) => a.playState === "running");
    for (const a of [...el.getAnimations(), ...cube.getAnimations()])
      a.cancel();
    const duration = enemy ? 350 : 210;
    const easing = "cubic-bezier(.25,.75,.3,1)";
    el.animate(
      [
        { transform: "translate3d(" + dx + "px," + dy + "px,0)" },
        { transform: "translate3d(0,0,0)" },
      ],
      { duration, easing },
    );
    const midMat = new DOMMatrix()
      .translate(0, 0, 7)
      .rotate(ax * 0.5, ay * 0.5, 0)
      .multiply(prevMat);
    cube.animate(
      [
        { transform: (interrupted ? currentRotation : prevMat).toString() },
        { transform: midMat.toString() },
        { transform: nextMat.toString() },
      ],
      { duration, easing },
    );
    cube.style.transform = nextMat.toString();
  }, [pos, enemy]);
  return (
    <div
      ref={ref}
      style={point(pos)}
      className={"courier" + (enemy ? " hostile" : "")}
    >
      <div className="footprint" />
      <div className="chip">
        <div className="chipCube" ref={cubeRef}>
          <i />
          <i />
          <i />
          <i />
          <i />
          <b />
        </div>
      </div>
    </div>
  );
}
export function Network({
  s,
  layout,
  hunter,
  visit,
}: {
  s: Signal;
  layout: number[][];
  hunter?: number;
  visit: (i: number) => void;
}) {
  const links = edges(s);
  const [x, y] = layout[s.at];
  return (
    <div className="scene">
      <div
        className={"boardTilt" + (s.coding ? " zoom" : "")}
        style={
          {
            "--panX": (4.5 - x) * (s.coding ? 11.111 : 1.38) + "%",
            "--panY": (2 - y) * 3 + "%",
          } as CSSProperties
        }
      >
        <div className="lattice" />
        {links.map(([a, b], i) => {
          const [ax, ay] = layout[a],
            [bx, by] = layout[b],
            vertical = ax === bx,
            live = connected(s, i);
          return (
            <div
              key={i}
              className={
                "track " +
                (vertical ? "vertical " : "") +
                (live ? (a === s.at || b === s.at ? "powered" : "") : "broken")
              }
              style={{
                ...point([Math.min(ax, bx), Math.min(ay, by)]),
                width: vertical ? 2 : (Math.abs(ax - bx) * 100) / 9 + "%",
                height: vertical ? Math.abs(ay - by) * 25 + "%" : 2,
              }}
            >
              <i key={String(live)} />
            </div>
          );
        })}
        {layout.map((p, i) => {
          const here = s.at === i,
            hub = bridge(s, i) && !s.built.includes(i),
            shard = packets.includes(i) && !s.data.includes(i);
          const label =
            i === 15
              ? "Corrupt"
              : i === 14 || i === 16
                ? s.cache
                  ? "Saved"
                  : "Cache"
                : hub
                  ? "Build"
                  : shard
                    ? "Data"
                    : i === 12
                      ? "Uplink"
                      : "";
          const adjacent = links.some((l) => l.includes(i) && l.includes(s.at));
          return (
            <button
              key={i}
              style={point(p)}
              type="button"
              className={
                "tile " +
                (i === 15 ? "corrupt " : i >= 14 ? "cache " : "") +
                (here ? "current " : adjacent ? "near " : "") +
                (hub ? "forge" : shard ? "shard" : i === 12 ? "exit" : "")
              }
              disabled={s.coding || (!adjacent && !here)}
              aria-label={(label || "Node") + " " + (i + 1)}
              onClick={() => visit(i)}
            >
              {label && !here && (
                <span className="hologram">
                  {hub ? (
                    <Hammer />
                  ) : shard ? (
                    <span className="crystal">
                      <i />
                      <i />
                      <b />
                    </span>
                  ) : (
                    <RadioTower />
                  )}
                  <small>{label}</small>
                </span>
              )}
              {!here && (s.built.includes(i) || s.data.includes(i)) && (
                <Check />
              )}
            </button>
          );
        })}
        <Courier pos={layout[s.at]} />
        {hunter !== undefined && <Courier pos={layout[hunter]} enemy />}
      </div>
    </div>
  );
}
