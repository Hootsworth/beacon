import type { Game } from "./game";

export type BanterTurn = {
  speaker: number;
  text: string;
};

export type BanterWhen = "chase" | "resting" | "travel" | "injured" | "quiet";

export type BanterScript = {
  id: string;
  pair?: [number, number];
  anchor?: number;
  weather?: number;
  types?: number[];
  when?: BanterWhen;
  lines: [0 | 1, string][];
};

// Hero indices:
// 0 Lux · 1 Rumble · 2 Veil · 3 Alloy · 4 Pulse · 5 Solstice · 6 Sentry · 7 Jet
// 8 Geode · 9 Nimbus · 10 Grove · 11 Vixen · 12 Argent · 13 Surge · 14 Echo · 15 Cinder
export const scripts: BanterScript[] = [
  // --- Everyday / HQ comic relief ---
  {
    id: "hq-pull-door",
    anchor: 1,
    lines: [
      [0, "Quick question: who installs a glass door that says PULL at shoulder height?"],
      [1, "The same contractor who replaced the last two you punched off the hinges."],
      [0, "Okay, fair, but the glass looked very aggressive."],
    ],
  },
  {
    id: "hq-coffee-mystery",
    lines: [
      [0, "Whoever finished the HQ coffee and left a teaspoon in the pot, confess."],
      [1, "It builds character for the next shift."],
      [0, "It builds villains. That's how villains start."],
    ],
  },
  {
    id: "hq-dish-duty",
    anchor: 2,
    lines: [
      [1, "Funny how it's your turn on kitchen duty and suddenly nobody can see you."],
      [0, "I'm literally standing in the corner holding a sponge."],
      [1, "A floating sponge doesn't count. Scrub the chili pot."],
    ],
  },
  {
    id: "hq-seagulls",
    anchor: 7,
    lines: [
      [0, "Just so everyone knows, I beat a coastal seagull in a sprint off Pier Nine."],
      [1, "Was the seagull aware it was racing?"],
      [0, "It screamed after I passed it. That's basically trash talk."],
    ],
  },
  {
    id: "hq-elevator",
    anchor: 3,
    lines: [
      [1, "Do you have to squeak every time the elevator turns a corner?"],
      [0, "That's tactical intimidation creaking."],
      [1, "The max-weight alarm is singing along too."],
    ],
  },
  {
    id: "hq-energy-drinks",
    anchor: 4,
    lines: [
      [0, "For the record, four espresso shots inside a soda is not 'hydration.'"],
      [1, "It's got water in it, Doc. Technically a salad if I add mint."],
      [0, "I'm hiding the blender before someone passes out."],
    ],
  },
  {
    id: "hq-sentry-story",
    anchor: 6,
    lines: [
      [0, "Back in my day we mapped the bay on paper napkins with a stubby pencil."],
      [1, "And now you still yell at the radar like it owes you rent."],
      [0, "It blinked at me wrong. I don't trust glowing triangles."],
    ],
  },
  {
    id: "hq-solstice-pep",
    anchor: 5,
    lines: [
      [0, "Remember team: every disaster is just a bonding exercise in disguise!"],
      [1, "I think the burning warehouse disagrees with your brochure."],
      [0, "That's the spirit—say it louder so the flames hear us."],
    ],
  },
  {
    id: "hq-geode-puns",
    anchor: 8,
    lines: [
      [0, "Don't worry about my shift coverage. My schedule is set in stone."],
      [1, "Please stop talking before I mute your helmet manually."],
      [0, "Hard crowd. I'll try to be a little boulder."],
    ],
  },
  {
    id: "hq-nimbus-forecast",
    anchor: 9,
    lines: [
      [1, "Hey, is it gonna rain on my laundry when we get off duty?"],
      [0, "[static chirp]"],
      [1, "Somehow a single chirp still sounded deeply judgmental."],
    ],
  },
  {
    id: "hq-grove-tea",
    anchor: 10,
    lines: [
      [0, "Try my recovery tea. Chamomile, ginger, and one mystery fern from Southbank."],
      [1, "Define 'mystery.' Is it going to heal me or give me chlorophyll?"],
      [0, "Could be both! You'll finally enjoy sitting by a window."],
    ],
  },
  {
    id: "hq-vixen-bets",
    anchor: 11,
    lines: [
      [0, "Five bucks says I tag the next suspect before anyone remembers their jacket."],
      [1, "Wait, are we supposed to take the money out of the jar or put it in?"],
      [0, "Don't overthink economics, just run faster."],
    ],
  },
  {
    id: "hq-argent-wiretap",
    anchor: 12,
    lines: [
      [0, "Bad news: I hacked the wrong frequency. Good news: great taco spot on East Market."],
      [1, "Tell me you got the delivery order too."],
      [0, "Two dozen churros. Purely for intelligence purposes."],
    ],
  },
  {
    id: "hq-surge-microwave",
    anchor: 13,
    lines: [
      [1, "Who turned the breakroom microwave into a small blue sun?"],
      [0, "I just wanted hot noodles in half a second!"],
      [1, "Congrats, the fork is in orbit and the bowl is plasma."],
    ],
  },
  {
    id: "hq-echo-mimic",
    anchor: 14,
    lines: [
      [0, "Beacon online. Everyone's getting a snack break and a nap."],
      [1, "Nice try, Echo. Command doesn't sound that suspiciously happy."],
      [0, "Worth a shot. I'm starving."],
    ],
  },
  {
    id: "hq-cinder-lunch",
    anchor: 15,
    lines: [
      [1, "Did you toast my sandwich with your forearm again?"],
      [0, "You said you liked the edges crispy."],
      [1, "Crispy, not forged in the heart of a dying volcano."],
    ],
  },
  {
    id: "hq-lux-glare",
    pair: [0, 3],
    lines: [
      [1, "Could you dim the visor by like ten percent? You're bouncing off my chest plate."],
      [0, "Consider it a tactical flashbang for morale."],
      [1, "I'm seeing little neon rectangles every time I blink."],
    ],
  },
  {
    id: "hq-rumble-alloy",
    pair: [1, 3],
    lines: [
      [0, "Hypothetically: if I throw you at a wall, do we call that teamwork?"],
      [1, "Only if you promise not to yell 'fastball' on open comms."],
      [0, "No promises. Start curling into a ball."],
    ],
  },

  // --- Weather comedy ---
  {
    id: "wx-storm-hair",
    weather: 1,
    lines: [
      [0, "Storm update: my boots are aquariums and my cape weighs forty pounds."],
      [1, "At least the lightning's making us look dramatic on traffic cams."],
    ],
  },
  {
    id: "wx-storm-flight",
    weather: 1,
    anchor: 7,
    lines: [
      [0, "Grounded by a storm! Do you know how embarrassing jogging is for me?"],
      [1, "Try breathing through your nose, speedster. Build some humility."],
    ],
  },
  {
    id: "wx-storm-surge",
    weather: 1,
    anchor: 13,
    lines: [
      [0, "Oh man, the static in this rain is AMAZING. My hair's pointing north!"],
      [1, "Stay ten feet away from me until the clouds pass. Seriously."],
    ],
  },
  {
    id: "wx-fog-vision",
    weather: 2,
    lines: [
      [0, "I literally waved at a mailbox thinking it was a squad lead."],
      [1, "Did the mailbox wave back? Because in this fog I'd believe it."],
    ],
  },
  {
    id: "wx-fog-stealth",
    weather: 2,
    anchor: 2,
    lines: [
      [0, "Love this fog. Zero visibility, peak professionalism."],
      [1, "You just tripped over a fire hydrant, Veil."],
      [0, "Tactically checked it for leaks. Moving on."],
    ],
  },
  {
    id: "wx-heat-armor",
    weather: 3,
    anchor: 3,
    lines: [
      [0, "Good news: I'm bulletproof. Bad news: I'm slowly slow-cooking myself."],
      [1, "Think of yourself as a very brave casserole."],
    ],
  },
  {
    id: "wx-heat-melt",
    weather: 3,
    lines: [
      [0, "Is it just me or is the asphalt actually trying to keep my shoes?"],
      [1, "Whoever fixes the AC at HQ gets my parking spot for a month."],
    ],
  },

  // --- Incident-related comedy ---
  {
    id: "inc-dock-fire",
    types: [0],
    lines: [
      [0, "Wait, a welding torch started a fire *right next to the ocean*?"],
      [1, "Humans are truly committed to finding new ways to keep us employed."],
    ],
  },
  {
    id: "inc-signal-notes",
    types: [2],
    lines: [
      [0, "That ferry radio has played the same three notes forty times now."],
      [1, "If it drops into a beat, I'm blaming the ghosts in Southbank."],
    ],
  },
  {
    id: "inc-train",
    types: [3, 13],
    lines: [
      [0, "Quick tip for the runaway train: do NOT stop it with your face."],
      [1, "Fine, spoil my big entrance. I'll use the boring emergency brake."],
    ],
  },
  {
    id: "inc-crowd",
    types: [4],
    lines: [
      [0, "Hundreds of panicking commuters at one locked gate. My favorite cardio."],
      [1, "Use your calmest customer-service voice. Pretend we're out of oat milk."],
    ],
  },
  {
    id: "inc-drones",
    types: [5],
    lines: [
      [0, "Rogue delivery drones dropping parcels on traffic—hope someone got my lamp."],
      [1, "If a toaster lands on your head, I'm filing it as 'incoming aid.'"],
    ],
  },
  {
    id: "inc-crane",
    types: [6],
    lines: [
      [0, "There's a steel crane dangling overhead and cars are STILL driving underneath."],
      [1, "Nobody wants to miss the green light. Respect the hustle, then move the cars."],
    ],
  },
  {
    id: "inc-night-raid",
    types: [7],
    lines: [
      [0, "Masked thieves with a getaway boat waiting. Very retro."],
      [1, "Bonus points if we toss their loot into the bay before they leave? No? Okay."],
    ],
  },
  {
    id: "inc-hostage",
    types: [8],
    lines: [
      [0, "He's nervous and yelling inside a tiny shop. Time for soothing vibes."],
      [1, "Let me handle the talking unless you want the drywall redesigned."],
    ],
  },
  {
    id: "inc-flood",
    types: [9, 14],
    lines: [
      [0, "Good news, found the valve! Bad news, it's underwater and judging me."],
      [1, "Lefty-loosey, righty-tighty—unless the engineer hated joy."],
    ],
  },
  {
    id: "inc-double-agent",
    types: [10],
    lines: [
      [0, "Two identical officials giving opposite orders. Ask them who stole the donuts."],
      [1, "Genius. Wait—what if *neither* of them confesses?"],
      [0, "Then they're both suspects and I'm checking their pockets."],
    ],
  },
  {
    id: "inc-meteor",
    types: [11],
    lines: [
      [0, "Catch a literal falling star over the harbor. Just a regular Tuesday."],
      [1, "Make a wish on the way up—maybe for a shorter commute next shift."],
    ],
  },

  // --- Situational comedy ---
  {
    id: "sit-chase-cardio",
    when: "chase",
    lines: [
      [0, "Why do the guys we chase NEVER take a straight street?"],
      [1, "They read our shift calendar and chose petty cardio."],
    ],
  },
  {
    id: "sit-chase-shortcuts",
    when: "chase",
    lines: [
      [0, "Target's still moving. Tell me someone remembers which alley loops back."],
      [1, "Every alley in Mistral Bay loops straight into a dumpster. Just sprint."],
    ],
  },
  {
    id: "sit-travel-aux",
    when: "travel",
    lines: [
      [0, "Before we arrive: if you touch the aux cord, I'm jumping out mid-route."],
      [1, "Relax, it's just ninety seconds of smooth jazz for focus."],
    ],
  },
  {
    id: "sit-travel-left-stove",
    when: "travel",
    lines: [
      [0, "Wait—did I turn the stove off before the alarm went off?"],
      [1, "Save the city first. We'll rescue your pasta second."],
    ],
  },
  {
    id: "sit-resting-couch",
    when: "resting",
    lines: [
      [0, "I'm not saying the HQ couch won that round, but it's currently winning."],
      [1, "Give me ten more seconds and I'll magically remember how legs work."],
    ],
  },
  {
    id: "sit-injured-drama",
    when: "injured",
    lines: [
      [0, "Quick check-in: bruised ego or actual bruised ribs?"],
      [1, "Fifty-fifty. Mostly annoyed the floor jumped up and hit me."],
    ],
  },
  {
    id: "sit-quiet-jinx",
    when: "quiet",
    lines: [
      [0, "Huh. Things are actually kinda peaceful for a second."],
      [1, "Take that back right now. Do NOT say the Q-word on open radio."],
    ],
  },
];

function isContextScript(s: BanterScript) {
  return s.weather !== undefined || s.types !== undefined || s.when !== undefined;
}

function matchesContext(g: Game, s: BanterScript) {
  if (s.weather !== undefined && g.weather !== s.weather) return false;
  const activeCalls = g.calls.filter((c) => c.phase !== "Returning");
  if (s.types && !activeCalls.some((c) => s.types!.includes(c.type)))
    return false;
  if (s.when === "chase" && !activeCalls.some((c) => !!c.chase)) return false;
  if (s.when === "resting" && !g.line.some((id) => g.heroes[id].rest > 0))
    return false;
  if (
    s.when === "travel" &&
    !g.calls.some(
      (c) =>
        (c.phase === "Outbound" || c.phase === "Returning") &&
        c.team.length >= 2,
    )
  )
    return false;
  if (s.when === "injured" && !g.line.some((id) => !!g.heroes[id].injury))
    return false;
  if (
    s.when === "quiet" &&
    activeCalls.filter((c) => c.phase === "Open").length > 1
  )
    return false;
  return true;
}

function resolveSpeakers(
  g: Game,
  s: BanterScript,
  rand: () => number,
): [number, number] | null {
  const active = g.line;
  if (active.length < 2) return null;
  const pickFrom = (pool: number[]) =>
    pool[Math.floor(rand() * pool.length) % pool.length];

  if (s.pair) {
    if (active.includes(s.pair[0]) && active.includes(s.pair[1])) return s.pair;
    return null;
  }
  if (s.anchor !== undefined) {
    if (!active.includes(s.anchor)) return null;
    const others = active.filter((id) => id !== s.anchor);
    if (!others.length) return null;
    return [s.anchor, pickFrom(others)];
  }
  if (s.when === "travel") {
    const shared = g.calls.filter(
      (c) =>
        (c.phase === "Outbound" || c.phase === "Returning") &&
        c.team.length >= 2,
    );
    if (shared.length) {
      const c = shared[Math.floor(rand() * shared.length) % shared.length];
      const pool = c.team.filter((id) => active.includes(id));
      if (pool.length >= 2) {
        const a = pickFrom(pool);
        const b = pickFrom(pool.filter((id) => id !== a));
        return [a, b];
      }
    }
  }
  if (s.when === "resting") {
    const resting = active.filter((id) => g.heroes[id].rest > 0);
    if (resting.length) {
      const a = pickFrom(resting);
      const b = pickFrom(active.filter((id) => id !== a));
      return [a, b];
    }
  }
  if (s.when === "injured") {
    const hurt = active.filter((id) => !!g.heroes[id].injury);
    if (hurt.length) {
      const b = pickFrom(hurt);
      const a = pickFrom(active.filter((id) => id !== b));
      return [a, b];
    }
  }
  const a = pickFrom(active);
  const b = pickFrom(active.filter((id) => id !== a));
  return [a, b];
}

export function pickBanter(
  g: Game,
  seen: Set<string>,
  rand: () => number = Math.random,
): { id: string; turns: BanterTurn[] } | null {
  if (g.line.length < 2) return null;

  const eligible = scripts
    .map((s) => ({ s, speakers: resolveSpeakers(g, s, rand) }))
    .filter(
      (x): x is { s: BanterScript; speakers: [number, number] } =>
        !!x.speakers && matchesContext(g, x.s),
    );
  if (!eligible.length) return null;

  let pool = eligible.filter((x) => !seen.has(x.s.id));
  if (!pool.length) {
    // Cycle cleanly once every eligible conversation has played.
    for (const x of eligible) seen.delete(x.s.id);
    pool = eligible;
  }

  const contextual = pool.filter((x) => isContextScript(x.s));
  const general = pool.filter((x) => !isContextScript(x.s));
  const chosenPool =
    contextual.length && general.length
      ? rand() < 0.6
        ? contextual
        : general
      : contextual.length
        ? contextual
        : general;

  const pick =
    chosenPool[Math.floor(rand() * chosenPool.length) % chosenPool.length];
  seen.add(pick.s.id);
  return {
    id: pick.s.id,
    turns: pick.s.lines.map(([slot, text]) => ({
      speaker: pick.speakers[slot],
      text,
    })),
  };
}
