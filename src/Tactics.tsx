import {
  Link2,
  Route,
  ScanLine,
  Construction,
  ShieldAlert,
  Zap,
  ArrowRight,
} from "lucide-react";
import {
  type Game,
  type Call,
  type Point,
  sites,
  skills,
  target,
  brief,
  command,
  busy,
  deployment,
  consequence,
  districts,
} from "./game";
import { chains } from "./crossed";
import { project } from "./City";
import "./tactics.css";
type Pair = { g: Game; c: Call };
const pts = (path: Point[]) => path.map((v) => project(v).join(",")).join(" ");
export function LinkMap({ g, inspect }: { g: Game; inspect: () => void }) {
  const o = g.ops,
    l = o.link,
    show = o.until > g.clock;
  return (
    <>
      <svg
        className="fieldLines"
        viewBox="0 0 1600 700"
        preserveAspectRatio="none"
        aria-hidden
      >
        {l && (
          <polyline
            points={pts(l.sites.map((i) => sites[i]))}
            className="linkWire"
          />
        )}
        {o.closures.map((i) => (
          <g key={i} transform={"translate(" + project(sites[i]) + ")"}>
            <path
              d="M-99 19L-25 -52L99 -19L25 52Z"
              fill="#ff5d361f"
              stroke="#ff825d"
              strokeDasharray="9 4"
              strokeWidth="3"
            />
            <text y="59" x="0">
              CLOSED
            </text>
          </g>
        ))}
        {g.calls.map((c) => {
          const m = c.chase;
          if (!m || !["Open", "Outbound"].includes(c.phase)) return null;
          return (
            <g key={c.id}>
              <polyline
                points={pts(m.path)}
                stroke="#09252c"
                fill="none"
                strokeWidth="7"
              />
              <polyline
                points={pts(m.path)}
                fill="none"
                stroke="#ffe0a1"
                strokeWidth="3"
                strokeDasharray="7 6"
              />
            </g>
          );
        })}
      </svg>
      <button className="opsBar" title="Crossed Lines guide" onClick={inspect}>
        <span>
          <Zap /> Commands <b>{o.charges}/2</b>
        </span>
        <span>
          <ShieldAlert /> Threat <b>{o.threat}/3</b>
        </span>
        {o.shortcut && <span>Route −25%</span>}
      </button>
      {(l || show) && (
        <button className="incidentStrip" onClick={inspect}>
          <Link2 />
          {show ? o.event : chains[l!.kind].name + " · " + l!.won + "/2 safe"}
        </button>
      )}
    </>
  );
}
type Controls = Pair & { commit: () => void; team: number[] };
export function Plan({
  g,
  c,
  team,
  open,
}: Controls & { open: (c: Call) => void }) {
  const l = g.ops.link,
    m = c.chase,
    second = l?.ids.includes(c.id)
      ? g.calls.find(
          (v) => v !== c && l.ids.includes(v.id) && v.phase !== "Returning",
        )
      : undefined;
  const free = c.phase === "Open";
  const plan = free && team.length ? deployment(g, c, team) : null;
  const field = free && !!busy(g, team[0]);
  return (
    <>
      {c.linked && (
        <div className="chainText">
          <b>
            <Link2 /> {chains[l?.kind ?? g.ops.round].name}
          </b>
          {consequence(g, c)}
          {second && (
            <button onClick={() => open(second)}>
              {brief(second)[0]} · {Math.ceil(second.left)}s <ArrowRight />
            </button>
          )}
        </div>
      )}
      {c.special && (
        <div className="chainText">
          {c.special === "Bonus"
            ? "Bonus rescue · +250 points" +
              (g.mode === "Career" ? " and $150" : "")
            : c.special === "Heist"
              ? "Catch the Switchbacks to clear threat."
              : "Secure the shelter to remove one threat."}
        </div>
      )}
      {plan && free && (
        <div className="routeCard">
          <svg viewBox="0 0 1600 700" aria-label="Proposed route">
            {sites.map((s, i) => (
              <circle
                key={i}
                cx={project(s)[0]}
                cy={project(s)[1]}
                r="27"
                fill={g.ops.closures.includes(i) ? "#ff7a4c" : "#37645e"}
              />
            ))}
            {m && (
              <polyline
                points={pts(m.path)}
                fill="none"
                stroke="#feb746"
                strokeWidth="17"
              />
            )}
            <polyline
              points={pts(plan.route)}
              fill="none"
              stroke="#7effeb"
              strokeWidth="23"
              strokeDasharray="38 21"
            />
            {[plan.route[0], plan.route[plan.route.length - 1]].map((p, i) => (
              <circle
                key={i}
                cx={project(p)[0]}
                cy={project(p)[1]}
                r="52"
                fill={i ? "#ffbc55" : "white"}
              />
            ))}
          </svg>
          <div>
            <b>
              {field ? "Field" : "HQ"} · ETA {plan.eta.toFixed(1)}s
            </b>
            {field && <span>Solo · +5s rest</span>}
            {plan.delayed && <span>Includes 3s detour</span>}
          </div>
        </div>
      )}
    </>
  );
}
export function Commands({ g, c, commit }: Pair & { commit: () => void }) {
  const off = !g.ops.charges;
  return (
    <div className="commandBox">
      {c.phase === "Open" && (
        <>
          <b>
            <Zap /> Commands · {g.ops.charges}/2
          </b>
          <div>
            <button
              disabled={off || c.scan !== undefined}
              onClick={() => {
                if (command(g, c, "scan")) commit();
              }}
            >
              <ScanLine />
              Scan
            </button>
            <button
              disabled={off || g.ops.closures.includes(c.site)}
              onClick={() => {
                if (command(g, c, "close")) commit();
              }}
            >
              <Construction />
              Close +6s
            </button>
          </div>
          <small>Closure adds 3s to ground routes here.</small>
        </>
      )}
      {c.scan !== undefined && (
        <strong>
          Scan · {skills[c.scan]} {target(g, c)[c.scan]}/10
        </strong>
      )}
    </div>
  );
}
export function Guide({ g }: { g: Game }) {
  const l = g.ops.link;
  return (
    <>
      <h3>
        <Link2 /> Linked emergencies
      </h3>
      {l && (
        <p>
          {chains[l.kind].name} · {l.sites.map((i) => districts[i]).join(" + ")}
        </p>
      )}
      <p>
        Resolve either linked call first to change the other. Commit both teams
        early to keep the original objectives. Secure both sites for faster
        routes and a bonus rescue.
      </p>
      <h3>
        <Route /> Field routes
      </h3>
      <p>
        Open a call and select a returning hero marked Reroute. They leave from
        their current position, travel solo and need five extra seconds of rest.
        Each hero gets one diversion before resting.
      </p>
      <p>
        Moving targets travel across the city. Dispatch a team before they
        escape to intercept them along their route.
      </p>
      <h3>
        <Zap /> Commands · {g.ops.charges}/2
      </h3>
      <p>
        Scan reveals one requirement. Closing roads buys six seconds, but new
        ground routes through the district take three extra seconds. Closures
        last for the shift. Endless renews commands and clears closures at the
        next chain.
      </p>
      <h3>
        <ShieldAlert /> Switchbacks · {g.ops.threat}/3
      </h3>
      <p>
        Each lost linked site adds one threat. A shelter rescue removes one. At
        three, the crew launches a heist instead. Stop the heist or secure both
        linked sites to clear threat.
      </p>
    </>
  );
}
