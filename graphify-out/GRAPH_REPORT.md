# Graph Report - carabuff  (2026-12-16)

## Corpus Check
- 268 files · ~274,623 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 306 file(s) not represented in the graph (top: .meta 211, .blend 25, .asset 23)
- WARNING: 306 of 1455 files seen (21%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 2697 nodes · 8357 edges · 165 communities (104 shown, 61 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1123 edges (avg confidence: 0.85)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `07587cbd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Dates.Today
- Laws of UX (30 laws)
- VisualElement
- Carabuff Gym App Plan
- f25.test.js
- F4 Adaptive workout engine
- plan.js
- Carabuff Handoff
- Safety.NeedsGentle
- Demo3D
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
- Db
- F13 XP, levels and badges
- bpy
- icons3d.py
- Town
- Family.jsx
- kara_hy.py
- Carabuff Game Mode: plan (draft for approval)
- kara_body.py
- 4. Every screen and its layout (top to bottom)
- build_kara_body.py
- kara_head.py
- Kara2D
- Js.Round
- ExerciseDetail.jsx
- Test
- Library.Get
- kara_lat_fix.py
- Demo.jsx
- Carabuff.Engine
- Exercise
- Coach.jsx
- Gear.For
- Flow
- FamilyClient
- Flow.GpsScreen
- icon_dumbbell.py
- Flow.SessionScreen
- com.unity.modules.terrain
- Streak.Of
- Icon
- App.jsx
- Settings.jsx
- rig.js
- math
- ui.jsx
- packages-lock.json
- kara_faces.py
- com.unity.test-framework@1.4.6
- Family.jsx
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
- kara_build.py
- List
- gym_equipment.py
- com.unity.modules.imgui@1.0.0
- com.unity.ide.rider
- kara_head_lp.py
- dependencies
- fx
- com.unity.modules.wind
- math
- IsExternalInit.cs
- icons.js
- Screener
- Carabuff
- Profile
- com.unity.nuget.mono-cecil@1.11.6
- com.yasirkula.nativeshare
- achievements.js
- com.unity.modules.imgui@1.0.0
- com.unity.modules.jsonserialize@1.0.0
- export-unity-demos.mjs
- Kind
- rig3d.js
- com.unity.modules.tetgen@1.0.0
- com.unity.modules.tilemap@1.0.0
- com.unity.modules.ui@1.0.0
- com.unity.modules.unityanalytics@1.0.0
- com.unity.modules.unitywebrequest@1.0.0
- com.unity.modules.unitywebrequestassetbundle@1.0.0
- com.unity.modules.unitywebrequestaudio@1.0.0
- com.unity.modules.unitywebrequesttexture@1.0.0
- com.unity.modules.unitywebrequestwww@1.0.0
- P2
- com.unity.modules.vehicles@1.0.0
- com.unity.modules.video@1.0.0
- com.unity.modules.wind@1.0.0
- com.unity.modules.xr@1.0.0
- game/README.md
- FormCheck.jsx
- Ladder.DayFrom
- Family.CoopBoard
- math
- PoseRunner
- com.unity.mobile.notifications@2.4.0
- Gps.Stats
- com.unity.modules.accessibility@1.0.0
- com.unity.modules.assetbundle@1.0.0
- com.unity.burst@1.8.17
- com.unity.modules.imageconversion@1.0.0
- com.unity.modules.umbra
- com.unity.modules.physicscore2d@1.0.0
- com.unity.modules.timelinefoundation@1.0.0
- com.unity.modules.vectorgraphics@1.0.0
- com.unity.ide.visualstudio@2.0.26
- com.unity.modules.audio@1.0.0
- com.yasirkula.nativeshare@https://github.com/yasirkula/UnityNat...
- com.unity.modules.particlesystem@1.0.0
- com.unity.modules.terrain@1.0.0
- com.unity.modules.terrainphysics@1.0.0
- com.unity.modules.umbra@1.0.0
- com.unity.nuget.newtonsoft-json@3.2.1
- Splits.cs
- Ex
- Btn
- kara_retarget.py
- Xp.PrEvents
- iso_sprite.py
- BuildApk.cs
- Asset sources
- game.slnx
- KaraVoice.Say
- Kara 3D exercise animations
- avatars3d.py
- VisualElement
- townLayout.js
- kara_lookdev.py
- Quests.Daily

## God Nodes (most connected - your core abstractions)
1. `Flow` - 190 edges
2. `Ui` - 82 edges
3. `Db` - 72 edges
4. `App()` - 67 edges
5. `Carabuff.Engine` - 58 edges
6. `Btn()` - 55 edges
7. `Kara2D` - 48 edges
8. `EngineTests` - 44 edges
9. `TopBar()` - 44 edges
10. `Session` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Port next (priority)` --references--> `Db`  [INFERRED]
  parity-audit.md → game/Assets/Scripts/Engine/Db.cs
- `5. Your avatar (the gym-simulator part)` --references--> `weeklySets()`  [INFERRED]
  game-mode-plan.md → src/engine/coach.js
- `Kara in 3D (`public/models/kara.glb`)` --references--> `flexKara()`  [INFERRED]
  assets-src/README.md → src/screens/karaModel.js
- `Feature-parity audit: PWA (reference) vs Unity — 2026-12-11` --references--> `Profile`  [INFERRED]
  parity-audit.md → game/Assets/Scripts/Engine/Db.cs
- `Feature-parity audit: PWA (reference) vs Unity — 2026-12-11` --references--> `WeekTips`  [INFERRED]
  parity-audit.md → game/Assets/Scripts/Engine/WeekTips.cs

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (165 total, 61 thin omitted)

### Community 0 - "Dates.Today"
Cohesion: 0.12
Nodes (3): Dates, LevelInfo, Reminders

### Community 2 - "VisualElement"
Cohesion: 0.13
Nodes (4): Ui, Body, BodyBlack, Display

### Community 3 - "Carabuff Gym App Plan"
Cohesion: 0.14
Nodes (17): Adaptation rules (plain rules, no AI), Advanced mode, Carabuff Gym App Plan, Core loop (reminder, check-in, adapt, earned skip, done), Exercise tags (muscle, stresses, level, place, equipment), Open decisions (plan), Phase 0: Validate, Phase 1: Solo MVP PWA (+9 more)

### Community 4 - "f25.test.js"
Cohesion: 0.10
Nodes (41): sessionItem(), ANY, BY_ID, ex(), HOME, JOINTS, registerCustom(), variants() (+33 more)

### Community 5 - "F4 Adaptive workout engine"
Cohesion: 0.24
Nodes (10): F19 Leaderboards by showing up, F3 Daily body check-in, F4 Adaptive workout engine, F6 Skipping is earned, Honor system (proof of going), Mission list, Success metrics, Dutch Commitment Lottery Cluster RCT (+2 more)

### Community 6 - "plan.js"
Cohesion: 0.09
Nodes (25): files, out, EXERCISES, LADDERS, pushLadder, MISSIONS, DAYS, GENTLE_DAY (+17 more)

### Community 7 - "Carabuff Handoff"
Cohesion: 0.21
Nodes (8): Carabuff Project Instructions, F24 3D demo figure (three.js), Open decisions (none for v1), three.js (approved for F24 only), Carabuff Handoff, Design canvas, Shipframe, Carabuff UX Principles

### Community 8 - "Safety.NeedsGentle"
Cohesion: 0.31
Nodes (3): Safety, AnyYes, BackupTests

### Community 9 - "Demo3D"
Cohesion: 0.13
Nodes (5): Demo3D, Lime, Plate, Steel, Texture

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

### Community 32 - "Db"
Cohesion: 0.08
Nodes (17): AchievementDef, AchievementRow, Achievements, BadgeEntry, DateEntry, Db, GameState, GymPiece (+9 more)

### Community 33 - "F13 XP, levels and badges"
Cohesion: 0.29
Nodes (6): Build order for version 1, F13 XP, levels and badges, F18 First 90 days journey, Data model (Phase 1), XP table, Gamification Meta-analyses (Small Effect)

### Community 34 - "bpy"
Cohesion: 0.08
Nodes (7): clay(), srgb(), mat(), srgb(), apply(), reset(), turn()

### Community 35 - "icons3d.py"
Cohesion: 0.09
Nodes (68): alert(), badge(), bag(), ball(), bandage(), battery(), bell(), bench() (+60 more)

### Community 36 - "Town"
Cohesion: 0.11
Nodes (4): Town, Db, Hud, Now

### Community 37 - "Family.jsx"
Cohesion: 0.05
Nodes (54): dependencies, @capacitor/android@^9.0.0, @capacitor/core@^9.0.0, @capacitor/local-notifications@^9.0.0, leaflet@^1.9.4, @mediapipe/tasks-vision@1.3.0, qrcode@1.5.4, react@^19.3.1 (+46 more)

### Community 38 - "kara_hy.py"
Cohesion: 0.18
Nodes (5): flat(), rgb(), srgb(), ss(), tankm()

### Community 39 - "Carabuff Game Mode: plan (draft for approval)"
Cohesion: 0.12
Nodes (15): 10. Tech, 11. Decisions and open questions, 12. Build phases (after approval), 13. Risks, 1. The idea in one line, 2. Pillars, 3. Core loop (every day), 4. Resources (two, both from the log) (+7 more)

### Community 40 - "kara_body.py"
Cohesion: 0.24
Nodes (8): blob(), finish(), fuse(), sph(), srgb(), torus(), toy(), tube()

### Community 42 - "4. Every screen and its layout (top to bottom)"
Cohesion: 0.05
Nodes (36): 1. What Carabuff is, 2. Look and feel (theme), 3. Navigation, 4.10 Take a break, 4.11 Plan: Your week, 4.12 My splits and split builder, 4.13 Coach (Kara's built-in rules coach), 4.14 Plan for someone (family) (+28 more)

### Community 43 - "build_kara_body.py"
Cohesion: 0.36
Nodes (7): arm(), blob(), hx(), mat(), meta(), to_mesh(), tube()

### Community 44 - "kara_head.py"
Cohesion: 0.38
Nodes (4): horn(), mat(), smooth(), srgb()

### Community 45 - "Kara2D"
Cohesion: 0.13
Nodes (8): Kara2D, Data, File, HasHelpers, Hl, Pat, Prop, Valid

### Community 46 - "Js.Round"
Cohesion: 0.17
Nodes (5): CardioRules, Coach, Untrained, Cardio, Js

### Community 47 - "ExerciseDetail.jsx"
Cohesion: 0.15
Nodes (26): exerciseLog(), METRICS, metricSeries(), previousSets(), records(), S, val, addDays() (+18 more)

### Community 48 - "Test"
Cohesion: 0.11
Nodes (9): Adapt, AdaptedWorkout, WorkoutRow, NextTargetResult, Checkin, Active, EngineTests, Lower (+1 more)

### Community 49 - "Library.Get"
Cohesion: 0.11
Nodes (16): Plan, Change, MySplits, Split, PlanRules, Finding, SplitCheck, Day (+8 more)

### Community 50 - "kara_lat_fix.py"
Cohesion: 0.33
Nodes (5): seg_d(), ss(), taper(), wts(), P()

### Community 51 - "Demo.jsx"
Cohesion: 0.20
Nodes (17): demoFor(), ICON_NAMES, Body(), COL, Demo(), Demo3D, ease(), Figure() (+9 more)

### Community 52 - "Carabuff.Engine"
Cohesion: 0.12
Nodes (4): Carabuff.Engine, GearItem, BlockInfo, WeekTip

### Community 53 - "Exercise"
Cohesion: 0.12
Nodes (8): CustomExercise, Exercise, ExerciseList, Library, All, Load, IcsTests, TestLib

### Community 54 - "Coach.jsx"
Cohesion: 0.23
Nodes (15): route(), AI_MODEL, applyChanges(), askCoach(), cleanChanges(), coachPrompt(), describe(), localDraft() (+7 more)

### Community 55 - "Gear.For"
Cohesion: 0.20
Nodes (3): Gear, WeekTips, TipsTests

### Community 56 - "Flow"
Cohesion: 0.05
Nodes (9): Flow, DistUnit, FlexList, FlexPose, PhotoDir, IsOpen, Screener, MissionDef (+1 more)

### Community 57 - "FamilyClient"
Cohesion: 0.18
Nodes (4): FamilyClient, Base, Configured, JExt

### Community 59 - "icon_dumbbell.py"
Cohesion: 0.47
Nodes (4): cyl(), outlined(), srgb(), toy()

### Community 60 - "Flow.SessionScreen"
Cohesion: 0.09
Nodes (4): ToastKind, Info, Success, Warn

### Community 61 - "com.unity.modules.terrain"
Cohesion: 0.18
Nodes (11): dependencies, depth, source, version, dependencies, depth, source, version (+3 more)

### Community 62 - "Streak.Of"
Cohesion: 0.15
Nodes (7): Mission, DayStatus, Milestone, RingInfo, Streak, StreakInfo, StreakTests

### Community 63 - "Icon"
Cohesion: 0.11
Nodes (44): App(), CALI_LADDERS, HOME_LADDERS, ACTIVITIES, activityOrder(), fromDist(), pace(), toDist() (+36 more)

### Community 64 - "App.jsx"
Cohesion: 0.06
Nodes (73): achievementCoins(), addDays(), FULL, GROUPS, muscleSizes(), sizeOf(), weakestGroup(), window4w() (+65 more)

### Community 65 - "Settings.jsx"
Cohesion: 0.08
Nodes (36): karaSay(), karaStats(), LINES, MOOD_FOR, pick(), parsePlanFile(), weekTips(), WORKS (+28 more)

### Community 66 - "rig.js"
Cohesion: 0.29
Nodes (9): add(), dir(), dist(), ik(), L, lerp(), rad(), resolve() (+1 more)

### Community 67 - "math"
Cohesion: 0.15
Nodes (15): add(), ball(), battery(), box(), cone(), cyl(), done(), gearpts() (+7 more)

### Community 68 - "ui.jsx"
Cohesion: 0.06
Nodes (65): PWA features not in the F/G list and missing in Unity, @capacitor/core, react, pickMissions(), audio(), BUZZ, fx(), listeners (+57 more)

### Community 69 - "packages-lock.json"
Cohesion: 0.12
Nodes (17): dependencies, depth, source, version, dependencies, depth, source, version (+9 more)

### Community 71 - "com.unity.test-framework@1.4.6"
Cohesion: 0.09
Nodes (23): dependencies, depth, source, version, dependencies, depth, source, url (+15 more)

### Community 72 - "Family.jsx"
Cohesion: 0.29
Nodes (17): cleanCode(), coopBoard(), FACES, fresh(), newCode(), quest(), cheer(), client() (+9 more)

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

### Community 84 - "kara_build.py"
Cohesion: 0.22
Nodes (3): mat(), srgb(), band()

### Community 85 - "List"
Cohesion: 0.09
Nodes (18): MuscleSets, CsvImport, Result, LoggedExercise, Session, SetLog, Target, LiveSet (+10 more)

### Community 86 - "gym_equipment.py"
Cohesion: 0.29
Nodes (20): bench(), bevel(), bike(), box(), cable(), cyl(), desk(), dumbbells() (+12 more)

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

### Community 92 - "fx"
Cohesion: 0.16
Nodes (18): FLEX_POSES, RESHOOT_DAYS, STAND, deletePhoto(), KEY(), loadPhoto(), savePhoto(), toJpeg() (+10 more)

### Community 93 - "com.unity.modules.wind"
Cohesion: 0.40
Nodes (5): dependencies, depth, source, version, com.unity.modules.wind

### Community 94 - "math"
Cohesion: 0.13
Nodes (14): key(), ang_of(), at(), unwrap(), zr(), band(), ell(), mouth_z() (+6 more)

### Community 96 - "icons.js"
Cohesion: 0.13
Nodes (13): battery(), bolt(), GROUPS, ICONS, MOODS, C, kit(), makeIcon() (+5 more)

### Community 98 - "Carabuff"
Cohesion: 0.50
Nodes (3): Build, Carabuff, Docs

### Community 99 - "Profile"
Cohesion: 0.26
Nodes (5): Profile, LegacyCheers, LegacyRemindAt, Ics, PlanBuilder

### Community 100 - "com.unity.nuget.mono-cecil@1.11.6"
Cohesion: 0.29
Nodes (7): dependencies, depth, source, url, version, com.unity.nuget.mono-cecil@1.11.6, com.unity.nuget.mono-cecil

### Community 102 - "com.yasirkula.nativeshare"
Cohesion: 0.33
Nodes (6): dependencies, depth, hash, source, version, com.yasirkula.nativeshare

### Community 103 - "achievements.js"
Cohesion: 0.26
Nodes (8): ACHIEVEMENTS, claimable(), GROUPS, progress(), sessions, Achievements(), ICON, Tiers()

### Community 106 - "export-unity-demos.mjs"
Cohesion: 0.15
Nodes (14): all, J, map, patterns, r(), DEMO, P, PATTERNS (+6 more)

### Community 107 - "Kind"
Cohesion: 0.40
Nodes (5): Kind, Ghost, Primary, Reward, Soft

### Community 108 - "rig3d.js"
Cohesion: 0.28
Nodes (11): frame3d(), MUSCLE_PARTS, PART_MUSCLES, PART_NAMES, partInfo(), PARTS, pickQuality(), to3() (+3 more)

### Community 118 - "P2"
Cohesion: 0.23
Nodes (4): FormRules, Measure, P2, RepTracker

### Community 124 - "FormCheck.jsx"
Cohesion: 0.32
Nodes (7): angle(), L, measure(), mid(), newTracker(), step(), FormCheck()

### Community 125 - "Ladder.DayFrom"
Cohesion: 0.43
Nodes (3): Ladder, LadderDef, LadderProgress

### Community 126 - "Family.CoopBoard"
Cohesion: 0.24
Nodes (4): Family, Member, Shop, ShopFamilyTests

### Community 127 - "math"
Cohesion: 0.17
Nodes (7): lin(), rgb(), curve(), ellipse(), face_image(), paint(), polyline()

### Community 130 - "Gps.Stats"
Cohesion: 0.28
Nodes (5): Fix, Gps, Track, TrackStats, CardioFormTests

### Community 133 - "com.unity.burst@1.8.17"
Cohesion: 0.11
Nodes (19): dependencies, depth, source, url, version, dependencies, depth, source (+11 more)

### Community 136 - "com.unity.modules.umbra"
Cohesion: 0.40
Nodes (5): dependencies, depth, source, version, com.unity.modules.umbra

### Community 151 - "Btn"
Cohesion: 0.09
Nodes (45): AGES, draftFor(), PLAN_FILE, planFile(), SLOTS, ADD, ADD_HOME, cap() (+37 more)

### Community 152 - "kara_retarget.py"
Cohesion: 0.24
Nodes (3): guess(), norm(), side()

### Community 153 - "Xp.PrEvents"
Cohesion: 0.12
Nodes (7): Friend, Leaders, Badge, TownBuilding, TownInfo, Xp, XpTests

### Community 156 - "iso_sprite.py"
Cohesion: 0.70
Nodes (4): slab(), srgb(), toon(), toon_hex()

### Community 165 - "Asset sources"
Cohesion: 0.50
Nodes (3): 3D game icons (`public/icons3d/`), Asset sources, Kara in 3D (`public/models/kara.glb`)

### Community 166 - "game.slnx"
Cohesion: 0.40
Nodes (4): Assembly-CSharp, Assembly-CSharp-Editor, Carabuff.Engine, Carabuff.Engine.Tests

### Community 168 - "KaraVoice.Say"
Cohesion: 0.19
Nodes (4): Fx, KaraVoice, InitListener, ReduceMotion

### Community 169 - "Kara 3D exercise animations"
Cohesion: 0.29
Nodes (6): Add a new exercise animation, Files, How the retarget works (if a clip looks wrong), Kara 3D exercise animations, Mesh and weights, Not done yet

### Community 170 - "avatars3d.py"
Cohesion: 0.47
Nodes (3): capsule(), done(), sphere()

### Community 171 - "VisualElement"
Cohesion: 0.13
Nodes (4): Hud, Sheet, IsOpen, Toaster

### Community 172 - "townLayout.js"
Cohesion: 0.16
Nodes (21): three, BASE, BASE_START, baseStart(), canPlace(), isPath(), layout(), MAP (+13 more)

### Community 175 - "Quests.Daily"
Cohesion: 0.27
Nodes (5): Chest, Quest, Quests, Feature-parity audit: PWA (reference) vs Unity — 2026-12-11, Port next (priority)

## Knowledge Gaps
- **62 isolated node(s):** `Texture`, `LegacyRemindAt`, `LegacyCheers`, `All`, `AllLadders` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 650 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **61 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Feature-parity audit: PWA (reference) vs Unity — 2026-12-11` connect `Quests.Daily` to `Profile`, `ui.jsx`, `Test`, `List`, `Gear.For`, `Family.CoopBoard`, `Streak.Of`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **What connects `Texture`, `LegacyRemindAt`, `LegacyCheers` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Dates.Today` be split into smaller, more focused modules?**
  _Cohesion score 0.12280701754385964 - nodes in this community are weakly interconnected._
- **Why does `PWA features not in the F/G list and missing in Unity` connect `ui.jsx` to `Btn`, `Quests.Daily`?**
  _High betweenness centrality (0.186) - this node is a cross-community bridge._
- **Should `Laws of UX (30 laws)` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `fx()` connect `ui.jsx` to `App.jsx`, `f25.test.js`, `Family.jsx`, `Coach.jsx`, `Btn`, `fx`, `Icon`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Should `VisualElement` be split into smaller, more focused modules?**
  _Cohesion score 0.12745098039215685 - nodes in this community are weakly interconnected._