import { districts, type Game } from "./game";

export type NewsFlash = {
  id: string;
  tag: string;
  text: string;
};

export function easActive(g: Game): boolean {
  if (g.state !== "Live") return false;
  if ((g.seasonal.dilemma ?? -1) >= 0) return true;
  return g.calls.some(
    (c) =>
      c.phase !== "Returning" &&
      (!!c.critical || c.special === "Heist" || !!c.complication),
  );
}

const HARD_CALL_NEWS: Record<string, [string, string]> = {
  "heli-substation": [
    "Mistral Bay Morning: Viral footage of Beacon's Pier Nine chopper save pushes agency approval sky-high. Power grid advisories remain in effect.",
    "Harbor Authority confirms zero grid flickers after Beacon secured the substation. News Six declines to comment on their missing rotor.",
  ],
  "offbook-rescue": [
    "Civic Hall opens a review into 'unauthorized structural entry' in Southbank. Local residents hung a thank-you banner over the welded door.",
    "Mayor's office praises Beacon for following warrant protocol during Southbank incident. Crowd response remains mixed.",
  ],
  "whistleblower-tap": [
    "East Market sting clears three Syndicate relays overnight. Police call it the cleanest sweep of the season.",
    "Unidentified tipsters continue slipping transit alerts onto Beacon frequencies. Rivals claim the harbor desk has ears everywhere.",
  ],
  "blackout-triage": [
    "Mercy Hospital reports full backup stability through the outage; North Station rail crews work overtime to clear delays.",
    "North Station express lines clear record commuter volume without a hitch while Mercy Ward calls for extra medical reserves.",
  ],
};

const RIVALRY_NEWS: Record<string, string> = {
  "0-1":
    "Eyewitnesses confirm Lux and Rumble just executed a textbook breach without breaking a single extra window. HQ reportedly stunned.",
  "6-7":
    "Portside radar logs show Sentry and Jet cutting response time in half — veteran precision finally caught up with Mach speed.",
  "10-15":
    "Parks Department thanks Grove and Cinder after an emergency perimeter held back flames without scorching one municipal fern.",
};

export function pickNewsFlash(
  g: Game,
  seen: Set<string>,
): NewsFlash | null {
  const candidates: NewsFlash[] = [];

  for (const c of (g.seasonal.consequences ?? []).slice().reverse()) {
    const pair = HARD_CALL_NEWS[c.id];
    if (pair) {
      candidates.push({
        id: "hc-" + c.id + "-" + c.choice,
        tag: "FM 94.7 NEWS",
        text: pair[c.choice],
      });
    }
  }

  for (const [key, count] of Object.entries(g.rivalries ?? {})) {
    if (count >= 3 && RIVALRY_NEWS[key]) {
      candidates.push({
        id: "riv-" + key,
        tag: "FM 94.7 NEWS",
        text: RIVALRY_NEWS[key],
      });
    }
  }

  if (g.weather === 1) {
    candidates.push({
      id: "wx-storm",
      tag: "FM 94.7 TRAFFIC",
      text: "Weather Desk: Squall line across Mistral Bay grounding flyers. Keep ground lanes clear for Beacon responders.",
    });
  }
  if (g.ops.threat >= 2) {
    candidates.push({
      id: "threat-high",
      tag: "FM 94.7 ALERT",
      text: "Police scanner activity spikes across outer districts — rival crews are probing weak response windows.",
    });
  }
  if (g.completed >= 4 && g.missed === 0) {
    candidates.push({
      id: "hot-streak",
      tag: "FM 94.7 NEWS",
      text: "Clean shift running out of Sector 01: Beacon has answered every open call on the board without a single drop.",
    });
  }

  const highIdx = g.trust.findIndex((t) => t >= 75);
  if (highIdx >= 0) {
    candidates.push({
      id: "trust-hi-" + highIdx,
      tag: "FM 94.7 NEWS",
      text:
        districts[highIdx] +
        " trust hits a season high. Local cafes are comping coffee for on-duty Beacon capes.",
    });
  }
  const lowIdx = g.trust.findIndex((t) => t <= 30);
  if (lowIdx >= 0) {
    candidates.push({
      id: "trust-lo-" + lowIdx,
      tag: "FM 94.7 NEWS",
      text:
        "Tensions climb in " +
        districts[lowIdx] +
        " as neighborhood council demands faster dispatch coverage.",
    });
  }

  const next = candidates.find((c) => !seen.has(c.id));
  if (!next) return null;
  seen.add(next.id);
  return next;
}
