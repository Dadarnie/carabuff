# Graph Report - carabuff  (2026-12-09)

## Corpus Check
- 243 files · ~199,958 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 220 file(s) not represented in the graph (top: .meta 117, .asset 23, .o 11)
- WARNING: 220 of 584 files seen (38%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 2302 nodes · 6600 edges · 157 communities (85 shown, 72 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 673 edges (avg confidence: 0.85)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `cab73cb0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DemoStage
- Laws of UX (30 laws)
- Ui
- Carabuff Gym App Plan
- F4 Adaptive workout engine
- icons.jsx
- Carabuff Handoff
- KEY
- Session
- Habit and Retention Research
- Older Adult Strength Research
- Autoregulation Research
- Stretching Research
- Exercise Dataset License
- Menstrual Cycle Evidence
- Warm-up Evidence
- ExampleInstrumentedTest.java
- F27 Split checker (suggests, never blocks)
- Gentle mode
- Gamification
- Rules coach (progression, deload, sets-per-muscle, plate math)
- kara-icons.ps1
- MainActivity.java
- Carabuff Core Features v1 (FINAL)
- Xp.Badges
- F13 XP, levels and badges
- bpy
- icons3d.py
- Js.Round
- package.json
- kara_hy.py
- todayISO
- kara_body.py
- TownScreen.jsx
- build_kara_body.py
- kara_head.py
- Ui.Sub
- Flow.SettingsScreen
- f25.test.js
- Db
- Library.Get
- kara_build.py
- Test
- Carabuff.Engine
- Flow.SessionScreen
- avatars3d.py
- Gear.For
- export-unity-demos.mjs
- Family.CoopBoard
- ExerciseDetail.jsx
- icon_dumbbell.py
- Coach.NextTarget
- com.unity.modules.terrain
- Library.Get
- Icon
- rig3d.js
- Streak.Of
- Ui.Sub
- kara_graft.py
- ui.jsx
- packages-lock.json
- sys
- com.unity.test-framework@1.4.6
- Res
- com.unity.modules.ui
- com.unity.modules.jsonserialize@1.0.0
- com.unity.modules.androidjni@1.0.0
- com.unity.modules.physics@1.0.0
- com.unity.modules.imageconversion
- com.unity.dt.app-ui@1.3.6
- manifest.json
- dependencies
- com.unity.modules.unitywebrequest@1.0.0
- Carabuff: Game Plan (v2 direction)
- com.unity.modules.animation
- rig.js
- Demo.jsx
- gym_equipment.py
- com.unity.modules.imgui@1.0.0
- com.unity.ide.rider
- kara_head_lp.py
- dependencies
- Carabuff Game Mode: plan (draft for approval)
- splitcheck.js
- com.unity.modules.wind
- Town3D.jsx
- IsExternalInit.cs
- Coach.jsx
- DemoStage.PlaceProps
- DemoStage.BuildProps
- Town
- com.unity.nuget.mono-cecil@1.11.6
- Flow.CameraScreen
- com.yasirkula.nativeshare
- com.unity.modules.imgui@1.0.0
- com.unity.modules.jsonserialize@1.0.0
- game.slnx
- Kind
- Shop
- com.unity.modules.tetgen@1.0.0
- com.unity.modules.tilemap@1.0.0
- com.unity.modules.ui@1.0.0
- com.unity.modules.unityanalytics@1.0.0
- com.unity.modules.unitywebrequest@1.0.0
- com.unity.modules.unitywebrequestassetbundle@1.0.0
- com.unity.modules.unitywebrequestaudio@1.0.0
- com.unity.modules.unitywebrequesttexture@1.0.0
- com.unity.modules.unitywebrequestwww@1.0.0
- FamilyClient
- com.unity.modules.vehicles@1.0.0
- com.unity.modules.video@1.0.0
- com.unity.modules.wind@1.0.0
- com.unity.modules.xr@1.0.0
- game/README.md
- Flow.ForSomeoneDraft
- achievements.js
- LoggedExercise
- SaveData
- com.unity.mobile.notifications@2.4.0
- BuildApk.cs
- com.unity.modules.accessibility@1.0.0
- com.unity.modules.assetbundle@1.0.0
- com.unity.burst@1.8.17
- Gear.cs
- com.unity.modules.imageconversion@1.0.0
- com.unity.modules.umbra
- com.unity.modules.physicscore2d@1.0.0
- com.unity.modules.timelinefoundation@1.0.0
- com.unity.modules.vectorgraphics@1.0.0
- App.jsx
- com.unity.ide.visualstudio@2.0.26
- com.unity.modules.audio@1.0.0
- com.yasirkula.nativeshare@https://github.com/yasirkula/UnityNat...
- com.unity.modules.particlesystem@1.0.0
- com.unity.modules.terrain@1.0.0
- com.unity.modules.terrainphysics@1.0.0
- com.unity.modules.umbra@1.0.0
- com.unity.nuget.newtonsoft-json@3.2.1
- Town
- Flow.ShowFlex
- DemoStage.BuildKara

## God Nodes (most connected - your core abstractions)
1. `Flow` - 109 edges
2. `App()` - 67 edges
3. `Btn()` - 55 edges
4. `DemoStage` - 54 edges
5. `Ui` - 46 edges
6. `Carabuff.Engine` - 45 edges
7. `Db` - 44 edges
8. `EngineTests` - 44 edges
9. `TopBar()` - 42 edges
10. `Carabuff Core Features v1 (FINAL)` - 40 edges

## Surprising Connections (you probably didn't know these)
- `5. Your avatar (the gym-simulator part)` --references--> `weeklySets()`  [INFERRED]
  game-mode-plan.md → src/engine/coach.js
- `Kara in 3D (`public/models/kara.glb`)` --references--> `flexKara()`  [INFERRED]
  assets-src/README.md → src/screens/karaModel.js
- `map` --calls--> `highlights()`  [EXTRACTED]
  scripts/export-unity-demos.mjs → src/engine/rig3d.js
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `F26 Cardio and walking log` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (157 total, 72 thin omitted)

### Community 0 - "DemoStage"
Cohesion: 0.11
Nodes (9): DemoStage, Data, DemoFile, ExDemo, Frame, Hl, Joint, Seg (+1 more)

### Community 2 - "Ui"
Cohesion: 0.13
Nodes (7): Hud, Ui, Body, BodyBlack, Display, Sheet, IsOpen

### Community 3 - "Carabuff Gym App Plan"
Cohesion: 0.14
Nodes (17): Adaptation rules (plain rules, no AI), Advanced mode, Carabuff Gym App Plan, Core loop (reminder, check-in, adapt, earned skip, done), Exercise tags (muscle, stresses, level, place, equipment), Open decisions (plan), Phase 0: Validate, Phase 1: Solo MVP PWA (+9 more)

### Community 5 - "F4 Adaptive workout engine"
Cohesion: 0.24
Nodes (10): F19 Leaderboards by showing up, F3 Daily body check-in, F4 Adaptive workout engine, F6 Skipping is earned, Honor system (proof of going), Mission list, Success metrics, Dutch Commitment Lottery Cluster RCT (+2 more)

### Community 6 - "icons.jsx"
Cohesion: 0.23
Nodes (17): addFix(), clock(), GPS_ACTIVITIES, MAX_SPEED, metres(), newTrack(), paceText(), pauseTrack() (+9 more)

### Community 7 - "Carabuff Handoff"
Cohesion: 0.21
Nodes (8): Carabuff Project Instructions, F24 3D demo figure (three.js), Open decisions (none for v1), three.js (approved for F24 only), Carabuff Handoff, Design canvas, Shipframe, Carabuff UX Principles

### Community 8 - "KEY"
Cohesion: 0.22
Nodes (16): fx(), deletePhoto(), KEY(), loadPhoto(), savePhoto(), toJpeg(), Camera(), days() (+8 more)

### Community 9 - "Session"
Cohesion: 0.10
Nodes (14): Session, Exercise, ExerciseList, Library, All, Load, LiveSet, Prefill (+6 more)

### Community 10 - "Habit and Retention Research"
Cohesion: 0.50
Nodes (4): Fitbod Study: Median Dropout at 19 Weeks, Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study, Singh 2024: Habit Formation Median 59-66 Days

### Community 18 - "F27 Split checker (suggests, never blocks)"
Cohesion: 0.24
Nodes (7): Custom exercises, F12 Backup export and import, F21 AI coach (bring your own key), F25 Custom splits, flexible sets, load types, units, F27 Split checker (suggests, never blocks), F2 Weekly plan (split picker, fixed or rotation), Pelland/Robinson 2024: Volume Drives Muscle Growth

### Community 19 - "Gentle mode"
Cohesion: 0.12
Nodes (11): F11 Modes: gentle, quiet, advanced, F16 Family mode + gentle family app, F1 Onboarding and safety screener, F28 Make a plan for someone, F8 Kara mascot reactions, Gentle mode, Quiet mode, Phase 3: Family mode (+3 more)

### Community 20 - "Gamification"
Cohesion: 0.13
Nodes (14): Planned Stack (React + Vite PWA, IndexedDB), F10 Reminders via .ics calendar file, F14 Town that grows, Switching splits, Carabao mascot, Clucky inspiration (approach, not copy), Family quest (co-op), Gamification (+6 more)

### Community 21 - "Rules coach (progression, deload, sets-per-muscle, plate math)"
Cohesion: 0.20
Nodes (8): Approved additions P1-P11, Calisthenics ladders, F23 Training styles: Gym, Home basics, Calisthenics, F5 Workout session and lifting log, Home basics program, Rules coach (progression, deload, sets-per-muscle, plate math), Warm-up, auto ramp-up sets and cool-down, Robinson 2024: Proximity to Failure (0-3 RIR)

### Community 23 - "kara-icons.ps1"
Cohesion: 0.83
Nodes (3): B(), C(), Draw-Kara()

### Community 31 - "Carabuff Core Features v1 (FINAL)"
Cohesion: 0.14
Nodes (18): Bottom tab bar: Home, Plan, Check-in, Family, Activity, Carabuff Core Features v1 (FINAL), Everkinetic / wger images (CC BY-SA fallback), F15 Activity rings and streak cards, F17 Advanced analytics, F20 Gear tips, F22 Form checker (on-device), F26 Cardio and walking log (+10 more)

### Community 32 - "Xp.Badges"
Cohesion: 0.18
Nodes (5): Badge, TownBuilding, TownInfo, Xp, XpTests

### Community 33 - "F13 XP, levels and badges"
Cohesion: 0.29
Nodes (6): Build order for version 1, F13 XP, levels and badges, F18 First 90 days journey, Data model (Phase 1), XP table, Gamification Meta-analyses (Small Effect)

### Community 34 - "bpy"
Cohesion: 0.17
Nodes (3): apply(), reset(), turn()

### Community 35 - "icons3d.py"
Cohesion: 0.09
Nodes (68): alert(), badge(), bag(), ball(), bandage(), battery(), bell(), bench() (+60 more)

### Community 36 - "Js.Round"
Cohesion: 0.13
Nodes (9): FormRules, Measure, P2, RepTracker, Fix, Gps, Track, TrackStats (+1 more)

### Community 37 - "package.json"
Cohesion: 0.05
Nodes (63): dependencies, @capacitor/android@^8.6.2, @capacitor-community/background-geolocation@^1.3.2, @capacitor/core@^8.6.2, @capacitor/local-notifications@8.3.1, leaflet@^1.9.4, @mediapipe/tasks-vision@1.3.0, qrcode@1.5.4 (+55 more)

### Community 38 - "kara_hy.py"
Cohesion: 0.16
Nodes (5): flat(), rgb(), srgb(), ss(), tankm()

### Community 39 - "todayISO"
Cohesion: 0.15
Nodes (27): ACTIVITIES, activityOrder(), fromDist(), KM_PER_MI, pace(), toDist(), weeklyAerobic(), WHO (+19 more)

### Community 40 - "kara_body.py"
Cohesion: 0.24
Nodes (8): blob(), finish(), fuse(), sph(), srgb(), torus(), toy(), tube()

### Community 42 - "TownScreen.jsx"
Cohesion: 0.13
Nodes (21): addDays(), FULL, GROUPS, muscleSizes(), sizeOf(), weakestGroup(), window4w(), DECOR_SHOP (+13 more)

### Community 43 - "build_kara_body.py"
Cohesion: 0.36
Nodes (7): arm(), blob(), hx(), mat(), meta(), to_mesh(), tube()

### Community 44 - "kara_head.py"
Cohesion: 0.38
Nodes (4): horn(), mat(), smooth(), srgb()

### Community 45 - "Ui.Sub"
Cohesion: 0.16
Nodes (4): Flow, FlexPose, AnyYes, IsOpen

### Community 46 - "Flow.SettingsScreen"
Cohesion: 0.10
Nodes (9): LevelInfo, Flow, KaraData, MissionDef, MissionList, Store, Db, Onboarded (+1 more)

### Community 47 - "f25.test.js"
Cohesion: 0.06
Nodes (66): 5. Your avatar (the gym-simulator part), files, out, ANY, BY_ID, ex(), EXERCISES, HOME (+58 more)

### Community 48 - "Db"
Cohesion: 0.11
Nodes (14): AchievementDef, AchievementRow, Achievements, Chest, DateEntry, Db, Friend, GameState (+6 more)

### Community 49 - "Library.Get"
Cohesion: 0.16
Nodes (8): Plan, Change, MySplits, Split, PlanRules, Avatar, MuscleSize, DayItem

### Community 51 - "Test"
Cohesion: 0.10
Nodes (9): Adapt, AdaptedWorkout, WorkoutRow, NextTargetResult, Checkin, Active, EngineTests, Lower (+1 more)

### Community 52 - "Carabuff.Engine"
Cohesion: 0.15
Nodes (3): Carabuff.Engine, BlockInfo, WeekTip

### Community 53 - "Flow.SessionScreen"
Cohesion: 0.11
Nodes (5): Toaster, ToastKind, Info, Success, Warn

### Community 54 - "avatars3d.py"
Cohesion: 0.47
Nodes (3): capsule(), done(), sphere()

### Community 55 - "Gear.For"
Cohesion: 0.12
Nodes (5): Gear, WeekTips, IcsTests, TestLib, TipsTests

### Community 56 - "export-unity-demos.mjs"
Cohesion: 0.10
Nodes (16): all, JOINTS, map, r(), v3(), DEMO, P, PATTERNS (+8 more)

### Community 58 - "ExerciseDetail.jsx"
Cohesion: 0.15
Nodes (26): exerciseLog(), liveTotals(), METRICS, metricSeries(), previousSets(), records(), S, val (+18 more)

### Community 59 - "icon_dumbbell.py"
Cohesion: 0.47
Nodes (4): cyl(), outlined(), srgb(), toy()

### Community 60 - "Coach.NextTarget"
Cohesion: 0.15
Nodes (6): CardioRules, Coach, MuscleSets, Untrained, Cardio, Js

### Community 61 - "com.unity.modules.terrain"
Cohesion: 0.18
Nodes (11): dependencies, depth, source, version, dependencies, depth, source, version (+3 more)

### Community 62 - "Library.Get"
Cohesion: 0.18
Nodes (8): Profile, Ics, PlanBuilder, Day, SplitDef, Splits, AllLadders, GentleDay

### Community 63 - "Icon"
Cohesion: 0.07
Nodes (45): karaSay(), karaStats(), LINES, MOOD_FOR, pick(), AGES, draftFor(), parsePlanFile() (+37 more)

### Community 64 - "rig3d.js"
Cohesion: 0.24
Nodes (12): three, patterns, frame3d(), MUSCLE_PARTS, PART_MUSCLES, PART_NAMES, partInfo(), PARTS (+4 more)

### Community 65 - "Streak.Of"
Cohesion: 0.11
Nodes (8): Dates, DayStatus, Milestone, RingInfo, Streak, StreakInfo, Reminders, StreakTests

### Community 68 - "ui.jsx"
Cohesion: 0.06
Nodes (75): react, route(), pickMissions(), board(), dec(), enc(), myCode(), parseCode() (+67 more)

### Community 69 - "packages-lock.json"
Cohesion: 0.12
Nodes (17): dependencies, depth, source, version, dependencies, depth, source, version (+9 more)

### Community 71 - "com.unity.test-framework@1.4.6"
Cohesion: 0.09
Nodes (23): dependencies, depth, source, version, dependencies, depth, source, url (+15 more)

### Community 72 - "Res"
Cohesion: 0.21
Nodes (8): Bank, Res, Coins, Energy, Gems, Iron, LoggedSet, WorkoutRewards

### Community 73 - "com.unity.modules.ui"
Cohesion: 0.11
Nodes (18): dependencies, depth, source, version, dependencies, depth, source, version (+10 more)

### Community 74 - "com.unity.modules.jsonserialize@1.0.0"
Cohesion: 0.06
Nodes (32): dependencies, depth, source, version, dependencies, depth, source, version (+24 more)

### Community 75 - "com.unity.modules.androidjni@1.0.0"
Cohesion: 0.17
Nodes (12): dependencies, depth, source, url, version, dependencies, depth, source (+4 more)

### Community 76 - "com.unity.modules.physics@1.0.0"
Cohesion: 0.12
Nodes (16): dependencies, depth, source, version, dependencies, depth, source, version (+8 more)

### Community 77 - "com.unity.modules.imageconversion"
Cohesion: 0.12
Nodes (16): dependencies, depth, source, version, dependencies, depth, source, version (+8 more)

### Community 78 - "com.unity.dt.app-ui@1.3.6"
Cohesion: 0.11
Nodes (18): dependencies, depth, source, url, version, dependencies, depth, source (+10 more)

### Community 79 - "manifest.json"
Cohesion: 0.15
Nodes (12): com.unity.modules.adaptiveperformance@1.0.0, com.unity.modules.ai@1.0.0, com.unity.modules.androidjni@1.0.0, com.unity.modules.animation@1.0.0, com.unity.modules.director@1.0.0, com.unity.modules.physics@1.0.0, com.unity.modules.androidjni, com.unity.modules.animation (+4 more)

### Community 80 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, com.unity.ai.inference@2.6.1, com.unity.ide.rider@3.1.0, com.unity.modules.cloth@1.0.0, com.unity.modules.physics2d@1.0.0, com.unity.modules.screencapture@1.0.0, com.unity.modules.uielements@1.0.0, com.unity.modules.physics2d (+5 more)

### Community 81 - "com.unity.modules.unitywebrequest@1.0.0"
Cohesion: 0.08
Nodes (29): dependencies, depth, source, version, dependencies, depth, source, version (+21 more)

### Community 82 - "Carabuff: Game Plan (v2 direction)"
Cohesion: 0.17
Nodes (11): 10. Migrating the whole app into Unity (owner, 2026-12-09), 1. The idea in one line, 2. The core loop, 3. Resources, 4. First buildings, 5. Art and identity, 6. Tech, 7. Phases (+3 more)

### Community 83 - "com.unity.modules.animation"
Cohesion: 0.12
Nodes (17): dependencies, depth, source, version, dependencies, depth, source, version (+9 more)

### Community 84 - "rig.js"
Cohesion: 0.29
Nodes (9): add(), dir(), dist(), ik(), L, lerp(), rad(), resolve() (+1 more)

### Community 85 - "Demo.jsx"
Cohesion: 0.11
Nodes (32): demoFor(), highlights(), AREA, D, F, Icon(), ICON3D, ICON_NAMES (+24 more)

### Community 86 - "gym_equipment.py"
Cohesion: 0.50
Nodes (8): bevel(), box(), cyl(), desk(), mat(), rack(), root(), srgb()

### Community 87 - "com.unity.modules.imgui@1.0.0"
Cohesion: 0.15
Nodes (13): dependencies, depth, source, version, dependencies, depth, source, version (+5 more)

### Community 88 - "com.unity.ide.rider"
Cohesion: 0.33
Nodes (6): dependencies, depth, source, url, version, com.unity.ide.rider

### Community 89 - "kara_head_lp.py"
Cohesion: 0.32
Nodes (4): loft(), mat(), srgb(), tube()

### Community 90 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, depth, source, version, dependencies, depth, source, version (+13 more)

### Community 91 - "Carabuff Game Mode: plan (draft for approval)"
Cohesion: 0.13
Nodes (14): 10. Tech, 11. Decisions and open questions, 12. Build phases (after approval), 13. Risks, 1. The idea in one line, 2. Pillars, 3. Core loop (every day), 4. Resources (two, both from the log) (+6 more)

### Community 92 - "splitcheck.js"
Cohesion: 0.21
Nodes (15): ADD, ADD_HOME, cap(), checkSplit(), clone(), daySets(), liftDays(), order() (+7 more)

### Community 93 - "com.unity.modules.wind"
Cohesion: 0.40
Nodes (5): dependencies, depth, source, version, com.unity.modules.wind

### Community 94 - "Town3D.jsx"
Cohesion: 0.14
Nodes (22): 3D game icons (`public/icons3d/`), Asset sources, Kara in 3D (`public/models/kara.glb`), pickQuality(), BASE, BASE_START, baseStart(), layout() (+14 more)

### Community 96 - "Coach.jsx"
Cohesion: 0.33
Nodes (11): AI_MODEL, applyChanges(), askCoach(), cleanChanges(), coachPrompt(), describe(), localDraft(), [a, b, c] (+3 more)

### Community 100 - "com.unity.nuget.mono-cecil@1.11.6"
Cohesion: 0.29
Nodes (7): dependencies, depth, source, url, version, com.unity.nuget.mono-cecil@1.11.6, com.unity.nuget.mono-cecil

### Community 102 - "com.yasirkula.nativeshare"
Cohesion: 0.33
Nodes (6): dependencies, depth, hash, source, version, com.yasirkula.nativeshare

### Community 106 - "game.slnx"
Cohesion: 0.40
Nodes (4): Assembly-CSharp, Assembly-CSharp-Editor, Carabuff.Engine, Carabuff.Engine.Tests

### Community 107 - "Kind"
Cohesion: 0.40
Nodes (5): Kind, Ghost, Primary, Reward, Soft

### Community 118 - "FamilyClient"
Cohesion: 0.18
Nodes (4): FamilyClient, Base, Configured, JExt

### Community 125 - "achievements.js"
Cohesion: 0.24
Nodes (9): achievementCoins(), ACHIEVEMENTS, claimable(), GROUPS, progress(), sessions, Achievements(), ICON (+1 more)

### Community 126 - "LoggedExercise"
Cohesion: 0.14
Nodes (9): LoggedExercise, SetLog, Target, Point, Stats, Past, ProgressTests, B (+1 more)

### Community 128 - "SaveData"
Cohesion: 0.33
Nodes (6): Placed, SaveData, Level, PathOf, Streak, XpInLevel

### Community 133 - "com.unity.burst@1.8.17"
Cohesion: 0.11
Nodes (19): dependencies, depth, source, url, version, dependencies, depth, source (+11 more)

### Community 136 - "com.unity.modules.umbra"
Cohesion: 0.40
Nodes (5): dependencies, depth, source, version, com.unity.modules.umbra

### Community 140 - "App.jsx"
Cohesion: 0.07
Nodes (69): @capacitor/core, App(), sessionItem(), baseSize(), buildHours(), COIN, cost(), earned() (+61 more)

### Community 153 - "Town"
Cohesion: 0.18
Nodes (3): Bob, Town, Now

## Knowledge Gaps
- **62 isolated node(s):** `Primary`, `Soft`, `Reward`, `Ghost`, `IsOpen` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 561 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **72 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Flow` connect `Ui.Sub` to `DemoStage`, `Streak.Of`, `Ui.Sub`, `Ui`, `unityengine`, `Js.Round`, `Flow.CameraScreen`, `Flow.SettingsScreen`, `Library.Get`, `Test`, `Carabuff.Engine`, `Flow.SessionScreen`, `FamilyClient`, `Flow.ShowFlex`, `Flow.ForSomeoneDraft`, `Ui.MakeDocument`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **What connects `Primary`, `Soft`, `Reward` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DemoStage` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._
- **Why does `DemoStage` connect `DemoStage` to `DemoStage.PlaceProps`, `Ui`, `DemoStage.BuildProps`, `unityengine`, `Ui.Sub`, `Flow.CameraScreen`, `Ui.Sub`, `Library.Get`, `Town`, `Flow.ShowFlex`, `DemoStage.BuildKara`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `Laws of UX (30 laws)` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `react` connect `ui.jsx` to `Coach.jsx`, `rig3d.js`, `package.json`, `icons.jsx`, `todayISO`, `KEY`, `TownScreen.jsx`, `App.jsx`, `f25.test.js`, `Demo.jsx`, `ExerciseDetail.jsx`, `achievements.js`, `Town3D.jsx`, `Icon`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `Ui` be split into smaller, more focused modules?**
  _Cohesion score 0.13188142770719904 - nodes in this community are weakly interconnected._