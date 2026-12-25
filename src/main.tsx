import CloudPanel from "./CloudPanel";
import { slot, syncVault } from "./vault";
import { Crew, Victory, Honors, PairButton } from "./Awards";
import { cheer, backupLine, injuryLine, clutchLine } from "./radio";
import { LinkMap, Plan, Commands, Guide } from "./Tactics";
import { movingPoint } from "./crossed";
import { available, deployment, brief } from "./game";
import { Logo, Login, Dashboard, iconsByStat } from "./Terminal";
import { Roster, Summary, Reveal } from "./Roster";
import { gear, extraction } from "./agency";
import {
  soundtrack,
  heroLine,
  effect,
  cancelPick,
  radio,
  SettingsPanel,
} from "./radio";
import { trajectory } from "./ball";
import {
  upgrade,
  treat,
  readyIn,
  conditions,
  effects,
  chemistry,
  trustSeconds,
  canSupport,
  reinforce,
  type Point,
} from "./game";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Zap,
  Flame,
  Swords,
  RadioTower,
  Link2,
  TrainFront,
  Users,
  Plane,
  Construction,
  ShieldAlert,
  Hand,
  CloudRain,
  Drama,
  Orbit,
  Clock3,
  Play,
  Pause,
  Maximize,
  Settings,
  BookOpen,
  UserRoundCog,
  ChevronRight,
  X,
  Plus,
  TriangleAlert,
  Signal,
  Cloud,
  Target,
  Wind,
  ArrowUpRight,
  Radio,
} from "lucide-react";
import {
  type Game,
  type Call,
  type Mode,
  type Report,
  names,
  skills,
  powers,
  trait,
  sites,
  incidents,
  districts,
  slots,
  synergy,
  send,
  stats,
  scout,
  target,
  busy,
  decide,
  rank,
  mods,
  mod,
  tick,
  start,
  advance,
  finale,
  length,
} from "./game";
import { City, position, project, place } from "./City";
import { type Save, initial, write, read, cloud, sync } from "./save";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";
import "./expansion.css";
import "./terminal.css";
import "./awards.css";
const icons = [
  Flame,
  Swords,
  RadioTower,
  TrainFront,
  Users,
  Plane,
  Construction,
  ShieldAlert,
  Hand,
  CloudRain,
  Drama,
  Orbit,
  Zap,
];
const time = (t: number) =>
  [Math.floor(Math.ceil(t) / 60), Math.ceil(t) % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
const num = (n: number) => String(n).padStart(2, "0");
const faces = (i: number) => ({
  backgroundPosition:
    ((i % 4) * 100) / 3 + "% " + (Math.floor(i / 4) * 100) / 3 + "%",
});
function Face({ id }: { id: number }) {
  return (
    <span
      className="face"
      style={
        {
          ...faces(id),
          "--blink": 5.1 + id * 0.23 + "s",
          "--delay": -id * 1.31 + "s",
        } as React.CSSProperties
      }
    />
  );
}
// Animate the actual SVG vertices so the fill and border share one geometry.
// A string target stays stable across the simulation's unrelated frame updates.
function TeamShape({ points }: { points: string }) {
  const dotId = React.useId();
  const ref = useRef<SVGPolygonElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current!;
    const from = Array.from(el.points, (p) => [p.x, p.y]);
    const to = points.split(" ").map((pair) => pair.split(",").map(Number));
    if (
      !from.length ||
      document.body.classList.contains("reduced") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.setAttribute("points", points);
      return;
    }
    const start = performance.now();
    let frame: number;
    function move(now: number) {
      const elapsed = Math.max(0, now - start) / 180;
      if (elapsed >= 1) {
        el.setAttribute("points", points);
        return;
      }
      const mix = 1 - (1 - elapsed) ** 3;
      el.setAttribute(
        "points",
        to
          .map((pair, i) =>
            pair.map((v, j) => from[i][j] + (v - from[i][j]) * mix).join(","),
          )
          .join(" "),
      );
      frame = requestAnimationFrame(move);
    }
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [points]);
  return (
    <>
      <defs>
        <marker
          id={dotId}
          markerUnits="userSpaceOnUse"
          markerWidth="7"
          markerHeight="7"
          refX="3.5"
          refY="3.5"
        >
          <circle cx="3.5" cy="3.5" r="2.65" fill="#ffce66" />
        </marker>
      </defs>
      <polygon
        markerStart={"url(#" + dotId + ")"}
        markerMid={"url(#" + dotId + ")"}
        ref={ref}
        fill="#ffc054bf"
        stroke="#ffc862"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </>
  );
}
function Radar({
  a,
  b,
  ghost,
  dot,
  verdict,
}: {
  a: number[];
  b?: number[];
  ghost?: number[];
  dot?: Point;
  verdict?: boolean;
}) {
  const point = (i: number, v: number) => [
    140 + Math.sin(i * Math.PI * 0.4) * v,
    118 - Math.cos(i * Math.PI * 0.4) * v,
  ];
  const pts = (s: number[]) =>
    s.map((v, i) => point(i, v * 8.6).join(",")).join(" ");
  return (
    <svg viewBox="0 0 280 235" className="radar">
      {[10, 8, 6, 4, 2].map((v) => (
        <polygon
          key={v}
          fill={v === 10 ? "#123035" : "none"}
          stroke="#567072"
          points={pts(skills.map(() => v))}
        />
      ))}
      {skills.map((s, i) => {
        const [x, y] = point(i, 86),
          [tx, ty] = point(i, 104);
        const Icon = iconsByStat[i];
        return (
          <g key={s}>
            <path stroke="#516c6b" d={"M140 118L" + x + " " + y} />
            <g
              className="axis"
              transform={"translate(" + tx + " " + ty + ")"}
              role="img"
              aria-label={s + " " + a[i]}
            >
              <title>
                {s} · {a[i]}/10
              </title>
              <circle r="12" fill="#123035" stroke="#123035" />
              <circle r="10.5" fill="none" stroke="#fbefd4" strokeWidth=".7" />
              <g transform="translate(-7.5 -7.5)" color="#fff4dd">
                <Icon size={15} />
              </g>
            </g>
          </g>
        );
      })}
      <TeamShape points={pts(a)} />
      {b && (
        <polygon
          points={pts(b)}
          stroke="#42ebef"
          strokeWidth="1.4"
          fill="#61e8f42a"
        />
      )}
      {ghost && (
        <polygon
          className="ghost"
          points={pts(ghost)}
          strokeDasharray="4 3"
          strokeWidth="2"
          fill="#ffffff1c"
          stroke="white"
        />
      )}
      {dot && (
        <g className="ball" transform={"translate(" + dot.join(" ") + ")"}>
          <circle
            r="9"
            fill={
              verdict === undefined ? "white" : verdict ? "#56f2b3" : "#ff613b"
            }
            opacity=".45"
          />
          <circle
            r="4"
            stroke="#09252b"
            strokeWidth="1.4"
            fill={
              verdict === undefined ? "white" : verdict ? "#56f2b3" : "#ff613b"
            }
          />
          <circle cx="-1" cy="-1" r="1" fill="white" />
        </g>
      )}
    </svg>
  );
}
function Motion({ c, offset }: { c: Call; offset: number }) {
  const p = Math.min(1, (c.total - c.left + offset) / c.total),
    blue = c.phase === "Outbound";
  return (
    <>
      <svg className="trails" viewBox="0 0 1600 700" preserveAspectRatio="none">
        {Array.from({ length: 15 }, (_, i) => (
          <line
            key={i}
            {...Object.fromEntries(
              [1, 2].flatMap((j) =>
                position(c.route, p - (i + j - 1) * 0.012).map((v, k) => [
                  (k ? "y" : "x") + j,
                  v,
                ]),
              ),
            )}
            stroke={blue ? "#6be6ff" : "#ffd15b"}
            strokeWidth="10"
            opacity={1 - i / 15}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div
        className={"travel " + (blue ? "blue" : "")}
        style={place(position(c.route, p))}
      >
        {c.team.map((i) => (
          <Face id={i} key={i} />
        ))}
      </div>
    </>
  );
}
function Result({ r }: { r: Report }) {
  const [progress, set] = useState(() =>
    !r.ball ||
    document.body.classList.contains("reduced") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1
      : 0,
  );
  const path = React.useMemo(
    () => (r.ball ? trajectory(r.ball, r.seed ?? 0) : null),
    [r],
  );
  const finished = progress >= 1;
  useEffect(() => {
    if (finished) {
      effect(r.ok ? "win" : "miss");
      if (r.ok) cheer();
    }
  }, [finished, r]);
  useEffect(() => {
    if (finished) return;
    const start = performance.now();
    let frame = 0;
    function animate(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 2300));
      set(t);
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [finished]);
  return (
    <div
      className={
        "result" +
        (r.ball || r.ok ? " fieldReport" : "") +
        (finished && r.ok ? " success" : "")
      }
    >
      <div className="evidence">
        <small>
          {r.site === undefined ? "Incident report" : districts[r.site]} ·{" "}
          {r.ball ? r.odds + "% chance" : "Report"}
        </small>
        <h2>{r.title}</h2>
        <Radar
          a={r.team}
          b={r.target}
          dot={path?.[Math.round(540 * (1 - progress) ** 1.6)]}
          verdict={finished ? r.ok : undefined}
        />
        {r.ball && <small>Land inside gold to succeed · Cyan target</small>}
      </div>
      <div className="verdict">
        {!finished ? (
          <section className="awaiting">
            <div className="awardTag">Field team · On scene</div>
            <Crew ids={r.crew ?? []} />
            <progress value={progress} max="1" aria-label="Resolving call" />
            <button className="skip" onClick={() => set(1)}>
              Skip bounce ›
            </button>
          </section>
        ) : (
          <>
            {r.ok ? (
              <Victory r={r} />
            ) : (
              <section className="awaiting">
                <h3 style={{ color: "#ff996a" }}>Failed</h3>
                {!!r.crew?.length && <Crew ids={r.crew} />}
              </section>
            )}
            <p>{r.note}</p>
            {r.revealed?.map((i) => (
              <Reveal id={i} key={i} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
const modes: Mode[] = ["Career", "Endless", "Roguelike"];
function App({ save: s }: { save: Save }) {
  const [operator, setOperator] = useState(
    sessionStorage.getItem("operator") ?? "",
  );
  const [home, setHome] = useState(
    !operator || sessionStorage.getItem("view") !== "map",
  );
  function dashboard() {
    close();
    pause(true);
    setHome(true);
    sessionStorage.view = "home";
  }
  function enter(name: string) {
    sessionStorage.operator = name;
    setOperator(name);
    dashboard();
  }
  function launch(m: Mode) {
    if (g.mode !== m) {
      if (s.run && !confirm("End this run and switch modes?")) return;
      change(m);
    } else close();
    setHome(false);
    sessionStorage.view = "map";
  }
  const [report, show] = useState<Report>(),
    [drag, setDrag] = useState(-1),
    [drop, setDrop] = useState(-1);
  const [hover, preview] = useState(-1);
  const [g, setGame] = useState(s.run ?? s.career),
    [page, setPage] = useState(""),
    [id, setId] = useState(0),
    [chosen, choose] = useState<number[]>([]),
    [hero, setHero] = useState(0),
    [paused, pause] = useState(g.state === "Live"),
    [, update] = useState(0),
    [msg, notify] = useState(""),
    [email, setEmail] = useState(""),
    [account, user] = useState(""),
    [conflict, compare] = useState<Save>(),
    [backup, setBackup] = useState<Save>(),
    [speed, fast] = useState(1),
    [offline, ready] = useState(false);
  const live = g.state === "Live",
    call = g.calls.find((c) => c.id === id && c.phase !== "Returning"),
    end = ["Won", "Lost", "Break"].includes(g.state),
    modal = page || call || report || (!home && end);
  useEffect(
    () =>
      soundtrack(
        !operator ? undefined : home || end ? "bay" : "shift",
        !home && (paused || !!page || !!report),
      ),
    [operator, home, end, paused, page, report],
  );
  const paint = () => update((i) => i + 1),
    working = useRef(false),
    dirty = useRef(false);
  function commit(change = true) {
    if (change) {
      s.revision = crypto.randomUUID();
      s.time = Date.now();
      dirty.current = false;
    }
    write(s).catch(() => notify("Local save failed • check browser storage"));
    paint();
  }
  function close() {
    if (page === "Conflict") return;
    cancelPick();
    show(undefined);
    preview(-1);
    setPage("");
    setId(0);
    choose([]);
  }
  function panel(name: string) {
    setId(0);
    choose([]);
    if (name === "Roster" && !g.line.includes(hero)) setHero(g.line[0]);
    setPage(name);
  }
  function view(r: Report) {
    close();
    show(r);
    g.results = g.results.filter((q) => q !== r && (!r.id || q.id !== r.id));
    commit();
  }
  function quick(c: Call, i: number) {
    if (i < 0 || modal) return;
    if (g.state === "Ready") g.state = "Live";
    const sent = c.phase === "Open" ? send(g, c.id, [i]) : reinforce(g, c, i);
    if (sent) {
      if (c.support === i) backupLine(i);
      else radio(2);
      pause(false);
      commit();
    } else notify("This hero cannot join that call");
  }
  function open(c: Call) {
    preview(-1);
    if (c.phase === "Returning") return;
    if (g.state === "Ready") {
      g.state = "Live";
      commit();
    }
    pause(false);
    setId(c.id);
    choose([]);
  }
  function select(i: number) {
    preview(-1);
    if (call) {
      if (!available(g, call, i)) return;
      if (chosen.includes(i)) cancelPick();
      else if (call.phase === "Open" || canSupport(call)) heroLine(i);
      if (call.phase !== "Open") {
        if (canSupport(call)) choose(chosen.includes(i) ? [] : [i]);
        return;
      }
      choose(
        chosen.includes(i)
          ? chosen.filter((v) => v !== i)
          : busy(g, i) || chosen.some((id) => busy(g, id))
            ? [i]
            : chosen.length < slots(call)
              ? [...chosen, i]
              : [...chosen.slice(0, -1), i],
      );
      return;
    }
    heroLine(i);
    panel("Roster");
    setHero(i);
  }
  function dispatch(usePair = false) {
    if (
      call &&
      (call.phase === "Open"
        ? send(g, call.id, chosen, usePair)
        : reinforce(g, call, chosen[0]))
    ) {
      close();
      if (call.support === chosen[0]) backupLine(chosen[0]);
      else radio(2);
      commit();
    }
  }
  function play() {
    if (call) return;
    if (g.state === "Ready") {
      g.state = "Live";
      radio(0);
      commit();
      pause(false);
    } else pause(!paused);
  }
  function dismiss() {
    show(undefined);
  }
  function change(m: Mode) {
    if (m === "Career") {
      s.run = null;
      setGame(s.career);
    } else {
      s.run = start(m, s.career);
      setGame(s.run);
    }
    close();
    fast(1);
    pause(false);
    commit();
  }
  const last = useRef(0),
    acc = useRef(0);
  const action = useRef(() => {});
  action.current = () => {
    const now = performance.now(),
      delta = Math.min(200, now - last.current);
    last.current = now;
    if (home || !live || paused || page || (!call && report) || document.hidden)
      return;
    acc.current += delta * (call ? 0.25 : speed);
    if (acc.current < 50) {
      if (
        g.calls.some(
          (c) =>
            c.phase === "Returning" ||
            c.phase === "Outbound" ||
            (c.phase === "Open" && c.chase),
        )
      )
        paint();
      return;
    }
    const urgent = g.calls.filter((c) => c.complication || c.rescue).length;
    const previousReport = g.log[0];
    const prev = g.results.length,
      serial = g.serial,
      phases = g.calls.map((c) => c.phase).join();
    while (acc.current >= 50 && g.state === "Live") {
      tick(g);
      acc.current -= 50;
      dirty.current = true;
    }
    if (call?.phase === "Open" && chosen.some((i) => !available(g, call, i))) {
      choose(chosen.filter((i) => available(g, call, i)));
      notify("Hero reached HQ · choose another hero");
    }
    const latest = g.log[0];
    if (g.state !== "Live" && g.state !== "Lost" && g.completed > 0) {
      effect("win");
      cheer();
    } else if (
      g.calls.filter((c) => c.complication || c.rescue).length > urgent
    )
      radio(3);
    else if (latest !== previousReport && latest?.injured !== undefined)
      injuryLine(latest.injured, g.line.includes(4));
    else if (latest !== previousReport && latest?.clutch && latest.crew)
      clutchLine(latest.crew[0], latest.crew[1]);
    else if (serial !== g.serial) radio(1);
    else if (prev !== g.results.length && g.log[0]?.ok) radio(4);
    if (g.mode === "Endless") s.best = Math.max(s.best, g.score);
    if (
      call &&
      (!g.calls.some((c) => c.id === id) ||
        (call as Call).phase === "Returning" ||
        g.state !== "Live")
    )
      close();
    if (
      g.state !== "Live" ||
      g.results.length !== prev ||
      serial !== g.serial ||
      phases !== g.calls.map((c) => c.phase).join()
    )
      commit();
    else paint();
  };
  async function push() {
    if (
      working.current ||
      page === "Conflict" ||
      (!cloud && !localStorage.getItem(slot)) ||
      !navigator.onLine
    )
      return;
    working.current = true;
    try {
      if (dirty.current) commit();
      const snapshot = structuredClone(s),
        r = cloud ? await sync(snapshot) : await syncVault(snapshot);
      if (!cloud && !localStorage.getItem(slot)) return;
      if (!r) return;
      if (r.next) {
        if (s.base !== r.next.base || s.owner !== r.next.owner) {
          s.base = r.next.base;
          s.owner = r.next.owner;
          commit(dirty.current);
        }
        notify("Cloud synced");
        setTimeout(() => notify(""), 2200);
      } else if (r.remote) {
        if (!r.conflict && snapshot.revision === s.revision) {
          await write(s, "backup");
          if (s.revision !== snapshot.revision || dirty.current) {
            compare(r.remote);
            panel("Conflict");
            return;
          }
          pause(true);
          await write(r.remote);
          location.reload();
        } else {
          compare(r.remote);
          panel("Conflict");
        }
      }
    } catch (e) {
      notify("Sync pending • " + (e as Error).message);
    } finally {
      working.current = false;
    }
  }
  const persist = useRef(() => {}),
    syncNow = useRef(() => {});
  persist.current = () => {
    if (dirty.current) commit();
  };
  syncNow.current = () => {
    if (!conflict) void push();
  };
  useEffect(() => {
    let timer = 0,
      sample = performance.now(),
      frames = 0;
    function frame() {
      const now = performance.now();
      if (document.hidden || now - sample > 2000) {
        sample = now;
        frames = 0;
      }
      frames++;
      if (now - sample >= 1000) {
        // Preserve response routes and call feedback on slower displays.
        if ((frames * 1000) / (now - sample) < 45)
          document.body.classList.add("lightweight");
        frames = 0;
        sample = now;
      }
      action.current();
      timer = requestAnimationFrame(frame);
    }
    timer = requestAnimationFrame(frame);
    const saver = setInterval(() => persist.current(), 2000),
      uploader = setInterval(() => syncNow.current(), 30000);
    function hide() {
      if (document.hidden) {
        pause(true);
        persist.current();
      }
    }
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", () => persist.current());
    window.addEventListener("online", () => syncNow.current());
    if (!cloud && localStorage.getItem(slot)) void syncNow.current();
    cloud?.then((c) => {
      c.auth.onAuthStateChange((_, session) => {
        user(session?.user.email ?? "");
        if (session) setTimeout(() => syncNow.current(), 20);
      });
    });
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => ready(true))
        .catch(() => notify("Offline cache unavailable"));
    return () => {
      cancelAnimationFrame(timer);
      clearInterval(saver);
      clearInterval(uploader);
    };
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (e.target instanceof HTMLInputElement && e.key !== "Escape") ||
        e.repeat ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      if (e.key === "Escape") {
        if (page || call) close();
        else if (report) dismiss();
        else if (!home && live) pause(!paused);
        return;
      }
      if (home || page || (report && !call) || end) return;
      if (
        call &&
        e.key === "Enter" &&
        chosen.length &&
        !(
          e.target instanceof HTMLButtonElement &&
          e.target.closest(".commandBox,.chainText,.pairAction")
        )
      ) {
        e.preventDefault();
        dispatch();
      }
      if (/^[1-8]$/.test(e.key)) select(g.line[+e.key - 1]);
      if (e.code === "Space" && !call) {
        e.preventDefault();
        play();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const [caption, setCaption] = useState("");
  useEffect(() => {
    let t = 0;
    const fn = (e: Event) => {
      setCaption((e as CustomEvent).detail);
      clearTimeout(t);
      t = window.setTimeout(() => setCaption(""), 2900);
    };
    window.addEventListener("caption", fn);
    return () => {
      clearTimeout(t);
      window.removeEventListener("caption", fn);
    };
  }, []);
  const light =
    localStorage.lock === "yes"
      ? Number(localStorage.light)
      : Math.min(
          1,
          (g.mode === "Endless" ? g.clock % 120 : g.clock) / length(g),
        );
  const warn = 40 - (g.clock % 40);
  const cosmetic = (i: number) =>
    s.career.agency.earned.includes(i) && localStorage["reward" + i] === "on";

  const assignment = call && !page;
  const supporting = !!call && call.phase !== "Open";
  const selected = call && supporting ? [...call.team, ...chosen] : chosen;
  const potential =
    call &&
    hover >= 0 &&
    available(g, call, hover) &&
    !chosen.includes(hover) &&
    (!supporting || canSupport(call))
      ? supporting
        ? [...call.team, hover]
        : busy(g, hover) || chosen.some((id) => busy(g, id))
          ? [hover]
          : [...chosen.slice(0, slots(call) - 1), hover]
      : undefined;

  const deployable =
    !!call &&
    !!chosen.length &&
    chosen.every((i) => available(g, call, i)) &&
    (supporting ? canSupport(call) : deployment(g, call, chosen).valid);
  const remaining =
    g.mode === "Endless" ? g.clock : Math.max(0, length(g) - g.clock);
  const reopen = async (v: Save, other: Save) => {
    dirty.current = false;
    try {
      await write(other, "backup");
      await write({
        ...v,
        revision: crypto.randomUUID(),
        base: conflict?.revision ?? s.base,
        time: Date.now(),
      });
      location.reload();
    } catch {
      notify("Could not save backup");
    }
  };
  if (!operator && page !== "Conflict") return <Login enter={enter} />;
  return (
    <main
      className={(cosmetic(0) ? "framed " : "") + (cosmetic(1) ? "indigo" : "")}
    >
      {caption &&
        (localStorage.captions === "yes" ||
          caption.startsWith(names[9] + " · ") ||
          caption.includes("Medic requested") ||
          caption.includes("opening too") ||
          caption.includes("get there.")) && (
          <div className="caption" role="status">
            {caption}
          </div>
        )}
      {home ? (
        <Dashboard
          g={g}
          career={s.career}
          best={s.best}
          name={operator}
          panel={panel}
          launch={launch}
          logout={() => {
            sessionStorage.removeItem("operator");
            setOperator("");
          }}
        />
      ) : (
        <>
          <header>
            <button
              className="brand"
              title="Dashboard"
              aria-label="Beacon dashboard"
              onClick={dashboard}
            >
              <Logo />
              {cosmetic(2) && <span>★</span>}
            </button>
            <button className="mode" onClick={() => panel("Modes")}>
              {g.mode} <ChevronRight size={16} />
            </button>
            <div className="shift">
              <small>
                {g.mode === "Career"
                  ? "SEASON " + num(g.season)
                  : g.mode === "Endless"
                    ? "SCORE " + g.score
                    : "CATASTROPHE RUN"}
              </small>
              {g.mode === "Endless"
                ? "Survival"
                : "Shift " +
                  num(g.day) +
                  " / " +
                  (g.mode === "Career" ? 15 : "07")}
            </div>
            <div className="clock">
              <Clock3 /> {time(remaining)}
            </div>
            <div className="trust">
              <small>
                {g.mode === "Career"
                  ? "AGENCY RANK " + num(rank(g))
                  : "CITY TRUST"}
              </small>
              {g.mode === "Career" ? "$" + g.money : g.rep + "%"}
            </div>
            <button
              className="icon"
              title="Cloud saves"
              onClick={() => panel("Saves")}
            >
              <Cloud />
            </button>
            <button
              className="icon"
              title="Settings and help"
              onClick={() => panel("System")}
            >
              <Settings />
            </button>
            <button className="gold go" disabled={!!call} onClick={play}>
              {live && !paused ? <Pause /> : <Play fill="currentColor" />}
              {live ? (paused ? "Resume" : "Pause") : "Start shift"}
            </button>
          </header>
          <section className="map">
            <City g={g} light={light} />
            <LinkMap g={g} inspect={() => panel("Crossed Lines")} />
            {warn <= 10 * g.agency.rooms[2] && (
              <div className="forecast">
                {conditions[(g.weather + 1) % 4]} in {Math.ceil(warn)}s
              </div>
            )}
            <div className="scan" />
            <div className="location">
              <Radio size={17} /> MISTRAL BAY <span> / SECTOR 01</span>
            </div>
            <div className={"atmosphere sky" + g.weather} />
            <button
              className="weather"
              title={effects[g.weather]}
              onClick={() => panel("Districts")}
            >
              <Wind size={16} />
              {conditions[g.weather]} · {Math.ceil(40 - (g.clock % 40))}s
            </button>
            {g.results.map((r) =>
              r.site === undefined ? null : (
                <button
                  key={r.id}
                  title={r.title + " • View report"}
                  className={
                    "donePin " +
                    (g.calls.some(
                      (c) => c.site === r.site && c.phase !== "Returning",
                    )
                      ? "offset"
                      : "")
                  }
                  style={place(project(r.pos ?? sites[r.site]))}
                  onClick={() => view(r)}
                >
                  ✓ Completed
                </button>
              ),
            )}
            {[
              [15, 46, "WEST QUAY"],
              [57, 13, "NORTH STATION"],
              [82, 52, "EAST MARKET"],
              [29, 83, "SOUTHBANK"],
            ].map(([x, y, t]) => (
              <span
                className="label"
                key={t}
                style={{ left: x + "%", top: y + "%" }}
              >
                {t}
              </span>
            ))}
            <div className="hq">
              <b>
                <Zap fill="currentColor" />
              </b>
              HQ
            </div>
            {g.calls.map((c) => {
              const Icon =
                c.phase === "Decision"
                  ? TriangleAlert
                  : c.phase === "Open"
                    ? c.critical
                      ? [Zap, TrainFront, CloudRain][c.type % 3]
                      : icons[c.type]
                    : RadioTower;
              const liveClock =
                g.clock + (live && !paused ? acc.current / 1000 : 0);
              const markerPos = c.chase
                ? c.phase === "Open" || c.phase === "Outbound"
                  ? movingPoint(c.chase, liveClock)
                  : (c.chase.spot ?? movingPoint(c.chase, g.clock))
                : sites[c.site];
              return (
                <React.Fragment key={c.id}>
                  {c.phase !== "Returning" && (
                    <button
                      style={place(project(markerPos))}
                      className={
                        "marker " +
                        (c.linked ? "linked " : "") +
                        (drag >= 0 && (c.phase === "Open" || canSupport(c))
                          ? "dropzone "
                          : "") +
                        (drop === c.id ? "over " : "") +
                        (project(markerPos)[1] > 590 ? "up " : "") +
                        (c.phase === "Open" || c.phase === "Decision"
                          ? ""
                          : "sent ") +
                        (c.critical || c.left < 9 ? "urgent" : "")
                      }
                      title={brief(c)[0]}
                      aria-label={brief(c)[0] + " " + c.phase}
                      onDragOver={(e) => {
                        if (
                          drag >= 0 &&
                          (c.phase === "Open" || canSupport(c))
                        ) {
                          e.preventDefault();
                          setDrop(c.id);
                        }
                      }}
                      onDragLeave={() => setDrop(-1)}
                      onDrop={(e) => {
                        e.preventDefault();
                        quick(c, drag);
                        setDrop(-1);
                        setDrag(-1);
                      }}
                      onClick={() => open(c)}
                    >
                      <span
                        style={{
                          background:
                            "conic-gradient(currentColor " +
                            (c.left / c.total) * 360 +
                            "deg, #092833 0deg)",
                        }}
                      >
                        <i>
                          <Icon />
                        </i>
                      </span>
                      <em>
                        {c.linked && <Link2 size={13} />}
                        {c.crossing
                          ? "Backup " + time(c.crossing)
                          : c.complication
                            ? "⚠ Escalated"
                            : c.critical ||
                              (c.chase
                                ? { 1: "Courier", 3: "Express", 7: "Getaway" }[
                                    c.type
                                  ]
                                : "") ||
                              (c.phase === "Decision"
                                ? "Decision"
                                : c.recruit >= 0
                                  ? "Recruit"
                                  : brief(c)[0])}{" "}
                        <strong>{time(c.left)}</strong>
                      </em>
                    </button>
                  )}
                  {["Outbound", "Returning"].includes(c.phase) && (
                    <Motion
                      c={
                        c.crossing
                          ? {
                              ...c,
                              team: c.team.filter((i) => i !== c.support),
                            }
                          : c
                      }
                      offset={acc.current / 1000}
                    />
                  )}
                  {!!c.crossing &&
                    c.support !== undefined &&
                    c.supportRoute &&
                    c.supportDuration && (
                      <Motion
                        c={{
                          ...c,
                          phase: "Outbound",
                          chase: undefined,
                          route: c.supportRoute,
                          team: [c.support],
                          total: c.supportDuration,
                          left: c.crossing,
                        }}
                        offset={acc.current / 1000}
                      />
                    )}
                </React.Fragment>
              );
            })}
            <div className="tools">
              {[UserRoundCog, BookOpen, Maximize].map((I, i) => (
                <button
                  key={i}
                  title={["Roster", "Call log", "Fullscreen"][i]}
                  onClick={() =>
                    i === 2
                      ? document.fullscreenElement
                        ? document.exitFullscreen()
                        : document.documentElement.requestFullscreen()
                      : panel(i ? "Call log" : "Roster")
                  }
                >
                  <I />
                </button>
              ))}
            </div>
            <div className="feed">
              <Signal size={17} />
              {g.calls.filter((c) => c.phase === "Open").length} OPEN CALLS{" "}
              <span>•</span>{" "}
              {finale(g)
                ? g.saved + "/3 PROTECTED"
                : g.state === "Ready"
                  ? "SELECT A CALL TO BEGIN"
                  : paused
                    ? "PAUSED"
                    : g.completed + " RESOLVED"}
            </div>
            <div className="speed">
              {[1, 2, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => fast(n)}
                  className={speed === n ? "on" : ""}
                >
                  {n}×
                </button>
              ))}
            </div>
            {paused && live && !modal && (
              <button className="resume gold" onClick={play}>
                <Play /> Resume shift
              </button>
            )}
          </section>
          <footer>
            <div className="rosterhead">
              <span>
                <Users size={15} /> ACTIVE ROSTER &nbsp; / &nbsp;{" "}
                {g.line.filter((i) => !busy(g, i) && !g.heroes[i].rest).length}{" "}
                READY
              </span>
              <span>
                {assignment
                  ? "1–8 SELECT   •   ENTER DISPATCH   •   ESC CLOSE"
                  : g.mode === "Career"
                    ? mods[mod(g)]
                    : g.mode === "Roguelike"
                      ? g.boost.map((j) => " +1 " + skills[j]).join(" ") ||
                        "Fresh squad"
                      : "BEST ENDLESS  " + s.best}
              </span>
              <button onClick={() => panel("Roster")}>
                Manage team <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="cards">
              {g.line.map((i, k) => {
                const a = g.heroes[i],
                  job = busy(g, i),
                  relay = job?.phase === "Returning" && job.relay !== i,
                  state = job
                    ? job.phase === "Returning"
                      ? "Returning"
                      : "Busy"
                    : a.rest
                      ? "Resting"
                      : "Ready";
                return (
                  <button
                    key={i}
                    className={
                      "card " +
                      state +
                      (a.variant ? " gilded" : "") +
                      (relay ? " relay" : "") +
                      (chosen.includes(i) ? " picked" : "")
                    }
                    draggable={(state === "Ready" || relay) && !modal}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", names[i]);
                      e.dataTransfer.effectAllowed = "move";
                      setDrag(i);
                    }}
                    onDragEnd={() => {
                      setDrag(-1);
                      setDrop(-1);
                    }}
                    onMouseEnter={() => preview(i)}
                    onMouseLeave={() => preview(-1)}
                    onFocus={() => preview(i)}
                    onBlur={() => preview(-1)}
                    onClick={() => select(i)}
                    title={
                      names[i] +
                      (state === "Ready"
                        ? " • Drag onto a call • " +
                          gear[a.gear ?? 0] +
                          " • " +
                          stats(g, [i], call).join(" / ")
                        : " • Ready in about " + time(readyIn(g, i)))
                    }
                    disabled={!!assignment && !available(g, call!, i)}
                  >
                    <Face id={i} />
                    <span className="status">
                      {state !== "Ready"
                        ? (job?.phase === "Decision"
                            ? "Action"
                            : relay
                              ? "Reroute"
                              : state) +
                          " " +
                          (job && job.phase !== "Returning" ? "~" : "") +
                          Math.ceil(relay ? job.left : readyIn(g, i)) +
                          "s"
                        : num(k + 1)}
                    </span>
                    {!!a.injury && (
                      <span className="injury">✚ {Math.ceil(a.injury)}s</span>
                    )}
                    <i>{a.points ? "+" : a.level}</i>
                    <b>{names[i]}</b>
                  </button>
                );
              })}
            </div>
          </footer>
        </>
      )}
      {modal && (
        <div
          className={"scrim " + (assignment ? "assign" : "")}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && (page || call)) close();
          }}
        >
          {assignment ? (
            <div className="brief">
              <article>
                <h4>
                  <Radio />
                  Incoming call
                </h4>
                <div
                  className="art"
                  style={{
                    backgroundPosition:
                      (call.type % 3) * 50 +
                      "% " +
                      Math.floor(call.type / 3) * 20 +
                      "%",
                  }}
                >
                  {call.complication && (
                    <span>
                      {React.createElement(
                        [Swords, Construction, Flame, Users, RadioTower][
                          call.extra!
                        ],
                      )}
                    </span>
                  )}
                </div>
                <div className="pad">
                  <small>
                    {districts[call.site]} · {g.trust[call.site]} trust
                  </small>
                  {call.complication && (
                    <div className="hazard">
                      {call.complication} • +2 {skills[call.extra!]}
                    </div>
                  )}
                  {supporting && (
                    <p>
                      {call.phase} ·{" "}
                      {call.team.map((i) => names[i]).join(" + ")}
                      {call.crossing
                        ? " · Backup in " + time(call.crossing)
                        : ""}
                    </p>
                  )}
                  <p>{brief(call)[1]}</p>
                  <Plan
                    g={g}
                    c={call}
                    team={potential ?? selected}
                    commit={commit}
                    open={open}
                  />
                  {call.critical && (
                    <strong>
                      {call.rescue ? "Last chance" : "Protect"} •{" "}
                      {call.critical}
                    </strong>
                  )}
                  {call.recruit >= 0 && (
                    <strong>
                      {names[call.recruit]} · Rescue{" "}
                      {g.agency.chain[call.recruit - 11] + 1}/
                      {call.recruit === 13 ? 1 : 2}
                    </strong>
                  )}
                </div>
              </article>
              <article className="focus">
                <h3>{brief(call)[0]}</h3>
                <Radar
                  a={stats(g, selected, call)}
                  ghost={potential ? stats(g, potential, call) : undefined}
                  b={
                    call.mapped || scout(g, selected)
                      ? target(g, call)
                      : undefined
                  }
                />
                {call.phase === "Decision" && !chosen.length ? (
                  <div className="pad">
                    <p>Access blocked. Choose a response.</p>
                    {[0, 4].map((j) => (
                      <button
                        className="dark"
                        disabled={!!call.crossing}
                        key={j}
                        onClick={() => {
                          decide(g, call, j);
                          close();
                          commit();
                        }}
                      >
                        {j ? "Find a bypass" : "Break through"} · {skills[j]}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="slots">
                    {Array.from(
                      {
                        length: supporting
                          ? call.team.length + Number(canSupport(call))
                          : slots(call),
                      },
                      (_, j) => (
                        <button
                          key={j}
                          onClick={() =>
                            selected[j] != null && select(selected[j])
                          }
                        >
                          {selected[j] != null ? (
                            <Face id={selected[j]} />
                          ) : (
                            <Plus />
                          )}
                        </button>
                      ),
                    )}
                  </div>
                )}
                <div className="actions">
                  <button onClick={close}>Esc · Close</button>
                  {(!supporting || canSupport(call)) && (
                    <button
                      className="gold"
                      disabled={!deployable}
                      onClick={() => dispatch()}
                    >
                      {supporting
                        ? "Reinforce"
                        : chosen.some((i) => busy(g, i))
                          ? "Reroute"
                          : "Dispatch"}{" "}
                      <ChevronRight />
                    </button>
                  )}
                </div>
              </article>
              <article>
                <h4>
                  <Target />
                  Objectives {extraction(call) ? "· Extraction" : ""}
                </h4>
                <div className="pad">
                  {brief(call)[2]
                    .split("|")
                    .map((x) => (
                      <p key={x}>› {x}</p>
                    ))}
                  <PairButton
                    g={g}
                    c={call}
                    ids={selected}
                    disabled={!deployable}
                    activate={() => dispatch(true)}
                  />
                  <Commands g={g} c={call} commit={commit} />
                  {hover >= 0 && (
                    <div className="preview">
                      <strong>
                        {names[hover]} ·{" "}
                        {potential ? "Dashed preview" : "Team stats"}
                      </strong>
                      <small>{gear[g.heroes[hover].gear ?? 0]}</small>
                      {skills.map((skill, j) => (
                        <div key={skill}>
                          {skill}
                          <meter
                            min="0"
                            max="10"
                            value={stats(g, potential ?? selected, call)[j]}
                          />
                          {stats(g, potential ?? selected, call)[j]}
                        </div>
                      ))}
                    </div>
                  )}
                  <hr />
                  <b>{time(call.left)} left</b>
                  <small>¼ SPEED</small>
                  {!call.move && synergy(g, potential ?? selected) > 0 && (
                    <p>
                      Chemistry · +{synergy(g, potential ?? selected)}% odds
                    </p>
                  )}
                  {supporting && canSupport(call) && (
                    <small>Select one available hero for backup</small>
                  )}
                  {(call.mapped || scout(g, selected)) && (
                    <p>Cyan outline · Scouted targets</p>
                  )}
                </div>
              </article>
            </div>
          ) : page === "Roster" ? (
            <Roster
              g={g}
              hero={hero}
              select={setHero}
              commit={commit}
              close={close}
              Radar={Radar}
            />
          ) : (
            <div className="dialog" role="dialog">
              {page && page !== "Conflict" && (
                <button className="x" aria-label="Close" onClick={close}>
                  <X />
                </button>
              )}
              {page && <h2>{page === "System" ? "Settings" : page}</h2>}
              {page === "Crossed Lines" && <Guide g={g} />}
              {page === "Districts" && (
                <>
                  <h3>
                    {conditions[g.weather]} · {effects[g.weather]}
                  </h3>
                  <p>
                    Weather changes every 40 game seconds. Each 10 trust above
                    or below 50 adds or removes one second from new local calls.
                  </p>
                  <div className="regions">
                    {districts.map((d, i) => (
                      <div key={d}>
                        {d}
                        <small>
                          {g.trust[i]} trust ·{" "}
                          {trustSeconds(g, i) >= 0 ? "+" : ""}
                          {trustSeconds(g, i)}s
                        </small>
                        <meter min="0" max="100" value={g.trust[i]} />
                      </div>
                    ))}
                  </div>
                </>
              )}
              {page === "Modes" && (
                <>
                  <p>
                    Career progress stays saved. Switching away from a run ends
                    that run.
                  </p>
                  {modes.map((m, i) => (
                    <button className="wide" key={m} onClick={() => launch(m)}>
                      {m} {g.mode === m ? "●" : ""}
                      <small>
                        {
                          [
                            "15 shifts per season • persistent agency",
                            "Career squad • survive as long as possible",
                            "Fresh team • 7 shifts • protect the city",
                          ][i]
                        }
                      </small>
                    </button>
                  ))}
                </>
              )}
              {page === "Call log" && (
                <>
                  {!g.log.length && <p>No reports yet.</p>}
                  {g.log.map((r, i) => (
                    <button className="wide" key={i} onClick={() => view(r)}>
                      {r.id && g.results.some((a) => a.id === r.id)
                        ? "Completed"
                        : r.ok
                          ? "✓"
                          : "×"}{" "}
                      {r.title} ·{" "}
                      {r.site !== undefined ? districts[r.site] : ""}{" "}
                      <ChevronRight />
                    </button>
                  ))}
                </>
              )}
              {page === "System" && (
                <>
                  <SettingsPanel light={light} refresh={paint} />
                  <p>
                    Select a call, read its clues and match the team’s gold
                    radar shape to the skills you think it needs. Calls expire
                    if you wait too long. Click a hero outside a call to train
                    them.
                  </p>
                  <p>
                    1–8 · Select hero &nbsp; Enter · Send &nbsp; Esc · Close
                    &nbsp; Space · Pause
                  </p>
                  <p>
                    Drag a ready hero onto a marker to send them. Click a busy
                    incident to add one reinforcement. White dashes show the
                    hovered team. Completed reports wait on the map and in the
                    call log.
                  </p>
                  <p>
                    Win together to earn up to +12% chemistry. The strongest
                    pair counts. Injured heroes lose one point per skill for 55
                    seconds. Treat them in the roster after return with two kits
                    per shift. Click weather to see district trust.
                  </p>
                  <p>
                    Blue trails head out. Yellow trails return. Flashing
                    decisions need your input. In the final shift protect all
                    three sites, including any emergency backups.
                  </p>
                  <div className="row">
                    <button onClick={() => panel("Crossed Lines")}>
                      Crossed Lines
                    </button>
                    <button onClick={() => panel("Modes")}>Game modes</button>
                    <button onClick={() => panel("Saves")}>
                      Save settings
                    </button>
                    <button
                      onClick={() => {
                        document.body.classList.toggle("reduced");
                        localStorage.setItem(
                          "reduced",
                          String(document.body.classList.contains("reduced")),
                        );
                        paint();
                      }}
                    >
                      Reduced motion ·{" "}
                      {document.body.classList.contains("reduced")
                        ? "On"
                        : "Off"}
                    </button>
                  </div>
                </>
              )}
              {page === "Saves" && (
                <>
                  <p>
                    Local autosave ·{" "}
                    {offline
                      ? "Offline play ready"
                      : "Offline cache not active"}
                  </p>
                  {cloud ? (
                    account ? (
                      <>
                        <p>{account}</p>
                        <div className="row">
                          <button onClick={push}>Sync now</button>
                          <button
                            onClick={async () => {
                              await (await cloud)?.auth.signOut();
                            }}
                          >
                            Sign out
                          </button>
                        </div>
                      </>
                    ) : (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const r = await (
                            await cloud
                          )?.auth.signInWithOtp({
                            email,
                            options: { emailRedirectTo: location.origin },
                          });
                          notify(
                            r?.error?.message ??
                              "Check email for a sign-in link",
                          );
                        }}
                      >
                        <input
                          type="email"
                          required
                          placeholder="Email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                        <button>Send sign-in link</button>
                      </form>
                    )
                  ) : (
                    <CloudPanel
                      save={s}
                      sync={push}
                      commit={commit}
                      compare={(remote) => {
                        compare(remote);
                        panel("Conflict");
                      }}
                    />
                  )}
                  <p>{msg}</p>
                  <button
                    onClick={async () => {
                      const b =
                        (await read("backup")) ?? (await read("pre-expansion"));
                      setBackup(b);
                      if (!b) notify("No backup yet");
                    }}
                  >
                    View backup
                  </button>
                  {backup && (
                    <button onClick={() => reopen(backup, s)}>
                      Restore {new Date(backup.time).toLocaleString()}
                    </button>
                  )}
                </>
              )}
              {page === "Conflict" && conflict && (
                <>
                  <p>
                    Choose a save. The other will remain available as a backup.
                  </p>
                  {[s, conflict].map((v, i) => (
                    <button
                      key={i}
                      className="wide"
                      onClick={() => reopen(v, i ? s : conflict)}
                    >
                      {i ? "Cloud" : "This device"} · Season {v.career.season} /
                      Shift {v.career.day}
                      <small>
                        {v.career.line.map((n) => names[n]).join(" · ")}
                        <br />
                        {new Date(v.time).toLocaleString()}
                      </small>
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setPage("");
                      notify("Sync suspended • compare using Sync now");
                    }}
                  >
                    Keep both for now
                  </button>
                </>
              )}
              {!page && report && (
                <>
                  <Result key={g.results.length} r={report} />
                  <button className="gold wide" onClick={dismiss}>
                    Continue <ChevronRight />
                  </button>
                </>
              )}
              {!page && !report && end && (
                <>
                  <Honors g={g} />
                  <button onClick={() => panel("Call log")}>
                    Reports · {g.results.length} unread
                  </button>
                  {g.state === "Break" ? (
                    g.mode === "Roguelike" ? (
                      <>
                        <p>Choose one squad upgrade for the rest of this run</p>
                        <div className="row">
                          {g.choices.map((j) => (
                            <button
                              key={j}
                              onClick={() => {
                                advance(g, j);
                                commit();
                              }}
                            >
                              +1 {skills[j]}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <button
                        className="gold"
                        onClick={() => {
                          advance(g);
                          commit();
                        }}
                      >
                        Next {g.day === 15 ? "season" : "shift"}{" "}
                        <ChevronRight />
                      </button>
                    )
                  ) : (
                    <div className="row">
                      <button onClick={() => change(g.mode)}>New run</button>
                      <button onClick={() => change("Career")}>
                        Return to Career
                      </button>
                    </div>
                  )}
                  <button onClick={dashboard}>Dashboard</button>
                  <button onClick={() => panel("Roster")}>Roster</button>
                  <button onClick={() => panel("Modes")}>Modes</button>
                  <Summary g={g} view={view} />
                </>
              )}
            </div>
          )}
        </div>
      )}
      {msg && !page && (
        <button className="notice" onClick={() => notify("")}>
          {msg} ×
        </button>
      )}
    </main>
  );
}
const root = createRoot(document.getElementById("root")!);
async function boot() {
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
  if (localStorage.getItem("reduced") === "true")
    document.body.classList.add("reduced");
  const save = (await read()) ?? initial();
  if (!save.career.agency || (save.run && !save.run.agency))
    await write(save, "pre-expansion");
  if (!save.career.ops || (save.run && !save.run.ops))
    await write(save, "pre-crossed-lines");
  upgrade(save.career);
  if (save.run) upgrade(save.run);
  root.render(<App save={save} />);
}
if (navigator.locks)
  navigator.locks
    .request("beacon-player", { ifAvailable: true }, async (lock) => {
      if (!lock) {
        root.render(
          <p style={{ color: "white" }}>
            Already running in another tab. Close it and reload to play here.
          </p>,
        );
        return;
      }
      await boot();
      await new Promise<void>((resolve) =>
        window.addEventListener("pagehide", () => resolve(), { once: true }),
      );
    })
    .catch(() =>
      root.render(
        <p style={{ color: "white" }}>
          Enable site storage and reload to play.
        </p>,
      ),
    );
else void boot();
