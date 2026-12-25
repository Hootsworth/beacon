import type { Game } from "./game";
export const factions = [
  ["Switchbacks", "Warehouse raid", "Cut off the getaway", "65323"],
  ["Black Circuit", "Grid ransom", "Restore the backup grid", "24236"],
  ["Undertow", "Harbor breach", "Seal the tidal barrier", "25335"],
  ["Syndicate", "False evacuation", "Expose the decoy convoy", "42265"],
  ["Redline", "Midnight sprint", "Head off the street racers", "43612"],
];
export const rival = (g: Game) =>
  factions[(g.day + g.season + Math.floor(g.clock / 120) - 2) % 5];
const scenes = [
  [
    "Kiln flash",
    "Battery blaze",
    "Pier inferno",
    "Attic sparks",
    "Boiler flare",
    "Kitchen fire",
    "Paint shed",
  ],
  [
    "Roof runner",
    "Medal thief",
    "Lost rider",
    "Parcel snatch",
    "Bridge jumper",
    "Sky courier",
    "Midnight dash",
  ],
  [
    "Silent ferry",
    "Blind beacon",
    "Dark tower",
    "Missing pilot",
    "Mayday loop",
    "Signal echo",
    "Dead channel",
  ],
  [
    "Brake fault",
    "Ghost tram",
    "Freight runaway",
    "Tunnel sprint",
    "Monorail jam",
    "Express drift",
    "Rolling stock",
  ],
  [
    "Stadium surge",
    "Ticket panic",
    "Festival rush",
    "Parade crush",
    "Market scramble",
    "Ferry stampede",
    "Concert bottleneck",
  ],
  [
    "Sky swarm",
    "Camera dive",
    "Drone race",
    "Parcel storm",
    "Rotor panic",
    "Broken autopilot",
    "Scout squad",
  ],
  [
    "Falling sign",
    "Glass canopy",
    "Buckled scaffold",
    "Torn gantry",
    "Loose girders",
    "Broken hoist",
    "Tower tilt",
  ],
  [
    "Vault rush",
    "Gallery raid",
    "Cargo ambush",
    "Museum break-in",
    "Truck robbery",
    "Depot thieves",
    "Armored ambush",
  ],
  [
    "Bank standoff",
    "Locked ward",
    "Studio siege",
    "Diner lockdown",
    "Bus barricade",
    "Trapped teller",
    "Station siege",
  ],
  [
    "Burst main",
    "Canal surge",
    "Levee crack",
    "Tidal lock",
    "Pump failure",
    "Cistern leak",
    "Sluice jam",
  ],
  [
    "Fake mayor",
    "Mirror guards",
    "Clone parade",
    "False medic",
    "Borrowed badge",
    "Twin pilots",
    "Shadow captain",
  ],
  [
    "Falling star",
    "Debris rain",
    "Orbital scrap",
    "Meteor trail",
    "Capsule crash",
    "Skyfall",
    "Satellite entry",
  ],
];
const duties = [
  ["smoke is choking the escape route", "Vent the smoke"],
  ["the trail ends at a rooftop", "Secure the landing"],
  ["the rescue frequency is silent", "Find the transmitter"],
  ["the track ahead is occupied", "Switch the points"],
  ["the barriers are bending", "Open a second exit"],
  ["the flight pattern just changed", "Ground the lead drone"],
  ["the safety cable is fraying", "Anchor a new cable"],
  ["lookouts are blocking the road", "Separate the lookouts"],
  ["the caller is losing patience", "Keep the caller talking"],
  ["the storm drain is overflowing", "Divert the water"],
  ["two teams claim command", "Check their credentials"],
  ["fragments are heading for homes", "Deflect the debris"],
];
const twists = [
  [
    "A night crew is trapped",
    "Free the workers",
    "Night crew accounted for",
    1,
  ],
  [
    "An ambulance needs a clear lane",
    "Escort the ambulance",
    "Medic convoy through",
    2,
  ],
  [
    "A school group has lost its guide",
    "Reunite the class",
    "All students reunited",
    3,
  ],
  [
    "The safety system is offline",
    "Restart the controller",
    "Safety systems restored",
    4,
  ],
  ["Looters have moved in", "Repel the looters", "Looters detained", 0],
  [
    "A rescue team is pinned down",
    "Shield the responders",
    "Rescuers recovered",
    1,
  ],
  [
    "A live broadcast is causing panic",
    "Issue an all-clear",
    "Public alert lifted",
    3,
  ],
] as const;
export function variant(type: number, index: number, base: string) {
  const [risk, action] = duties[type],
    [detail, task, outcome, stat] = twists[index];
  const goal = [...base].map(Number);
  goal[stat]++;
  return {
    brief: [
      scenes[type][index],
      detail + " and " + risk + ".",
      action + "|" + task,
      goal.join(""),
    ],
    outcome,
  };
}
