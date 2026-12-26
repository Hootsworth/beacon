import { activeLine } from "./season";
import { Radio } from "lucide-react";
import { HARD_CALLS } from "./dilemmas";
import { districts, names, type Game } from "./game";
import "./hardcall.css";

const portrait = (id: number) => ({
  backgroundPosition:
    ((id % 4) * 100) / 3 + "% " + (Math.floor(id / 4) * 100) / 3 + "%",
});

export function HardCallModal({
  g,
  choose,
}: {
  g: Game;
  choose: (choice: 0 | 1) => void;
}) {
  const call = HARD_CALLS[g.seasonal.dilemma];
  if (!call) return null;
  const speaker = activeLine(g).includes(call.speaker) ? call.speaker : g.line[0];
  return (
    <div
      className="hardCall"
      role="dialog"
      aria-modal="true"
      aria-label="Priority intercept"
    >
      <aside className="hcCaller">
        <div className="hcFrame">
          <div className="hcPortrait">
            <span className="face" style={portrait(speaker)} aria-hidden />
          </div>
          <strong className="hcName">{names[speaker]}</strong>
        </div>
        <div className="hcMeta">
          <span className="hcChannel">
            <Radio size={13} aria-hidden />
            Live channel
          </span>
          <b>{districts[call.district]}</b>
          <small>Clock paused · No stat check</small>
        </div>
      </aside>

      <section className="hcSlip">
        <div className="hcBar">
          <span>Priority intercept</span>
          <b>Keys 1 / 2</b>
        </div>
        <div className="hcBody">
          <h2>{call.title}</h2>
          <blockquote className="hcQuote">{call.line}</blockquote>

          <div className="hcOrders">
            {call.options.map((opt, idx) => (
              <button
                key={opt.title}
                type="button"
                className={"hcOrder " + (idx === 0 ? "primary" : "secondary")}
                onClick={() => choose(idx as 0 | 1)}
              >
                <span className="hcKey">{idx + 1}</span>
                <span className="hcOrderText">
                  <strong>{opt.title}</strong>
                  <span className="hcDetail">{opt.detail}</span>
                  <span className="hcImpacts">
                    <span className="hcImpactLine positive">
                      {opt.tags
                        .filter((t) => t.tone === "positive")
                        .map((t) => t.label)
                        .join("  /  ")}
                    </span>
                    <span className="hcImpactLine risk">
                      {opt.tags
                        .filter((t) => t.tone === "risk")
                        .map((t) => t.label)
                        .join("  /  ")}
                    </span>
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="hcFoot">
            Consequences carry into later shifts
          </div>
        </div>
      </section>
    </div>
  );
}
