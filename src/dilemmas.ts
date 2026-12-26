import {away} from "./offDuty";
import { finale, length, type Game } from "./game";
import { mix, activeLine } from "./season";

export type ConsequenceTag = {
  label: string;
  tone: "positive" | "risk";
  icon: "shield" | "alert" | "zap" | "heart" | "up" | "down";
};

export type HardCallOption = {
  title: string;
  detail: string;
  tags: ConsequenceTag[];
  callback: string;
  apply: (g: Game, speaker: number) => string;
};

export type HardCall = {
  id: string;
  title: string;
  speaker: number;
  district: number;
  line: string;
  options: [HardCallOption, HardCallOption];
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

const shiftTrust = (g: Game, site: number, delta: number) => {
  const prev = g.trust[site];
  g.trust[site] = clamp(prev + delta, 0, 100);
  g.agency.shift.trust[site] += g.trust[site] - prev;
};

export const HARD_CALLS: HardCall[] = [
  {
    id: "heli-substation",
    title: "Chopper Over Pier Nine",
    speaker: 0,
    district: 7,
    line: "News Six lost their tail rotor over the harbor. Same grid line feeds the substation — I can only grab one before impact.",
    options: [
      {
        title: "Save the media chopper",
        detail:
          "Pull the crew out live on air. Public trust spikes, but Black Circuit gets an open window at the harbor grid.",
        tags: [
          { label: "+15 Trust · Pier Nine & Civic Hall", tone: "positive", icon: "up" },
          { label: "+8 Rep · +$250", tone: "positive", icon: "heart" },
          { label: "+1 Threat · Black Circuit surge", tone: "risk", icon: "alert" },
        ],
        callback:
          "News Six still plays the Pier Nine rescue every morning — Civic Hall loved it, even if Black Circuit hit the substations.",
        apply: (g) => {
          shiftTrust(g, 7, 15);
          shiftTrust(g, 10, 15);
          g.rep = clamp(g.rep + 8, 0, 100);
          g.score += 250;
          if (g.mode === "Career") {
            g.money += 250;
            g.agency.shift.pay += 250;
          }
          g.ops.threat = clamp(g.ops.threat + 1, 0, 3);
          g.seasonal.blackCircuitSurge = true;
          return "Media crew saved · +15 trust · Black Circuit surge armed";
        },
      },
      {
        title: "Protect harbor substation",
        detail:
          "Lock down the breakers and shield Mistral Bay's grid for two shifts. The broadcast crew walks away bruised and furious.",
        tags: [
          { label: "−2 Threat · Grid shielded 2 shifts", tone: "positive", icon: "shield" },
          { label: "Blocks Black Circuit closures", tone: "positive", icon: "zap" },
          { label: "−8 Trust · Pier Nine & Civic Hall", tone: "risk", icon: "down" },
        ],
        callback:
          "That harbor substation is still humming without a flicker. Press hates us this week, though — worth every angry headline.",
        apply: (g) => {
          g.ops.threat = clamp(g.ops.threat - 2, 0, 3);
          g.seasonal.gridShield = 2;
          shiftTrust(g, 7, -8);
          shiftTrust(g, 10, -8);
          return "Substation shielded · −2 threat · −8 trust";
        },
      },
    ],
  },
  {
    id: "offbook-rescue",
    title: "Off-Book Extraction",
    speaker: 1,
    district: 2,
    line: "Trapped kid behind a condemned steel door. Waiting on Civic Hall warrants means losing them. Say the word and I never heard the order.",
    options: [
      {
        title: "Authorize off-book breach",
        detail:
          "Win the rescue immediately and lift squad morale. Civic Hall flags the agency and rival crews take notice.",
        tags: [
          { label: "Instant save · +$150 / +200 pts", tone: "positive", icon: "zap" },
          { label: "+1 Morale for active squad", tone: "positive", icon: "heart" },
          { label: "−12 Civic Hall trust · +1 Threat", tone: "risk", icon: "alert" },
        ],
        callback:
          "The kid drew us a thank-you card taped to the briefing door. Civic Hall's lawyers are still yelling, and I'd break it again.",
        apply: (g) => {
          g.completed++;
          g.score += 200;
          if (g.mode === "Career") {
            g.money += 150;
            g.agency.shift.pay += 150;
          }
          activeLine(g).filter(i=>!away(g,i)).forEach((id) => {
            g.seasonal.spirit[id] = clamp(g.seasonal.spirit[id] + 1, -2, 2);
          });
          shiftTrust(g, 10, -12);
          g.ops.threat = clamp(g.ops.threat + 1, 0, 3);
          return "Off-book save logged · +1 squad morale · −12 Civic Hall trust";
        },
      },
      {
        title: "Hold Civic Hall perimeter",
        detail:
          "Follow protocol and wait for the structural crew. Civic Hall backs the agency, but the squad takes it hard.",
        tags: [
          { label: "+10 Civic Hall trust · +$100", tone: "positive", icon: "up" },
          { label: "−1 Threat", tone: "positive", icon: "shield" },
          { label: "−1 Morale for frontline crew", tone: "risk", icon: "down" },
        ],
        callback:
          "Civic Hall sent a framed commendation after Southbank. Still feels weird staring at it after waiting outside that door.",
        apply: (g, speaker) => {
          shiftTrust(g, 10, 10);
          g.ops.threat = clamp(g.ops.threat - 1, 0, 3);
          if (g.mode === "Career") {
            g.money += 100;
            g.agency.shift.pay += 100;
          }
          const affected = new Set([speaker, 1, 3, 7, 15]);
          affected.forEach((id) => {
            if (activeLine(g).includes(id)&&!away(g,id))
              g.seasonal.spirit[id] = clamp(g.seasonal.spirit[id] - 1, -2, 2);
          });
          return "Protocol held · +10 Civic Hall trust · −1 frontline morale";
        },
      },
    ],
  },
  {
    id: "whistleblower-tap",
    title: "Dirty Frequency",
    speaker: 2,
    district: 8,
    line: "An inside courier handed me the Syndicate's live frequency. Burn it now for a sweep, or keep them dark and let them keep feeding intel.",
    options: [
      {
        title: "Burn the wire, arrest the ring",
        detail:
          "Reveal every active call on the board and smash their threat meter. The informant disappears and East Market locks down.",
        tags: [
          { label: "Reveal all open calls · −2 Threat", tone: "positive", icon: "zap" },
          { label: "+$200 / +200 pts", tone: "positive", icon: "up" },
          { label: "−6 East Market trust · −1 Morale", tone: "risk", icon: "down" },
        ],
        callback:
          "Sweep worked clean — the ring never knew what hit them. Haven't heard a whisper from the courier since East Market, though.",
        apply: (g, speaker) => {
          g.ops.threat = clamp(g.ops.threat - 2, 0, 3);
          g.calls.forEach((c) => {
            if (c.phase === "Open") c.mapped = true;
          });
          g.score += 200;
          if (g.mode === "Career") {
            g.money += 200;
            g.agency.shift.pay += 200;
          }
          g.seasonal.spirit[speaker] = clamp(
            g.seasonal.spirit[speaker] - 1,
            -2,
            2,
          );
          shiftTrust(g, 8, -6);
          return "Wire burned · open calls mapped · −2 threat";
        },
      },
      {
        title: "Protect the informant",
        detail:
          "Keep the source breathing. Gain an immediate command charge plus +1 charge next shift while rivals gain traction at West Quay.",
        tags: [
          { label: "+1 Command now & next shift", tone: "positive", icon: "zap" },
          { label: "+1 Morale · Informant safe", tone: "positive", icon: "heart" },
          { label: "+1 Threat · −6 West Quay trust", tone: "risk", icon: "alert" },
        ],
        callback:
          "Our courier slipped three new drop codes onto my locker this morning. Keeping them off the blotter paid off twice over.",
        apply: (g, speaker) => {
          g.ops.charges++;
          g.seasonal.intelBonus = Math.max(g.seasonal.intelBonus ?? 0, 1);
          g.seasonal.spirit[speaker] = clamp(
            g.seasonal.spirit[speaker] + 1,
            -2,
            2,
          );
          g.ops.threat = clamp(g.ops.threat + 1, 0, 3);
          shiftTrust(g, 0, -6);
          return "Informant protected · +1 command charge now & next shift";
        },
      },
    ],
  },
  {
    id: "blackout-triage",
    title: "Mercy Ward Reserve",
    speaker: 4,
    district: 4,
    line: "We have one reserve feed left before the grid drops. Route it to Mercy Hospital's surgical wing, or keep North Station's signal rails alive.",
    options: [
      {
        title: "Divert power to Mercy Hospital",
        detail:
          "Keep every ventilator lit, recover a medical kit, and clear all active hero injuries. North Station shuts down for the shift.",
        tags: [
          { label: "+1 Med kit · Heal all injuries", tone: "positive", icon: "heart" },
          { label: "+12 Mercy Hospital trust", tone: "positive", icon: "up" },
          { label: "North Station closed · −10 trust", tone: "risk", icon: "alert" },
        ],
        callback:
          "Every ward at Mercy pulled through that night. Commuters are still glaring at the rail timetable, but nobody lost a pulse.",
        apply: (g) => {
          g.kits++;
          g.heroes.forEach((h) => {
            h.injury = 0;
          });
          shiftTrust(g, 4, 12);
          shiftTrust(g, 3, -10);
          if (!g.ops.closures.includes(3)) g.ops.closures.push(3);
          return "Mercy Ward powered · injuries cleared · +1 kit";
        },
      },
      {
        title: "Keep North Station powered",
        detail:
          "Prevent commuter chaos and open an express route (−25% travel). Mercy loses a reserve kit and takes a trust hit.",
        tags: [
          { label: "Shortcut unlocked (−25% travel)", tone: "positive", icon: "zap" },
          { label: "+12 North Station trust · +$200", tone: "positive", icon: "up" },
          { label: "−1 Med kit · −10 Mercy trust", tone: "risk", icon: "down" },
        ],
        callback:
          "North Station cleared forty thousand commuters without a derailment. Mercy's charge nurse still hasn't returned my calls, though.",
        apply: (g) => {
          shiftTrust(g, 3, 12);
          shiftTrust(g, 4, -10);
          g.ops.shortcut = true;
          g.kits = Math.max(0, g.kits - 1);
          g.score += 200;
          if (g.mode === "Career") {
            g.money += 200;
            g.agency.shift.pay += 200;
          }
          return "North Station powered · −25% travel · −1 med kit";
        },
      },
    ],
  },
];

export function checkDilemma(g: Game): number {
  const s = g.seasonal;
  if (
    g.state !== "Live" ||
    g.mode === "Endless" ||
    s.practice ||
    finale(g) ||
    g.day < 2 ||
    (s.dilemma ?? -1) >= 0 ||
    g.clock < 38 ||
    g.clock >= length(g) - 25
  )
    return -1;
  const engaged = g.completed > 0 || g.calls.some((c) => c.team.length > 0);
  if (!engaged) return -1;
  const consequences = s.consequences ?? [];
  if (consequences.some((c) => c.season === g.season && c.day === g.day))
    return -1;
  const used = new Set(s.dilemmaUsed ?? []);
  const available = HARD_CALLS.map((h, i) => ({ h, i })).filter(
    ({ h }) => !used.has(h.id),
  );
  if (!available.length) return -1;
  const onLine = available.filter(({ h }) => activeLine(g).filter(i=>!away(g,i)).includes(h.speaker));
  const pool = onLine.length ? onLine : available;
  const pick =
    pool[mix(s.seed + g.day * 31 + g.season * 97) % pool.length];
  s.dilemma = pick.i;
  return pick.i;
}

export function resolveDilemma(
  g: Game,
  choice: 0 | 1,
): { title: string; summary: string; speaker: number } | null {
  const s = g.seasonal;
  const idx = s.dilemma ?? -1;
  const call = HARD_CALLS[idx];
  if (!call) return null;
  const speaker = activeLine(g).filter(i=>!away(g,i)).includes(call.speaker) ? call.speaker : activeLine(g).find(i=>!away(g,i))!;
  const option = call.options[choice];
  const summary = option.apply(g, speaker);
  s.dilemmaUsed ??= [];
  if (!s.dilemmaUsed.includes(call.id)) s.dilemmaUsed.push(call.id);
  s.consequences ??= [];
  s.consequences.push({
    id: call.id,
    choice,
    day: g.day,
    season: g.season,
    speaker,
    callbackDone: false,
  });
  s.decisions.push([g.clock, "dilemma", call.id, choice].join(" "));
  if (s.decisions.length > 200) s.decisions.shift();
  s.dilemma = -1;
  return { title: call.title, summary, speaker };
}

export function popCallback(
  g: Game,
): { speaker: number; text: string } | null {
  const list = g.seasonal.consequences;
  if (!list?.length) return null;
  const match = list.find(
    (c) =>
      !c.callbackDone && (g.season > c.season || g.day >= c.day + 2),
  );
  if (!match) return null;
  const call = HARD_CALLS.find((h) => h.id === match.id);
  if (!call) {
    match.callbackDone = true;
    return null;
  }
  match.callbackDone = true;
  const speaker = activeLine(g).filter(i=>!away(g,i)).includes(match.speaker)
    ? match.speaker
    : activeLine(g).find(i=>!away(g,i))!;
  return { speaker, text: call.options[match.choice].callback };
}
