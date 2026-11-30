# Graph Report - carabuff  (2026-11-28)

## Corpus Check
- 102 files · ~88,614 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: .xml 10, (none) 3, .properties 2)

## Summary
- 706 nodes · 1978 edges · 45 communities (28 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.86)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `104f2e63`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- f25.test.js
- Laws of UX (30 laws)
- App.jsx
- Carabuff Gym App Plan
- ui.jsx
- F4 Adaptive workout engine
- Settings.jsx
- Carabuff Handoff
- SplitBuilder.jsx
- Exercise Library and Research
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
- Demo.jsx
- F13 XP, levels and badges
- f25.test.js
- build_kara_body.py
- Carabuff Game Mode: plan (draft for approval)
- Town3D.jsx
- library.test.js
- BY_ID
- rig.js
- exercises.js
- demos.js
- engine.test.js

## God Nodes (most connected - your core abstractions)
1. `App()` - 58 edges
2. `Btn()` - 43 edges
3. `Carabuff Core Features v1 (FINAL)` - 40 edges
4. `Icon()` - 34 edges
5. `route()` - 28 edges
6. `TopBar()` - 26 edges
7. `react` - 26 edges
8. `toast()` - 24 edges
9. `BY_ID` - 24 edges
10. `fx()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `5. Your avatar (the gym-simulator part)` --references--> `weeklySets()`  [INFERRED]
  game-mode-plan.md → src/engine/coach.js
- `Kara in 3D (`public/models/kara.glb`)` --references--> `flexKara()`  [INFERRED]
  assets-src/README.md → src/screens/karaModel.js
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `F26 Cardio and walking log` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md
- `Exercise tags (muscle, stresses, level, place, equipment)` --shares_data_with--> `F9 Exercise library (~40)`  [INFERRED]
  gym-app-plan.md → core-features.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (45 total, 17 thin omitted)

### Community 0 - "f25.test.js"
Cohesion: 0.17
Nodes (25): sessionItem(), gearTip(), PRESS, SEE_PRO, withPro(), BW, fromUnit(), incrementKg() (+17 more)

### Community 2 - "App.jsx"
Cohesion: 0.06
Nodes (70): App(), addDays(), FULL, GROUPS, muscleSizes(), sizeOf(), weakestGroup(), window4w() (+62 more)

### Community 3 - "Carabuff Gym App Plan"
Cohesion: 0.14
Nodes (17): Adaptation rules (plain rules, no AI), Advanced mode, Carabuff Gym App Plan, Core loop (reminder, check-in, adapt, earned skip, done), Exercise tags (muscle, stresses, level, place, equipment), Open decisions (plan), Phase 0: Validate, Phase 1: Solo MVP PWA (+9 more)

### Community 4 - "ui.jsx"
Cohesion: 0.06
Nodes (77): react, route(), audio(), BUZZ, fx(), listeners, onReveal(), onToast() (+69 more)

### Community 5 - "F4 Adaptive workout engine"
Cohesion: 0.24
Nodes (10): F19 Leaderboards by showing up, F3 Daily body check-in, F4 Adaptive workout engine, F6 Skipping is earned, Honor system (proof of going), Mission list, Success metrics, Dutch Commitment Lottery Cluster RCT (+2 more)

### Community 6 - "Settings.jsx"
Cohesion: 0.11
Nodes (37): karaSay(), karaStats(), LINES, MOOD_FOR, pick(), AGES, draftFor(), parsePlanFile() (+29 more)

### Community 7 - "Carabuff Handoff"
Cohesion: 0.21
Nodes (8): Carabuff Project Instructions, F24 3D demo figure (three.js), Open decisions (none for v1), three.js (approved for F24 only), Carabuff Handoff, Design canvas, Shipframe, Carabuff UX Principles

### Community 8 - "SplitBuilder.jsx"
Cohesion: 0.14
Nodes (29): ADD, ADD_HOME, cap(), checkSplit(), clone(), daySets(), liftDays(), order() (+21 more)

### Community 9 - "Exercise Library and Research"
Cohesion: 0.09
Nodes (27): dependencies, @capacitor/android@^8.6.2, @capacitor/core@^8.6.2, @capacitor/local-notifications@8.3.1, react@^19.3.1, react-dom@^19.3.1, devDependencies, @capacitor/cli@^8.6.2 (+19 more)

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

### Community 32 - "Demo.jsx"
Cohesion: 0.23
Nodes (17): demoFor(), highlights(), Body(), COL, Demo(), Demo3D, ease(), Figure() (+9 more)

### Community 33 - "F13 XP, levels and badges"
Cohesion: 0.29
Nodes (6): Build order for version 1, F13 XP, levels and badges, F18 First 90 days journey, Data model (Phase 1), XP table, Gamification Meta-analyses (Small Effect)

### Community 34 - "f25.test.js"
Cohesion: 0.14
Nodes (28): FLEX_POSES, RESHOOT_DAYS, STAND, ACTIVITIES, activityOrder(), fromDist(), KM_PER_MI, pace() (+20 more)

### Community 35 - "build_kara_body.py"
Cohesion: 0.20
Nodes (7): arm(), blob(), hx(), mat(), meta(), to_mesh(), tube()

### Community 36 - "Carabuff Game Mode: plan (draft for approval)"
Cohesion: 0.12
Nodes (15): 10. Tech, 11. Decisions and open questions, 12. Build phases (after approval), 13. Risks, 1. The idea in one line, 2. Pillars, 3. Core loop (every day), 4. Resources (two, both from the log) (+7 more)

### Community 37 - "Town3D.jsx"
Cohesion: 0.13
Nodes (24): Asset sources, Kara in 3D (`public/models/kara.glb`), three@0.187.0, three, BASE, BASE_START, baseStart(), canPlace() (+16 more)

### Community 38 - "library.test.js"
Cohesion: 0.15
Nodes (14): BY_ID, CALI_LADDERS, HOME_LADDERS, LADDERS, variants(), pushLadder, MISSIONS, pickMissions() (+6 more)

### Community 39 - "BY_ID"
Cohesion: 0.27
Nodes (11): frame3d(), MUSCLE_PARTS, PART_MUSCLES, PART_NAMES, partInfo(), PARTS, pickQuality(), to3() (+3 more)

### Community 40 - "rig.js"
Cohesion: 0.29
Nodes (9): add(), dir(), dist(), ik(), L, lerp(), rad(), resolve() (+1 more)

### Community 42 - "exercises.js"
Cohesion: 0.18
Nodes (12): ANY, ex(), EXERCISES, HOME, JOINTS, registerCustom(), adaptWorkout(), FREE_WEIGHTS (+4 more)

### Community 43 - "demos.js"
Cohesion: 0.25
Nodes (6): DEMO, P, PATTERNS, STAND, wallHand, WIDTH

### Community 44 - "engine.test.js"
Cohesion: 0.23
Nodes (9): cap(), daysBetween(), hitAll(), nextTarget(), plateMath(), roundTo(), untrained(), weeklySets() (+1 more)

## Knowledge Gaps
- **34 isolated node(s):** `Lally 2010: Exercise Habits About 91 Days`, `Mammoth Hunters Retention Study`, `Cochrane: Progressive Resistance Training in Older People`, `2025 Elastic Bands Meta-analysis for Older Adults`, `Autoregulation Meta-analysis (Same Gains as Fixed Plans)` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 183 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `ui.jsx` to `Demo.jsx`, `f25.test.js`, `App.jsx`, `f25.test.js`, `Town3D.jsx`, `Settings.jsx`, `BY_ID`, `SplitBuilder.jsx`, `Exercise Library and Research`, `exercises.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **What connects `Lally 2010: Exercise Habits About 91 Days`, `Mammoth Hunters Retention Study`, `Cochrane: Progressive Resistance Training in Older People` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Laws of UX (30 laws)` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `weeklySets()` connect `engine.test.js` to `App.jsx`, `Carabuff Game Mode: plan (draft for approval)`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06429548563611491 - nodes in this community are weakly interconnected._
- **Why does `5. Your avatar (the gym-simulator part)` connect `Carabuff Game Mode: plan (draft for approval)` to `engine.test.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `Carabuff Gym App Plan` be split into smaller, more focused modules?**
  _Cohesion score 0.13725490196078433 - nodes in this community are weakly interconnected._