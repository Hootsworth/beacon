import { useState } from "react";
import {
  Antenna,
  Bomb,
  Cctv,
  ChevronRight,
  Crosshair,
  FolderSearch,
  Radio,
  Route,
  Satellite,
  X,
  ShieldAlert,
} from "lucide-react";
import { type Game, type Call, districts, raidSites, intervene } from "./game";
import { tools, villains, trackCase, fieldTool, tagged } from "./manhunt";
import { inCareer } from "./offDuty";
import "./operations.css";

const colors = [
  "#fad251",
  "#c3a4fe",
  "#ff7155",
  "#50d5cf",
  "#f9a76a",
  "#a4c6fa",
  "#ef8da1",
  "#c7d77c",
];
const masks = [
  "M35 119V55L61 18H138L165 55V119L130 168H71ZM63 63H140V98H63Z",
  "M13 34L97 66 189 20 161 107 103 164 38 114ZM45 72L79 114 96 88ZM114 86L132 109 159 60Z",
  "M100 10L176 64 148 141 100 171 51 143 25 57ZM98 31L59 96H95L77 147 144 73H107L133 38Z",
  "M21 17L69 49 96 15 131 48 178 20 154 123 101 168 49 118ZM45 62L90 88 61 90ZM155 62L113 88 139 90Z",
  "M18 77L34 33 123 17 177 64 157 89 144 145 99 172 56 141 43 94ZM39 71H160L130 101 97 88 64 102Z",
  "M14 98L52 28 99 44 151 20 181 91 143 102 134 148 65 157 51 105ZM50 70H147V81H50ZM72 109H131V118H72Z",
  "M23 91L70 18 137 26 183 82 137 160 67 154ZM98 28L60 81 100 153 135 86Z",
  "M10 40L52 51 65 13 115 38 151 12 185 62 150 143 101 173 56 138ZM97 39L79 94 113 80 90 142 134 61 103 73Z",
];
export function Mug({ id }: { id: number }) {
  return (
    <svg viewBox="0 0 200 200" className="mug" aria-hidden>
      <rect width="200" height="200" fill={colors[id]} />
      <circle cx="100" cy="98" r="84" fill="#ffefd4" opacity=".6" />
      {Array.from({ length: 12 }, (_, k) => (
        <path
          key={k}
          d={`M0 ${10 + k * 16}h200`}
          stroke="#162134"
          opacity=".27"
        />
      ))}
      <path d="M-10 205L8 163 69 131H132L189 165 210 205Z" fill="#26354b" />
      <path d="M0 204L46 154 101 187 156 151 209 204Z" fill="#0a1827" />
      <path d={masks[id]} fill="#101e2f" fillRule="evenodd" />
      {id === 0 && (
        <>
          <path
            fill="#374560"
            d="M35 55L61 18H138L165 55 123 35 70 42 64 63 64 98 82 163 53 139Z"
          />
          <path fill="#1c2c41" d="M49 62H151V99L102 112 49 99Z" />
          <path fill="#50637a" d="M77 116L101 124 129 116 111 151 100 156Z" />
          <path fill="#101e2f" d="M89 120L102 144 114 120ZM47 71H152V91H47Z" />
        </>
      )}
      <path
        d={
          [
            "M62 80H142L115 93H84ZM62 47L105 29 129 45 107 40 105 52Z",
            "M51 78L94 88 71 92ZM117 86L151 73 132 93Z",
            "M53 68L78 78 61 78ZM126 103L149 90 141 102Z",
            "M68 105H129L99 141Z",
            "M89 108L110 104 113 145 85 141Z",
            "M28 85H171V92H28Z",
            "M50 78L75 66 54 94ZM124 76L156 80 133 100Z",
            "M31 70L75 91 49 92ZM131 90L161 72 149 93Z",
          ][id]
        }
        fill={colors[id]}
      />
      <path d="M20 188L52 162 73 190ZM159 166L186 188H148Z" fill={colors[id]} />
    </svg>
  );
}
const symbols = [Antenna, Bomb, Satellite, Radio, Route, Cctv];
export function Operations({
  g,
  close,
  commit,
  raid,
  practice,
  lab,
  canLaunch,
}: {
  g: Game;
  close: () => void;
  commit: () => void;
  raid: () => void;
  practice: (i: number) => void;
  lab: boolean;
  canLaunch: boolean;
}) {
  const [id, set] = useState(g.cases.target),
    [training, toggle] = useState(lab);
  const file = g.cases.files[id],
    v = villains[id],
    active = g.cases.target === id,
    run = g.cases.raid,
    ready = file.clues.length === 3;
  const lock = !canLaunch
    ? "Open Career to launch"
    : g.cases.raidUsed
      ? "One raid per shift"
      : g.clock > 95 || !["Ready", "Live"].includes(g.state)
        ? "Next shift required"
        : raidSites(g).length < 2
          ? "Waiting for two free sites"
          : "";
  return (
    <section className="opsRoom" role="dialog" aria-label="Operations bureau">
      <header>
        <div>
          <FolderSearch /> BEACON　/　SPECIAL OPERATIONS
        </div>
        <nav>
          {["Most wanted", "Field training"].map((t, i) => (
            <button
              key={t}
              aria-pressed={training === !!i}
              onClick={() => toggle(!!i)}
            >
              {t}
            </button>
          ))}
        </nav>
        <button onClick={close} aria-label="Close">
          <X /> Esc
        </button>
      </header>
      {training ? (
        <section className="training">
          <h2>Field training</h2>
          <p>Unlimited practice · No time lost on shift · No Career rewards</p>
          <div>
            {tools.map((t, i) => {
              const I = symbols[i];
              return (
                <button key={t} onClick={() => practice(i)}>
                  <small>SIM / 0{i + 1}</small>
                  <I />
                  <b>{t}</b>
                  <ChevronRight />
                </button>
              );
            })}
          </div>
          <button onClick={() => practice(6)}>
            Advanced relay · Practice the fortress <ChevronRight />
          </button>
        </section>
      ) : (
        <>
          <section className="caseWall">
            <div className="caseShelf">
              <h2>Most wanted</h2>
              <small>
                Career　/　{g.cases.files.reduce((n, f) => n + f.captures, 0)}{" "}
                captures
              </small>
              <div>
                {villains.map(([name], i) => (
                  <button
                    aria-pressed={i === id}
                    key={name}
                    onClick={() => set(i)}
                  >
                    <Mug id={i} />
                    <div>
                      {name}
                      <small>
                        {i === g.cases.target
                          ? "Tracking"
                          : g.cases.files[i].captures
                            ? "Captured ×" + g.cases.files[i].captures
                            : "At large"}
                      </small>
                    </div>
                    <b>{g.cases.files[i].clues.length}/3</b>
                  </button>
                ))}
              </div>
            </div>
            <section className="caseCard" key={id}>
              <div className="casePhoto">
                <Mug id={id} />
                <b>
                  MB / 0{id + 1}　•　{v[1]}
                </b>
              </div>
              <article>
                <small>
                  {"◆".repeat(1 + Math.floor(id / 3))}　Threat{" "}
                  {1 + Math.floor(id / 3)}
                </small>
                <h2>{v[0]}</h2>
                <p>{v[2]}</p>
                <b>Countermeasure · {tools[v[6]]}</b>
                <p>
                  {file.captures} captures　 /　 {file.escapes} escapes
                </p>
                {active ? (
                  run ? (
                    <strong>
                      Raid active · {run.results.filter(Boolean).length}/2 sites
                      won
                    </strong>
                  ) : ready ? (
                    <button disabled={!!lock} onClick={raid}>
                      {lock || "Launch raid · Earn $800"}
                    </button>
                  ) : (
                    <strong>
                      Tracking · {3 - file.clues.length} clues needed
                    </strong>
                  )
                ) : (
                  <button
                    disabled={g.state === "Live" || !!run}
                    onClick={() => {
                      if (trackCase(g, id)) commit();
                    }}
                  >
                    {g.state === "Live"
                      ? "Change target between shifts"
                      : "Track suspect"}
                  </button>
                )}
              </article>
            </section>
            <section className="caseLinks">
              <small>EVIDENCE BOARD　 /　 {file.clues.length} OF 3</small>
              <div>
                {[0, 1, 2].map((k) => {
                  const clue = file.clues[k];
                  return (
                    <section key={k} className={clue ? "found" : ""}>
                      <b>{clue ? districts[clue.site] : "Lead 0" + (k + 1)}</b>
                      <span>
                        {clue
                          ? clue.source
                          : [
                              "Win a marked call",
                              "Solve a field tool",
                              "Hack a marked relay",
                            ][k]}
                      </span>
                      <small>{clue ? clue.day : "Unconfirmed"}</small>
                    </section>
                  );
                })}
              </div>
              <b>
                {ready
                  ? v[3] +
                    " · " +
                    districts[
                      (active
                        ? (run?.sites[0] ?? raidSites(g)[0])
                        : undefined) ?? file.suspectSite
                    ]
                  : "Hideout unknown"}
              </b>
              <p>
                {ready
                  ? "Win both sites with different crews to capture the suspect. A failed raid costs one clue."
                  : "Each marked win, successful field tool or relay supplies one clue. Progress carries between shifts."}
              </p>
              <small>
                {file.history.length
                  ? file.history.join("　/　")
                  : "No prior encounters"}
              </small>
            </section>
          </section>
        </>
      )}
    </section>
  );
}
export function FieldPanel({
  g,
  c,
  start,
  commit,
  close,
}: {
  g: Game;
  c: Call;
  start: () => void;
  commit: () => void;
  close: () => void;
}) {
  const v = tagged(g, c) ? villains[c.suspect!] : null;
  return (
    <div className="fieldPanel">
      {v && (
        <section>
          <b>
            <ShieldAlert size={16} />
            {v[0]} ·{" "}
            {c.raidSite !== undefined
              ? "Raid"
              : g.cases.files[c.suspect!].clues.length + "/3 clues"}
          </b>
          <div>{c.mapped ? "Signal restored · Target mapped" : v[2]}</div>
        </section>
      )}
      {c.fieldWin === undefined ? (
        <button onClick={start}>
          <Crosshair size={15} />
          {tools[fieldTool(c)]} · +12%
        </button>
      ) : (
        <b>{c.fieldWin ? "Support online · +12%" : "Field link lost"}</b>
      )}
      {inCareer(g) &&
        ["Working", "Outbound"].includes(c.phase) &&
        !c.crossing &&
        (c.order ? (
          <strong>Orders · {c.order}</strong>
        ) : (
          <details open>
            <summary>Field orders · pick one</summary>
            {(
              ["redirect", "breach", "evacuate", "pursue", "withdraw"] as const
            ).map((o, i) =>
              (o === "redirect" &&
                (!c.chase || c.phase !== "Outbound" || c.left < 1)) ||
              (o === "evacuate" && c.raidSite !== undefined) ? null : (
                <button
                  key={o}
                  disabled={o === "breach" && g.money < 75}
                  onClick={() => {
                    if (intervene(g, c, o)) {
                      commit();
                      if (o === "withdraw") close();
                    }
                  }}
                >
                  {
                    [
                      "Cut off pursuit · 32% faster",
                      "Force entry · +15% / −$75",
                      "Evacuate · +5 rep, no injury or clue",
                      "Catch suspect · −8% / +$150 on win",
                      "Withdraw · miss, no injury",
                    ][i]
                  }
                </button>
              ),
            )}
          </details>
        ))}
    </div>
  );
}
