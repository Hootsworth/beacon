import {AirQueue,AirMap,Desk,Analysis,readPrefs,markerName,major} from "./AirDesk";
import {Operations,FieldPanel} from "./Operations";
import {Field} from "./Field";
import {exercise,fieldTool,tagged,threat,mobility,villains} from "./manhunt";
import {launchRaid} from "./game";
import {FolderSearch} from "lucide-react";
import {CrewRoom} from "./CrewRoom";
import {waiting,away,fieldReply,inCareer,currentNotes} from "./offDuty";
import { portrait } from "./portraits";
import { Recap } from "./Recap";
import { Relay } from "./RelayBoard";
import CloudPanel from "./CloudPanel";
import { HardCallModal } from "./HardCall";
import { checkDilemma, resolveDilemma, popCallback } from "./dilemmas";
import { RIVALRIES, rivalryState } from "./partners";
import { trackQuip, type RadioTrack } from "./dispatchRadio";
import { easActive, pickNewsFlash } from "./broadcast";
import {
  BREAK_GRUMBLES,
  MENTOR_BANTER,
  isRefreshed,
  mentorshipPair,
  needsBreak,
} from "./workplace";
import { broadcastNews, setEasDuck } from "./radio";
import {
  ShiftBrief,
  Challenges,
  Records,
  Draft,
  ContractStatus,
} from "./Shift";
import { begin, retry, finishHack } from "./game";
import { logShift } from "./records";
import { has, capacity, blind, code, activeLine } from "./season";
import { slot, syncVault } from "./vault";
import { Crew, Victory, ShiftComplete, PairButton } from "./Awards";
import {
  cheer,
  backupLine,
  injuryLine,
  clutchLine,
  playBanter,
  cancelBanter,
  banterActive,
} from "./radio";
import { pickBanter, scripts, type BanterTurn } from "./banter";
import { LinkMap, Plan, Commands, Guide } from "./Tactics";
import { movingPoint } from "./crossed";
import { available, deployment, brief } from "./game";
import { Logo, Login, Dashboard, iconsByStat } from "./Terminal";
import { Roster, Summary, Reveal } from "./Roster";
import { gear, extraction } from "./agency";
import {
  soundtrack,
  heroLine,
  stopSelection,
  effect,
  radio,
  SettingsPanel,
  DispatchRadio,
} from "./radio";
import { trajectory } from "./ball";
import {
  upgrade,
  treat,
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
  Star,
  Check,
  Coffee,
  GraduationCap,
  Sparkles,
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
  scoutCall,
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

function Face({ id,midnight }: { id: number;midnight?:boolean }) {
  return (
    <span
      className="face"
      style={
        {
          ...portrait(id,midnight),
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
  trail,
  verdict,
}: {
  a: number[];
  b?: number[];
  ghost?: number[];
  dot?: Point;
  trail?: Point[];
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
      {trail?.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={3 - i * 0.33}
          fill="#fff6bf"
          opacity={0.6 - i * 0.065}
        />
      ))}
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
    blue = c.phase === "Outbound", style=mobility(c.team);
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
            stroke={blue ? ({speed:"#ffe063",phase:"#d499ff",flight:"#8cfdff",force:"#ff9162",water:"#45bfff",stealth:"#a9d9c5",ground:"#6be6ff"})[style] : "#ffd15b"}
            strokeWidth="10"
            opacity={1 - i / 15}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div
        className={"travel "+style+"Route " + (blue ? "blue" : "")}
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
  const [compare, toggle] = useState(false);
  const angle = r.ball ? Math.atan2(r.ball[0] - 140, 118 - r.ball[1]) : 0;
  const axis = Math.floor((angle / (Math.PI * 2) + 1) * 5) % 5;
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
          a={compare && r.comparison ? r.comparison.shape : r.team}
          ghost={compare ? r.team : undefined}
          b={r.target}
          trail={
            !finished && path
              ? Array.from(
                  { length: 8 },
                  (_, i) =>
                    path[
                      Math.min(
                        540,
                        Math.round(540 * (1 - progress) ** 1.6) + 3 * (i + 1),
                      )
                    ],
                )
              : undefined
          }
          dot={path?.[Math.round(540 * (1 - progress) ** 1.6)]}
          verdict={finished ? compare || r.ok : undefined}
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
            {!r.ok && r.ball && (
              <p>
                Landing between {skills[axis]} and {skills[(axis + 1) % 5]}
              </p>
            )}
            {r.comparison && (
              <button onClick={() => toggle(!compare)}>
                {compare
                  ? "Show original"
                  : "Replay · " +
                    names[r.comparison.from] +
                    " → " +
                    names[r.comparison.to]}
              </button>
            )}
            {compare && (
              <small>
                Same landing inside gold · Original team dashed · No rewards
                changed
              </small>
            )}
            {r.promoted?.map(([i,level])=><div className="airMedal" key={i}><Face id={i}/> ★ {names[i]} · Level {level} · +1 point</div>)}
            <p>{r.note}</p>
            <Analysis r={r}/>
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
  const [desk,setDesk]=useState(false)
  const [prefs,savePrefs]=useState(readPrefs)
  const [queue,toggleQueue]=useState(localStorage.airQueue==="yes")
  function flipQueue(){
    localStorage.airQueue=queue?"no":"yes"
    toggleQueue(!queue)
  }
  const [operator, setOperator] = useState(
    sessionStorage.getItem("operator") ?? "",
  );
  const [home, setHome] = useState(
    !operator || sessionStorage.getItem("view") !== "map",
  );
  const [field,tool]=useState<{mode:number;call?:Call;seed:number}>();
  const [relay, hack] = useState<Call>();
  function dashboard() {
    cancelBanter();
    if (g.seasonal.practice) {
      acc.current = 0;
      dirty.current = false;
      sessionStorage.removeItem("practice");
      setGame(s.run ?? s.career);
      fast(1);
    }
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
  const [g, setGame] = useState<Game>(() => {
      if (sessionStorage.practice)
        try {
          return upgrade(JSON.parse(sessionStorage.practice));
        } catch {}
      return s.run ?? s.career;
    }),
    [page, setPage] = useState(""),
    [settingsTab, setSettingsTab] = useState<"settings" | "guide">("settings"),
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
    pressure = !home && !!g.seasonal.choice.length,
    hardCall = !home && (g.seasonal.dilemma ?? -1) >= 0,
    modal = desk || pressure || hardCall || page || call || report || (!home && end);
  function practice(v?: Game) {
    if (!v) return;
    if (dirty.current) commit();
    close();
    fast(1);
    pause(false);
    acc.current = 0;
    setHome(false);
    sessionStorage.view = "map";
    sessionStorage.practice = JSON.stringify(v);
    setGame(v);
    setPage("Briefing");
  }
  const load=g.calls.filter(c=>c.phase==="Open"||c.phase==="Decision").length
  const intense = g.calls.some(
    (c) =>
      c.phase !== "Returning" &&
      (!!c.critical || !!c.complication || (c.phase === "Open" && c.left < 8)),
  );
  useEffect(
    () =>
      soundtrack(
        !operator ? undefined : home || end ? "bay" : "shift",
        desk || !home && (paused || !!page || !!report || !!relay || !!field || hardCall),
        intense,
        prefs.weather ? g.weather : -1,
        load,
      ),
    [operator, home, end, paused, page, report, relay, field, hardCall, intense, desk, prefs.weather, g.weather, load],
  );
  const paint = () => update((i) => i + 1),
    working = useRef(false),
    dirty = useRef(false);
  function commit(change = true) {
    if (g.seasonal.practice && sessionStorage.practice) {
      sessionStorage.practice = JSON.stringify(g);
      dirty.current = false;
      if (!g.seasonal.finished || !g.seasonal.date) {
        paint();
        return;
      }
    }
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
    stopSelection();
    if(page==="Off duty")cancelBanter();
    clearPanel();
  }
  function clearPanel() {
    invite.current=undefined;
    show(undefined);
    preview(-1);
    setPage("");
    setId(0);
    choose([]);
  }
  function panel(name: string) {
    cancelBanter();
    stopSelection();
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
    if (g.state === "Ready") begin(g);
    const sent = c.phase === "Open" ? send(g, c.id, [i]) : reinforce(g, c, i);
    if (sent) {
      if (c.support === i) backupLine(i);
      else radio(2);
      pause(false);
      commit();
    } else
      notify(
        c.chase
          ? "Cannot intercept · try a faster team"
          : "This hero cannot join that call",
      );
  }
  function open(c: Call) {
    invite.current=undefined;
    preview(-1);
    if (c.phase === "Returning") return;
    if (g.state === "Ready") {
      begin(g);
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
      if (chosen.includes(i)) stopSelection();
      else if (call.phase === "Open" || canSupport(call)) heroLine(i,g.seasonal.morale?g.seasonal.spirit[i]:0);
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
    panel("Roster");
    heroLine(i,g.seasonal.morale?g.seasonal.spirit[i]:0);
    setHero(i);
  }
  function chooseHardCall(choice: 0 | 1) {
    const res = resolveDilemma(g, choice);
    if (!res) return;
    effect("send");
    notify(res.summary);
    setTimeout(() => notify(""), 3600);
    commit();
  }
  const invite = useRef<{call:Call;lead:number;helper:number}|undefined>(undefined);
  function dispatch(usePair = false) {
    if (
      call &&
      (call.phase === "Open"
        ? send(g, call.id, chosen, usePair)
        : reinforce(g, call, chosen[0]))
    ) {
      const team = call.team.slice();
      const accepted=invite.current;
      if(accepted?.call===call&&team[0]===accepted.lead&&team.includes(accepted.helper))
        fieldReply(g,accepted.lead,accepted.helper,"accept");
      clearPanel();
      if (call.support === chosen[0]) backupLine(chosen[0]);
      else {
        const rivPair = team
          .flatMap((i, k) =>
            team.slice(k + 1).map((j) => rivalryState(g, i, j)),
          )
          .find((r) => r && !r.resolved);
        const tiredHero = team.find((i) => needsBreak(g, i));
        const mentor = mentorshipPair(g, team);
        if (rivPair && localStorage.chatter !== "off") {
          effect("send");
          const lines =
            rivPair.def.tense[
              (rivPair.count + call.id) % rivPair.def.tense.length
            ];
          playBanter(lines.map(([speaker, text]) => ({ speaker, text })));
        } else if (tiredHero !== undefined && localStorage.chatter !== "off") {
          effect("send");
          playBanter([
            {
              speaker: tiredHero,
              text: BREAK_GRUMBLES[(tiredHero + call.id) % BREAK_GRUMBLES.length],
            },
          ]);
        } else if (mentor && localStorage.chatter !== "off") {
          effect("send");
          const [mLine, rLine] =
            MENTOR_BANTER[(mentor.mentor + call.id) % MENTOR_BANTER.length];
          playBanter([
            { speaker: mentor.mentor, text: mLine },
            { speaker: mentor.rookie, text: rLine },
          ]);
        } else {
          radio(2);
        }
      }
      commit();
    }
  }
  function play() {
    if (call) return;
    if (g.state === "Ready") {
      begin(g);
      radio(0);
      commit();
      pause(false);
    } else pause(!paused);
  }
  function dismiss() {
    show(undefined);
  }
  function change(m: Mode) {
    acc.current = 0;
    cancelBanter();
    nextBanterAt.current = 0;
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
    acc = useRef(0),
    nextBanterAt = useRef(0),
    seenBanter = useRef(new Set<string>()),
    nextNewsAt = useRef(0),
    seenNews = useRef(new Set<string>());
  const action = useRef(() => {});
  action.current = () => {
    const now = performance.now(),
      delta = Math.min(200, now - last.current);
    last.current = now;
    if (
      desk || field || relay ||
      pressure ||
      hardCall ||
      home ||
      !live ||
      paused ||
      page ||
      (!call && report) ||
      document.hidden
    )
      return;
    if (!call && !report && !end) {
      if (checkDilemma(g) >= 0) {
        acc.current = 0;
        close();
        radio(3);
        commit();
        return;
      }
      if (g.clock >= 14 && !banterActive() && localStorage.chatter !== "off") {
        const cb = popCallback(g);
        if (cb) {
          playBanter([{ speaker: cb.speaker, text: cb.text }]);
          commit();
        }
      }
      if (
        g.clock >= 22 &&
        now >= nextNewsAt.current &&
        !banterActive() &&
        localStorage.captions === "yes"
      ) {
        const flash = pickNewsFlash(g, seenNews.current);
        if (flash) {
          broadcastNews(flash.tag, flash.text);
          nextNewsAt.current = now + 35000;
        } else {
          nextNewsAt.current = now + 15000;
        }
      }
    }
    if (!call && !report && !end && activeLine(g).length >= 2) {
      if (!nextBanterAt.current)
        nextBanterAt.current = now + 10000 + Math.random() * 5000;
      else if (now >= nextBanterAt.current && !banterActive()) {
        const picked = pickBanter(g, seenBanter.current);
        if (picked) playBanter(picked.turns);
        if (picked && !banterActive() && localStorage.chatter !== "off") {
          seenBanter.current.delete(picked.id);
          nextBanterAt.current = now + 950;
        } else nextBanterAt.current = now + 22000 + Math.random() * 10000;
      }
    }
    acc.current += delta * (call ? (has(g, 11) ? 0.1 : 0.25) : speed);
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
    const urgent = g.calls.filter((c) => c.complication || c.rescue || c.critical).length;
    const previousReport = g.log[0];
    const prev = g.results.length,
      serial = g.serial,
      phases = g.calls.map((c) => c.phase).join();
    while (
      acc.current >= 50 &&
      g.state === "Live" &&
      !g.seasonal.choice.length
    ) {
      tick(g);
      acc.current -= 50;
      dirty.current = true;
    }
    if (call?.phase === "Open" && chosen.some((i) => !available(g, call, i))) {
      choose(chosen.filter((i) => available(g, call, i)));
      notify("Hero reached HQ · choose another hero");
    }
    if (g.state !== "Live") {
      acc.current = 0;
      logShift(s.career, g);
    }
    if (g.seasonal.choice.length) {
      acc.current = 0;
      close();
      commit();
      return;
    }
    const latest = g.log[0];
    if (
      g.state !== "Live" &&
      g.state !== "Lost" &&
      g.completed > 0 &&
      (!g.seasonal.date || g.completed > g.missed)
    ) {
      effect("win");
      cheer();
    } else if (
      g.calls.filter((c) => c.complication || c.rescue || c.critical).length > urgent
    )
      radio(3);
    else if (latest !== previousReport && latest?.injured !== undefined)
      injuryLine(latest.injured, activeLine(g).includes(4)&&!away(g,4));
    else if (latest !== previousReport && latest?.rivalryResolved) {
      const def = RIVALRIES[latest.rivalryResolved];
      if (def) {
        playBanter(
          def.resolved.map(([speaker, text]) => ({ speaker, text })),
        );
      }
    } else if (latest !== previousReport && latest?.clutch && latest.crew)
      clutchLine(latest.crew[0], latest.crew[1]);
    else if (serial !== g.serial) radio(1);
    else if (prev !== g.results.length && g.log[0]?.ok) radio(4);
    if (g.mode === "Endless" && !g.seasonal.practice)
      s.best = Math.max(s.best, g.score);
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
      g.seasonal.practice ||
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
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandler.current = (e: KeyboardEvent) => {
    if (desk || e.altKey) return;
    const key=e.code==="Space"?"Space":e.key.length===1?e.key.toUpperCase():e.key;
    if (key===prefs.desk && !e.repeat && !e.ctrlKey && !e.metaKey && !(e.target instanceof HTMLInputElement) && operator){
      e.preventDefault();setDesk(true);return
    }
    if (pressure || relay || field) return;
    if (hardCall) {
      if (e.key === "1" || e.key === "2") {
        e.preventDefault();
        chooseHardCall(e.key === "1" ? 0 : 1);
      }
      return;
    }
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
      key === prefs.send &&
      chosen.length &&
      !(
        e.target instanceof HTMLButtonElement &&
        e.target.closest(".commandBox,.chainText,.pairAction,.odInvite")
      )
    ) {
      e.preventDefault();
      dispatch();
    }
    if (/^[1-8]$/.test(e.key) && Number(e.key) <= capacity(g))
      select(g.line[+e.key - 1]);
    if (key===prefs.queue && !call){e.preventDefault();flipQueue()}
    if (key===prefs.pause && !call) {
      e.preventDefault();
      play();
    }
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const [caption, setCaption] = useState("");
  const [comms, setComms] = useState<
    (BanterTurn & { step: number; total: number; tag?: string }) | null
  >(null);
  const eas = !home && easActive(g);
  useEffect(() => {
    setEasDuck(eas);
  }, [eas]);
  const lastTrackQuipAt = useRef(0);
  const quippedTracks = useRef(new Set<number>());
  useEffect(() => {
    if (g.clock < 1) {
      quippedTracks.current.clear();
      nextNewsAt.current = 0;
    }
  }, [g.day, g.season]);
  useEffect(() => {
    let quipTimer = 0;
    const onTrack = (e: Event) => {
      const item = (e as CustomEvent<RadioTrack | undefined>).detail;
      if (!item || localStorage.chatter === "off") return;
      clearTimeout(quipTimer);
      quipTimer = window.setTimeout(() => {
        const now = performance.now();
        if (
          home ||
          !live ||
          paused ||
          modal ||
          banterActive() ||
          quippedTracks.current.has(item.id) ||
          now - lastTrackQuipAt.current < 25000
        )
          return;
        const quip = trackQuip(item.id, activeLine(g).filter(i=>!away(g,i)));
        if (!quip) return;
        quippedTracks.current.add(item.id);
        lastTrackQuipAt.current = now;
        playBanter([quip]);
      }, 1800);
    };
    window.addEventListener("radiotrack", onTrack);
    return () => {
      clearTimeout(quipTimer);
      window.removeEventListener("radiotrack", onTrack);
    };
  }, [home, live, paused, modal, g.line]);
  useEffect(() => {
    let t = 0;
    const fn = (e: Event) => {
      setCaption((e as CustomEvent).detail);
      clearTimeout(t);
      t = window.setTimeout(() => setCaption(""), 2900);
    };
    const onComms = (e: Event) => {
      setComms((e as CustomEvent).detail);
    };
    window.addEventListener("caption", fn);
    window.addEventListener("comms", onComms);
    return () => {
      clearTimeout(t);
      cancelBanter();
      window.removeEventListener("caption", fn);
      window.removeEventListener("comms", onComms);
    };
  }, []);
  useEffect(() => {
    if (end || home) {
      cancelBanter();
      nextBanterAt.current = 0;
    }
  }, [end, home]);
  const light =
    g.seasonal.challenge === 0
      ? 1
      : localStorage.lock === "yes"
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
  const volunteer = call && assignment && inCareer(g) && !g.duty.radioUsed &&
    !supporting && slots(call)>1 && chosen.length===1 && !busy(g,chosen[0])
    ? activeLine(g).filter(i=>i!==chosen[0]&&!busy(g,i)&&available(g,call,i)&&deployment(g,call,[chosen[0],i]).valid)
      .sort((a,b)=>Number(b===(chosen[0]^1))-Number(a===(chosen[0]^1)))[0] : undefined;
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
  const consoleDialog=desk&&<Desk prefs={prefs} save={p=>{savePrefs(p);localStorage.beaconAir=JSON.stringify(p)}} close={()=>setDesk(false)}/>
  if (!operator && page !== "Conflict") return <><Login enter={enter} settings={()=>setDesk(true)}/>{consoleDialog}</>;
  return (
    <main
      style={{fontSize:prefs.scale+"%"}}
      className={
        "skin" +
        s.career.records.style +
        " " +
        (cosmetic(0) ? "framed " : "") +
        (cosmetic(1) ? "indigo" : "")
      }
    >
      {consoleDialog}
      {field && (field.mode===6?<Relay suspended={desk} seed={field.seed} advanced fortress practice finish={()=>tool(undefined)}/>:<Field suspended={desk} mode={field.mode} seed={field.seed} practice={!field.call} finish={won=>{
        if(field.call){exercise(g,field.call,won);commit()}
        tool(undefined)
      }}/>)}
      {relay && (
        <Relay suspended={desk}
          advanced={g.day >= 3 || g.clock >= 120 || relay.raidSite!==undefined} fortress={relay.raidSite!==undefined} rewards={inCareer(g)}
          seed={g.seed ^ relay.id}
          finish={(won,bonus) => {
            finishHack(g, relay, won);
            if(won&&bonus&&inCareer(g)){g.money+=bonus;g.agency.shift.pay+=bonus}
            if(!won&&inCareer(g)){
              const tape=scripts.find(s=>s.id==="hq-argent-wiretap");
              if(tape&&tape.pair.every(i=>activeLine(g).includes(i)&&!away(g,i)))
                playBanter(tape.lines.map(([slot,text],k)=>({speaker:tape.pair[slot],text,clip:"comms-"+tape.id+"-"+k+".mp3"})));
            }
            hack(undefined);
            commit();
          }}
        />
      )}
      {caption &&
        (localStorage.captions === "yes" ||
          caption.startsWith(names[9] + " · ") ||
          caption.includes("Medic requested")) && (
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
            cancelBanter();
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
              {cosmetic(2) && (
                <span>
                  <Star size={14} fill="currentColor" aria-hidden />
                </span>
              )}
            </button>
            <button
              className="mode"
              onClick={() =>
                g.seasonal.practice ? dashboard() : panel("Modes")
              }
            >
              {g.seasonal.practice
                ? g.seasonal.date
                  ? "Daily"
                  : "Practice"
                : g.mode}{" "}
              <ChevronRight size={16} />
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
            <DispatchRadio variant="header" eas={eas} />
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
            <button className="briefButton" onClick={() => panel("Briefing")}>
              {g.state === "Ready" ? "Briefing" : "Field plan"}
            </button>
            <button className="gold go" disabled={!!call} onClick={play}>
              {live && !paused ? <Pause /> : <Play fill="currentColor" />}
              {live ? (paused ? "Resume" : "Pause") : "Start shift"}
            </button>
          </header>
          <section className="map" data-focus={prefs.motion&&call&&major(call)&&!call.chase?"on":undefined}
            style={call?{"--origin":project(sites[call.site]).map((d,i)=>d/(i?7:16)+"%").join(" ")} as React.CSSProperties:undefined}>
            <City g={g} light={light} />
            {prefs.motion&&<AirMap g={g} focus={call} freeze={paused||!!page||desk||!!field||!!relay||!!report||hardCall||pressure}/>}
            <LinkMap g={g} />
            {warn <= 10 * g.agency.rooms[2] && (
              <div
                className="forecast"
                style={
                  {
                    "--p": Math.max(
                      0,
                      Math.min(1, warn / (10 * g.agency.rooms[2] || 1)),
                    ),
                  } as React.CSSProperties
                }
              >
                Next · {conditions[(g.weather + 1) % 4]}
              </div>
            )}
            <div className="scan" />
            {!modal&&!end&&drag<0&&<AirQueue g={g} show={queue} hot={prefs.queue} toggle={flipQueue} open={open}/>}
            <div className="location">
              <Radio size={17} /> MISTRAL BAY <span> / {eas?<b style={{color:"coral"}}>PRIORITY</b>:"SECTOR 01"}</span>
            </div>
            <div className={"atmosphere sky" + g.weather} />
            <button
              className="weather"
              title={effects[g.weather]}
              style={
                { "--p": (40 - (g.clock % 40)) / 40 } as React.CSSProperties
              }
              onClick={() => panel("Districts")}
            >
              <Wind size={16} />
              {conditions[g.weather]}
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
                  <Check size={13} strokeWidth={3} aria-hidden /> Completed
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
              const liveLeft = Math.max(
                0,
                c.left - (live && !paused ? acc.current / 1000 : 0),
              );
              const ratio = Math.min(1, liveLeft / (c.total || 1));
              return (
                <React.Fragment key={c.id}>
                  {c.phase==="Open"&&threat(g,c,1)&&<button className="phantom" title="Unverified signal" style={place(project(sites[(c.site+5)%sites.length]))} onClick={()=>open(c)}>◇ Echo</button>}
                  {c.phase==="Open"&&threat(g,c,0)&&<div className="deadZone" style={place(project(markerPos))}/>}
                  {c.phase !== "Returning" && (
                    <button
                      style={place(project(markerPos))}
                      className={
                        "marker " + (tagged(g,c)?"marked ":"") +
                        (c.chase ? "movingTarget " : "") +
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
                            ratio * 360 +
                            "deg, #07222a 0deg)",
                        }}
                      >
                        <i>
                          <Icon />
                        </i>
                      </span>
                      <em>
                        {tagged(g,c)&&c.raidSite===undefined&&<b>{villains[c.suspect!][0]} · </b>}
                        {inCareer(g)&&["Working","Outbound"].includes(c.phase)&&!c.order&&<b>Orders · </b>}
                        {c.linked && <Link2 size={13} />}
                        {c.crossing
                          ? "Backup"
                          : c.complication
                            ? (
                              <>
                                <TriangleAlert size={13} aria-hidden /> Escalated
                              </>
                            )
                            : markerName(c)}
                        {!!c.crossing && (
                          <span className="barTrack">
                            <span
                              style={{
                                width:
                                  Math.min(
                                    100,
                                    (c.crossing / (c.supportDuration || 1)) *
                                      100,
                                  ) + "%",
                              }}
                            />
                          </span>
                        )}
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
              {inCareer(g)&&<button title="Most wanted" aria-label="Most wanted" className={"casePin"+(g.cases.files[g.cases.target].clues.length===3?" readyRaid":"")} onClick={()=>panel("Most wanted")}><FolderSearch size={18}/>{g.cases.files[g.cases.target].clues.length}/3</button>}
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
            {comms &&
              localStorage.captions === "yes" &&
              (comms.speaker < 0 || localStorage.chatter !== "off") && (
                <div
                  className={"comms" + (comms.speaker < 0 ? " news" : "")}
                  role="status"
                  aria-live="polite"
                  key={comms.speaker + "-" + comms.step + "-" + (comms.tag ?? "")}
                >
                  {comms.speaker < 0 ? (
                    <span className="newsTile" aria-hidden>
                      <Radio size={18} />
                    </span>
                  ) : (
                    <Face id={comms.speaker} midnight={inCareer(g)&&g.duty.files[comms.speaker].foil} />
                  )}
                  <div>
                    <small>
                      {comms.speaker < 0 ? (
                        comms.tag ?? "FM 94.7 NEWS"
                      ) : (
                        <>
                          {names[comms.speaker]} <span>· COMMS</span>
                        </>
                      )}
                    </small>
                    <p>{comms.text}</p>
                  </div>
                </div>
              )}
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
                {
                  activeLine(g)
                    .filter((i) => !away(g,i) && !busy(g, i) && !g.heroes[i].rest).length
                }{" "}
                READY
              </span>
              <span>
                {assignment ? (
                  `1–${capacity(g)} SELECT   •   ENTER DISPATCH   •   ESC CLOSE`
                ) : g.seasonal.signed >= 0 ? (
                  <ContractStatus g={g} />
                ) : g.seasonal.practice ? (
                  "Practice · no Career rewards"
                ) : g.mode === "Career" ? (
                  mods[mod(g)]
                ) : g.mode === "Roguelike" ? (
                  g.seasonal.perks.length ? (
                    g.seasonal.perks.length + " upgrades · Field plan"
                  ) : (
                    g.boost.map((j) => " +1 " + skills[j]).join(" ") ||
                    "Fresh squad"
                  )
                ) : (
                  "BEST " +
                  s.best +
                  " · PRESSURE IN " +
                  Math.ceil(g.seasonal.checkpoint - g.clock) +
                  "s"
                )}
              </span>
              {inCareer(g)&& !assignment && <button onClick={()=>panel("Off duty")}><Coffee size={14}/> Off duty {waiting(g)||""}</button>}
              <button onClick={() => panel("Roster")}>
                Manage team <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="cards">
              {activeLine(g).map((i, k) => {
                const a = g.heroes[i],
                  job = busy(g, i),
                  relay =
                    job?.phase === "Returning" &&
                    (job.relay !== i || (has(g, 4) && (job.hops ?? 1) < 2)),
                  state = away(g,i) ? "Leave" : job
                    ? job.phase === "Returning"
                      ? "Returning"
                      : "Busy"
                    : a.rest
                      ? "Resting"
                      : "Ready",
                  leftFrac =
                    state === "Resting"
                      ? Math.min(1, a.rest / (a.restTotal || 10))
                      : job
                        ? Math.min(1, Math.max(0, job.left) / (job.total || 1))
                        : 0,
                  stateLabel =
                    job?.phase === "Decision"
                      ? "Action"
                      : relay
                        ? "Reroute"
                        : state === "Busy"
                          ? job?.phase === "Outbound"
                            ? "En route"
                            : "On scene"
                          : state;
                return (
                  <button
                    key={i}
                    style={
                      state !== "Ready"
                        ? ({ "--left": leftFrac } as React.CSSProperties)
                        : undefined
                    }
                    className={
                      "card " +
                      state +
                      (a.variant ? " gilded" : "") +
                      (comms?.speaker === i && comms.clip && localStorage.mute !== "yes" && Number(localStorage.voice ?? 1) > 0
                        ? " talking"
                        : "") +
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
                        : " • " +
                          (relay ? "Returning (reroutable)" : stateLabel))
                    }
                    disabled={!!assignment && !available(g, call!, i)}
                  >
                    <Face id={i} midnight={inCareer(g)&&g.duty.files[i].foil} />
                    {state !== "Ready" && <span className="veil" aria-hidden />}
                    <span className="status">
                      {state !== "Ready" ? stateLabel : num(k + 1)}
                    </span>
                    {!!a.injury && (
                      <span className="injury" title="Injured">
                        <Plus size={11} strokeWidth={3} aria-hidden />
                        <span
                          className="injuryBar"
                          style={{
                            width: Math.min(100, (a.injury / 55) * 100) + "%",
                          }}
                        />
                      </span>
                    )}
                    {state==="Ready" && !needsBreak(g,i) && currentNotes(g).some(n=>n.state==="promised"&&n.hero===i) && <span className="breakSlip">Promise</span>}
                    {state === "Ready" && needsBreak(g, i) && (
                      <span className="breakSlip" title="Requested a break">
                        <Coffee size={10} aria-hidden /> Break
                      </span>
                    )}
                    {state === "Ready" &&
                      !needsBreak(g, i) &&
                      isRefreshed(g, i) && (
                        <span className="freshSlip" title="Refreshed (+1 all stats)">
                          <Sparkles size={10} aria-hidden /> +1
                        </span>
                      )}
                    <i>
                      {a.points ? (
                        <Plus
                          strokeWidth={3}
                          aria-label="Skill point available"
                        />
                      ) : (
                        a.level
                      )}
                    </i>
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
          {pressure ? (
            <div role="dialog" className="dialog">
              <h2>City under pressure</h2>
              <Draft g={g} commit={commit} />
            </div>
          ) : hardCall ? (
            <HardCallModal g={g} choose={chooseHardCall} />
          ) : assignment ? (
            <div className="brief">
              <article>
                <h4>
                  <Radio />
                  Incoming call
                </h4>
                <div
                  className="art"
                  data-variant={call.outcome ? call.id % 7 : undefined}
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
                    <>
                      <p>
                        {call.phase} ·{" "}
                        {call.team.map((i) => names[i]).join(" + ")}
                        {call.crossing ? " · Backup en route" : ""}
                      </p>
                      {!!call.crossing && (
                        <div
                          className="callMeter backup"
                          aria-label="Backup arrival progress"
                        >
                          <span
                            style={{
                              width:
                                Math.min(
                                  100,
                                  (call.crossing /
                                    (call.supportDuration || 1)) *
                                    100,
                                ) + "%",
                            }}
                          />
                        </div>
                      )}
                    </>
                  )}
                  {call.chase && (
                    <small>
                      {call.chase.vehicle ?? "Ground"} intercept · Moving target
                    </small>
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
                    call.mapped || (!threat(g,call,0)&&!blind(g) && scoutCall(g, selected, call))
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
                          if (g.state === "Lost") logShift(s.career, g);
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
                      (_, j) => j===1 && volunteer!==undefined ? (
                        <div className="odInvite" key={j}>
                          <strong>{names[volunteer]} · Need backup?</strong>
                          <div>{(["accept","decline","redirect"] as const).map((v,k)=>
                            <button key={v} title={["+1 morale and ease tension","Adds tension between these heroes","Send to rest · −1 fatigue"][k]} onClick={()=>{
                              if(v==="accept"){
                                invite.current={call,lead:chosen[0],helper:volunteer};
                                select(volunteer);
                              } else fieldReply(g,chosen[0],volunteer,v);
                              commit();
                            }}>{["Join","Decline","Rest"][k]}</button>)}</div>
                        </div>
                      ) : (
                        <button
                          key={j}
                          onClick={() =>
                            selected[j] != null && select(selected[j])
                          }
                        >
                          {selected[j] != null ? (
                            <Face id={selected[j]} midnight={inCareer(g)&&g.duty.files[selected[j]].foil} />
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
                  <FieldPanel g={g} c={call} start={()=>{
                    stopSelection();cancelBanter();tool({mode:fieldTool(call),call,seed:(g.seed^call.id)>>>0})
                  }} commit={commit} close={close}/>
                  {(threat(g,call,6)?"Verify badge to reveal instructions":brief(call)[2])
                    .split("|")
                    .map((x) => (
                      <p key={x}>› {x}</p>
                    ))}
                  {call.phase === "Open" && (call.raidSite!==undefined?!g.cases.fortressUsed:!g.ops.hacked) && (
                    <button
                      className="hack"
                      title="Once per shift · Reveal target and gain 12s"
                      onClick={() => {
                        cancelBanter();
                        stopSelection();
                        if(call.raidSite===undefined)g.ops.hacked = true;
                        hack(call);
                        commit();
                      }}
                    >
                      <Zap size={14} aria-hidden /> {call.raidSite!==undefined?"Fortress relay":"Hack relay"} · +12s
                    </button>
                  )}
                  <PairButton
                    g={g}
                    c={call}
                    ids={selected}
                    disabled={!deployable}
                    activate={() => dispatch(true)}
                  />
                  {!threat(g,call,5)&&<Commands g={g} c={call} commit={commit} />}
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
                  <div
                    className={
                      "callMeter" +
                      (call.left < 9 || call.left / (call.total || 1) < 0.25
                        ? " urgent"
                        : "")
                    }
                    aria-label="Time remaining"
                  >
                    <span
                      style={{
                        width:
                          Math.min(
                            100,
                            (Math.max(0, call.left) / (call.total || 1)) * 100,
                          ) + "%",
                      }}
                    />
                  </div>
                  <small>{has(g, 11) ? "10%" : "¼"} SPEED</small>
                  {!call.move &&
                    (() => {
                      const syn = synergy(g, potential ?? selected);
                      if (syn > 0) return <p>Chemistry · +{syn}% odds</p>;
                      if (syn < 0)
                        return (
                          <p className="rivalryNote">
                            <Flame size={14} aria-hidden /> Rivalry · {syn}%
                            odds
                          </p>
                        );
                      return null;
                    })()}
                  {(() => {
                    const m = mentorshipPair(g, potential ?? selected);
                    return m ? (
                      <p className="mentorNote">
                        <GraduationCap size={14} aria-hidden /> Mentorship ·{" "}
                        {names[m.rookie]} +1 bonus XP
                      </p>
                    ) : null;
                  })()}
                  {supporting && canSupport(call) && (
                    <small>Select one available hero for backup</small>
                  )}
                  {(call.mapped ||
                    (!blind(g) && scoutCall(g, selected, call))) && (
                    <p>Cyan outline · Scouted targets</p>
                  )}
                </div>
              </article>
            </div>
          ) : page === "Replay" ? (
            <Recap
              g={g}
              close={close}
              inspect={view}
              retry={g.seasonal.opening ? () => practice(retry(g)) : undefined}
            />
          ) : page==="Most wanted"||page==="Field training" ? (
            <Operations g={s.career} lab={page==="Field training"} close={close} commit={commit} practice={mode=>tool({mode,seed:Date.now()>>>0})} canLaunch={g===s.career} raid={()=>{
              if(g!==s.career||!launchRaid(g))return;
              close();pause(false);setHome(false);sessionStorage.view="map";commit()
            }}/>
          ) : page === "Off duty" ? (
            <CrewRoom g={s.career} commit={commit} close={close} />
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
            <div
              className={
                "dialog" +
                (page === "System"
                  ? " settingsDialog"
                  : page === "Call log"
                    ? " caseLogDialog"
                    : "")
              }
              role="dialog"
            >
              {page && page !== "Conflict" && (
                <button className="x" aria-label="Close" onClick={close}>
                  <X />
                </button>
              )}
              {page && page !== "System" && page !== "Call log" && (
                <h2>{page}</h2>
              )}
              {page === "Briefing" && (
                <ShiftBrief
                  g={g}
                  commit={commit}
                  roster={() => panel("Roster")}
                  start={() => {
                    close();
                    if (!live) play();
                  }}
                />
              )}
              {page === "Challenges" && (
                <Challenges g={s.career} play={practice} />
              )}
              {page === "Records" && <Records g={s.career} commit={commit} />}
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
                      {m}{" "}
                      {g.mode === m && (
                        <Check size={15} strokeWidth={3} aria-hidden />
                      )}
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
                <div className="caseBinder">
                  <div className="caseHead">
                    <span className="caseStampBadge">OPS LOG</span>
                    <div>
                      <h2>Call log</h2>
                      <small>Mistral Bay case file binder</small>
                    </div>
                  </div>
                  <div className="caseSheet">
                    <div className="caseBar">
                      <span>Filed incident slips</span>
                      <b>{g.log.length} on record</b>
                    </div>
                    <div className="caseList">
                      {!g.log.length && (
                        <p className="caseEmpty">No reports filed yet.</p>
                      )}
                      {g.log.map((r, i) => {
                        const unread =
                          !!r.id && g.results.some((a) => a.id === r.id);
                        const stamp = unread
                          ? "unread"
                          : r.clutch
                            ? "clutch"
                            : r.ok
                              ? "resolved"
                              : "missed";
                        return (
                          <button
                            className={"caseSlip " + stamp}
                            key={i}
                            onClick={() => view(r)}
                          >
                            <span className="caseNo">
                              {String(g.log.length - i).padStart(2, "0")}
                            </span>
                            <span className="caseMain">
                              <strong>{r.title}</strong>
                              <small>
                                {r.site !== undefined ? districts[r.site] : "Field"}
                                {r.crew?.length
                                  ? " · " +
                                    r.crew.map((id) => names[id]).join(" + ")
                                  : ""}
                                {r.odds ? " · " + r.odds + "% odds" : ""}
                              </small>
                            </span>
                            <em className={"caseInk " + stamp}>{stamp}</em>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
              {page === "System" && (
                <div className="consoleShell">
                  <div className="consoleHead">
                    <span className="consoleStamp">SYS 01</span>
                    <div>
                      <h2>Settings</h2>
                      <small>Beacon dispatch console</small>
                    </div>
                    <button className="airLaunch" onClick={()=>setDesk(true)}>Broadcast · {prefs.desk}</button>
                  </div>
                  <div
                    className="settingsTabs"
                    role="tablist"
                    aria-label="Settings sections"
                  >
                    <button
                      role="tab"
                      aria-selected={settingsTab === "settings"}
                      onClick={() => setSettingsTab("settings")}
                    >
                      Settings
                    </button>
                    <button
                      role="tab"
                      aria-selected={settingsTab === "guide"}
                      onClick={() => setSettingsTab("guide")}
                    >
                      Field guide
                    </button>
                  </div>
                  {settingsTab === "settings" ? (
                    <SettingsPanel
                      light={light}
                      refresh={paint}
                      morale={
                        g.mode === "Career" && !g.seasonal.practice
                          ? {
                              checked: g.seasonal.morale,
                              disabled: live,
                              onChange: () => {
                                g.seasonal.morale = !g.seasonal.morale;
                                commit();
                              },
                            }
                          : undefined
                      }
                    />
                  ) : (
                    <div className="guideSheet">
                      <div className="prefBar">
                        <span>Field operations manual</span>
                        <b>Sector 01</b>
                      </div>
                      <div className="guideGrid">
                        <section className="guideCol">
                          <h3>Controls</h3>
                          <dl className="keyList">
                            <div>
                              <dt>1–8</dt>
                              <dd>Select hero</dd>
                            </div>
                            <div>
                              <dt>{prefs.send}</dt>
                              <dd>Dispatch selected team</dd>
                            </div>
                            <div>
                              <dt>{prefs.pause}</dt>
                              <dd>Pause or resume shift</dd>
                            </div>
                            <div>
                              <dt>Esc</dt>
                              <dd>Close open panel</dd>
                            </div>
                            <div>
                              <dt>Drag</dt>
                              <dd>Drop a ready hero onto a map marker</dd>
                            </div>
                          </dl>
                        </section>
                        <section className="guideCol">
                          <h3>Field ops</h3>
                          <ul className="guideList">
                            <li>
                              Match the team&apos;s gold radar outline to each
                              call&apos;s clues before the circle empties.
                            </li>
                            <li>
                              Click an active incident to add one reinforcement.
                              White dashes preview the hovered team.
                            </li>
                            <li>
                              Win together to earn up to +12% chemistry. Rivals
                              flip after 3 clutch saves.
                            </li>
                            <li>
                              Bench burned-out heroes asking for a break to bring
                              them back Refreshed (+1 all stats).
                            </li>
                          </ul>
                        </section>
                      </div>
                    </div>
                  )}
                  <div className="settingsFooter">
                    <button onClick={() => panel("Crossed Lines")}>
                      <Link2 size={14} aria-hidden /> Crossed Lines
                    </button>
                    <button onClick={() => panel("Modes")}>
                      <Orbit size={14} aria-hidden /> Game modes
                    </button>
                    <button onClick={() => panel("Saves")}>
                      <Cloud size={14} aria-hidden /> Save settings
                    </button>
                  </div>
                </div>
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
                <ShiftComplete
                  g={g}
                  panel={panel}
                  commit={commit}
                  change={change}
                  dashboard={dashboard}
                  practice={practice}
                  view={view}
                />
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
