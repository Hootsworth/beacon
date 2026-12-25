import { useEffect, useState, useRef } from "react";
import { Star, Check, X } from "lucide-react";
import { type Game, type Report, sites } from "./game";
import { draw, project } from "./City";
const stamp = (t: number) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
export function Recap({
  g,
  close,
  inspect,
  retry,
}: {
  g: Game;
  close: () => void;
  inspect: (r: Report) => void;
  retry?: () => void;
}) {
  const map = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (map.current) draw(map.current, g);
  }, [g]);
  const reports = g.agency.shift.reports
    .filter((r) => r.time !== undefined)
    .slice()
    .reverse();
  const turning =
    reports.find((r) => r.clutch) ||
    reports.find((r) => !r.ok) ||
    reports.at(-1);
  const [p, set] = useState(0),
    [playing, play] = useState(
      () =>
        !document.body.classList.contains("reduced") &&
        !matchMedia("(prefers-reduced-motion:reduce)").matches,
    );
  useEffect(() => {
    if (!playing) return;
    const start = performance.now() - 12000 * p;
    const id = setInterval(() => {
      const next = Math.min(1, (performance.now() - start) / 12000);
      set(next);
      if (next >= 1) play(false);
    }, 40);
    return () => clearInterval(id);
  }, [playing]);
  const time = g.clock * p;
  return (
    <div className="recap" role="dialog" aria-label="Shift replay">
      <footer>
        BEACON　/　SHIFT REPLAY　 {stamp(time)}　·　{reports.length} REPORT
        {reports.length === 1 ? "" : "S"}
        <button onClick={close}>Skip · Esc</button>
      </footer>
      <section>
        <canvas ref={map} />
        <svg viewBox="0 0 1600 700" preserveAspectRatio="none">
          <text x="800" y="382" textAnchor="middle" fontSize="29" fill="#fff">
            HQ
          </text>
          {reports.map((r, i) => {
            if (time < (r.depart ?? r.time!)) return null;
            const done = time >= r.time!,
              percent = done
                ? 1
                : (time - r.depart!) / Math.max(0.01, r.time! - r.depart!);
            const [x, y] = project(r.pos ?? sites[r.site!]);
            return (
              <g
                key={i}
                stroke={done ? (r.ok ? "#54fcdc" : "#ff9068") : "#ffe197"}
                strokeWidth="6"
              >
                <polyline
                  points={r.trace?.map((pt) => project(pt).join(",")).join(" ")}
                  fill="none"
                  pathLength="1"
                  strokeDasharray={percent + " 1"}
                  opacity={done ? 0.5 : 1}
                />
                {r.backup && time >= (r.backupAt ?? 0) && (
                  <polyline
                    points={r.backup
                      .map((pt) => project(pt).join(","))
                      .join(" ")}
                    fill="none"
                    strokeDasharray="9 9"
                  />
                )}
                {done && (
                  <>
                    <circle
                      cx={x}
                      cy={y}
                      r={r === turning ? 26 : 19}
                      fill="#071c24"
                    />
                    <text
                      x={x}
                      y={y + 9}
                      fontSize="25"
                      fill="white"
                      stroke="none"
                      textAnchor="middle"
                    >
                      {i + 1}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </section>
      <footer>
        <button
          onClick={() => {
            if (p === 1) set(0);
            play(!playing);
          }}
        >
          {playing ? "Pause" : "Play"}
        </button>
        <input
          aria-label="Replay time"
          type="range"
          min="0"
          max="1"
          step=".001"
          value={p}
          onChange={(e) => {
            play(false);
            set(+e.target.value);
          }}
        />
        {retry && <button onClick={retry}>Retry in practice</button>}
      </footer>
      <div className="events">
        {reports.map((r, i) => (
          <button
            key={i}
            style={{ opacity: r.time! > time ? 0.65 : 1 }}
            onClick={() => inspect(r)}
          >
            {i + 1}{" "}
            {r === turning && (
              <>
                <Star
                  size={12}
                  fill="currentColor"
                  aria-hidden
                  style={{ verticalAlign: "-1px" }}
                />{" "}
                Turning point ·{" "}
              </>
            )}
            {stamp(r.time!)}{" "}
            {r.ok ? (
              <Check
                size={12}
                strokeWidth={2.5}
                aria-hidden
                style={{ verticalAlign: "-1px" }}
              />
            ) : (
              <X
                size={12}
                strokeWidth={2.5}
                aria-hidden
                style={{ verticalAlign: "-1px" }}
              />
            )}{" "}
            {r.title}
          </button>
        ))}
      </div>
    </div>
  );
}
