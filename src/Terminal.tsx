import {FolderSearch,Crosshair} from "lucide-react";
import {waiting} from "./offDuty";
import {Moon} from "lucide-react";
import { useState, memo } from "react";
import {
  ArrowRight,
  RadioTower,
  Settings,
  Users,
  Trophy,
  CalendarDays,
  LogOut,
  Cloud,
  UserRound,
  BookOpen,
  Signal,
  ChevronRight,
  Shield,
  Brain,
  MessageCircle,
} from "lucide-react";
import { type Game, type Mode, rank } from "./game";
import { DispatchRadio } from "./radio";
function Fist({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M4 4h3v7H4zM8 2h3v9H8zM12 3h3v8h-3zM16 5h3v6h-3zM4 12h15v2l-4 5v3H7v-4l-3-4z" />
      <path d="M3 15V9h6l3 4H6" stroke="#123035" fill="currentColor" />
    </svg>
  );
}
function PersonStanding({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <circle cx="16" cy="4" r="2.5" fill="currentColor" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 10l3-3 4 1 3 4h4M13 8l-3 6 5 2 1 5M10 14l-4 4H2"
      />
    </svg>
  );
}
export const iconsByStat = [Fist, Shield, PersonStanding, MessageCircle, Brain];

export function Logo() {
  return (
    <svg
      className="wordmark"
      viewBox="0 0 502 164"
      role="img"
      aria-label="Beacon"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M4 14H52Q79 14 79 42V63Q79 76 66 82Q80 87 80 103V122Q80 150 53 150H4ZM33 39V70H43Q50 70 50 62V47Q50 39 43 39ZM33 94V125H44Q51 125 51 116V102Q51 94 44 94Z"
      />
      <path d="M88 14H152V40H118V67H146V93H118V124H152V150H88Z" />
      <path
        fill="#ffbc3f"
        d="M184 14H224L252 154L220 148L204 114L188 148L156 154Z"
      />
      <path
        fill="#053f39"
        d="M204 31Q206 76 232 80Q207 84 204 123Q200 84 176 80Q201 76 204 31"
      />
      <path
        fill="#b9fff1"
        d="M204 53Q206 78 222 80Q206 82 204 107Q202 82 186 80Q202 78 204 53"
      />
      <path d="M331 68H301V48Q301 38 293 38T285 48V116Q285 126 293 126T301 116V95H331V117Q331 152 293 152T255 117V47Q255 12 293 12T331 47Z" />
      <path
        fillRule="evenodd"
        d="M338 46Q338 12 377 12T416 46V118Q416 152 377 152T338 118ZM368 48V116Q368 126 377 126T386 116V48Q386 38 377 38T368 48"
      />
      <path d="M424 14H452L475 80V14H501V150H475L450 83V150H424Z" />
    </svg>
  );
}
const Skyline = memo(function Skyline() {
  return (
    <svg
      aria-hidden="true"
      className="skyline"
      viewBox="0 0 1600 800"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <pattern
          id="windows"
          width="30"
          height="42"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M3 3h4v6H3zM10 3h4v6h-4zM17 16h4v6h-4zM3 29h4v6H3zM17 29h4v6h-4z"
            fill="#55d89b"
            opacity=".34"
          />
        </pattern>
      </defs>
      {[180, 252, 324, 396, 468, 540].map((r) => (
        <circle
          key={r}
          cx="800"
          cy="345"
          r={r}
          fill="none"
          stroke="#63efac"
          strokeOpacity=".12"
          strokeDasharray={r % 8 === 4 ? "2 5" : "none"}
        />
      ))}
      {Array.from({ length: 106 }, (_, k) => (
        <circle
          key={k}
          cx={(k * 743) % 1600}
          cy={(k * 117) % 660}
          r={k % 4 === 0 ? 1.5 : 0.7}
          fill="#acfecd"
          opacity=".42"
        />
      ))}
      {[0, 1, 2].map((layer) => (
        <g key={layer} opacity={[0.29, 0.6, 1][layer]}>
          {Array.from({ length: 42 }, (_, k) => {
            const x = k * 41 - 20 * layer,
              h =
                40 +
                (Math.abs(x - 800) / 800) ** 1.7 *
                  (120 + ((k * 173 + layer * 53) % 249)) +
                ((k * 83) % 65) -
                layer * 22;
            return (
              <g key={k} transform={"translate(" + x + "," + (800 - h) + ")"}>
                <path
                  fill={["#0a6247", "#06392f", "#021d19"][layer]}
                  d="M0 0H8V-11H14V-20H26V-11H39V0H51V600H0Z"
                />
                <rect width="38" height="480" fill="url(#windows)" />
                {k % 4 === 0 && (
                  <>
                    <path stroke="#127354" d="M20 -20V-68" />
                    <circle
                      className="towerLight"
                      cx="20"
                      cy="-68"
                      r="2.5"
                      fill="#ffc96e"
                    />
                  </>
                )}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
});
export function Login({ enter,settings }: { enter: (name: string) => void; settings:()=>void }) {
  const [name, set] = useState("");
  return (
    <section className="terminal">
      <Skyline />
      <div className="crtBorder" />
      <div className="topline">
        <span>
          <RadioTower /> Mistral Bay
        </span>
        <span>
          Network online <Signal />
        </span>
      </div>
      <form
        className="sign"
        onSubmit={(e) => {
          e.preventDefault();
          enter(name.trim() || "Operator");
        }}
      >
        <Logo />
        <div className="subtitle">Emergency response network</div>
        <label htmlFor="callsign">Enter your callsign</label>
        <div className="entry">
          <ChevronRight />
          <input
            autoFocus
            autoComplete="off"
            spellCheck={false}
            id="callsign"
            value={name}
            onChange={(e) => set(e.target.value)}
            placeholder="Callsign"
          />
          <button>
            Log in <ArrowRight />
          </button>
        </div>
        <button type="button" className="guest" onClick={() => enter("Guest")}>
          Continue as guest
        </button>
      </form>
      <div className="bottomline">
        <span>MB–01 / Operations</span>
        <button type="button" onClick={settings}>Broadcast settings</button>
      </div>
    </section>
  );
}
export function Dashboard({
  name,
  g,
  career,
  best,
  panel,
  launch,
  logout,
}: {
  name: string;
  g: Game;
  career: Game;
  best: number;
  panel: (name: string) => void;
  launch: (mode: Mode) => void;
  logout: () => void;
}) {
  return (
    <section className="hub">
      <div className="hubTop">
        <Logo />
        <span>
          <RadioTower /> Mistral Bay
        </span>
        <b>
          <UserRound />
          {name}
        </b>
        <button onClick={logout} aria-label="Log out" title="Log out">
          <LogOut />
        </button>
      </div>
      <div className="hubBody">
        <div className="hubHeading">
          <h1>Operations</h1>
            <button className="wantedLaunch" onClick={()=>panel("Most wanted")}><FolderSearch size={17}/> Most wanted · {career.cases.files[career.cases.target].clues.length}/3</button>
            <button className="trainingLaunch" onClick={()=>panel("Field training")}><Crosshair size={16}/>Field training</button>
          <DispatchRadio variant="hub" />
          <span>
            Agency rank {rank(career)} &nbsp; / &nbsp; ${career.money}
          </span>
        </div>
        <div className="posters">
          {(["Career", "Endless", "Roguelike"] as const).map((m, k) => {
            const current = m === g.mode,
              active = current && g.state !== "Ready",
              resume =
                active ||
                (m === "Career" &&
                  (career.day > 1 ||
                    career.season > 1 ||
                    career.state !== "Ready"));
            return (
              <button
                key={m}
                className={"poster p" + k}
                onClick={() => launch(m)}
                aria-label={m}
              >
                <div className="cover" />
                <small>
                  {
                    [
                      "Season " +
                        career.season +
                        " · Shift " +
                        career.day +
                        "/15",
                      "Best score · " + best,
                      current ? "Shift " + g.day + "/7" : "7 shifts",
                    ][k]
                  }
                </small>
                <strong>{m}</strong>
                <span>
                  {
                    [
                      "Build your agency and train your team.",
                      "Keep the city’s trust for as long as you can.",
                      "Draft a squad and survive the catastrophe.",
                    ][k]
                  }
                </span>
                <b>
                  {resume
                    ? "Continue"
                    : current && g.mode !== "Career"
                      ? "Open run"
                      : k
                        ? "Start run"
                        : "Start career"}{" "}
                  <ArrowRight />
                </b>
              </button>
            );
          })}
        </div>
        <nav>
          {[Users, Moon, BookOpen, CalendarDays, Trophy, Settings, Cloud].map(
            (Icon, k) => (
              <button
                key={k}
                className={k===1?"odLaunch":""}
                onClick={() =>
                  panel(
                    [
                      "Roster",
                      "Off duty",
                      "Call log",
                      "Challenges",
                      "Records",
                      "System",
                      "Saves",
                    ][k],
                  )
                }
              >
                <Icon />
                {
                  [
                    "Hero roster",
                    "Off duty",
                    "Call log",
                    "Challenges",
                    "Records",
                    "Settings",
                    "Saves",
                  ][k]
                }
                {k===1&&waiting(career)?<span className="odCount">{waiting(career)}</span>:<ChevronRight />}
              </button>
            ),
          )}
        </nav>
      </div>
    </section>
  );
}
