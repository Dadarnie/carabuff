# Graph Report - carabuff  (2026-11-26)

## Corpus Check
- 66 files · ~47,341 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: .xml 10, (none) 3, .properties 2)

## Summary
- 435 nodes · 1006 edges · 33 communities (17 shown, 16 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.86)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `f941dfaf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- io.test.js
- Laws of UX (30 laws)
- App.jsx
- Carabuff Gym App Plan
- App.jsx
- F4 Adaptive workout engine
- Session.jsx
- Carabuff Handoff
- engine.test.js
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
- F15 Activity rings and streak cards
- Rules coach (progression, deload, sets-per-muscle, plate math)
- kara-icons.ps1
- MainActivity.java
- Carabuff Core Features v1 (FINAL)
- Demo.jsx

## God Nodes (most connected - your core abstractions)
1. `Carabuff Core Features v1 (FINAL)` - 40 edges
2. `App()` - 36 edges
3. `Btn()` - 22 edges
4. `Laws of UX (30 laws)` - 22 edges
5. `Carabuff Gym App Plan` - 18 edges
6. `BY_ID` - 16 edges
7. `react` - 15 edges
8. `todayISO()` - 14 edges
9. `Session()` - 13 edges
10. `Check()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `F7 Streak with rest tokens` --semantically_similar_to--> `Streak with mercy`  [INFERRED] [semantically similar]
  core-features.md → gym-app-plan.md
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `Gentle mode` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md
- `Success metrics` --conceptually_related_to--> `F6 Skipping is earned`  [INFERRED]
  gym-app-plan.md → core-features.md
- `UI style` --references--> `Color rules (soft lime and deep green)`  [EXTRACTED]
  HANDOFF.md → ux-principles.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (33 total, 16 thin omitted)

### Community 0 - "io.test.js"
Cohesion: 0.36
Nodes (6): karaSay(), karaStats(), LINES, MOOD_FOR, pick(), db

### Community 2 - "App.jsx"
Cohesion: 0.20
Nodes (19): addDays(), checkinStreak(), COUNTS, dayStatuses(), MILESTONES, newMilestones(), rings(), streak() (+11 more)

### Community 3 - "Carabuff Gym App Plan"
Cohesion: 0.07
Nodes (32): Planned Stack (React + Vite PWA, IndexedDB), F14 Town that grows, Adaptation rules (plain rules, no AI), Advanced mode, Carabao mascot, Carabuff Gym App Plan, Clucky inspiration (approach, not copy), Core loop (reminder, check-in, adapt, earned skip, done) (+24 more)

### Community 4 - "App.jsx"
Cohesion: 0.09
Nodes (50): react, App(), MISSIONS, pickMissions(), levelFor(), town(), BACKUP_VERSION, buildICS() (+42 more)

### Community 5 - "F4 Adaptive workout engine"
Cohesion: 0.24
Nodes (10): Build order for version 1, F19 Leaderboards by showing up, F3 Daily body check-in, F4 Adaptive workout engine, F6 Skipping is earned, Honor system (proof of going), Mission list, Dutch Commitment Lottery Cluster RCT (+2 more)

### Community 6 - "Session.jsx"
Cohesion: 0.13
Nodes (23): sessionItem(), variants(), gearTip(), PRESS, SEE_PRO, withPro(), historyFor(), isPR() (+15 more)

### Community 7 - "Carabuff Handoff"
Cohesion: 0.16
Nodes (10): Carabuff Project Instructions, F10 Reminders via .ics calendar file, F24 3D demo figure (three.js), Open decisions (none for v1), Switching splits, three.js (approved for F24 only), Carabuff Handoff, Design canvas (+2 more)

### Community 8 - "engine.test.js"
Cohesion: 0.17
Nodes (12): DAYS, SPLITS, UPPER_LOWER, cap(), daysBetween(), hitAll(), nextTarget(), plateMath() (+4 more)

### Community 9 - "Exercise Library and Research"
Cohesion: 0.09
Nodes (27): dependencies, @capacitor/android@^8.6.2, @capacitor/core@^8.6.2, react@^19.3.1, react-dom@^19.3.1, three@0.187.0, devDependencies, @capacitor/cli@^8.6.2 (+19 more)

### Community 10 - "Habit and Retention Research"
Cohesion: 0.50
Nodes (4): Fitbod Study: Median Dropout at 19 Weeks, Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study, Singh 2024: Habit Formation Median 59-66 Days

### Community 18 - "F27 Split checker (suggests, never blocks)"
Cohesion: 0.24
Nodes (7): Custom exercises, F12 Backup export and import, F21 AI coach (bring your own key), F25 Custom splits, flexible sets, load types, units, F27 Split checker (suggests, never blocks), F2 Weekly plan (split picker, fixed or rotation), Pelland/Robinson 2024: Volume Drives Muscle Growth

### Community 19 - "Gentle mode"
Cohesion: 0.13
Nodes (10): F11 Modes: gentle, quiet, advanced, F16 Family mode + gentle family app, F1 Onboarding and safety screener, F28 Make a plan for someone, F8 Kara mascot reactions, Gentle mode, Quiet mode, Phase 3: Family mode (+2 more)

### Community 20 - "F15 Activity rings and streak cards"
Cohesion: 0.33
Nodes (6): Everkinetic / wger images (CC BY-SA fallback), F20 Gear tips, F9 Exercise library (~40), Exercise tags (muscle, stresses, level, place, equipment), Evidence Summary by Feature, Gym App Research Notes

### Community 21 - "Rules coach (progression, deload, sets-per-muscle, plate math)"
Cohesion: 0.20
Nodes (8): Approved additions P1-P11, Calisthenics ladders, F23 Training styles: Gym, Home basics, Calisthenics, F5 Workout session and lifting log, Home basics program, Rules coach (progression, deload, sets-per-muscle, plate math), Warm-up, auto ramp-up sets and cool-down, Robinson 2024: Proximity to Failure (0-3 RIR)

### Community 23 - "kara-icons.ps1"
Cohesion: 0.83
Nodes (3): B(), C(), Draw-Kara()

### Community 31 - "Carabuff Core Features v1 (FINAL)"
Cohesion: 0.15
Nodes (16): Bottom tab bar: Home, Plan, Check-in, Family, Activity, Carabuff Core Features v1 (FINAL), F13 XP, levels and badges, F15 Activity rings and streak cards, F17 Advanced analytics, F18 First 90 days journey, F22 Form checker (on-device), F26 Cardio and walking log (+8 more)

### Community 32 - "Demo.jsx"
Cohesion: 0.06
Nodes (54): DEMO, demoFor(), P, PATTERNS, STAND, wallHand, ANY, BY_ID (+46 more)

## Knowledge Gaps
- **34 isolated node(s):** `Lally 2010: Exercise Habits About 91 Days`, `Mammoth Hunters Retention Study`, `Cochrane: Progressive Resistance Training in Older People`, `2025 Elastic Bands Meta-analysis for Older Adults`, `Autoregulation Meta-analysis (Same Gains as Fixed Plans)` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 119 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.jsx` to `Demo.jsx`, `Exercise Library and Research`, `App.jsx`, `Session.jsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **What connects `Lally 2010: Exercise Habits About 91 Days`, `Mammoth Hunters Retention Study`, `Cochrane: Progressive Resistance Training in Older People` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Laws of UX (30 laws)` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Core Features v1 (FINAL)` connect `Carabuff Core Features v1 (FINAL)` to `Carabuff Gym App Plan`, `F4 Adaptive workout engine`, `Carabuff Handoff`, `F27 Split checker (suggests, never blocks)`, `Gentle mode`, `F15 Activity rings and streak cards`, `Rules coach (progression, deload, sets-per-muscle, plate math)`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Carabuff Gym App Plan` be split into smaller, more focused modules?**
  _Cohesion score 0.07196969696969698 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Gym App Plan` connect `Carabuff Gym App Plan` to `Gentle mode`, `Carabuff Core Features v1 (FINAL)`, `Carabuff Handoff`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09226594301221167 - nodes in this community are weakly interconnected._