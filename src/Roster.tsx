import {away,inCareer} from "./offDuty";
import { portrait, dossierPortrait } from "./portraits";
import { activeLine } from "./season";
import { PartnerFile } from "./Awards";
import {
  HeartPulse,
  GraduationCap,
  Radio,
  Truck,
  Headphones,
  FlaskConical,
  UserPlus,
  Handshake,
} from "lucide-react";
import { award } from "./records";
import { heroLine, effect, stopSelection } from "./radio";
import { QUIRKS } from "./workplace";
import { iconsByStat } from "./Terminal";
import { useEffect, useState, type ComponentType } from "react";
import {
  Target,
  Crosshair,
  Zap,
  Users,
  Star,
  Plus,
  Minus,
  Check,
  Lock,
} from "lucide-react";
import {
  names,
  powers,
  skills,
  stats,
  trait,
  rank,
  treat,
  busy,
  chemistry,
  districts,
  incidents,
  type Game,
  type Report,
} from "./game";
import {
  roles,
  gear,
  train,
  gates,
  speciality,
  rooms,
  perks,
  buy,
  progress,
  objectives,
  rewards,
  leaders,
} from "./agency";

export function Reveal({ id }: { id: number }) {
  const [skip, set] = useState(false);
  return (
    <button
      className={"comic " + (skip ? "still" : "")}
      onClick={() => set(!skip)}
      title={skip ? "Replay" : "Skip reveal"}
    >
      <span className="pose" style={portrait(id)} />
      <span>
        {names[id]} • Power discovered<b>{powers[id]}</b>
        {trait(id)}
      </span>
    </button>
  );
}
export function Goals({ g }: { g: Game }) {
  return (
    <div className="goals">
      {progress(g).map(([n, m], i) => (
        <div key={i}>
          {objectives[i]} · {Math.min(n, m)}/{m}
          <progress max={m} value={n} />
          {g.agency.earned.includes(i) && (
            <>
              <Star size={12} fill="currentColor" aria-hidden />{" "}
            </>
          )}
          {rewards[i]}
        </div>
      ))}
    </div>
  );
}
export function Summary({ g, view }: { g: Game; view: (r: Report) => void }) {
  const s = g.agency.shift,
    ids = leaders(g).filter((i) => {
      const a = s.rows[i];
      return activeLine(g).includes(i) || a.wins > 0 || a.away > 0;
    });
  const trustDeltas = s.trust
    .map((v, i) => ({ name: districts[i], v }))
    .filter((x) => x.v !== 0);
  return (
    <section className="summary">
      <table>
        <thead>
          <tr>
            {["Hero", "Rescues", "Assists", "Away", "XP", "Replay"].map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ids.map((i) => {
            const a = s.rows[i],
              reports = s.reports.filter((r) => r.crew?.includes(i));
            return (
              <tr key={i}>
                <td>{names[i]}</td>
                <td>{a.wins}</td>
                <td>{a.assists}</td>
                <td>{Math.round(a.away)}s</td>
                <td>{a.xp}</td>
                <td>
                  {reports.length > 0 && (
                    <select
                      aria-label={names[i] + " replay"}
                      value=""
                      onChange={(e) => view(reports[+e.target.value])}
                    >
                      <option value="" disabled>
                        Calls ({reports.length})
                      </option>
                      {reports.map((r, k) => (
                        <option key={r.id} value={k}>
                          {r.ok ? "WIN · " : "MISS · "}
                          {r.title}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {trustDeltas.length > 0 && (
        <div className="trustDeltas">
          {trustDeltas.map((x) => (
            <span key={x.name} className={x.v > 0 ? "up" : "down"}>
              {x.name} {x.v > 0 ? "+" : ""}
              {x.v}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
export function Roster({
  g,
  hero: i,
  select,
  commit,
  close,
  Radar,
}: {
  g: Game;
  hero: number;
  select: (i: number) => void;
  commit: () => void;
  close: () => void;
  Radar: ComponentType<{ a: number[] }>;
}) {
  const h = g.heroes[i],
    a = g.agency,
    owned = g.owned.includes(i),
    active = g.line.includes(i),
    live = g.state === "Live",
    editable = owned && !live,
    career = g.mode === "Career" && !g.seasonal.practice;
  const [tab, set] = useState(0),
    [delta, change] = useState([0, 0, 0, 0, 0]),
    [answer, ask] = useState(""),
    [replay, reveal] = useState(false);
  const spent = delta.reduce((n, v) => n + v),
    points = h.points - spent,
    base = h.stats.map((n, j) => n + delta[j]);
  const order = [
    ...g.line,
    ...g.heroes.map((v) => v.id).filter((id) => !g.line.includes(id)),
  ];
  const price = i >= 14 ? 1200 - 120 * a.rooms[6] : 0,
    steps = i === 13 ? 1 : 2,
    eligible =
      i < 11
        ? rank(g) - 1 > g.owned.filter((id) => id >= 8 && id < 11).length
        : i < 14
          ? a.chain[i - 11] >= steps
          : g.money >= price;
  const [hint, hintAt] = useState("");
  const [joined, celebrate] = useState(false);
  const panel = owned || tab === 3 ? tab : 4;
  function reset() {
    change([0, 0, 0, 0, 0]);
    ask("");
    reveal(false);
    hintAt("");
  }
  function pick(id: number) {
    reset();
    if (g.owned.includes(id)) heroLine(id,g.seasonal.morale?g.seasonal.spirit[id]:0);
    else stopSelection();
    select(id);
    if (tab === 3) set(0);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (joined) {
        if (e.key === "Escape") {
          e.stopImmediatePropagation();
          celebrate(false);
        }
        return;
      }
      if (
        e.target instanceof HTMLSelectElement ||
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      if (/^[1-8]$/.test(e.key))
        pick(order[(active ? 0 : 8) + Number(e.key) - 1]);
      if (["ArrowRight", "ArrowLeft"].includes(e.key))
        pick(order[(order.indexOf(i) + (e.key === "ArrowLeft" ? 15 : 1)) % 16]);
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });
  const preview = stats(
    {
      ...g,
      heroes: g.heroes.map((v) => (v === h ? { ...h, stats: base } : v)),
    },
    [i],
  );
  return (
    <section role="dialog" aria-label="Roster" className="dossier">
      {joined && (
        <button autoFocus className="welcome" onClick={() => celebrate(false)}>
          <div className="burst" />
          <div className="arrival">
            <span className="pose" style={portrait(i)} />
            <div>
              <small>
                <Star size={12} fill="currentColor" aria-hidden /> Hero recruited
              </small>
              <strong>{names[i]}</strong>
              <em>
                {roles[i]} / {powers[i]}
              </em>
              <b>View profile →</b>
            </div>
          </div>
        </button>
      )}
      <div className="files" inert={joined}>
        <div className="folder">
          <nav>
            {[
              "Upgrade",
              "Powers",
              "Info & gear",
              ...(career ? ["Agency"] : []),
              "Partners",
            ].map((label, index) => {
              const k = label === "Partners" ? 5 : index;
              const Icon = [GraduationCap, Zap, Target, Users, Handshake][Math.min(k, 4)];
              return (
                <button
                  key={label}
                  disabled={!owned && k !== 3}
                  className={k === panel ? "current" : ""}
                  onClick={() => {
                    reset();
                    set(k);
                  }}
                >
                  <Icon size={16} aria-hidden />
                  {label}
                </button>
              );
            })}
          </nav>
          <div className="paper">
            {panel !== 3 && (
              <div className="identity" key={i}>
                <div className="pose" style={dossierPortrait(i,inCareer(g)&&g.duty.files[i].foil)} />
                <div>
                  <strong>{names[i]}</strong>
                  <b>
                    {roles[i]} · Level {h.level}
                  </b>
                  <span>
                    {away(g,i)?"On leave":active ? "On duty" : owned ? "Reserve" : "Candidate"} · {h.wins} wins
                    {career && g.seasonal.morale && (
                      <>
                        <br />
                        Fatigue {g.seasonal.fatigue[i]} · Morale {g.seasonal.spirit[i]}
                      </>
                    )}
                  </span>
                </div>
              </div>
            )}
            <div className={"sheet sheet" + panel} key={i + "-" + panel}>
              {panel === 5 && <PartnerFile g={g} i={i} commit={commit} />}
              {panel === 0 && (
                <>
                  <h4>Hero stats · {points} skill points</h4>
                  {skills.map((name, j) => {
                    const Icon = iconsByStat[j];
                    return (
                      <div className="stat" key={name}>
                        <Icon size={18} />
                        {name}
                        <b>{base[j]}</b>
                        {[-1, 1].map((n) => (
                          <button
                            key={n}
                            aria-label={(n > 0 ? "Add " : "Remove ") + name}
                            disabled={
                              live ||
                              (n < 0 ? !delta[j] : !points || base[j] >= 10)
                            }
                            onClick={() =>
                              change(delta.map((d, k) => (k === j ? d + n : d)))
                            }
                          >
                            {n > 0 ? <Plus size={16} /> : <Minus size={16} />}
                          </button>
                        ))}
                      </div>
                    );
                  })}
                  <div className="confirm">
                    <button disabled={!spent} onClick={reset}>
                      Reset
                    </button>
                    <button
                      disabled={!spent || live}
                      onClick={() => {
                        h.stats = base;
                        h.points = points;
                        reset();
                        commit();
                      }}
                    >
                      Confirm
                    </button>
                  </div>
                </>
              )}
              {panel === 1 && (
                <>
                  <h4>
                    {h.wins
                      ? powers[i] + " · " + trait(i)
                      : "First rescue unlocks a power"}
                  </h4>
                  {h.wins > 0 && (
                    <button onClick={() => reveal(!replay)}>
                      {replay ? "Close" : "Replay"} reveal
                    </button>
                  )}
                  {replay && <Reveal id={i} />}
                  <p>
                    {hint ||
                      "Choose a path. Hover or focus a power for its effect."}
                  </p>
                  {[1, 2].map((path) => (
                    <div key={path}>
                      {(path === 1
                        ? [
                            "Precision · +6% odds",
                            "+1 " +
                              skills[speciality(i)] +
                              ([0, 6, 12].includes(i)
                                ? " · see through fog"
                                : ""),
                            "Precision rises to +10%",
                          ]
                        : [
                            "Rapid response · −30% travel",
                            "+1 mobility",
                            "Backup team +2 " + skills[speciality(i)],
                          ]
                      ).map((label, k) => {
                        const Glyph =
                          path === 1
                            ? [Target, iconsByStat[speciality(i)], Crosshair][k]
                            : [Zap, iconsByStat[2], Users][k];
                        const learned = h.train === path && k < h.tier!;
                        const locked =
                          !editable ||
                          !!(h.train && h.train !== path) ||
                          (h.tier ?? 0) !== k ||
                          h.wins < gates[k];
                        const info =
                          label +
                          " · " +
                          (learned
                            ? "Learned"
                            : h.train && h.train !== path
                              ? "Respec to switch paths"
                              : gates[k] + " wins");
                        return (
                          <button
                            aria-label={info}
                            onMouseEnter={() => hintAt(info)}
                            onFocus={() => hintAt(info)}
                            onBlur={() => hintAt("")}
                            onMouseLeave={() => hintAt("")}
                            className={
                              "node " +
                              (h.train === path && k < h.tier!
                                ? "equipped"
                                : "")
                            }
                            key={k}
                            aria-disabled={locked}
                            onClick={() => {
                              if (!locked && train(h, path)) {
                                hintAt(label + " · Learned");
                                commit();
                              }
                            }}
                          >
                            <Glyph size={23} />
                            <span>
                              {learned ? (
                                <Check size={15} strokeWidth={3} aria-hidden />
                              ) : (
                                gates[k] + "W"
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  <button
                    disabled={!editable || !h.train}
                    onClick={() => {
                      h.train = h.tier = 0;
                      commit();
                    }}
                  >
                    Respec
                  </button>
                </>
              )}
              {panel === 2 && (
                <>
                  <h4>Workplace quirk</h4>
                  <div className="quirkCard">
                    <strong>{QUIRKS[i].name}</strong>
                    <span>{QUIRKS[i].summary}</span>
                  </div>
                  <h4>Equipment · choose one</h4>
                  {gear.slice(0, 7 + a.rooms[5]).map((item, k) => (
                    <button
                      key={k}
                      className={
                        "node " + ((h.gear ?? 0) === k ? "equipped" : "")
                      }
                      disabled={!editable}
                      onClick={() => {
                        h.gear = k;
                        commit();
                      }}
                    >
                      {item}
                    </button>
                  ))}
                  <p>
                    Injuries reduce base stats first. Gear and powers stack
                    before weather and the team cap of 10. Bonds add to the
                    odds.
                  </p>
                  <p>
                    Partners ·{" "}
                    {g.owned
                      .filter((j) => j !== i && chemistry(g, i, j))
                      .map((j) => names[j] + " +" + chemistry(g, i, j) + "%")
                      .join(", ") || "No bonds yet"}
                  </p>
                </>
              )}
              {panel === 3 && (
                <>
                  <h4>
                    Headquarters · ${g.money} · Rank {rank(g)}
                  </h4>
                  <p>Three levels per department · $500 / $1,000 / $1,500</p>
                  {rooms.map((name, k) => {
                    const l = a.rooms[k],
                      RoomIcon = [
                        HeartPulse,
                        GraduationCap,
                        Radio,
                        Truck,
                        Headphones,
                        FlaskConical,
                        UserPlus,
                        Handshake,
                      ][k];
                    return (
                      <button
                        className="node"
                        key={k}
                        disabled={live || l >= 3 || g.money < (l + 1) * 500}
                        onClick={() => {
                          if (buy(g, k)) commit();
                        }}
                      >
                        <RoomIcon size={20} />
                        <span>
                          {name} {l}/3 ·{" "}
                          {l === 3
                            ? "Max · " + perks[k][2]
                            : perks[k][l] + " · $" + (l + 1) * 500}
                        </span>
                      </button>
                    );
                  })}
                  <p>
                    Each drill gives one skill point. Use drills before
                    dispatch.
                  </p>
                  <Goals g={g} />
                  {rewards.map((v, k) => (
                    <button
                      key={v}
                      disabled={!a.earned.includes(k)}
                      onClick={() => {
                        const key = "reward" + k;
                        localStorage[key] =
                          localStorage[key] === "on" ? "off" : "on";
                        commit();
                      }}
                    >
                      {localStorage["reward" + k] === "on" ? "Remove" : "Equip"}{" "}
                      {v}
                    </button>
                  ))}
                </>
              )}
              {panel === 4 && (
                <>
                  <h4>Recruitment · {roles[i]}</h4>
                  {!career ? (
                    "Career only"
                  ) : live ? (
                    "Interview between shifts"
                  ) : (
                    <>
                      <p>{incidents[i % 12][1]}</p>
                      <b>What would you do first?</b>
                      {incidents[i % 12][2].split("|").map((t) => (
                        <button key={t} className="node" onClick={() => ask(t)}>
                          {t}
                        </button>
                      ))}
                      {answer && (
                        <p>
                          “{answer}. My edge is {powers[i]}.” · {trait(i)}
                        </p>
                      )}
                      <p>
                        {i < 11
                          ? "One recruit per rank gained"
                          : i < 14
                            ? "Special rescues every third shift · " +
                              a.chain[i - 11] +
                              "/" +
                              steps
                            : "Contract · $" + price}
                      </p>
                      <button
                        disabled={!eligible}
                        onClick={() => {
                          g.money -= price;
                          g.owned.push(i);
                          award(g);
                          celebrate(true);
                          effect("win");
                          heroLine(i,g.seasonal.morale?g.seasonal.spirit[i]:0);
                          set(0);
                          commit();
                        }}
                      >
                        Recruit {names[i]}
                      </button>
                      <button onClick={() => pick(g.line[0])}>Pass</button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="filebar">
            <button autoFocus onClick={close}>
              Esc · Close
            </button>
            {live ? (
              "Builds locked during shift"
            ) : !active && owned ? (
              <select
                value=""
                onChange={(e) => {
                  g.line[+e.target.value] = i;
                  commit();
                }}
              >
                <option value="" disabled>
                  Replace active hero
                </option>
                {g.line.map((id, k) => (
                  <option value={k} key={id}>
                    {names[id]}
                  </option>
                ))}
              </select>
            ) : owned ? (
              "Earn 1 point per level"
            ) : (
              "Recruitment"
            )}
            {!!h.injury && owned && (
              <button
                disabled={!!busy(g, i) || !g.kits}
                onClick={() => {
                  if (treat(g, i)) commit();
                }}
              >
                Treat · {g.kits} kits
              </button>
            )}
            {editable && a.drills > 0 && g.state === "Ready" && (
              <button
                onClick={() => {
                  a.drills--;
                  h.points++;
                  commit();
                }}
              >
                Drill ({a.drills})
              </button>
            )}
          </div>
        </div>
        <aside>
          <h4>{names[i]} / Field stats</h4>
          <Radar a={preview} />
          <div>
            {gear[h.gear ?? 0]}
            <p>
              Level {h.level} · {h.level === 31 ? "Max" : h.xp + " / 3 XP"}
            </p>
            <progress max="3" value={Math.min(3, h.xp)} />
          </div>
        </aside>
      </div>
      <div className="switcher" inert={joined}>
        <button aria-pressed={active} onClick={() => pick(order[0])}>01 / Active team</button>
        <button aria-pressed={!active} onClick={() => pick(order[8])}>02 / Reserves & recruits</button>
        <span>{g.owned.length} / 16 signed</span>
      </div>
      <div className="bench" inert={joined}>
        {order.map((id, k) => (
          <button
            key={id}
            style={{ display: k < 8 === active ? "flex" : "none" }}
            className={
              (i === id ? "selected" : "") +
              (g.heroes[id].variant ? " gilded" : "")
            }
            onClick={() => pick(id)}
          >
            <span className="face" style={portrait(id,inCareer(g)&&g.duty.files[id].foil)} />
            <b>
              {names[id]}{" "}
              {!g.owned.includes(id) ? (
                <Lock size={11} aria-hidden style={{ verticalAlign: "-1px" }} />
              ) : g.heroes[id].points ? (
                <Plus size={12} strokeWidth={3} aria-hidden style={{ verticalAlign: "-1px" }} />
              ) : null}
            </b>
          </button>
        ))}
      </div>
    </section>
  );
}
