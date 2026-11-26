# Carabuff Game Mode: plan (draft for approval)

Status: **APPROVED 2026-11-26.** G1–G4 are built (see the end of this file). G5 (social) needs a server.
Decided so far: part of Carabuff, solo first, free (no pay-to-win), honor system, 3D isometric town, a human avatar (man or woman) with Kara as coach, real-time build timers, a small Clash of Clans-style starting base, and a simple 2D avatar on Home for now.

## 1. The idea in one line
Train for real and your avatar gets buff and your gym town grows. Skip, and nothing breaks, but nothing grows either.

## 2. Pillars
1. **Only real training grows you.** There's no tapping to lift and no in-game grind. Every gain comes from the Carabuff log: sessions, check-ins, missions and honest rest.
2. **Reward consistency, not volume.** Showing up 4 days beats one 3-hour session. The XP rules stay as they are (F13).
3. **Never punish.** The town never gets destroyed and Kara never dies. Rest days and rest tokens work the same as today (F7).
4. **Simple by default.** One main action on the town screen. Extra features unlock over time (rule zero in `ux-principles.md`).
5. **Free and fair.** No premium currency, no ads and no paid speed-ups. The only "speed-up" is working out.

## 3. Core loop (every day)
Check in → train (or do a 5-min mission) → earn resources → build or upgrade in the town → the avatar shows the new muscle → daily quests pull you back tomorrow.

## 4. Resources (two, both from the log)
| Resource | Earned by | Spent on |
|---|---|---|
| **Sweat** | Gym session 50, PR +20, mission 25 (same numbers as XP) | Buildings and upgrades |
| **Coins** | Check-in 5, honest rest day 10, daily quest done 10, weekly chest | Decorations and avatar outfits |

Both are calculated from the log, minus what's been spent. Only the spending is stored, so backups stay simple and honest.

## 5. Your avatar (the gym-simulator part)
- **Body grows per muscle group** (legs, back, chest, shoulders, arms, core). Each group's size comes from that muscle's sets over the last 4 weeks (reusing `weeklySets` from the coach).
- **Skip legs and the legs look small.** It's shown gently, and Kara gives a hint: "Legs could use some love." This nudges balanced training.
- **Shrinks slowly and never below half** of the best size you reached, so a break or sickness doesn't wipe progress.
- **Who the avatar is (decided):** a **human** you pick as a man or a woman in setup, changeable later. **Kara the carabao is your coach.** She stands next to you in the town and gives the tips.
- **Outfits** bought with coins: headbands, shirts, shoes. Cosmetic only.

## 6. The town (the Clash of Clans part)
- **3D isometric** grid, drawn with three.js (approved for the town). Chunky low-poly look in bright colors with soft shading. It follows the Clucky-inspired mood board in `C:\Users\darnie\dev\farm-game\references\clucky-style\`, using our own art.
- **Starts small, like a Clash of Clans first base:** a 12 × 12 buildable area with Gym HQ, Kara's hut and one starter build already queued. Each Gym HQ level adds 4 tiles per side, up to 32 × 32. The area outside the buildable space is visible but locked (trees and rocks), like CoC's early map.
- **Gym HQ** is the main building. Its level caps every other building, and upgrading it needs the player's level (from XP).
- **Starting building list** (grows from the current F14 town):

| Building | Unlocks | What it does |
|---|---|---|
| Gym HQ | start | Caps other building levels |
| Kara's hut | start | Home; Kara's lines appear here |
| Squat rack yard | level 2 | Legs training spot; shows leg-day count |
| Running track | level 3 | Cardio log (F26) shows here |
| Water well | 7-day streak | Daily water quest later |
| Protein shop | level 4 | Spend coins on outfits and decor |
| Rest garden | first honest rest day | Grows with rest days. Rest is part of training |
| Trophy hall | first badge | Shows badges and PRs |
| Calisthenics park | first ladder step (F23) | Shows skill ladders |
| Festival stage | 60-day streak | Seasonal events later |
| Clock tower | 90-day streak | "Habit formed" landmark |

- **Build timers:** upgrades take real time (1 h to 24 h). **Finishing a workout completes one running build instantly.** This is the only speed-up, and it's real training.
- **Placing buildings:** drag on the grid, with a few decorations to place freely. Layer 2 only. By default Kara auto-places new buildings so you don't have to.

## 7. Daily quests and weekly chest
- **3 quests a day,** picked to fit the plan and check-in. For example: "Check in", "Finish today's workout or a mission", "Log a warm-up". Sore joints never get quests that load them.
- **Weekly chest:** open it after 4 of 7 good days (planned rest counts). It gives coins and sometimes a decoration.
- **No limited-time pressure** in v1. No FOMO timers.

## 8. Streaks and mercy (reused, unchanged)
- F7 streak and rest tokens stay exactly as they are. The town never loses buildings.
- **Skipping without earning it:** Kara and the avatar look sad, and no resources come in that day. Nothing is taken away.

## 9. Screens
- **Town** (new main screen for the game). It opens from the Activity tab card, and later from its own tab once unlocked.
  - **Layer 1:** the 3D town, your avatar in front of Gym HQ, today's quests, and one main button ("Build next" or "Go train").
  - **Layer 2:** build menu, upgrade timers, decorations, avatar outfits.
- **Avatar card** on Home, after the first week: a **simple 2D avatar** (decided for now) with a muscle bar per group. The 3D avatar lives in the town.
- **Finish screen:** adds "+Sweat" and "Build finished!" when a workout completes a build.

## 10. Tech
- **Inside the React + Vite app.** three.js 0.187.0 is already there (now approved for the town too), lazy-loaded like the 3D demos.
- **Models:** built in code from boxes, cylinders and capsules, like the 3D demo figure. Blender + Blender MCP (already installed) can make nicer `.glb` models later, loaded with three.js's own GLTFLoader (no new dependency).
- **Data:**
  - **Calculated from the log:** resources earned, avatar sizes, unlocks.
  - **Stored:** spending, building levels, positions and build start times. It's added to the backup (F12).
- **Performance:** same quality levels as the 3D demos. It renders only when something changes or animates, and pauses when hidden.
- **Unlocks (rule zero):** the town is open from day one but starts basic, like a first Clash base. Its tools unlock over time (owner's call, 2026-11-26).

## 11. Decisions and open questions
Decided 2026-11-26:
1. **Avatar:** a human, man or woman (picked by the user), with Kara the carabao as coach.
2. **Build timers:** real-time, Clash-style. Finishing a workout completes a build.
3. **Starting base:** small like a CoC first base. 12 × 12, growing 4 tiles per side per Gym HQ level, up to 32 × 32.
4. **Avatar on Home:** simple 2D for now.

Still open:
- **Name** of the game mode. Working title until decided: **"Buff Town"**. Other ideas: "Kara's Gym Town", "Gainsville", "Swole Town", "Iron Town".
- **More avatar options:** body type, skin tone and hair (all cosmetic). Proposal: a small set of choices in G4, never tied to progress.

## 12. Build phases (after approval)
| Phase | What | Done when |
|---|---|---|
| G1 | 3D isometric town showing today's F14 buildings, plus the avatar body from real training | The town and avatar render from the log; reduced motion and quality levels work |
| G2 | Sweat and coins, Gym HQ, build and upgrade with timers, workout completes a build | Earn → spend → build works, survives export and import, tested |
| G3 | Daily quests and weekly chest | Quests fit the check-in and never load sore joints, tested |
| G4 | Decorations, outfits, placing buildings | Layer 2 only, simple by default |
| G5 (later) | Social: visit friends' towns, family town (Phase 3) | Needs a server; out of scope for now |

## 13. Risks
- **The game distracts from training:** prevented by design, since every gain needs real training.
- **3D drains the battery on older phones:** quality levels, render only on change, and a 2D fallback.
- **Scope creep:** build G1–G3 first and test with real users before G4 and later.
- **Honor system can be gamed:** accepted for solo play. Revisit before social and leaderboards.

## Progress
- **G1 done (2026-11-26):**
  - **Avatar body:** grows from real logged sets per muscle group (`src/engine/avatar.js`, tested). 16 sets/week averaged over 4 weeks = full size. A break never drops it below half the best size.
  - **3D isometric town** (`src/screens/Town3D.jsx`, three.js):
    - **Map:** a 12 × 12 checkered base inside a 32 × 32 locked map of trees and rocks (`townLayout.js`, tested).
    - **Buildings:** the 10 F14 buildings as chunky toy models. Locked ones show as faint lime plates.
    - **Characters:** Kara the carabao coach and your avatar, which flexes every few seconds.
    - **Controls:** drag to pan, pinch, wheel or buttons to zoom, tap a building.
    - **Performance:** quality levels and render on demand. The idle animation stops with reduced motion or when the screen is hidden. Without WebGL it falls back to the 2D town.
  - **Avatar choice:** man or woman, picked on the first town visit and changeable in Settings.
  - **Home card:** a 2D avatar card from day 8, plus muscle bars and Kara's hint about the weakest group on the town screen.
  - **Not yet:** the town still unlocks from Activity on day 1, not week 2 as rule zero says. The plan's building list replaces F14's in G2.
- **G2 done (2026-11-26):**
  - **Sweat and coins:** calculated from the log minus what's been spent (`src/engine/build.js`, tested). Coins are shown but can't be spent until G4.
  - **Building:** unlocking a building lets you build it with Sweat. One builder, with a real-time timer of 1 h to 24 h. Tap a building to build or upgrade it, or use "Build next".
  - **Gym HQ:** the old town gym, there from the start. It caps other buildings and grows the base 4 tiles per side per level.
  - **Speed-up:** finishing a workout completes the running build. The finish screen shows +Sweat and "Build finished!".
  - **In the 3D town:** builds in progress show an orange plate, a crate and a crane. Upgraded buildings stand a bit taller.
  - **Saved:** the game state is in the backup, and export → import gives the same town (tested). Players who had the G1 town keep every building.
  - **Not yet:** the new building list from §6 (it needs new art), the week-2 unlock, and spending coins.
- **G3 done (2026-11-26):** 3 daily quests (10 coins each, honor ticks for water, stretch and sleep; sore joints never get quests that load them) and the weekly chest (4 good days; 40–80 coins and sometimes a decoration). Code is in `src/engine/quests.js`.
- **G4 done (2026-11-26):**
  - The §6 building list is in. Ids are kept so saved towns stay the same, and there's a new Trophy hall.
  - "Edit town" moves buildings and places decorations. The Protein shop sells outfits and decorations, for coins only.
  - The town is open from day one but starts basic. Edit town comes in week 2, and the Shop once it's built (owner's call; replaces the week-2 lock).
