# Beacon field manual

## Play locally

Use Node and npm. Run `npm ci` on a fresh checkout, then `npm run build` and `npm run preview`. Open [the production preview](http://127.0.0.1:4173/). Run `npm run dev` for development. Each port has independent browser storage. Keep using the same address to continue your game.

- Type any callsign and press Enter, or choose Continue as guest. This is a local operator label for this tab. No password is required. Logging out from the dashboard clears that label. The game save and optional cloud account are separate.
- Pick Career, Endless or Roguelike on the dashboard. Click the Beacon button on the map to return to the dashboard. Live shifts pause while you are away. You can also open the roster, log, settings and saves directly from the dashboard.
- Choose a marker to start immediately. Read the objectives and hover over a portrait for attributes. Click or press 1–8 to toggle team members. Press Enter to send or Escape to cancel. Matching partners add five percentage points.
- The clock runs at quarter speed during selection. Space pauses between assignments. Menus and reports pause the clock. Return trips are yellow. A warning triangle requires a decision. A hero earns one XP on success, a power on the first success and a point every three successes.
- Open Manage Team to train heroes, allocate points or recruit. Choose the eight active heroes between shifts. Earn a rank choice every six Career successes. Look for recruitment incidents every third shift. Paid hires cost $1,200.
- Use the Career button to change mode. One side run can coexist with the Career save. Leaving a side run ends it. Endless starts from a copy of the current Career roster. Roguelike uses a fresh squad, six upgrade selections and a final shift with three threatened sites.
- In Settings you can reduce motion, lock the lighting, enable subtitles, mute audio or adjust the voice and effects separately. Open the cloud icon to check offline readiness and view a backup. Finish the first load online before playing offline. The installed service worker caches the production build. Close old game tabs to activate an updated build.

## Most Wanted

On the dashboard, choose **Most wanted** to track one of eight suspects between Career shifts. The folder button on the map shows clue progress. Marked calls have a coral label. Win one, complete its field tool or restore its relay to collect a clue. A single incident can yield all three. Each suspect retains a separate file across shifts.

| Suspect | Effect on marked calls | Field tool |
| --- | --- | --- |
| Blackout | Darkens the local map and conceals the target profile | Power routing |
| Mirage | Projects a phantom marker | Security cameras |
| Overclock | Takes eight seconds off the response window | Defuse panel |
| Undertow | Adds four seconds to exposed ground routes | Triangulation |
| The Broker | Coordinates a second robbery | Security cameras |
| Static | Jams commands and backup | Frequency sync |
| Doppel | Conceals the real objectives | Security cameras |
| Aftershock | An early miss can trigger a collapse | Defuse panel |

With three clues, open the folder and **Launch raid**. You need two free sites and at least 25 seconds left in the shift. You can also launch before clock-in. Send different heroes to the hideout and the intercept. Both teams must win to capture the suspect and earn $800. One loss lets the suspect escape, but you retain two clues. You get one raid per shift and one additional Fortress relay for either raid site.

## In the Field

**Field training** lets you try each tool without spending a live attempt. In a call, select the field tool above the objectives. The shift freezes for the puzzle. Success maps the target and adds 12 percentage points to the success chance, up to 100%. A failed or aborted attempt spends the tool for this call. You can still dispatch.

- **Triangulation** — rotate the antennas to point at the star.
- **Defuse panel** — repeat the six symbols on the matching pads or press 1–4.
- **Satellite lock** — track the moving satellite with the pointer or arrow keys for three seconds total.
- **Frequency sync** — tune both sliders until the waves overlap.
- **Power routing** — rotate the tiles to join the two gold sockets.
- **Security cameras** — switch feeds and select the suspect with the matching badge.

Reopen a Career call while the team is traveling or working to issue **one field order**. Cut off a pursuit to reduce remaining travel time by 32%. Force entry costs $75 and adds 15 percentage points. Evacuation protects the crew from injury and adds five reputation, forfeiting scene evidence. Pursuing the suspect costs eight points of success chance but pays $150 on a win. Withdrawal counts as a miss and brings the team back without a new injury.

The **Fortress** has a fourth bridge and a single-use crossing from node 5 to 6. Avoid the red node. Either optional gold cache adds $100 to a successful Career uplink. A flawless Career relay pays another $50. Training pays no rewards.

## Off Duty

Open **Off Duty** on the dashboard or above the Career roster. The shift pauses while you read. Two heroes send requests before each shift. Check the inbox before clocking in if someone needs leave.

- **Messages** lets you approve, decline or offer an easier goal. A lead must be in the first slot. A pair must win the same call. A successful original assignment also clears one fatigue. With morale enabled, keeping a promise adds one morale and breaking it costs one. Declining or skipping a request has no penalty.
- Approved leave blocks assignments and backup until the next shift. Swap in a reserve through **Manage team** if you want coverage. The resting hero returns with zero fatigue.
- **Bonds** shows each pairing's chemistry. A failed joint call adds tension, costing two percentage points per step up to four. Each shared win repairs one step. A volunteer can offer backup during selection. Dispatch together to ease tension and boost the volunteer's morale, decline to add tension, or send them to rest to clear one fatigue. You can also ignore the offer.
- **Records** tracks personal bests from this update onward. Complete a hero's specialty three times for one second less recovery per call. Keep three promises to unlock the Midnight portrait. Select it here to equip or remove it.
- **HQ recordings** plays archived conversations with a synchronized transcript. The audio follows the voice volume and mute settings.

## Partners and celebrations

[Mission report](Mission.png) · [Shift awards](Honors.png)

Open **Manage team → Partners** to see each hero’s three feats and pairings. Each feat takes three successes. Sprint trades 15% faster travel for three more seconds of rest. Recovery does the opposite and wins out in a mixed crew. Earn both choices and a gold portrait by completing all three feats. Change stances between shifts. Jet also unlocks Slipstream after three successful interceptions with at most three seconds between the team's arrival and the target. Jet then cuts a shared trip by 15%.

Every pair unlocks a technique after five joint wins. Existing joint wins count. Assign exactly two heroes to an open call and use the special send button under Objectives. Normal dispatch, including Enter, keeps the chemistry bonus. A technique replaces that bonus for one call and can be used once per pair per shift. Endless refreshes techniques with each new chain.

| Partners | Move | Effect |
| --- | --- | --- |
| Medic and Vanguard | Guardian | Prevent injuries on this call and heal one existing injury when the team returns from the scene. |
| Any Scout | Skywatch | Show the full target on the nearest other unmapped open call. |
| Responder or Negotiator without a Scout | Second wind | Reduce crew recovery by five seconds, down to a minimum of one. |
| Other pairings | Supply drop | Gain a kit on success. |

Open **Completed** to watch the ball land and see the responding team, XP and new unlocks. A successful report plays the squad cheer. The shift screen awards one star for at least one success, two at 65% or better and three for a perfect shift. Lost runs get a quiet recap. Hero dialogue and Voice control the cheer. Six pairings have voiced exchanges from the existing radio library. Other clutch saves use individual hero replies. Priority alerts interrupt chatter.

## Crossed Lines

[City map](Crossed-Lines.png) · [Linked briefing](Linked-Call.png)

Start a shift and open either end of the cyan link. On the first shift, putting out the dock fire first turns the ferry call into a lifeboat launch. Restoring the ferry signal first gives the dock workers an evacuation route. Send both teams early to lock in both original objectives. Changes happen immediately even when reports sit unread.

- **Secure both sites** to reduce new travel times by 25% and open a bonus rescue. Lost sites add a level of threat each. Rescue the shelter to remove one level. At three, stop the current crew’s heist to clear the meter.
- **Select a returning hero** marked Reroute to send them directly to another call. This is a solo diversion, once per trip, with five seconds of extra recovery. The route preview updates as they travel.
- **Spend two commands** across the shift. Scan reveals a high requirement. Close buys six seconds on that call and adds three seconds to new ground routes through the district.
- **Intercept a moving target** by opening its moving marker. The route preview predicts where the team will meet the target. If the target would escape before your team arrives, try a faster team or a road closure.
- **Inspect the command bar** for the field guide. The three chains rotate with shifts. Endless renews the chain once two minutes have passed and the next sites are free. The Roguelike finale keeps its critical-site objectives.

## Operations update

- Hover a ready hero during assignment for a dashed projection of the next lineup. Drag a card to an open marker to dispatch immediately, or to a team in the field to reinforce. One backup is allowed per incident, up to three heroes. Approximate countdowns include travel and rest.
- Select **Completed** on the map to open the saved call. Unopened reports never stop the clock. Reviewing one pauses play. Ordinary checks use one saved probability roll. The ball bounces inside the radar and its centre settles inside gold on success, outside on failure. Decisions and expired calls have direct results. Replay recent incidents from the call log.
- Successful teams build up to 12% chemistry. The best pair counts. Failed missions may injure one hero for 55 game seconds. Treat them in the roster after their return with one of two kits per shift.
- Click the weather indicator to inspect district trust. Local outcomes change future deadlines. Weather changes every 40 game seconds. Storms ground flight, fog blocks scouting, and heat reduces vigor and increases recovery. Escalated calls gain a new objective and allow time to send backup.

## Roster and agency

Choose **Manage team** or press a number from 1 to 8 on the map. Inside the roster, the number keys select a portrait on the current strip. Arrow keys cycle through all sixteen heroes. Select **Reserves & recruits** to interview candidates or substitute a signed reserve. Escape closes the roster.

- **Upgrade** previews each point on the gold graph. Confirm to spend points. Reset discards the pending allocation. The graph includes field modifiers while the controls show base stats.
- **Powers** shows the effect of each icon on hover or keyboard focus. It unlocks a choice of training paths at one win. Improve the chosen path at three and six wins. Respec between shifts to switch paths. Training carries over to Endless and stays local to a Roguelike run.
- **Info & gear** lets each hero equip one sidegrade. The harness helps only on calls marked Extraction and adds three seconds to the wearer's recovery. Injury reduces base stats first. Add gear, power and training modifiers, then apply run bonuses and weather. Team stats cap at ten. The best bond and Precision affect the success probability separately.
- **Agency** spends Career earnings on extra kits, skill drills and weather forecasts. The three levels cost $500, $1,000 and $1,500 per department. Spend drills before starting a shift. Season challenges unlock permanent cosmetics. Their equipped states stay on this device.
- Vixen and Argent each require two successful special rescues. Surge requires one. Missed opportunities rotate back in. Passing on an eligible interview leaves the candidate available.
- The shift report lists time unavailable, rescues, assists, XP and replays. Every successful crew member earns a rescue. Crew after the lead also earn an assist. Protected sites take priority for MVP, then wins, then assists. The latest 150 call records are kept for an Endless run.

[Release checklist](Progression-and-polish.md)

## Music and radio

The Beacon wordmark on the map returns to the dashboard. The dashboard and map have separate original instrumental loops. Music fades behind dialogue. Change Music, Voice, Effects, Hero dialogue, Subtitles and Mute in Settings. Audio starts after interacting with the page. Hero dialogue plays on active picks and signed roster selections. Nimbus uses a written response with a radio chirp. Casual exchanges use the recorded cast. The speaking portrait lights up. Turn on Subtitles for the transcript. The production offline cache includes the audio.

[Proposed gameplay and progression updates](Replayability.md)

## One More Shift

### Career briefing and contracts

Open **Briefing** before dispatching. Accept one contract or click it again to decline. Your first deployment or starting the clock locks the choice. Clean Sweep requires zero misses. Ground Operations checks for flight during deployments and reinforcements. Community First selects the least trusted district among the three opening calls. Dynamic Duo needs three distinct pairs. Under Pressure needs five successful calls sent with at most eight seconds left. Specialist needs four solo successes. No One Left Behind requires no new injuries. At least one rescue is required for a clean, grounded or injury-free shift.

The roster strip shows fatigue (F) and morale (M). Heroes gain one fatigue for working a shift, two at 60 seconds away, and recover three by taking a shift off. Fatigue above two adds seconds of rest. Successful team calls improve morale and failures reduce it. Morale ranges from −2 to +2 and reduces rest by one second per point. Disable both effects between Career shifts in Settings.

Training, medical kits, scanning, ground travel, command charges, experimental equipment, hiring discounts and trust recovery each have a department under **Roster → Agency**. Buying Research unlocks new gear under **Info & gear**.

### Challenges, codes and retries

A new daily lineup and rule appear at midnight UTC. Resolve more calls than you miss to win. Perfect Record ends on your first miss. A win ranks ahead of an incomplete attempt. Ties use more calls saved, then less total response time, then fewer injuries. Retry any number of times. Daily scores are stored with your save.

Click the code in Briefing and share it. Paste codes under **Challenges**. Rules version 3 uses separate random streams for incident selection and results. A shared code sets the seed, shift, season and challenge. It does not contain player data. District occupancy and linked outcomes still respond to your decisions. To retry with your actual team, use **Retry in practice** from the end screen. Practice is temporary, survives a reload in this tab and ends when you return to the dashboard.

### Runs

A Roguelike draft has three weighted cards and excludes already chosen upgrades. Field Hospital takes the eighth hero off duty, and Relay Station allows a second field diversion. Inspect your build in **Field plan**. One reroll is available across all six drafts.

In Endless, the game clock stops at each three-minute checkpoint. Choose a pressure to resume with a 500-point reward. Road closures, extra recovery time, limited commands, faster calls, reduced scouting, supply shortages and reputation penalties can stack. Zero reputation ends the run.

## City Under Pressure

### Hack relay

Select an open incident and choose **Hack relay**. The shift pauses. Your 60 seconds start with the first move. Use WASD, the arrow keys or adjacent nodes to travel along solid lines. Collect the three gold diamonds and visit each hammer. Press **E** to build a missing path, then enter the four arrows in order. A wrong arrow resets that sequence and costs one link. Reach the uplink with all three repairs and shards to reveal the target and gain 12 seconds.

From day three or two minutes into Endless, a red trace follows you once you collect data. It can only cross connected paths. Keep moving to avoid losing a link. **Esc** exits a sequence or aborts the puzzle. Three errors, a timeout or leaving the board uses the attempt. You can still send heroes. You get one attempt per shift or Endless chain.

### Pressure and review

- On the final Roguelike shift, saving a primary site adds six seconds to each other open primary. Losing one takes four seconds away. The hospital also reveals targets at the remaining open sites.
- Five rival crews rotate through the city. Watch for Black Circuit roadblocks, Undertow boats and Redline pursuits. The threat meter carries across shifts.
- Open **Replay shift** after a shift. Pause or scrub the 12-second map, then choose a timestamp to review a report. The star marks the first clutch save, otherwise the first miss or last report. The log keeps up to 150 reports.
- On eligible misses, use **Replay** to test a substitution that was available when you sent the team. The radar keeps the original landing point and draws the original team with a dashed line. This comparison cannot change the outcome. Reinforced teams are excluded.
