import { Network } from "./Network";
import { useState, useEffect, useRef } from "react";
import { Radio, X } from "lucide-react";
import {
  arrows,
  nodes,
  bridge,
  fortressNodes,
  packets,
  direction,
  sequence,
  signal,
  input,
  pursue,
} from "./relay";
import { pulse } from "./radio";
import "./pressure.css";
export function Relay({
  seed,
  finish,
  advanced,
  suspended = false,
  fortress = false,
  practice = false,
  rewards = false,
}: {
  advanced: boolean;
  suspended?: boolean;
  fortress?: boolean;
  practice?: boolean;
  rewards?: boolean;
  seed: number;
  finish: (won: boolean, bonus: number) => void;
}) {
  const [s, set] = useState(() => signal(fortress)),
    [seconds, time] = useState(60),
    start = useRef(0);
  // Count the union of background time and settings time only once.
  const [background, hide] = useState(document.hidden);
  const hidden = background || suspended;
  useEffect(() => {
    const visibility = () => hide(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  useEffect(() => {
    if (!hidden || !start.current) return;
    const since = performance.now();
    return () => { start.current += performance.now() - since; };
  }, [hidden]);
  const flip = advanced && !!(seed & 1);
  const layout = (fortress ? fortressNodes : nodes).map(([x, y]) => [
    x,
    flip ? 4 - y : y,
  ]);
  const win = s.at === 12,
    done = win || !seconds || s.errors >= 3,
    gate = bridge(s, s.at) && !s.built.includes(s.at);
  const bonus = rewards ? (s.errors === 0 ? 50 : 0) + (s.cache ? 100 : 0) : 0;
  const [hunter, move] = useState(0);
  const pursuit = advanced && !!s.data.length && !done;
  const current = useRef(s);
  current.current = s;
  useEffect(() => {
    if (!pursuit || hidden) return;
    const timer = setInterval(
      () => move((v) => pursue(current.current, v)),
      2600,
    );
    return () => clearInterval(timer);
  }, [pursuit, hidden]);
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
    if (done || hidden) return;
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
    if (hidden) return;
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
  }, [done, win, hidden]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if(suspended) return;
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
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
      if (e.key === "Enter" && done) {
        e.preventDefault();
        finish(win, win ? bonus : 0);
        return;
      }
      if (e.key === "Escape") {
        if (s.coding && !done) press(-1);
        else finish(win, win ? bonus : 0);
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
        if (el && !el.open) {
          el.showModal();
          el.focus();
        }
      }}
      tabIndex={-1}
      className="relayBoard"
      aria-label="Hack relay"
      onCancel={(e) => e.preventDefault()}
    >
      <div className="scopeBar">
        <div className="scopeTitle">
          <Radio size={15} aria-hidden />
          <span>
            <b>BEACON</b> /{" "}
            {fortress ? "FORTRESS · 5→6 ONE WAY" : "SIGNAL RELAY"}
          </span>
        </div>
        <div className="integrity">
          {[0, 1, 2].map((i) => (
            <i key={i} className={i < 3 - s.errors ? "lit" : ""} />
          ))}{" "}
          <span>LINK</span>　 <b>{seconds}s</b>
        </div>
        <button
          className="scopeAbort"
          onClick={() => finish(win, win ? bonus : 0)}
        >
          {done ? "Return" : "Abort"}
          <X size={14} aria-hidden />
        </button>
      </div>
      <section>
        <Network
          s={s}
          layout={layout}
          hunter={pursuit ? hunter : undefined}
          visit={(i) =>
            press(
              i === s.at
                ? -1
                : flip && layout[i][0] === layout[s.at][0]
                  ? 2 - direction(s.at, i)
                  : direction(s.at, i),
            )
          }
        />
        {gate && !s.coding && !done && (
          <button className="buildKey" onClick={() => press(-1)}>
            E　 BUILD PATH
          </button>
        )}
        {(done || s.coding) && (
          <div className={"decode" + (done ? " endCode" : "")}>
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
                    ? practice
                      ? "Training complete"
                      : "Target revealed · 12 seconds added" +
                        (bonus ? " · +$" + bonus : "")
                    : "No bonus. Your team can still respond."}
                </p>
                <button onClick={() => finish(win, win ? bonus : 0)}>
                  Back to call →
                </button>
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
      <div className="transmission" role="status">
        {s.message}
      </div>
      <div className="scopeBar consoleBase">
        <div className="controlPad">
          {arrows.map((a, d) => (
            <button key={d} onClick={() => press(d)}>
              {a}
            </button>
          ))}
          <button disabled={!gate} onClick={() => press(-1)}>
            E
          </button>
        </div>
        <div className="dataGauge">
          DATA COLLECTED　{s.data.length}/3　 ·　PATHS {s.built.length}/
          {fortress ? 4 : 3}
          <div>
            {packets.map((i, n) => (
              <i key={i} className={n < s.data.length ? "lit" : ""} />
            ))}
          </div>
        </div>
        <small>
          WASD　 MOVE　 /　 E　 BUILD
          <br />
          {advanced ? "EVADE THE RED TRACE" : "SHIFT PAUSED"}
        </small>
      </div>
    </dialog>
  );
}
