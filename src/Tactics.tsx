import { rival } from "./pressure";
import { charges, has } from "./season";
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
        {g.calls
          .filter((c) => c.phase !== "Returning")
          .map((c) => {
            const [x, y] = project(sites[c.site]);
            return (
              <g
                key={"fx" + c.id}
                className="cityFx"
                transform={"translate(" + x + " " + y + ")"}
              >
                {c.type === 0 ? (
                  <path
                    fill="#ff7838bb"
                    d="M-65 16 Q-100 -8 -74 -48 L-70 -17 L-52 -66 Q-24 -12 -45 10Z"
                  />
                ) : c.type === 2 ? (
                  <path fill="#00131ccc" d="M-133 0L0 -54L123 0L0 54Z" />
                ) : c.type === 9 ? (
                  <path
                    stroke="#50deff"
                    strokeWidth="6"
                    fill="none"
                    d="M-95 6q30 -20 60 0t60 0t60 0M-90 22q30 -20 60 0t60 0t60 0"
                  />
                ) : c.type === 3 || c.type === 4 ? (
                  <path
                    stroke="#ffb753"
                    strokeWidth="6"
                    strokeDasharray="12 8"
                    d="M-100 40L95 -40"
                  />
                ) : null}
              </g>
            );
          })}
        {g.agency.shift.reports.slice(0, 12).map(
          (r) =>
            r.time !== undefined &&
            r.site !== undefined &&
            g.clock - r.time < 16 && (
              <g
                className="cityFx"
                key={"after" + r.id}
                transform={"translate(" + project(sites[r.site]) + ")"}
              >
                {r.kind === 6 ? (
                  <path
                    stroke="#ffce7c"
                    fill="none"
                    strokeWidth="4"
                    d="M-90 24v-65h44v65zM-90 24l44 -65M-90 -41l44 65"
                  />
                ) : r.kind === 2 && r.ok ? (
                  <path
                    stroke="#fdf5a8"
                    strokeDasharray="7 6"
                    strokeWidth="7"
                    d="M-85 18h155"
                  />
                ) : null}
              </g>
            ),
        )}
        {l && (g.state === "Ready" || g.clock - (l.born ?? 0) < 4) && (
          <polyline
            key={l.ids.join("-")}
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
      </svg>
      <button className="opsBar" title="Crossed Lines guide" onClick={inspect}>
        <span>
          <Zap /> Commands{" "}
          <b>
            {o.charges}/{charges(g)}
          </b>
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
            <button
              className="linkSwitch"
              style={
                {
                  "--p": Math.max(
                    0,
                    Math.min(1, second.left / (second.total || 1)),
                  ),
                } as React.CSSProperties
              }
              onClick={() => open(second)}
            >
              {brief(second)[0]} <ArrowRight />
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
              ? "Intercept the crew to clear threat."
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
            {!plan.valid && <span>Too late · try a faster team</span>}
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
            <Zap /> Commands · {g.ops.charges}/{charges(g)}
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
          Scan ·{" "}
          {target(g, c)
            .map((v, i) => ({ v, i }))
            .sort((a, b) => b.v - a.v)
            .slice(0, Math.max(1 + Number(has(g, 6)), g.agency.rooms[2]))
            .map(({ i, v }) => skills[i] + " " + v + "/10")
            .join(" · ")}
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
        <Zap /> Commands · {g.ops.charges}/{charges(g)}
      </h3>
      <p>
        Scan reveals one requirement. Closing roads buys six seconds, but new
        ground routes through the district take three extra seconds. Closures
        last for the shift. Endless renews commands and clears closures at the
        next chain.
      </p>
      <h3>
        <ShieldAlert /> {rival(g)[0]} · {g.ops.threat}/3
      </h3>
      <p>
        Each lost linked site adds one threat. A shelter rescue removes one. At
        three, the crew launches a heist instead. Stop the heist or secure both
        linked sites to clear threat.
      </p>
    </>
  );
}
