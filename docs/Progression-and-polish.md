# Beacon · Progression and visual polish

These are the feature and verification targets for the progression release. Give the player a reason to try a different lineup next shift and make the city easier to read under pressure. Keep the single city, eight active slots, three modes, and story-free structure. No feature in this roadmap requires a paid purchase.

## Milestone 1 — Make the next decision clear

**1. Shift reports and MVP.** At sign-off, show calls handled, misses, injuries, district changes, and money earned. Give each hero a row for rescues, assists, time unavailable, and XP. Pick the MVP by protected sites, then successful calls, then assists. Explain the winning contribution. Let the player open the existing saved ball replay from any row.

**2. Incident illustrations.** Commission or generate original, wide comic panels for the 12 standard calls and six catastrophe scenarios. Start with the dock fire, runaway train, and hospital blackout. Show one clue in each scene and repeat it in text. An escalation adds a second illustrated detail to the same location.

**3. Animated portraits.** Give each of the 16 heroes separate eyelid, brow, and mouth poses. Use blinks at varied intervals, a focused expression on assignment, and relief or fatigue on return. Keep portraits still under reduced motion. Preserve visible recovery times, injury badges and keyboard selection.

**Check.** Replay a shift with a reinforcement, an expired call and a fallback rescue. The report totals must match the simulation, with no double credit on reload. At 1280 × 720 the report, art, and expressions must leave all primary controls accessible.

## Milestone 2 — Give heroes distinct builds

**4. Branching skill trees.** Expand the existing two training choices into two three-node paths per hero. Keep stat points separate. For Lux, one path improves scouting through fog. The other shares intelligence with a reinforcement. Preview effects before purchase, explain mutually exclusive choices, and provide a between-shift respec. Migrate current training into the matching first node without charging the player twice.

**5. Equipment and specialisations.** Give each hero one gear slot and a role such as scout, responder, negotiator, or medic. Start with six sidegrades. For example, a rescue harness gives a bonus on extraction calls but adds recovery time. Show the tradeoff in the hover preview, the radar, and the roster. Define how gear combines with injuries, weather, bonds, and the stat cap.

**6. Comic-style ability reveals.** When a power unlocks, show a short original illustration and its effect inside the completed report. Keep it skippable, replayable from the hero profile, and silent when audio is disabled. Never cover an active emergency or force the player to open the report.

**Check.** Test each branch and equipment combination against the same saved call. Preview and resolution must agree. Replays never spend points or repeat unlocks. Endless copies the build without changing Career. Roguelike offers temporary versions for the current run.

## Milestone 3 — Build the agency between shifts

**7. Upgradeable headquarters.** Spend Career earnings on a clinic, training room, and operations centre. Begin with two upgrades per room. Offer a choice between an extra treatment kit, an extra training opportunity, and advance weather warnings. Show the cost and the next-shift effect. Never require an upgrade to finish a rescue.

**8. Recruitment interviews and rare heroes.** Enhance the eight existing recruit opportunities before expanding the 16-hero pool. Introduce a short interactive dossier with a sample emergency, a preview of the candidate’s role, and one question that reveals a trait. Reserve two specialist candidates for rare rescue chains. Rotate missed offers back in. Keep the interview optional and outside live play.

**9. Seasonal challenges, achievements, and cosmetics.** Offer three objectives per 15-shift season, such as protecting every district or recovering three escalated calls. Unlock portrait frames, map colour themes, and agency badges. Keep earned cosmetics through rollover and keep them separate from gameplay bonuses. Show progress after every shift.

**Check.** On shift 15, purchase a room upgrade, earn a badge, and decline a recruit. Reload after rollover. Verify the purchase happened once, the badge remains equipped, and the candidate can return. Check that account conflicts preserve the unselected version as a backup.

## Milestone 4 — Bring Mistral Bay to life

**10. City detail, traffic, trains, and environmental effects.** Extend existing road lights with turning vehicles, a moving harbour ferry, rail lines, and a train with station stops. Give downtown distinct towers and rooftop silhouettes. Add reflections to the harbour, rain ripples, and small incident effects at affected buildings. Keep the hero trails brighter than traffic and leave hit areas unchanged.

**11. Day-to-night transitions.** Tie dawn, midday, dusk, and night to shift progress. Blend the palette, windows, streetlights, and reflections without changing how amber calls, blue deployments, or gold returns read. Let the player lock the current palette. Preserve lighting and weather on reload.

**12. Radio chatter, dispatcher announcements, and interface effects.** Use the Sound plugin for original short voice clips, radio clicks, dispatch confirmations, and distinct alert sounds. Give urgent calls priority and suppress repeated chatter. Add subtitles, mute, and independent voice and effects sliders. Load audio after player interaction and cache it for offline use. Use original voices and no extracted game audio.

**Check.** Run a busy night shift during a storm with eight cards, multiple deployments and emergency backup. Measure frame times at 1080p against the current build. Aim for 60 fps on the recorded test machine. Reduce decorative traffic and reflections first. Verify that mute, captions, reduced motion, and a fixed palette each work independently.

## Delivery order and safeguards

Start with the shift report and three illustrated calls. They make rewards and failures visible before more progression systems add complexity. Validate one complete hero build and one upgradeable room before expanding the content.

Use stable IDs for rewards, inventory, buildings, and unlocks. Add a save migration and backup before the first write. Test upgrades against an existing Career, an isolated Endless copy and a seven-shift Roguelike run. Keep cosmetic settings local to the player and record gameplay changes in the active save.

Release each milestone only after a keyboard-only playthrough, a reload during a pending reward, and a comparison of the original and upgraded saves. Cloud release also needs a configured test project and two-account isolation checks.
