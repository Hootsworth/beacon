import { tagged, villains } from "./manhunt";
import { useEffect, useRef, useState } from "react";
import {
  RadioTower,
  ArrowDownWideNarrow,
  X,
  ChevronRight,
  Shield,
  Flame,
  Check,
} from "lucide-react";
import {
  brief,
  coverage,
  districts,
  sites,
  skills,
  type Call,
  type Game,
  type Report,
} from "./game";
import { project, position } from "./City";
import "./air.css";

export const defaults = {
  pause: "Space",
  send: "Enter",
  queue: "Q",
  desk: "B",
  scale: 100,
  weather: true,
  motion: true,
};
export type Prefs = typeof defaults;
export function readPrefs(): Prefs {
  try {
    return { ...defaults, ...JSON.parse(localStorage.beaconAir) };
  } catch {
    return defaults;
  }
}
export const major = (c: Call) =>
  !!(
    c.critical ||
    c.complication ||
    c.special === "Heist" ||
    c.raidSite !== undefined
  );
export function markerName(c: Call) {
  return (
    c.critical ||
    (c.chase
      ? {
          1: "Courier",
          3: "Express",
          5: "Drone",
          7: c.chase.vehicle === "Boat" ? "Speedboat" : "Getaway",
        }[c.type]
      : undefined) ||
    (c.phase === "Decision"
      ? "Decision"
      : c.recruit >= 0
        ? "Recruit"
        : brief(c)[0])
  );
}
export function AirQueue({
  g,
  show,
  toggle,
  open,
  hot,
}: {
  g: Game;
  show: boolean;
  toggle: () => void;
  open: (c: Call) => void;
  hot: string;
}) {
  const [order, set] = useState(Number(localStorage.airOrder) || 0);
  const rank = (c: Call) =>
    c.phase === "Decision" ? 3 : c.left <= 6 ? 2 : major(c) ? 1 : 0;
  const calls = g.calls
    .filter((c) => c.phase === "Open" || c.phase === "Decision")
    .sort((a, b) =>
      order === 2
        ? a.id - b.id
        : (order === 0 ? rank(b) - rank(a) : 0) || a.left - b.left,
    );
  return (
    <aside className="airQueue">
      <button
        title={"Call queue · " + hot}
        aria-expanded={show}
        onClick={toggle}
      >
        <RadioTower size={15} /> Call queue <b>{calls.length}</b>
      </button>
      {show && (
        <section>
          <button
            onClick={() => {
              const next = (order + 1) % 3;
              localStorage.airOrder = next;
              set(next);
            }}
          >
            <ArrowDownWideNarrow size={14} />
            {["Priority", "Time left", "First in"][order]}
          </button>
          {!calls.length && <small>All calls covered</small>}
          {calls.map((c) => (
            <button className="airRow" key={c.id} onClick={() => open(c)}>
              <span>
                {tagged(g, c) && c.raidSite === undefined
                  ? villains[c.suspect!][0] + " · "
                  : ""}
                {markerName(c)}
                <small>
                  {c.phase === "Decision" ? "Action needed" : districts[c.site]}
                </small>
              </span>
              <strong style={{ color: rank(c) ? "#ff996a" : "var(--aqua)" }}>
                {Math.ceil(c.left)}s
              </strong>
              <i
                style={{
                  width: Math.min(100, (100 * c.left) / (c.total || 1)) + "%",
                }}
              />
            </button>
          ))}
        </section>
      )}
    </aside>
  );
}

export function AirMap({
  g,
  focus,
  freeze,
}: {
  g: Game;
  focus?: Call;
  freeze: boolean;
}) {
  return (
    <div aria-hidden className={"airMap" + (freeze ? " airStill" : "")}>
      {g.state === "Live" && <div className="airSweep" />}
      {g.weather === 1 && (
        <div className="airRain">
          {Array.from({ length: 24 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                animationDelay: -i * 0.71 + "s",
              }}
            />
          ))}
        </div>
      )}
      <svg viewBox="0 0 1600 700" preserveAspectRatio="none">
        <g className="airPatrol">
          <path fill="#8affed29" d="M3 2l100 84 27-44Z" />
          <ellipse fill="#061b22" cx="0" cy="2" rx="19" ry="7" />
          <path
            fill="#c7fff2"
            d="M-40 -6l5 5h20q17-16 32-1l1 4q-12 12-33 1l-24-1Z"
          />
          <path fill="#0c4653" d="M6-6l9 3v5L6 4Z" />
          <path
            className="airRotor"
            stroke="#b7fff3"
            strokeWidth="2"
            d="M-30 0H30M0-30V30"
          />
          <circle cx="-38" r="3" fill="coral" className="airFlash" />
        </g>
        {g.calls
          .filter((c) => c.phase !== "Returning")
          .map((c) => {
            const [x, y] = project(sites[c.site]),
              title = brief(c)[0];
            const moving = c.phase === "Outbound" && c.route.length > 1;
            return (
              <g key={c.id}>
                {moving && (
                  <g
                    transform={
                      "translate(" +
                      position(
                        c.route,
                        Math.max(0, 1 - c.left / c.total - 0.08),
                      ).join(" ") +
                      ") rotate(15)"
                    }
                  >
                    <rect
                      x="-13"
                      y="-6"
                      width="26"
                      height="12"
                      rx="3"
                      fill="#e8f7e9"
                      stroke="#073338"
                      strokeWidth="2"
                    />
                    <path d="M5 -4h5v8H5z" fill="#072830" />
                    <circle className="airFlash" cx="-4" r="5" fill="#fa4635" />
                    <circle
                      className="airFlash"
                      style={{ animationDirection: "alternate-reverse" }}
                      cx="2"
                      r="5"
                      fill="#15caff"
                    />
                  </g>
                )}
                {!c.chase && (
                  <g transform={`translate(${x} ${y})`}>
                    {/fire|blaze|inferno/i.test(title) &&
                      [-55, -39, 42, 59].map((dx, i) => (
                        <g
                          key={dx}
                          transform={`translate(${dx} ${(i % 2) * 12})`}
                        >
                          <circle
                            className="airSmoke"
                            style={{ animationDelay: -i * 0.55 + "s" }}
                            r="10"
                            fill="#102936"
                          />
                          <path
                            className="airFire"
                            style={{ animationDelay: -i * 0.19 + "s" }}
                            fill="#ff672a"
                            d="M-10 6Q-16-6 -4-18L-3-9 4-38Q5-24 11-11Q18 9 0 10Z"
                          />
                          <path fill="#ffe480" d="M-5 7L2-13 6 7Z" />
                        </g>
                      ))}
                    {/blackout|power outage|grid failure/i.test(title) && (
                      <ellipse
                        className="airDark"
                        rx="152"
                        ry="82"
                        fill="#001823"
                      />
                    )}
                    {focus === c && major(c) && (
                      <circle
                        className="airLock"
                        r="89"
                        fill="none"
                        stroke="#ffbc53"
                        strokeWidth="4"
                        strokeDasharray="90 50"
                      />
                    )}
                  </g>
                )}
              </g>
            );
          })}
      </svg>
    </div>
  );
}

const keys = ["pause", "send", "queue", "desk"] as const;
export function Desk({
  prefs,
  save,
  close,
}: {
  prefs: Prefs;
  save: (p: Prefs) => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [lesson, step] = useState(-1);
  const [team, pick] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="airDesk"
      ref={ref}
      onCancel={close}
      aria-label="Broadcast settings"
    >
      <header>
        <RadioTower /> BEACON / BROADCAST{" "}
        <button aria-label="Close Broadcast" onClick={close}>
          <X />
        </button>
      </header>
      {lesson < 0 ? (
        <>
          <h2>Operator controls</h2>
          {keys.map((k, i) => (
            <label key={k}>
              {
                [
                  "Pause or resume",
                  "Send team",
                  "Call queue",
                  "Broadcast settings",
                ][i]
              }
              <select
                value={prefs[k]}
                onChange={(e) => save({ ...prefs, [k]: e.target.value })}
              >
                {["Space", "Enter", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(
                  (v) => (
                    <option
                      key={v}
                      disabled={
                        (k === "desk" && "WASDE".includes(v)) ||
                        ((k === "desk" || k === "queue") &&
                          (v === "Enter" || v === "Space")) ||
                        keys.some((other) => other !== k && prefs[other] === v)
                      }
                    >
                      {v}
                    </option>
                  ),
                )}
              </select>
            </label>
          ))}
          <label>
            Interface size · {prefs.scale}%
            <input
              type="range"
              min="90"
              max="115"
              step="5"
              value={prefs.scale}
              onChange={(e) => save({ ...prefs, scale: +e.target.value })}
            />
          </label>
          <label>
            Weather audio
            <input
              type="checkbox"
              checked={prefs.weather}
              onChange={() => save({ ...prefs, weather: !prefs.weather })}
            />
          </label>
          <label>
            City effects
            <input
              type="checkbox"
              checked={prefs.motion}
              onChange={() => save({ ...prefs, motion: !prefs.motion })}
            />
          </label>
          <footer>
            <button onClick={() => save(defaults)}>Restore defaults</button>
            <button className="gold" onClick={() => step(0)}>
              Try a call <ChevronRight size={16} />
            </button>
          </footer>
        </>
      ) : (
        <>
          <h2>Training frequency</h2>
          <p>Simulation / 0{lesson + 1} of 04</p>
          <p>
            {
              [
                "Open the urgent call before the timer expires.",
                "Smoke fills the stairwell. Pick a hero with enough Vigor to carry the crew.",
                "Check the match, then send your team. In a live shift you can also drag heroes onto a call.",
                "The crew is safe. Open completed markers to review results. Heroes return to HQ to recover.",
              ][lesson]
            }
          </p>
          {lesson === 0 ? (
            <button onClick={() => step(1)}>
              <Flame /> Dock fire · 5s
            </button>
          ) : lesson === 1 ? (
            <>
              <button onClick={() => pick(true)}>Scout · 1 Vigor</button>{" "}
              <button onClick={() => step(2)}>
                <Shield /> Guard · 5 Vigor
              </button>
              {team && <p>Scout needs help. Try Guard for this rescue.</p>}
            </>
          ) : lesson === 2 ? (
            <button onClick={() => step(3)}>Send Guard · 5 / 5 Vigor</button>
          ) : (
            <button
              onClick={() => {
                step(-1);
                pick(false);
              }}
            >
              <Check /> Completed · Finish lesson
            </button>
          )}
        </>
      )}
    </dialog>
  );
}

export function Analysis({ r }: { r: Report }) {
  if (!r.crew?.length || r.team.length !== 5 || r.target.length !== 5)
    return null;
  const base = Math.round(100 * coverage(r.team, r.target));
  const adjustment = r.odds - base;
  return (
    <details className="airAnalysis">
      <summary>Team vs target · {r.odds}% chance</summary>
      {skills.map((s, i) => (
        <span
          key={s}
          style={{ color: r.team[i] < r.target[i] ? "#ffc189" : "var(--aqua)" }}
        >
          {s} {r.team[i]}/{r.target[i]}
        </span>
      ))}
      <small>
        {Number.isFinite(base) && (
          <>
            Radar coverage {base}% · Net adjustment {adjustment > 0 ? "+" : ""}
            {adjustment} points.{" "}
          </>
        )}
        {r.ball ? "The landing decides the result." : ""}
      </small>
    </details>
  );
}
export function AirRecap({ g }: { g: Game }) {
  const rolls = [...g.agency.shift.reports].sort(
    (a, b) => (a.time ?? 0) - (b.time ?? 0),
  );
  const saves = rolls.filter((r) => r.ok);
  const lead = saves.slice().sort((a, b) => a.odds - b.odds)[0];
  return (
    <section className="airRecap">
      <small>BEACON RADIO / SHIFT {g.day} · FINAL EDITION</small>
      <h2>
        {saves.length} of {rolls.length} calls cleared
      </h2>
      <div>
        {rolls.map((r, i) => (
          <i
            key={i}
            title={r.title}
            style={{
              animationDelay: i * 0.065 + "s",
              height: Math.max(10, r.odds) + "%",
              background: r.ok ? "var(--aqua)" : "coral",
            }}
          />
        ))}
      </div>
      <small>Success in mint · Miss in orange · Height shows odds</small>
      {lead && (
        <h3>
          Longest shot won · {lead.title} ({lead.odds}%)
        </h3>
      )}
      {rolls.map((r, i) => (
        <p key={i}>
          <b>{r.ok ? "✓" : "×"}</b> {r.title}
          <strong>{r.crew?.length ? r.odds + "%" : "Unanswered"}</strong>
        </p>
      ))}
    </section>
  );
}
