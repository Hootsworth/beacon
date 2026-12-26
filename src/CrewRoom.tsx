import { useEffect, useState } from "react";
import {
  Check,
  ChevronRight,
  Coffee,
  Heart,
  Headphones,
  Mail,
  Moon,
  Play,
  Sparkles,
  Square,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { type Game, names, chemistry } from "./game";
import { roles } from "./agency";
import { portrait } from "./portraits";
import { QUIRKS, pickMemo } from "./workplace";
import { partner, moves } from "./partners";
import { scripts, type BanterTurn } from "./banter";
import { replayComms, cancelBanter, effect } from "./radio";
import {
  waiting,
  away,
  goals,
  currentNotes,
  personalities,
  reply,
  stamp,
  strain,
  type RequestNote,
} from "./offDuty";
import "./crew.css";

function Sunset() {
  return (
    <svg
      className="sunset"
      viewBox="0 0 1200 160"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="dusk" x2="0" y2="1">
          <stop stopColor="#493c79" />
          <stop offset=".53" stopColor="#de7181" />
          <stop offset="1" stopColor="#ffbc6f" />
        </linearGradient>
        <linearGradient id="shade">
          <stop stopColor="#0d202d" />
          <stop offset=".32" stopColor="#0d202d" />
          <stop offset=".7" stopColor="#0d202d" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill="url(#dusk)" d="M0 0H1200V160H0Z" />
      <circle cx="890" cy="104" r="74" fill="#ffe3a1" />
      <path
        fill="#ffb37d"
        d="M717 90H908L855 95ZM847 106H1034L907 111ZM821 117H969V121H821Z"
      />
      <path
        fill="#fce6c6"
        d="M685 41l2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM1010 12l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"
      />
      {[0, 1].map((n) => (
        <g key={n} fill={n ? "#2d2b51" : "#784469"}>
          {Array.from({ length: 44 }, (_, i) => (
            <rect
              key={i}
              x={360 + i * 20}
              width={22}
              y={86 + ((i * 37 + 19 * n) % 52) + n * 20}
              height={90}
            />
          ))}
        </g>
      ))}
      <path
        fill="#151f36"
        d="M0 160V125H560V69H582V57H595V69H632V96H675V113H723V81H741V42H746V81H762V132H862V151H921V130H998V96H1041V69H1065V30H1069V69H1090V83H1124V48H1173V87H1200V160Z"
      />
      <path
        d="M1067 42Q899 156 743 52Q659 78 492 9M1067 49Q899 176 743 58M1067 42Q1153 66 1210 24"
        stroke="#151f36"
        fill="none"
        strokeWidth="2"
      />
      {[574, 601, 732, 1049, 1071, 1137, 1154].map((x) => (
        <path
          key={x}
          d={`M${x} 92v39`}
          stroke="#ffbd70"
          strokeDasharray="4 7"
          strokeWidth="6"
        />
      ))}
      <path fill="url(#shade)" d="M0 0H1200V160H0Z" />
    </svg>
  );
}

const status = {
  open: "Awaiting reply",
  promised: "Agreed",
  kept: "Promise kept",
  broken: "Missed",
  expired: "Closed",
  declined: "Declined",
};
const goal = (n: RequestNote) =>
  n.kind === "leave"
    ? "Take this shift off"
    : n.kind === "pair"
      ? "Win a call with " + names[n.partner!]
      : n.kind === "lead"
        ? "Win a call in the first slot"
        : "Win any call";
const openNotes = (g: Game) =>
  currentNotes(g).filter((n) => n.state === "open");

function Tape({ id, g }: { id: number; g: Game }) {
  const [line, setLine] = useState<BanterTurn>();
  const choices = scripts.filter(
    (s) => s.id.startsWith("hq-") && s.pair.includes(id),
  );
  const pool = choices.filter((s) => s.pair.every((h) => g.owned.includes(h)));
  const tapes = pool.length ? pool : choices;
  const [track, skip] = useState(0);
  const tape = tapes[track % tapes.length];
  useEffect(() => {
    const change = (e: Event) =>
      setLine((e as CustomEvent).detail ?? undefined);
    window.addEventListener("comms", change);
    return () => {
      window.removeEventListener("comms", change);
      cancelBanter();
    };
  }, []);
  if (!tape) return null;
  const muted =
    localStorage.mute === "yes" || Number(localStorage.voice ?? 1) === 0;
  return (
    <div className="odTape">
      <div>
        <Headphones size={16} /> HQ recordings{" "}
        <span>{tape.pair.map((i) => names[i]).join(" + ")}</span>
      </div>
      <div>
        <button
          disabled={muted}
          aria-label={line ? "Stop recording" : "Play recording"}
          onClick={() => {
            if (line) return cancelBanter();
            replayComms(
              tape.lines.map(([s, text], i) => ({
                speaker: tape.pair[s],
                text,
                clip:
                  tape.pair[s] === 9
                    ? undefined
                    : "comms-" + tape.id + "-" + i + ".mp3",
              })),
            );
          }}
        >
          {line ? (
            <Square fill="currentColor" size={14} />
          ) : (
            <Play fill="currentColor" size={16} />
          )}
        </button>
        <div className={"odWave" + (line ? " listening" : "")}>
          {Array.from({ length: 67 }, (_, i) => (
            <i
              key={i}
              style={{
                height:
                  18 +
                  Math.abs(Math.sin(i * 4 + id) * Math.cos(i * 0.23)) * 80 +
                  "%",
                animationDelay: -i * 0.06 + "s",
              }}
            />
          ))}
        </div>
        {tapes.length > 1 && (
          <button
            aria-label="Next recording"
            onClick={() => {
              cancelBanter();
              skip(track + 1);
            }}
          >
            <ChevronRight size={17} />
          </button>
        )}
      </div>
      <p aria-live="polite">
        {muted
          ? "Voice audio is muted"
          : line
            ? names[line.speaker] + " · " + line.text
            : tape.id.slice(3).replaceAll("-", " ")}
      </p>
    </div>
  );
}

export function CrewRoom({
  g,
  commit,
  close,
}: {
  g: Game;
  commit: () => void;
  close: () => void;
}) {
  const [id, pick] = useState(
    openNotes(g)[0]?.hero ?? currentNotes(g)[0]?.hero ?? g.line[0],
  );
  const [tab, change] = useState(0);
  const f = g.duty.files[id],
    p = g.seasonal,
    notes = g.duty.inbox.filter((n) => n.hero === id),
    n = notes[0];
  const order = [
    ...new Set([...currentNotes(g).map((v) => v.hero), ...g.line, ...g.owned]),
  ];
  const partners = g.owned
    .filter((i) => i !== id)
    .map((i) => ({ i, ...partner(g, [id, i])! }))
    .sort((a, b) => b.wins - a.wins);
  const missing =
    n &&
    n.kind !== "leave" &&
    (!g.line.includes(id) ||
      (n.partner !== undefined && !g.line.includes(n.partner)));
  const waitingForLeave = n?.kind === "leave" && g.state !== "Ready";
  const answer = (v: "yes" | "no" | "counter") => {
    if (reply(g, n, v)) {
      if (away(g, id) && g.seasonal.memo?.hero === id)
        g.seasonal.memo = pickMemo(g);
      effect("send");
      commit();
    }
  };
  return (
    <section role="dialog" aria-label="Off duty" className="crewRoom">
      <div className="odHead">
        <Sunset />
        <div>
          <small>
            <Moon size={14} fill="currentColor" /> Mistral Bay &nbsp; / &nbsp;
            Career &nbsp; / &nbsp; {stamp(g)}
          </small>
          <h1>Off Duty</h1>
        </div>
        <button aria-label="Close" onClick={close}>
          <X size={19} /> Esc
        </button>
      </div>
      <div className="odBody">
        <aside>
          <h3>
            <Mail size={17} /> Inbox <em>{waiting(g)}</em>
          </h3>
          <div>
            {order.map((i) => {
              const note = currentNotes(g).find((r) => r.hero === i);
              return (
                <button key={i} aria-pressed={id === i} onClick={() => pick(i)}>
                  <span style={portrait(i, g.duty.files[i].foil)} />
                  <div>
                    {names[i]}
                    <small>
                      {note
                        ? status[note.state]
                        : g.line.includes(i)
                          ? "Active"
                          : "Reserve"}
                    </small>
                  </div>
                  {note?.state === "open" ? (
                    <i />
                  ) : note?.state === "kept" ? (
                    <Check size={16} />
                  ) : null}
                </button>
              );
            })}
          </div>
        </aside>
        <section className="odFile" key={id}>
          <div
            className={"odPhoto" + (f.foil ? " foil" : "")}
            style={portrait(id, f.foil)}
          >
            <small>
              {away(g, id) ? "On leave" : roles[id]} &nbsp; / &nbsp; LV{" "}
              {g.heroes[id].level}
            </small>
          </div>
          <div className="odBio">
            <h2>{names[id]}</h2>
            <b>
              {personalities[id][0]} &nbsp; / &nbsp; {QUIRKS[id].name}
            </b>
            <p>{QUIRKS[id].summary}</p>
            {p.morale ? (
              <>
                {["Morale", "Fatigue"].map((label, k) => (
                  <div className={"odMeter m" + k} key={label}>
                    {label}
                    <span>
                      {Array.from({ length: 5 }, (_, j) => (
                        <i
                          key={j}
                          className={
                            j < (k ? p.fatigue[id] : p.spirit[id] + 3)
                              ? "lit"
                              : ""
                          }
                        />
                      ))}
                    </span>
                    <b>
                      {k
                        ? p.fatigue[id] + "/5"
                        : p.spirit[id] > 0
                          ? "+" + p.spirit[id]
                          : p.spirit[id]}
                    </b>
                  </div>
                ))}
              </>
            ) : (
              <p>Morale disabled</p>
            )}
          </div>
        </section>
        <section className="odDesk">
          <nav>
            {[Mail, Users, Trophy].map((Icon, i) => (
              <button
                key={i}
                aria-pressed={tab === i}
                onClick={() => change(i)}
              >
                <Icon size={16} />
                {["Messages", "Bonds", "Records"][i]}
              </button>
            ))}
          </nav>
          <div className="odContent" key={id + "-" + tab}>
            {tab === 0 ? (
              <>
                <small>
                  <Coffee size={15} />{" "}
                  {n ? "Personal request  /  " + n.shift : "Crew notes"}
                </small>
                {n ? (
                  <>
                    <h2>{goal(n)}</h2>
                    <p className="odQuote">
                      “
                      {n.kind === "leave"
                        ? "I'm running on fumes. Can someone cover my shift?"
                        : n.kind === "assist"
                          ? "Any position works. I'll take the next opening."
                          : personalities[id][1]}
                      ”
                    </p>
                    {n.state === "open" ? (
                      <>
                        <p>
                          {missing
                            ? "This request needs a teammate in reserve. Update the active roster before you agree."
                            : waitingForLeave
                              ? "The shift has started. Leave can only be approved before clock-in."
                              : n.kind === "leave"
                                ? "Unavailable this shift. Returns with zero fatigue."
                                : "The requested win also clears 1 fatigue."}{" "}
                          {p.morale &&
                            !waitingForLeave &&
                            !missing &&
                            "Keep your word for +1 morale. A broken promise costs 1."}
                        </p>
                        <div className="odChoices">
                          {!waitingForLeave && !missing && (
                            <button onClick={() => answer("yes")}>
                              <Check size={16} />
                              Approve
                            </button>
                          )}
                          {n.kind !== "leave" && g.line.includes(id) && (
                            <button onClick={() => answer("counter")}>
                              Offer any win
                            </button>
                          )}
                          <button onClick={() => answer("no")}>Decline</button>
                        </div>
                      </>
                    ) : (
                      <div className="odOutcome">
                        <b>{status[n.state]}</b>
                        <p>
                          {
                            {
                              promised:
                                n.kind === "leave"
                                  ? "Thanks. I'm turning the pager off."
                                  : "I'll be ready when you call.",
                              kept: "You came through for me. I won't forget it.",
                              broken:
                                "I waited for that call. Let's try again next shift.",
                              declined: "Understood. I'll stick to the plan.",
                              expired: "The shift ended without a reply.",
                            }[n.state]
                          }
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <h2>All caught up</h2>
                    <p>
                      Two teammates send requests each shift. Check the inbox
                      before clocking in to arrange cover.
                    </p>
                  </>
                )}
                {notes.slice(1, 5).map((x) => (
                  <div key={x.shift} className="odHistory">
                    {x.shift} · {goal(x)}
                    <b>{status[x.state]}</b>
                  </div>
                ))}
              </>
            ) : tab === 1 ? (
              <>
                <small>
                  <Heart size={15} /> Field chemistry
                </small>
                <h2>
                  {partners[0]?.wins
                    ? "Favorite · " + names[partners[0].i]
                    : "Find a partner"}
                </h2>
                <p>
                  A shared loss adds tension. A win clears one step and builds a
                  bond.
                </p>
                {partners.map((r) => (
                  <button
                    key={r.i}
                    className="odPair"
                    onClick={() => pick(r.i)}
                  >
                    <span style={portrait(r.i, g.duty.files[r.i].foil)} />
                    <div>
                      {names[r.i]} · {r.wins} wins
                      <small>
                        {strain(g, id, r.i)
                          ? "Strained ×" + strain(g, id, r.i)
                          : r.unlocked
                            ? moves[r.move][0]
                            : r.rivalry
                              ? "Rivals · " + r.rivalry.count + "/3"
                              : "Bond · " + r.wins + "/5"}
                      </small>
                    </div>
                    <b>
                      {chemistry(g, id, r.i) > 0 ? "+" : ""}
                      {chemistry(g, id, r.i)}%
                    </b>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </>
            ) : (
              <>
                <small>
                  <Sparkles size={15} /> Personal bests
                </small>
                <h2>{g.heroes[id].wins} career wins</h2>
                <div className="odHistory">
                  Rescues <b>{f.rescues}</b>
                </div>
                <div className="odHistory">
                  Longest winning streak <b>{f.best}</b>
                </div>
                <p>
                  {f.highlight
                    ? "Closest win · " +
                      f.highlight +
                      " · " +
                      f.lowest +
                      "% odds"
                    : "Win a call to record a highlight."}
                </p>
                <h3>Quick recovery · {Math.min(3, f.signature)}/3</h3>
                <progress value={f.signature} max="3" />
                <p>
                  {f.signature >= 3
                    ? "Unlocked · 1s less rest after every call."
                    : goals[id][0] + " three times for 1s less rest."}
                </p>
                <h3>Midnight print · {Math.min(3, f.kept)}/3</h3>
                <progress value={f.kept} max="3" />
                {f.kept < 3 ? (
                  <p>
                    Keep three promises to unlock a starry portrait backdrop.
                  </p>
                ) : (
                  <button
                    className="odEquip"
                    onClick={() => {
                      f.foil = !f.foil;
                      commit();
                    }}
                  >
                    {f.foil ? "Restore original" : "Equip midnight print"}
                  </button>
                )}
              </>
            )}
          </div>
          {tab === 0 && <Tape g={g} id={id} key={id} />}
        </section>
      </div>
    </section>
  );
}
