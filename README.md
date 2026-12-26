# Beacon

**Run a superhero response team in Mistral Bay.** Eight heroes are on duty. A fire has trapped dockworkers, a ferry has gone dark, and a courier is escaping across the rooftops. Who do you send first?

**[Play Beacon](https://beacon-one-psi.vercel.app)** · [Field manual](docs/Field-Manual.md) · [Development roadmap](docs/Replayability.md) · [Report a bug](https://github.com/Hootsworth/beacon/issues)

![Mistral Bay with linked emergencies, a courier route and eight active heroes](docs/Crossed-Lines.png)

## Update 4 · City Under Pressure

Take control of a [signal relay](docs/Field-Manual.md#hack-relay) once per shift. Repair three bridges with arrow sequences to buy a team 12 seconds and reveal the target. Listen for the active squad on the radio, watch for rival crews and review the route map after a shift. On a miss, check whether a different hero could have caught the same ball.

## Your first shift

Enter any callsign or continue as a guest. Choose **Career** and open **Dock fire**. The clock slows to quarter speed while you compare teams. Look for Vigor to lift the beam and Mobility to reach the crew. Send your team, then watch what happens to **Signal lost** across the bay.

Resolving one linked emergency can change the other. Dispatch both teams early to keep the original objectives. Save both sites to open a shortcut and a bonus rescue. When a pin reads **Completed**, open it whenever you have a moment. The outcome is already recorded.

| Control | Action |
| --- | --- |
| Click a marker | Inspect the call or reinforce a team |
| Hover a portrait | Preview how the hero changes team coverage |
| 1–8 | Select or remove a hero |
| Enter | Dispatch the selected team |
| Drag a portrait to a call | Send a single hero directly |
| Space | Pause or resume between assignments |
| Q | Toggle the call queue and select a call from the list |
| B | Open Broadcast settings |
| Esc | Close the current panel |

### Broadcast

Use **Try a call** in Broadcast settings to rehearse a rescue without changing your save. You can rebind the four operator shortcuts, scale the interface, and switch city effects and weather audio independently. The queue cycles through priority, time remaining, and arrival order.

Open **Team vs target** on a completed call to compare the five stats and see how much the final chance differed from radar coverage. The **Broadcast** tab after a shift shows the calls in order and highlights the longest shot you won.

## Three ways to play

| Mode | Objective | Progress |
| --- | --- | --- |
| **Career** | Build an agency across 15-shift seasons | Recruit up to 16 heroes, train eight on duty and improve headquarters |
| **Endless** | Keep the city’s reputation above zero under increasing pressure | Start with a copy of your Career squad and chase a personal best |
| **Roguelike** | Survive seven shifts and protect three critical locations in the finale | Draft a fresh squad and choose upgrades between shifts |

### One More Shift · 3.1–3.4

Open **Briefing** on the city map to check the weather, compare three optional contracts and inspect your squad before starting the clock. Select an incident directly to jump into a shift. **Field plan** shows your current rules during play.

| Career briefing | Roguelike draft |
| --- | --- |
| ![Three contracts and a squad readiness forecast](docs/Briefing.png) | ![Choose one run upgrade from three options](docs/Draft.png) |

- **Career** pays a contract once at shift end. Rotate tired heroes out or disable fatigue and morale in Settings. Eight departments each have three upgrade levels.
- **Roguelike** offers 12 upgrades across three rarities. Choose one of three between shifts, with a single reroll for the whole run.
- **Endless** pauses every three minutes for a new pressure. Your selection is worth 500 points and stays active.
- **Challenges** on the dashboard offers a daily UTC scenario and shareable shift codes. Codes recreate the seed and rules using a standard agency. **Retry in practice** starts from your actual opening lineup. Neither grants Career money or XP.
- **Records** tracks best shifts, daily streaks, hero and pair leaders, eight commendations and console themes. Scores use your save. There is no public ranking service.

### Partners

Five successful calls together unlock a pair technique. Keep your chemistry bonus or trade it once per shift for an ability. Lux and Jet can map another incident, while Pulse and Alloy can shield their crew from injury. Every hero has three mastery feats, with alternate travel and recovery options and a gold portrait to earn.

| Mission report | Shift awards |
| --- | --- |
| ![Rumble and Alloy unlocking Supply Drop](docs/Mission.png) | ![The active roster and shift MVP](docs/Honors.png) |

## Run locally

Use Node.js 22.12+ or a current Node.js 24 release and npm. No account or environment variables are needed for local play.

```sh
git clone https://github.com/Hootsworth/beacon.git
cd beacon
npm ci
npm run dev
```

Open the local URL printed by Vite in a desktop browser. For a production build with offline caching, run `npm run build` followed by `npm run preview`. Browser saves are separate for each origin, including different localhost ports.

## Saving and transferring progress

Beacon autosaves in IndexedDB. The callsign identifies the current session. It is separate from cloud storage. Use a single game tab per browser profile. Clearing site data removes local saves and the stored recovery code.

1. On the deployed game, open **Saves → Create cloud save**. Copy the recovery code somewhere private.
2. On another device, open **Saves**, enter the code and select **Compare saves**.
3. Choose the progress to keep. Beacon stores the other version as a local backup. Use **View backup** to retrieve it.

**Anyone with the code can read, replace or delete that cloud save.** There is no email reset for a lost code. Disconnecting leaves the local game and remote snapshot in place. Connected devices check for changes every 30 seconds and on reconnect. Offline play uses the local copy until a connection returns.

## Architecture

| Area | Implementation |
| --- | --- |
| Game simulation | [TypeScript simulation](src/game.ts), [linked calls and routing](src/crossed.ts), [partner techniques](src/partners.ts) |
| Interface | [React console](src/main.tsx), [Three.js city with canvas fallback](src/City.tsx), [radio and music](src/radio.tsx) |
| Persistence | [IndexedDB](src/save.ts), [revision comparison](src/conflict.ts), [cloud client](src/vault.ts) |
| Backend | [Vercel Function](api/saves.mjs) with private Blob storage and conditional writes |
| Offline | [Build-generated service worker](offline.mjs) caches game assets separately from the save API |

The simulation runs in the browser. The server stores player snapshots, so scores are self-reported. The game has no competitive global leaderboard.

## Deploy a fork

1. Import the repository into Vercel with the Vite preset. The build command and output directory are in [vercel.json](vercel.json).
2. Create a **private** Vercel Blob store and connect it to the project’s production environment. Keep `BLOB_READ_WRITE_TOKEN` server-side. Use a separate store for preview testing.
3. Deploy, then open `/api/saves`. Expect `{"enabled":true,"version":1}`. Test save creation and recovery with a disposable game. Plain Vite development and preview serve only the frontend. Use `vercel dev` for the function.

The API accepts a maximum 512 KiB snapshot. POST creates a save and returns its code. GET, PUT and DELETE use the code as a bearer credential. PUT checks the base revision and storage ETag. A stale write returns HTTP 409. Monitor storage and request usage before promoting a public fork. Save creation is open to visitors.

**Optional Supabase deployment.** For email sign-in instead of recovery codes, apply [cloud.sql](cloud.sql) once in a dedicated Supabase project, enable email magic links, and allow the exact deployment origin. Copy [.env.example](.env.example) to `.env.local` and set both public values in the deployment environment before building. Never expose a service-role key. The Supabase client takes priority when both values exist.

## Tests

```sh
npm test
npm run build
npx playwright install chromium webkit
npm run e2e -- --project=chromium --project=webkit
```

Vitest covers the simulation, save comparisons and progression. Playwright exercises the console, audio, keyboard controls, replay, roster, offline launch and reload behaviour. The offline network test runs in Chromium.
