import {
  Radio,
  ShieldCheck,
  TriangleAlert,
  Zap,
  HeartPulse,
  TrendingUp,
  TrendingDown,
  MapPin,
  Pause,
} from "lucide-react";
import { HARD_CALLS, type ConsequenceTag } from "./dilemmas";
import { districts, names, type Game } from "./game";
import "./hardcall.css";

const portrait = (id: number) => ({
  backgroundPosition:
    ((id % 4) * 100) / 3 + "% " + (Math.floor(id / 4) * 100) / 3 + "%",
});

function TagIcon({ icon }: { icon: ConsequenceTag["icon"] }) {
  switch (icon) {
    case "shield":
      return <ShieldCheck size={13} aria-hidden />;
    case "alert":
      return <TriangleAlert size={13} aria-hidden />;
    case "zap":
      return <Zap size={13} aria-hidden />;
    case "heart":
      return <HeartPulse size={13} aria-hidden />;
    case "up":
      return <TrendingUp size={13} aria-hidden />;
    case "down":
      return <TrendingDown size={13} aria-hidden />;
  }
}

export function HardCallModal({
  g,
  choose,
}: {
  g: Game;
  choose: (choice: 0 | 1) => void;
}) {
  const call = HARD_CALLS[g.seasonal.dilemma];
  if (!call) return null;
  const speaker = g.line.includes(call.speaker) ? call.speaker : g.line[0];
  return (
    <div
      className="hardCall"
      role="dialog"
      aria-modal="true"
      aria-label="Priority intercept"
    >
      <div className="hardCallTop">
        <span className="hardCallBadge">
          <Radio size={15} aria-hidden />
          PRIORITY INTERCEPT / HARD CALL
        </span>
        <span className="hardCallMeta">
          <span className="hardCallChip">
            <MapPin size={12} aria-hidden />
            {districts[call.district]}
          </span>
          <span className="hardCallChip paused">
            <Pause size={12} aria-hidden />
            Clock paused
          </span>
        </span>
      </div>

      <div className="hardCallBody">
        <h2>{call.title}</h2>
        <div className="hardCallSpeaker">
          <span className="face" style={portrait(speaker)} aria-hidden />
          <div>
            <strong>{names[speaker]} · Open channel</strong>
            <p>&ldquo;{call.line}&rdquo;</p>
          </div>
        </div>

        <div className="hardCallOptions">
          {call.options.map((opt, idx) => (
            <button
              key={opt.title}
              type="button"
              className={"hardCallOption opt" + idx}
              onClick={() => choose(idx as 0 | 1)}
            >
              <span className="optHead">
                <kbd>{idx + 1}</kbd>
                <strong>{opt.title}</strong>
              </span>
              <p>{opt.detail}</p>
              <span className="optTags">
                {opt.tags.map((t) => (
                  <span key={t.label} className={"optTag " + t.tone}>
                    <TagIcon icon={t.icon} />
                    {t.label}
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>

        <div className="hardCallFoot">
          No stat check · Press 1 or 2 · Consequence echoes in later shifts
        </div>
      </div>
    </div>
  );
}
