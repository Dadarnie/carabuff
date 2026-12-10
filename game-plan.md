# Carabuff: Game Plan (v2 direction)

Status: draft, 2026-12-09. Carabuff becomes a base-building strategy game where real workouts fuel the resources. The React app (v1) stays as the working reference until the game reaches it.

## 1. The idea in one line
Build and defend Kara's carabao town. The only way to grow it is to train in real life.

## 2. The core loop
1. **Train** (real life). Log sets with one big tap, or import from Apple Health / Health Connect.
2. **Earn** resources from the workout (table below). Harder sets, new PRs and streaks earn more.
3. **Build** on a grid: place, upgrade, wait on build timers (Energy speeds them up).
4. **Defend and raid**: train a carabao army, attack AI towns first, other players later.
5. **Clan = family**: family members donate resources, cheer, and raid together.

Skipping is harder than going: no workouts means no income while upkeep and rivals keep moving. Rest days and planned breaks (F-series rules) protect the base so recovery is never punished.

## 3. Resources
| Resource | Earned from | Spent on |
|---|---|---|
| Iron | Strength sets (volume, effort) | Buildings, walls, upgrades |
| Energy | Cardio minutes, steps | Speeding timers, training troops |
| Gems | Streak milestones, PRs, weekly goals | Rare upgrades, extra builders |
| Coins | Quests and daily check-in | Decorations, Kara outfits |

Caps per day stop over-training for loot. Earnings come from the existing rules engine (effort, progression, deload), so the game rewards smart training, not just more.

## 4. First buildings
The base is Kara's gym interior (owner, 2026-12-09): equipment instead of houses. Front desk (main building), Squat rack, Bench, Cardio corner, Iron forge, Energy windmill, Gem vault, Walls, Barracks, Training ground, Family hall (clan), Rice field (decoration and passive coins).

## 5. Art and identity
Our own world: Kara and carabao units, a Filipino farm-town look, a lime and slate palette, and the chunky 3D icon style. Same genre as base builders, but no copied art, characters, names or layouts from any existing game.

## 6. Tech
- **Engine: Unity** (C#). Chosen for the strongest iOS path, store SDKs (purchases, push, Game Center), Health plugins and base-builder resources.
- **iOS builds** need a Mac with Xcode, or Unity's paid cloud build.
- **Assets** come from the Blender pipeline: Kara rig, town buildings and icons, exported as FBX/glTF.
- **Ported from v1**: the exercise library (JSON), the adapt, progression and streak rules (JS to C#, with the same tests), and the safety rules.
- **Data**: local save first. Online raids and clans need a server later (open decision 3 below).

## 7. Phases
- **G-0 Prototype (2–3 weeks)**: Unity project, an isometric grid town, Kara walking, log one workout, earn Iron, place and upgrade one building, local save.
- **G-1 Core economy**: all four resources, build timers, 5 buildings, daily caps, Health import on Android.
- **G-2 Battles vs AI**: barracks, 3 troop types, walls, an AI raid loop.
- **G-3 Family clan**: donations, shared goals (needs a server).
- **G-4 iOS**: Apple Health and a TestFlight build.
- **Later**: player-vs-player raids, seasons, events every 3 weeks.

## 8. Risks
- **Scope**: base builders are big. Keep G-0 tiny and play it on a phone early.
- **Cheating**: fake workouts can buy progress. Use daily caps, prefer Health data, and limit what manual entries earn.
- **Over-training**: never reward more than the plan. Rest days must keep the base safe.
- **Rewrite cost**: v1 stays usable until the game can log a workout as well as v1 does.

## 9. Open decisions
1. Keep the React app as a companion (logging, stats) or retire it once the game logs workouts?
2. Does losing a raid cost resources, or only trophies? **Deferred**: owner undecided, not needed until G-2.
3. Server for clans and raids: Unity Gaming Services, Firebase, or our own (Node on Render)? **Deferred**: owner undecided, not needed until G-3.
4. Mac access for iOS builds: borrow or own one, or pay for Unity's cloud build?

## 10. Migrating the whole app into Unity (owner, 2026-12-09)
Owner decision: keep the current app's look, and move **everything** from the PWA into the Unity app, so Carabuff becomes one proper app with the gym as home. The React app stays as the reference and keeps working until each part is moved. About 9,200 lines of app code move in slices; each slice is playable on its own.

| # | Slice | What moves | Needs |
|---|---|---|---|
| M0 | Data | Exercise library, missions, ladders, splits and flex poses as JSON (`scripts/export-unity-data.mjs`, done) | — |
| M1 | Engine | adapt, plan, session, coach, streak, xp, achievements, quests, load and ladder rules, ported to C# with the same tests | Unity Test Framework (already in the project) |
| M2 | Look (kit done: `Ui.cs`) | Shared UI kit: colours, Lilita/Nunito fonts, chunky buttons, cards, sheets, 3D icons, toasts | Nunito font (free, Google Fonts) |
| M3 | Core loop (built: `Flow.cs`, `Store.cs`) | Onboarding → plan → check-in → warm-up → session (sets, rest timer, skip confirm) → finish, on the gym dashboard HUD | — |
| M4 | 3D demos (built: `DemoStage.cs`, `kara_rig.fbx`, `demos.json`) | Kara rig (kara_hero) poses per exercise, equipment, red muscle highlight | Kara rig as FBX |
| M5 | Progress (built: `Flow.Progress.cs`; share cards wait for a share plugin) | Stats, achievements, activity, PRs, coach tips, share cards | Native share plugin |
| M6 | Cardio (built: `Flow.Cardio.cs`, `Gps.cs`) | Cardio log, GPS tracking | Location permission (Unity built-in) |
| M7 | Family (built: `Flow.Family.cs`, `FamilyClient.cs`; Ranks by share code in `Flow.Social.cs`) | Family, inbox, leaderboard, plan for someone | Server later (open decision 3) |
| M8 | Extras (built: `Flow.Extras.cs`, `Reminders.cs`, `Share.cs`, `PoseRunner.cs`, `Ics.cs`) | Notifications, backup/import, calendar file, form check (camera + pose model), flex poses | Mobile Notifications package; pose model choice |
| M9 | Ship (Android built: `Editor/BuildApk.cs` → `game/Builds/carabuff.apk`, ARM64 only, runs on AVD `carabuff_arm`) | Android build, then iOS | Android module; a Mac or cloud build |

Also ported after M9 (2026-12-09): Home's today card and Kara's lines, earned skips and 5-minute missions, daily quests, Find anything, exercise detail (summary, history, how-to, gear, alternatives), My splits and the split editor, Kara's built-in coach, plan for someone and importing it, take a break, inbox, Ranks, the outfit shop and the avatar (`Flow.Home.cs`, `Flow.Find.cs`, `Flow.Plans.cs`, `Flow.Social.cs`, `Engine/MySplits.cs`, `Engine/Social.cs`). Not ported: the AI coach with your own key, custom exercises and the split safety checker (`splitcheck.js`), decor placement, the old Town screen (the gym replaces it) and the dev-only demo gallery.

Order rule: the engine (M1) comes first because every screen depends on it, and it is the part with tests. Screens move only after their rules pass the same tests as in the app.
