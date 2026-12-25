import { useState, useEffect, useRef } from "react";
import {
  arrows,
  nodes,
  links,
  gates,
  packets,
  direction,
  sequence,
  signal,
  input,
  connected,
  pursue,
} from "./relay";
import { pulse } from "./radio";
import "./pressure.css";
export function Relay({
  seed,
  finish,
  advanced,
}: {
  advanced: boolean;
  seed: number;
  finish: (won: boolean) => void;
}) {
  const [s, set] = useState(signal),
    [seconds, time] = useState(60),
    start = useRef(0);
  const flip = advanced && !!(seed & 1);
  const layout = nodes.map(([x, y]) => [x, flip ? 4 - y : y]);
  const win = s.at === 12,
    done = win || !seconds || s.errors >= 3,
    gate = gates.includes(s.at) && !s.built.includes(s.at);
  const [hunter, move] = useState(0);
  const pursuit = advanced && !!s.data.length && !done;
  const current = useRef(s);
  current.current = s;
  useEffect(() => {
    if (!pursuit) return;
    const timer = setInterval(
      () => move((v) => pursue(current.current, v)),
      2600,
    );
    return () => clearInterval(timer);
  }, [pursuit]);
  useEffect(() => {
    if (pursuit && s.at === hunter) {
      pulse("error");
      move(s.at === 0 ? 3 : 0);
      set((prev) => ({
        ...prev,
        errors: prev.errors + 1,
        message: "Trace hit · Keep moving!",
      }));
    }
  }, [hunter, pursuit, s.at]);
  function press(d: number) {
    if (done) return;
    const next = input(
      s,
      !s.coding && flip && (d === 0 || d === 2) ? 2 - d : d,
      seed,
    );
    if (next === s) return;
    if (!start.current) start.current = performance.now();
    pulse(
      next.at === 12
        ? "success"
        : next.errors > s.errors
          ? "error"
          : next.data !== s.data || next.built !== s.built
            ? "collect"
            : next.coding
              ? "key"
              : "move",
      next.step,
    );
    set(next);
  }
  useEffect(() => {
    if (done) {
      if (!win) pulse("error");
      return;
    }
    const id = setInterval(() => {
      if (start.current)
        time(
          Math.max(
            0,
            60 - Math.floor((performance.now() - start.current) / 1000),
          ),
        );
    }, 100);
    return () => clearInterval(id);
  }, [done, win]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const d = [
        "arrowup",
        "arrowright",
        "arrowdown",
        "arrowleft",
        "w",
        "d",
        "s",
        "a",
      ].indexOf(e.key.toLowerCase());
      if (e.repeat) return;
      if (e.key === "Escape") {
        if (s.coding) press(-1);
        else finish(win);
      } else if (d >= 0) press(d % 4);
      else if (e.key.toLowerCase() === "e") press(-1);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      className="relayBoard"
      aria-label="Hack relay"
      onCancel={(e) => e.preventDefault()}
    >
      <header>
        ◈ BEACON　 /　 SIGNAL RELAY{" "}
        <span>
          LINK {3 - s.errors}/3　·　{seconds}s
        </span>
        <button onClick={() => finish(win)}>
          {done ? "Return" : "Abort"}　×
        </button>
      </header>
      <section>
        <svg viewBox="-1 -0.8 11 5.6" aria-label="Signal network">
          {links.map(([a, b], i) => (
            <line
              key={i}
              x1={layout[a][0]}
              y1={layout[a][1]}
              x2={layout[b][0]}
              y2={layout[b][1]}
              className={connected(s, i) ? "wire" : "gap"}
            />
          ))}
          {layout.map(([x, y], i) => {
            const here = i === s.at,
              shard = packets.includes(i) && !s.data.includes(i),
              hub = gates.includes(i) && !s.built.includes(i);
            return (
              <g
                key={i}
                className={
                  here ? "signal" : shard ? "packet" : hub ? "hub" : ""
                }
                transform={"translate(" + x + " " + y + ")"}
                onClick={() => {
                  if (
                    !s.coding &&
                    (here ||
                      links.some((l) => l.includes(i) && l.includes(s.at)))
                  )
                    press(
                      here
                        ? -1
                        : flip && layout[i][0] === layout[s.at][0]
                          ? 2 - direction(s.at, i)
                          : direction(s.at, i),
                    );
                }}
              >
                {pursuit && i === hunter && (
                  <circle
                    r=".3"
                    fill="none"
                    stroke="#ff633d"
                    strokeWidth=".08"
                  />
                )}
                <rect x="-.2" y="-.2" width=".4" height=".4" />
                <text y=".08">
                  {here
                    ? "✦"
                    : shard
                      ? "◆"
                      : hub
                        ? "⚒"
                        : i === 12
                          ? "◎"
                          : s.data.includes(i) || s.built.includes(i)
                            ? "✓"
                            : ""}
                </text>
                {(hub || shard || i === 12 || here) && (
                  <text y="-.34" className="tag">
                    {hub ? "BUILD" : here ? "YOU" : shard ? "DATA" : "UPLINK"}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {(done || s.coding) && (
          <div className="decode">
            <b>
              {done
                ? win
                  ? "UPLINK RESTORED"
                  : "LINK OFFLINE"
                : "BUILD PATH　 /　 " + s.step + " OF 4"}
            </b>
            {done ? (
              <>
                <p>
                  {win
                    ? "Target revealed · 12 seconds added"
                    : "No bonus. Your team can still respond."}
                </p>
                <button onClick={() => finish(win)}>Back to call →</button>
              </>
            ) : (
              <>
                <div>
                  {sequence(seed, s.at).map((d, i) => (
                    <strong
                      key={i}
                      className={
                        i < s.step ? "lit" : i === s.step ? "next" : ""
                      }
                    >
                      {arrows[d]}
                    </strong>
                  ))}
                </div>
                <button onClick={() => press(-1)}>E · Exit sequence</button>
              </>
            )}
          </div>
        )}
      </section>
      <footer>
        <div>
          DATA　{s.data.length}/3　 PATHS {s.built.length}/3
          <div>
            {packets.map((i) => (
              <i key={i} className={s.data.includes(i) ? "lit" : ""} />
            ))}
          </div>
        </div>
        <div role="status">
          {s.message}
          <small>
            WASD or arrows to move · E to build · Shift paused
            {advanced ? " · Evade the red trace" : ""}
          </small>
        </div>
        <div>
          {arrows.map((a, d) => (
            <button key={d} onClick={() => press(d)}>
              {a}
            </button>
          ))}{" "}
          <button disabled={!gate} onClick={() => press(-1)}>
            E
          </button>
        </div>
      </footer>
    </dialog>
  );
}
