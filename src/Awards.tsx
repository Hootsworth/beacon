import {
  Trophy,
  Award,
  ShieldCheck,
  Users,
  Star,
  Zap,
  Link2,
} from "lucide-react";
import {
  names,
  sites,
  brief,
  chemistry,
  type Game,
  type Call,
  type Report,
} from "./game";
import { leaders, roles } from "./agency";
import { moves, partner, otherSite, feats, medals } from "./partners";

export const portrait = (id: number) => ({
  backgroundPosition:
    ((id % 4) * 100) / 3 + "% " + (Math.floor(id / 4) * 100) / 3 + "%",
});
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
          {id === mvp && <strong>★ MVP</strong>}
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
  const ids = leaders(g).filter((i) => g.line.includes(i)),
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
  return (
    <section className={"honors " + (won ? "" : "afterAction")}>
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
          [g.score, "Total points"],
          [g.agency.shift.injuries, "Injuries"],
        ].map(([n, k]) => (
          <div key={k}>
            <strong>{n}</strong>
            {k}
          </div>
        ))}
      </div>
      {g.tip && <p>{g.tip}</p>}
      {g.agency.shift.reports
        .flatMap((r) => r.earned ?? [])
        .map((x, i) => (
          <div key={i} className="earned">
            <Award />
            {x}
          </div>
        ))}
    </section>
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
    other = p.move === "flyby" ? otherSite(g, c, sites) : undefined;
  const locked = p.wins < 5 || p.used;
  return (
    <div className="pairAction">
      <b>
        <Link2 size={16} /> {title} ·{" "}
        {p.used ? "Spent" : p.wins < 5 ? p.wins + "/5 rescues" : "Ready"}
      </b>
      {locked ? null : (
        <>
          <div>
            {p.move === "flyby"
              ? other
                ? "Reveal all targets at " + brief(other)[0]
                : "No other open site"
              : desc}
          </div>
          <button
            disabled={disabled || (!other && p.move === "flyby")}
            onClick={activate}
          >
            <Zap size={16} /> Send with {title}
          </button>
          <div>
            Replaces +{chemistry(g, ids[0], ids[1])}% chemistry this call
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
            {n < k ? "◇ " : ""}
            {x}
          </button>
        ))}
      </div>
      <p>
        One feat unlocks Sprint (−15% travel, +3s rest). Two unlock Recovery
        (+15% travel, −3s rest). Three earn gold. Recovery takes priority in
        mixed crews.
      </p>
      <h4>
        <Users size={16} /> Partners · {list.filter((p) => p.wins >= 5).length}{" "}
        unlocked
      </h4>
      <p>
        Win five calls together. When sending a pair, trade chemistry for a
        technique once per shift.
      </p>
      {list.map((p) => (
        <div key={p.id} className="pairRow">
          <span className="face" style={portrait(p.id)} />
          <div>
            <b>
              {names[p.id]} · {moves[p.move][0]} · +{chemistry(g, i, p.id)}%
            </b>
            <div>{moves[p.move][1]}</div>
          </div>
          <strong>
            {p.used ? "Spent" : p.wins >= 5 ? "Ready" : p.wins + "/5"}
          </strong>
        </div>
      ))}
    </>
  );
}
