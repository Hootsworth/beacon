import {AirRecap} from "./AirDesk";
import {currentNotes,inCareer} from "./offDuty";
import { portrait } from "./portraits";
import { useEffect, useState } from "react";
import {
  Trophy,
  Award,
  ShieldCheck,
  Users,
  Star,
  Zap,
  Link2,
  ChevronRight,
  RotateCcw,
  Flame,
  Sparkles,
  Lock,
} from "lucide-react";
import { pulse } from "./radio";
import {
  names,
  sites,
  brief,
  chemistry,
  advance,
  retry,
  type Game,
  type Call,
  type Report,
  type Mode,
} from "./game";
import { leaders, roles } from "./agency";
import { moves, partner, otherSite, feats, medals } from "./partners";
import { code, activeLine } from "./season";
import { Draft, ContractStatus } from "./Shift";
import { Goals, Summary } from "./Roster";

export function Crew({ ids, mvp }: { ids: number[]; mvp?: number }) {
  return (
    <div className="honor">
      {ids.map((id, j) => (
        <div
          key={id}
          className={id === mvp ? "champion" : ""}
          style={{ animationDelay: j * 65 + "ms" }}
        >
          <span className="face" style={portrait(id)} />
          <b>{names[id]}</b>
          {id === mvp && (
            <strong>
              <Star size={11} fill="currentColor" aria-hidden /> MVP
            </strong>
          )}
        </div>
      ))}
    </div>
  );
}
export function Victory({ r }: { r: Report }) {
  return (
    <section className="winBanner">
      <div className="awardTag">
        <Star /> Mission complete <Star />
      </div>
      <h3>
        <ShieldCheck /> Resolved
      </h3>
      {!!r.crew?.length && (
        <>
          <Crew ids={r.crew} />
          <b className="prize">+1 XP per hero</b>
        </>
      )}
      {r.earned?.map((x) => (
        <div className="earned" key={x}>
          <Award />
          {x}
        </div>
      ))}
    </section>
  );
}
export function Honors({ g }: { g: Game }) {
  const ids = leaders(g).filter((i) => activeLine(g).includes(i)),
    won =
      g.state !== "Lost" &&
      g.completed > 0 &&
      (!g.seasonal.date || g.completed > g.missed);
  const total = g.completed + g.missed;
  const stars = won
    ? g.missed === 0
      ? 3
      : g.completed / total >= 0.65
        ? 2
        : 1
    : 0;
  const stampLabel = won
    ? ["", "On the board", "Commendation", "Perfect shift"][stars]
    : "Under review";
  useEffect(() => {
    const t = window.setTimeout(() => pulse("stamp"), 140);
    return () => clearTimeout(t);
  }, []);
  return (
    <section className={"honors " + (won ? "" : "afterAction")}>
      <div className={"deskStamp " + (won ? (stars === 3 ? "perfect" : "pass") : "review")}>
        {stampLabel}
      </div>
      <div className="awardTag">
        {won ? <Trophy /> : <ShieldCheck />} {g.mode} · Shift{" "}
        {String(g.day).padStart(2, "0")} /{" "}
        {won
          ? ["", "On the board", "Commendation", "Perfect shift"][stars]
          : "After action"}
      </div>
      <h2>
        {g.state === "Won"
          ? "City protected"
          : g.state === "Lost"
            ? "Run over"
            : "Shift complete"}
      </h2>
      {won && (
        <div className="ranks" aria-label={stars + " of 3 stars"}>
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              fill={i < stars ? "currentColor" : "none"}
              style={{
                animationDelay: (i + 1) * 180 + "ms",
                opacity: i < stars ? 1 : 0.32,
              }}
            />
          ))}
        </div>
      )}
      <Crew ids={ids} mvp={won ? ids[0] : undefined} />
      <div className="tally">
        {[
          [g.completed, "Resolved"],
          [g.missed, "Missed"],
          [
            g.mode === "Career" ? "$" + g.agency.shift.pay : g.score,
            g.mode === "Career" ? "Earned" : "Score",
          ],
          [g.agency.shift.injuries, "Injuries"],
        ].map(([n, k]) => (
          <div key={k}>
            <strong>{n}</strong>
            {k}
          </div>
        ))}
      </div>
      {g.tip && <p className="honorTip">{g.tip}</p>}
    </section>
  );
}
export function ShiftComplete({
  g,
  panel,
  commit,
  change,
  dashboard,
  practice,
  view,
}: {
  g: Game;
  panel: (name: string) => void;
  commit: () => void;
  change: (m: Mode) => void;
  dashboard: () => void;
  practice: (v?: Game) => void;
  view: (r: Report) => void;
}) {
  const [tab, setTab] = useState<"overview" | "crew" | "radio">("overview");
  const unlocks = Array.from(
    new Set([
      ...(g.seasonal.awards ?? []),
      ...g.agency.shift.reports.flatMap((r) => r.earned ?? []),
    ]),
  );
  const answered=inCareer(g)?currentNotes(g).filter(n=>n.state==="kept"||n.state==="broken"):[];
  const canReplay = g.agency.shift.reports.some((r) => r.time !== undefined);
  const crewCount = leaders(g).filter((i) => {
    const r = g.agency.shift.rows[i];
    return activeLine(g).includes(i) || r.wins > 0 || r.away > 0;
  }).length;
  return (
    <div className="shiftComplete">
      <Honors g={g} />
      <div className="shiftTabs" role="tablist" aria-label="Shift summary">
        <button
          role="tab"
          aria-selected={tab === "overview"}
          onClick={() => setTab("overview")}
        >
          Overview
        </button>
        <button
          role="tab"
          aria-selected={tab === "crew"}
          onClick={() => setTab("crew")}
        >
          Crew &amp; replays ({crewCount})
        </button>
        <button role="tab" aria-selected={tab==="radio"} onClick={()=>setTab("radio")}>Broadcast</button>
      </div>
      {tab==="radio"?<AirRecap g={g}/>:tab === "overview" ? (
        <div className="shiftOverview">
          {(answered.length>0 || g.seasonal.signed >= 0 ||
            g.seasonal.date ||
            g.seasonal.memo?.done ||
            unlocks.length > 0) && (
            <div className="shiftHighlights">
              {answered.map(n=><button key={n.hero} className="pillChip" onClick={()=>panel("Off duty")}>{names[n.hero]} · {n.state==="kept"?"Promise kept":"Promise missed"}</button>)}
              {g.seasonal.signed >= 0 && (
                <span className="pillChip">
                  <ContractStatus g={g} />
                </span>
              )}
              {g.seasonal.memo?.done && (
                <span className="pillChip goldChip">
                  <Star size={13} fill="currentColor" aria-hidden /> Memo honored ·{" "}
                  {names[g.seasonal.memo.hero]}
                </span>
              )}
              {g.seasonal.date && (
                <span className="pillChip">
                  {g.state !== "Lost" && g.completed > g.missed
                    ? "Daily cleared"
                    : "Daily incomplete"}{" "}
                  · {g.seasonal.date}
                </span>
              )}
              {unlocks.map((x) => (
                <span className="pillChip goldChip" key={x}>
                  <Award size={13} /> {x}
                </span>
              ))}
            </div>
          )}
          {!g.seasonal.practice &&
          g.state === "Break" &&
          g.mode === "Roguelike" ? (
            <Draft g={g} commit={commit} />
          ) : (
            g.mode === "Career" && <Goals g={g} />
          )}
          <div className="shiftFooter">
            <div className="shiftSecondary">
              <button onClick={() => panel("Roster")}>Roster</button>
              {canReplay && (
                <button onClick={() => panel("Replay")}>
                  Replay shift · 12s
                </button>
              )}
              {g.results.length > 0 && (
                <button onClick={() => panel("Call log")}>
                  Unread ({g.results.length})
                </button>
              )}
              {g.seasonal.opening && (
                <button onClick={() => practice(retry(g))}>
                  <RotateCcw size={14} /> Retry in practice
                </button>
              )}
              {g.seasonal.opening && g.mode === "Career" && (
                <code className="seedTag">{code(g)}</code>
              )}
              <button onClick={dashboard}>Dashboard</button>
            </div>
            <div className="shiftPrimary">
              {g.seasonal.practice ? null : g.state === "Break" ? (
                g.mode !== "Roguelike" && (
                  <button
                    className="gold"
                    onClick={() => {
                      advance(g);
                      commit();
                    }}
                  >
                    Next {g.day === 15 ? "season" : "shift"} <ChevronRight />
                  </button>
                )
              ) : (
                <>
                  <button onClick={() => change("Career")}>Career</button>
                  <button className="gold" onClick={() => change(g.mode)}>
                    New run <ChevronRight />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <Summary g={g} view={view} />
      )}
    </div>
  );
}
export function PairButton({
  g,
  c,
  ids,
  disabled,
  activate,
}: {
  g: Game;
  c: Call;
  ids: number[];
  disabled: boolean;
  activate: () => void;
}) {
  const p = partner(g, ids);
  if (c.move)
    return (
      <div className="pairAction">
        <Link2 size={16} /> {moves[c.move][0]} active
      </div>
    );
  if (!p || c.phase !== "Open") return null;
  const [title, desc] = moves[p.move],
    other =
      p.move === "flyby" || p.move === "flashpoint"
        ? otherSite(g, c, sites)
        : undefined;
  const locked = !p.unlocked || p.used;
  const chem = chemistry(g, ids[0], ids[1]);
  const riv = p.rivalry;
  return (
    <div
      className={
        "pairAction" +
        (riv ? (riv.resolved ? " resolved" : " rivalry") : "")
      }
    >
      <b>
        {riv ? (
          riv.resolved ? (
            <Sparkles size={15} aria-hidden />
          ) : (
            <Flame size={15} aria-hidden />
          )
        ) : (
          <Link2 size={16} aria-hidden />
        )}{" "}
        {riv && !riv.resolved
          ? "Rivalry · " + riv.count + "/3 clutch saves"
          : (riv?.resolved ? "Resolved · " : "") +
            title +
            " · " +
            (p.used
              ? "Spent"
              : p.unlocked
                ? "Ready"
                : p.wins + "/5 rescues")}
      </b>
      {riv && !riv.resolved ? (
        <div className="rivalryHint">
          −5% chemistry · Survive {3 - riv.count} more clutch{" "}
          {3 - riv.count === 1 ? "call" : "calls"} together to unlock{" "}
          <strong>{moves[riv.def.move][0]}</strong>
        </div>
      ) : locked ? null : (
        <>
          <div>
            {p.move === "flyby"
              ? other
                ? "Reveal all targets at " + brief(other)[0]
                : "No other open site"
              : p.move === "flashpoint"
                ? other
                  ? "Map " + brief(other)[0] + " and +15% odds"
                  : "+15% odds on this rescue"
                : desc}
          </div>
          <button
            disabled={disabled || (!other && p.move === "flyby")}
            onClick={activate}
          >
            <Zap size={16} aria-hidden /> Send with {title}
          </button>
          <div>
            Replaces {chem >= 0 ? "+" : ""}
            {chem}% chemistry this call
          </div>
        </>
      )}
    </div>
  );
}
export function PartnerFile({
  g,
  i,
  commit,
}: {
  g: Game;
  i: number;
  commit: () => void;
}) {
  const h = g.heroes[i],
    n = medals(h),
    live = g.state === "Live";
  const list = g.owned
    .filter((j) => j !== i)
    .map((j) => ({ ...partner(g, [i, j])!, id: j }))
    .sort((a, b) => b.wins - a.wins);
  return (
    <>
      <h4>
        <Award size={16} /> {roles[i]} mastery · {n}/3
      </h4>
      {feats(i).map((label, k) => (
        <div className="feat" key={label}>
          <span>{label}</span>
          <progress max={3} value={h.feats?.[k] ?? 0} />
          {h.feats?.[k] ?? 0}/3
        </div>
      ))}
      {i === 7 && (
        <div>
          Three tight interceptions grant Slipstream · team travel −15%.
        </div>
      )}
      <div className="stances">
        {["Standard", "Sprint", "Recovery", "Gold portrait"].map((x, k) => (
          <button
            disabled={live || n < k}
            key={x}
            aria-pressed={k === 3 ? !!h.variant : (h.pace ?? 0) === k}
            onClick={() => {
              if (k === 3) h.variant = !h.variant;
              else h.pace = k;
              commit();
            }}
          >
            {n < k && <Lock size={12} aria-hidden />} {x}
          </button>
        ))}
      </div>
      <p>
        One feat unlocks Sprint (−15% travel, +3s rest). Two unlock Recovery
        (+15% travel, −3s rest). Three earn gold. Recovery takes priority in
        mixed crews.
      </p>
      <h4>
        <Users size={16} aria-hidden /> Partners ·{" "}
        {list.filter((p) => p.unlocked).length} unlocked
      </h4>
      <p>
        Win five calls together to unlock a technique. Rival pairs start at −5%
        and flip into upgraded bonds after three clutch saves.
      </p>
      {list.map((p) => {
        const chem = chemistry(g, i, p.id);
        const riv = p.rivalry;
        const shownMove = riv ? riv.def.move : p.move;
        return (
          <div
            key={p.id}
            className={
              "pairRow" +
              (riv ? (riv.resolved ? " resolved" : " rivalry") : "")
            }
          >
            <span className="face" style={portrait(p.id)} />
            <div>
              <b>
                {names[p.id]} · {moves[shownMove][0]} · {chem >= 0 ? "+" : ""}
                {chem}%
                {riv && (
                  <span
                    className={
                      "rivalryBadge" + (riv.resolved ? " resolved" : "")
                    }
                  >
                    {riv.resolved ? "Rivalry resolved" : "Rivalry"}
                  </span>
                )}
              </b>
              <div>{moves[shownMove][1]}</div>
            </div>
            <strong>
              {p.used
                ? "Spent"
                : p.unlocked
                  ? "Ready"
                  : riv
                    ? riv.count + "/3"
                    : p.wins + "/5"}
            </strong>
          </div>
        );
      })}
    </>
  );
}
