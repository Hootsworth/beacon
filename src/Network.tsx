import { Hammer, Check, RadioTower } from "lucide-react";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { connected, gates, links, packets, type Signal } from "./relay";
import "./network.css";

const point = ([x, y]: number[]) => ({
  left: (x * 100) / 9 + "%",
  top: y * 25 + "%",
});
function Courier({ pos, enemy = false }: { pos: number[]; enemy?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef(pos);
  // Interpolate in board coordinates so every hop follows the tilted wire.
  useLayoutEffect(() => {
    const el = ref.current!,
      [x, y] = previous.current;
    if (x === pos[0] && y === pos[1]) return;
    previous.current = pos;
    if (
      document.body.classList.contains("reduced") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const w = el.parentElement!.offsetWidth,
      h = el.parentElement!.offsetHeight;
    const dx = ((x - pos[0]) * w) / 9,
      dy = ((y - pos[1]) * h) / 4;
    el.animate(
      [
        { transform: "translate3d(" + dx + "px," + dy + "px,0)" },
        { transform: "translate3d(0,0,0)" },
      ],
      { duration: enemy ? 350 : 205, easing: "cubic-bezier(.25,.7,.2,1)" },
    );
  }, [pos, enemy]);
  return (
    <div
      ref={ref}
      style={point(pos)}
      className={"courier" + (enemy ? " hostile" : "")}
    >
      <div className="footprint" />
      <div className="chip">
        <i />
        <i />
        <i />
        <i />
        <b />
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
            hub = gates.includes(i) && !s.built.includes(i),
            shard = packets.includes(i) && !s.data.includes(i);
          const label = hub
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
