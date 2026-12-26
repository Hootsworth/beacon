import {away,inCareer} from "./offDuty";
import { useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  Star,
  Trophy,
  Radio,
  Route,
  Clock3,
  Users,
  Zap,
  CloudRain,
  Shield,
  Flame,
  HeartPulse,
  Eye,
  Building2,
  Coffee,
  Sparkles,
} from "lucide-react";
import { isRefreshed, needsBreak } from "./workplace";
import {
  names,
  conditions,
  effects,
  advance,
  districts,
  challengeGame,
  skills,
  mods,
  mod,
  type Game,
} from "./game";
import {
  cards,
  contracts,
  contractProgress,
  accept,
  pressures,
  reroll,
  code,
  escalate,
  today,
  challenges,
  capacity,
} from "./season";
import { badges, goals, streak } from "./records";
import { portrait } from "./portraits";
import "./shift.css";
type Props = { g: Game; commit: () => void };
const symbols = [
  Route,
  HeartPulse,
  Clock3,
  Zap,
  Radio,
  Building2,
  Eye,
  Shield,
  Star,
  Flame,
  Users,
  Clock3,
];
export function ShiftBrief({
  g,
  commit,
  roster,
  start,
}: { roster: () => void; start: () => void } & Props) {
  const p = g.seasonal,
    ready = g.state === "Ready",
    contract = g.mode === "Career" && !p.practice;
  return (
    <section className="dispatchDesk">
      <div className="forecastRow">
        <div>
          <small>
            <CloudRain /> {ready ? "Opening weather" : "Current weather"}
          </small>
          <strong>{conditions[g.weather]}</strong>
          {effects[g.weather]}
        </div>
        <div>
          <small>
            <Shield /> City outlook
          </small>
          <strong>
            {p.challenge >= 0 ? challenges[p.challenge][0] : mods[mod(g)]}
          </strong>
          {p.challenge >= 0
            ? challenges[p.challenge][1]
            : "Watch " +
              districts[p.district] +
              " · " +
              g.trust[p.district] +
              " trust"}
        </div>
        <div>
          <small>
            <Radio /> Threat {g.ops.threat}/3
          </small>
          <strong>
            {g.mode === "Endless"
              ? "Continuous"
              : g.day === 7 && g.mode === "Roguelike"
                ? "3 critical sites"
                : mod(g) === 1
                  ? "12–16 calls"
                  : "9–14 calls"}
          </strong>
          {g.ops.charges} commands · {g.kits} kits
        </div>
      </div>
      <div className="dutyStrip">
        {g.line.slice(0, capacity(g)).map((i) => {
          const restReq = away(g,i)||needsBreak(g, i);
          const freshHero = isRefreshed(g, i);
          return (
            <span
              key={i}
              className={
                restReq ? "breakReq" : freshHero ? "freshHero" : undefined
              }
            >
              <span className="face" style={portrait(i,inCareer(g)&&g.duty.files[i].foil)} />
              {restReq && (
                <em className="dutyBadge break">
                  <Coffee size={10} aria-hidden /> {away(g,i)?"Leave":"Break"}
                </em>
              )}
              {freshHero && !restReq && (
                <em className="dutyBadge fresh">
                  <Sparkles size={10} aria-hidden /> +1
                </em>
              )}
              {names[i]}
              {contract && p.morale && (
                <small>
                  F{p.fatigue[i]} · M{p.spirit[i]}
                </small>
              )}
            </span>
          );
        })}
      </div>
      {contract && (
        <>
          {p.memo && (
            <aside className="stickyNote" aria-label="Hero desk memo">
              <span className="stickyPin" aria-hidden />
              <span className="face" style={portrait(p.memo.hero)} aria-hidden />
              <div className="stickyBody">
                <small>
                  Memo from {names[p.memo.hero]} · {p.memo.title}
                </small>
                <p>&ldquo;{p.memo.note}&rdquo;</p>
                <b>
                  Reward · {p.memo.reward}
                  {p.memo.done ? " (Done)" : p.memo.failed ? " (Missed)" : ""}
                </b>
              </div>
            </aside>
          )}
          {p.morale && (
            <p>
              Fatigue above 2 adds rest time. Each morale point cuts it by 1s.
              Bench a hero asking for a break to bring them back Refreshed (+1
              all stats).
            </p>
          )}
          <div className="deskLabel">
            <b>Optional contract</b>
            <span>{p.signed < 0 ? "No contract" : contracts[p.signed][0]}</span>
          </div>
          <div className="draw">
            {p.offers.map((k, j) => {
              const [title, text, cash] = contracts[k],
                Icon = [Star, Route, Shield][j];
              return (
                <button
                  key={k}
                  disabled={!ready}
                  aria-pressed={p.signed === k}
                  onClick={() => {
                    accept(g, p.signed === k ? -1 : k);
                    commit();
                  }}
                >
                  <small>
                    <Icon /> ${cash} ·{" "}
                    {cash >= 650 ? "Hard" : cash >= 450 ? "Medium" : "Easy"}
                  </small>
                  <strong>{title}</strong>
                  <span>
                    {k === 2
                      ? "Save " +
                        districts[p.district] +
                        " in the opening chain"
                      : text}
                  </span>
                  {k === 1 && (
                    <em>
                      {g.weather === 1
                        ? "Storm grounds flights at first"
                        : "Avoid crews with flight"}
                    </em>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
      {g.mode === "Roguelike" && (
        <>
          <h3>Run upgrades</h3>
          {p.perks.length === 0 && (
            <p>
              Draft one of three cards after each shift. You get one reroll for
              the entire run.
            </p>
          )}
          {p.perks.map((i) => (
            <p key={i}>
              <b>{cards[i][0]}</b> · {cards[i][1]}
            </p>
          ))}
        </>
      )}
      {g.mode === "Endless" && (
        <>
          <h3>Escalation in {Math.ceil(p.checkpoint - g.clock)}s</h3>
          {p.pressure.map((i, j) => (
            <p key={j}>{pressures[i].join(" · ")}</p>
          ))}
          <p>Every three minutes, choose another pressure for 500 points.</p>
        </>
      )}
      <div className="deskButtons">
        <button onClick={roster}>Manage squad</button>
        {g.mode === "Career" && <Share g={g} />}
        <button className="gold" onClick={start}>
          {ready ? "Begin shift" : "Back to map"} <ArrowRight />
        </button>
      </div>
    </section>
  );
}
export function Draft({ g, commit }: Props) {
  const p = g.seasonal,
    checkpoint = p.choice.length > 0;
  return (
    <div className="dispatchDesk">
      <div className="deskLabel">
        <b>
          {checkpoint
            ? "Choose a pressure · +500 points"
            : "Choose a run upgrade"}
        </b>
        {!checkpoint && p.draft && (
          <button
            disabled={!p.reroll}
            onClick={() => {
              reroll(g);
              commit();
            }}
          >
            {p.reroll ? "Reroll · 1 left" : "Reroll spent"}
          </button>
        )}
      </div>
      <div className="draw">
        {(checkpoint ? p.choice : g.choices).map((k) => {
          const [name, body, tier] = checkpoint
            ? pressures[k]
            : p.draft
              ? cards[k]
              : [skills[k], "+1 for the run", "Classic"];
          const Icon = symbols[k];
          return (
            <button
              key={k}
              className={tier}
              onClick={() => {
                if (checkpoint) escalate(g, k);
                else advance(g, k);
                commit();
              }}
            >
              <small>
                <Icon /> {tier ?? "Pressure"}
              </small>
              <strong>{name}</strong>
              <span>{body}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
export function ContractStatus({ g }: { g: Game }) {
  const p = g.seasonal,
    { count, need } = contractProgress(g);
  if (p.signed < 0) return null;
  return (
    <span>
      {contracts[p.signed][0]} ·{" "}
      {p.finished
        ? p.paid
          ? "Earned $" + p.paid
          : "Not met"
        : Math.min(count, need) + "/" + need}
    </span>
  );
}
export function Challenges({ g, play }: { g: Game; play: (v: Game) => void }) {
  const [input, set] = useState(""),
    [error, warn] = useState(false);
  const date = today(),
    daily = challengeGame(date, true)!,
    best = g.records.daily[date];
  const [title, body] = challenges[daily.seasonal.challenge];
  return (
    <div className="dispatchDesk">
      <div className="today">
        <small>
          {date} UTC · {streak(g)} day streak
        </small>
        <strong>{title}</strong>
        <p>{body} Resolve more calls than you miss to win.</p>
        <div className="dutyStrip">
          {daily.line.slice(0, capacity(daily)).map((i) => (
            <span key={i}>
              <span className="face" style={portrait(i,inCareer(g)&&g.duty.files[i].foil)} />
              {names[i]}
            </span>
          ))}
        </div>
        <button className="gold" onClick={() => play(daily)}>
          Play daily <ArrowRight />
        </button>{" "}
        <code>{code(daily)}</code>
      </div>
      <p>
        {best
          ? "Best · " +
            best.saved +
            " saved · " +
            (best.time / 20).toFixed(1) +
            "s response time · " +
            best.injuries +
            " injuries"
          : "Your best attempt is ranked by wins, calls saved, response time and injuries."}
      </p>
      <h3>Play a shift code</h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const v = challengeGame(input);
          if (v) play(v);
          else warn(true);
        }}
      >
        <input
          aria-label="Shift code"
          value={input}
          placeholder="BCN3-…"
          onChange={(e) => set(e.target.value)}
        />
        <button>Start practice</button>
      </form>
      {error && <p>Enter the complete code from a briefing.</p>}
      <p>
        Shared codes use a standard squad and agency. Daily and practice
        attempts leave Career and active runs intact. No rewards carry over.
      </p>
    </div>
  );
}
export function Records({ g, commit }: Props) {
  const a = g.records,
    hero = [...g.heroes].sort((x, y) => y.wins - x.wins)[0],
    best = Object.entries(g.bonds).sort((x, y) => y[1] - x[1])[0];
  const rows = [
    ["Calls resolved", a.wins],
    ["Best shift", a.best],
    ["Endless", Math.floor(a.longest) + "s"],
    ["Perfect shifts", a.perfect],
    ["Districts", a.districts.length + "/12"],
    ["Interceptions", a.intercepts],
    ["Rogue wins", a.rogue],
    ["Daily streak", streak(g)],
  ];
  return (
    <section className="dispatchDesk">
      <div className="recordGrid">
        {rows.map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <p>
        Career leader ·{" "}
        {hero.wins ? names[hero.id] + " (" + hero.wins + ")" : "—"}　Best pair ·{" "}
        {best
          ? best[0]
              .split("-")
              .map((i) => names[+i])
              .join(" + ") +
            " (" +
            best[1] +
            ")"
          : "—"}
      </p>
      <div className="deskLabel">
        <b>Commendations</b>
        {a.badges.length}/8
      </div>
      <div className="medalGrid">
        {badges.map((b, i) => (
          <div key={b} className={a.badges.includes(b) ? "earnedBadge" : ""}>
            {a.badges.includes(b) ? <Trophy /> : <ShieldCheck />}
            <div>
              <b>{b}</b>
              <span>{goals[i]}</span>
            </div>
          </div>
        ))}
      </div>
      <p>
        Console themes · Earn a badge or complete a daily to unlock Amber. Earn
        four badges for Violet.
      </p>
      {["Classic", "Amber", "Violet"].map((x, i) => (
        <button
          key={i}
          disabled={
            i === 2
              ? a.badges.length < 4
              : i === 1 &&
                !a.badges.length &&
                !Object.values(a.daily).some((x) => x.won)
          }
          aria-pressed={i === a.style}
          onClick={() => {
            a.style = i;
            commit();
          }}
        >
          {x}
        </button>
      ))}
    </section>
  );
}
export function Share({ g }: { g: Game }) {
  const [copied, set] = useState(false);
  return (
    <button
      title="Copy shift code for Challenges"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code(g));
          set(true);
          setTimeout(() => set(false), 1800);
        } catch {
          set(false);
        }
      }}
    >
      <code>{copied ? "Copied" : code(g)}</code>
    </button>
  );
}
