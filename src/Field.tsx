import { Mug } from "./Operations";
import { useEffect, useState } from "react";
import { X, Satellite, RadioTower, Check } from "lucide-react";
import { tools } from "./manhunt";
import { pulse } from "./radio";
const directions = [
  "Turn each antenna until all three beams meet at the gold signal.",
  "Repeat the pulse code on the pads from left to right. Three errors break the link.",
  "Keep the reticle on the moving satellite for three seconds total. Drag or use arrow keys.",
  "Adjust frequency and phase until the blue wave matches the gold one.",
  "Rotate the circuit tiles to carry power from the left socket to the right.",
  "Switch cameras and identify the badge matching the witness sketch.",
];
const glyphs = ["◆", "▲", "✚", "●"];
const badges = ["◆", "◩", "◈", "✚", "▲", "◒"];
const ports = [
  [0, 2],
  [2, 3],
  [0, 1],
  [0, 1],
  [2, 3],
  [0, 1],
  [2, 3],
  [1, 3],
  [0, 1],
];
// Each elbow or straight tile has two ports, ordered clockwise from north.
export function powered(turns: number[]) {
  const lit: number[] = [];
  let i = 0,
    entry = 3;
  while (!lit.includes(i)) {
    const ends = ports[i].map((p) => (p + turns[i]) % 4);
    if (!ends.includes(entry)) break;
    lit.push(i);
    const out = ends.find((x) => x !== entry)!;
    if (i === 8 && out === 1) return { lit, won: true };
    if ((i % 3 === 2 && out === 1) || (i % 3 === 0 && out === 3)) break;
    i += [-3, 1, 3, -1][out];
    entry = (out + 2) % 4;
    if (i < 0 || i > 8) break;
  }
  return { lit, won: false };
}
export function Field({
  suspended = false,
  mode,
  seed,
  practice,
  finish,
}: {
  suspended?: boolean;
  mode: number;
  seed: number;
  practice: boolean;
  finish: (ok: boolean) => void;
}) {
  const rand = (i: number, max: number) =>
    (Math.imul(seed + 31 * i, 2654435761) >>> 9) % max;
  const [elapsed, setTime] = useState(0),
    [errors, error] = useState(0),
    [step, set] = useState(0),
    [win, success] = useState(false);
  const [turns, rotate] = useState(() => {
      const start = ports.map((_, i) => rand(i, 4));
      if (mode === 4 && powered(start).won) start[0] = 0;
      if (mode === 0 && start[0] === 1) start[0] = 2;
      return start;
    }),
    [point, aim] = useState([50, 50]),
    [cam, switchTo] = useState(0),
    [freq, tune] = useState(2),
    [phase, shift] = useState(0);
  const code = Array.from({ length: 6 }, (_, i) => rand(i, 4));
  const target = [5 + rand(1, 5), 2 + rand(2, 5)],
    badge = rand(3, 6);
  const lost = errors >= 3 || elapsed >= 30000,
    done = win || lost;
  const x = 50 + 32 * Math.sin(elapsed / 1450 + (seed % 9)),
    y = 50 + 30 * Math.cos(elapsed / 1100);
  const locked = Math.hypot(x - point[0], (y - point[1]) * 0.6) < 10;
  useEffect(() => {
    if (suspended) return;
    if (done) {
      pulse(win ? "success" : "error");
      return;
    }
    const timer = setInterval(() => {
      if (!document.hidden) setTime((t) => t + 50);
    }, 50);
    return () => clearInterval(timer);
  }, [done, win, suspended]);
  useEffect(() => {
    if (mode === 2 && locked && !done) {
      if (step >= 59) success(true);
      else set((n) => n + 1);
    }
  }, [elapsed]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if(suspended) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        finish(win);
        return;
      }
      if (done) return;
      if (mode === 2 && e.key.startsWith("Arrow")) {
        e.preventDefault();
        aim(([a, b]) =>
          [
            a + (e.key === "ArrowLeft" ? -4 : e.key === "ArrowRight" ? 4 : 0),
            b + (e.key === "ArrowUp" ? -5 : e.key === "ArrowDown" ? 5 : 0),
          ].map((n) => Math.max(0, Math.min(100, n))),
        );
      }
      if (mode === 1 && /^[1-4]$/.test(e.key)) pad(+e.key - 1);
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });
  const hit = () => {
    pulse("error");
    error(errors + 1);
  };
  function pad(i: number) {
    if (code[step] !== i) {
      hit();
      set(0);
      return;
    }
    pulse("collect");
    set(step + 1);
    if (step === 5) success(true);
  }
  const beam = [1, 3, 0],
    grid = powered(turns);
  function spin(i: number) {
    const next = turns.slice();
    next[i] = (next[i] + 1) % 4;
    rotate(next);
    pulse("move");
    if (mode === 4 ? powered(next).won : beam.every((d, j) => d === next[j]))
      success(true);
  }
  const wave = (f: number, p: number) =>
    Array.from(
      { length: 401 },
      (_, i) =>
        i + "," + (65 + 45 * Math.sin(i * 0.015708 * f + (p * Math.PI) / 4)),
    ).join(" ");
  return (
    <dialog
      className="fieldGame"
      aria-label={tools[mode]}
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={(e) => e.preventDefault()}
    >
      <div className="opsBar">
        <span>BEACON / {practice ? "TRAINING" : "FIELD LINK"}</span>
        <strong>{Math.ceil((30000 - elapsed) / 1000)}s</strong>
        <button onClick={() => finish(win)}>
          <X size={16} />
          {done ? "Return" : "Abort"}
        </button>
      </div>
      <h2>{tools[mode]}</h2>
      <p>{directions[mode]}</p>
      <div className="scope">
        {(mode === 0 || mode === 2) && (
          <svg
            className="contours"
            viewBox="0 0 900 440"
            preserveAspectRatio="none"
            aria-hidden
          >
            {Array.from({ length: 21 }, (_, i) => (
              <g key={i} transform={`translate(${i * 6} ${i * 1.7})`}>
                <path d="M-140 314Q-24 310 30 225T150 92T262 39L312 -44" />
                <path d="M294 500Q245 365 357 324T491 261T660 200Q783 190 821 91T1012 28" />
              </g>
            ))}
            <circle cx="450" cy="176" r="136" />
            <circle cx="450" cy="176" r="172" strokeDasharray="3 5" />
          </svg>
        )}
        {done ? (
          <section className="fieldDone" role="status">
            <h2>{win ? "Signal secured" : "Link lost"}</h2>
            <p>
              {practice
                ? "Training complete"
                : win
                  ? "Target mapped · +12 percentage points"
                  : "Team deployment still available"}
            </p>
            <button onClick={() => finish(win)}>Return →</button>
          </section>
        ) : (
          <>
            {mode === 0 && (
              <div className="tri">
                <b>✦</b>
                {beam.map((d, i) => (
                  <button
                    style={{
                      left: [18, 82, 50][i] + "%",
                      top: [40, 40, 80][i] + "%",
                    }}
                    key={i}
                    aria-label={"Antenna " + (i + 1)}
                    onClick={() => spin(i)}
                    className={turns[i] === d ? "lit" : ""}
                  >
                    <i
                      style={{ transform: "rotate(" + turns[i] * 90 + "deg)" }}
                    />
                    <RadioTower />
                  </button>
                ))}
              </div>
            )}
            {mode === 1 && (
              <div className="pads">
                <div>
                  {code.map((k, i) => (
                    <b key={i} className={i < step ? "lit" : ""}>
                      {i < step ? "✓" : glyphs[k]}
                    </b>
                  ))}
                </div>
                <div>
                  {glyphs.map((v, i) => (
                    <button key={i} onClick={() => pad(i)}>
                      {v}
                      <small>{i + 1}</small>
                    </button>
                  ))}
                </div>
                <p>{3 - errors} tries remaining</p>
              </div>
            )}
            {mode === 2 && (
              <div
                className="tracker"
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  aim([
                    ((e.clientX - r.left) * 100) / r.width,
                    ((e.clientY - r.top) * 100) / r.height,
                  ]);
                }}
              >
                <Satellite style={{ left: x + "%", top: y + "%" }} />
                <i
                  className={locked ? "lit" : ""}
                  style={{ left: point[0] + "%", top: point[1] + "%" }}
                />
                <progress value={step} max={60} />
              </div>
            )}
            {mode === 3 && (
              <div className="tuner">
                <svg viewBox="0 0 400 130">
                  <polyline
                    points={wave(target[0], target[1])}
                    stroke="#ffbe57"
                  />
                  <polyline points={wave(freq, phase)} stroke="#57f6e3" />
                </svg>
                {[freq, phase].map((v, i) => (
                  <label key={i}>
                    {i ? "Phase" : "Frequency"}
                    <input
                      aria-label={i ? "Phase" : "Frequency"}
                      type="range"
                      min={i ? 0 : 1}
                      max={i ? 7 : 10}
                      value={v}
                      onChange={(e) => {
                        const n = +e.target.value;
                        (i ? shift : tune)(n);
                        pulse("key");
                        if (
                          n === target[i] &&
                          [freq, phase][1 - i] === target[1 - i]
                        )
                          success(true);
                      }}
                    />
                    {v === target[i] ? <Check /> : v}
                  </label>
                ))}
              </div>
            )}
            {mode === 4 && (
              <div className="wiring">
                {ports.map((pair, i) => (
                  <button
                    aria-label={"Tile " + (i + 1)}
                    key={i}
                    onClick={() => spin(i)}
                    className={grid.lit.includes(i) ? "lit" : ""}
                  >
                    {pair.map((d) => (
                      <i
                        key={d}
                        style={{
                          transform:
                            "rotate(" + 90 * ((d + turns[i]) % 4) + "deg)",
                        }}
                      />
                    ))}
                  </button>
                ))}
              </div>
            )}
            {mode === 5 && (
              <div className="cams">
                <p>
                  Find badge　<b>{badges[badge]}</b>　/　{3 - errors} attempts
                </p>
                <div>
                  {[0, 1, 2].map((i) => (
                    <button
                      key={i}
                      aria-pressed={cam === i}
                      onClick={() => {
                        switchTo(i);
                        pulse("move");
                      }}
                    >
                      CAM 0{i + 1}
                    </button>
                  ))}
                </div>
                <section key={cam}>
                  {[0, 1].map((i) => {
                    const k = (cam * 2 + i + rand(5, 6)) % 6;
                    return (
                      <button
                        key={i}
                        onClick={() => (k === badge ? success(true) : hit())}
                      >
                        <Mug id={(k + (seed % 8)) % 8} />
                        <b>{badges[k]}</b>
                      </button>
                    );
                  })}
                </section>
              </div>
            )}
          </>
        )}
      </div>
      <progress max="30000" value={30000 - elapsed} />
    </dialog>
  );
}
