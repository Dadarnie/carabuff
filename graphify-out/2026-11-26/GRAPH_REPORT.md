# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- 63 files · ~44,521 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: .xml 10, (none) 3, .properties 2)

## Summary
- 409 nodes · 924 edges · 34 communities (18 shown, 16 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.86)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `70ab341a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- io.js
- Laws of UX (30 laws)
- App.jsx
- Carabuff Gym App Plan
- App.jsx
- Carabuff Core Features v1 (FINAL)
- Session.jsx
- Carabuff Handoff
- Session.jsx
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
- Carabuff Core Features v1 (FINAL)
- Rules coach (progression, deload, sets-per-muscle, plate math)
- kara-icons.ps1
- MainActivity.java
- Gamification
- rig.js
- F13 XP, levels and badges

## God Nodes (most connected - your core abstractions)
1. `Carabuff Core Features v1 (FINAL)` - 40 edges
2. `App()` - 36 edges
3. `Btn()` - 22 edges
4. `Laws of UX (30 laws)` - 22 edges
5. `Carabuff Gym App Plan` - 18 edges
6. `react` - 14 edges
7. `Session()` - 13 edges
8. `todayISO()` - 13 edges
9. `Check()` - 13 edges
10. `TopBar()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `Exercise tags (muscle, stresses, level, place, equipment)` --shares_data_with--> `F9 Exercise library (~40)`  [INFERRED]
  gym-app-plan.md → core-features.md
- `F7 Streak with rest tokens` --semantically_similar_to--> `Streak with mercy`  [INFERRED] [semantically similar]
  core-features.md → gym-app-plan.md
- `F26 Cardio and walking log` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md
- `UI style` --references--> `Color rules (soft lime and deep green)`  [EXTRACTED]
  HANDOFF.md → ux-principles.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (34 total, 16 thin omitted)

### Community 0 - "io.js"
Cohesion: 0.16
Nodes (22): karaSay(), karaStats(), LINES, MOOD_FOR, pick(), BACKUP_VERSION, buildICS(), BYDAY (+14 more)

### Community 2 - "App.jsx"
Cohesion: 0.10
Nodes (36): App(), adaptWorkout(), row(), SEE_PRO, addDays(), checkinStreak(), COUNTS, dayStatuses() (+28 more)

### Community 3 - "Carabuff Gym App Plan"
Cohesion: 0.14
Nodes (17): Adaptation rules (plain rules, no AI), Advanced mode, Carabuff Gym App Plan, Core loop (reminder, check-in, adapt, earned skip, done), Exercise tags (muscle, stresses, level, place, equipment), Open decisions (plan), Phase 0: Validate, Phase 1: Solo MVP PWA (+9 more)

### Community 4 - "App.jsx"
Cohesion: 0.09
Nodes (37): react, DEMO, demoFor(), P, PATTERNS, STAND, wallHand, CheckIn() (+29 more)

### Community 5 - "Carabuff Core Features v1 (FINAL)"
Cohesion: 0.24
Nodes (10): F19 Leaderboards by showing up, F3 Daily body check-in, F4 Adaptive workout engine, F6 Skipping is earned, Honor system (proof of going), Mission list, Success metrics, Dutch Commitment Lottery Cluster RCT (+2 more)

### Community 6 - "Session.jsx"
Cohesion: 0.24
Nodes (14): sessionItem(), variants(), gearTip(), PRESS, withPro(), historyFor(), isPR(), prefill() (+6 more)

### Community 7 - "Carabuff Handoff"
Cohesion: 0.21
Nodes (8): Carabuff Project Instructions, F24 3D demo figure (three.js), Open decisions (none for v1), three.js (approved for F24 only), Carabuff Handoff, Design canvas, Shipframe, Carabuff UX Principles

### Community 8 - "Session.jsx"
Cohesion: 0.09
Nodes (26): ANY, BY_ID, EXERCISES, HOME, CALI_LADDERS, HOME_LADDERS, LADDERS, pushLadder (+18 more)

### Community 9 - "Exercise Library and Research"
Cohesion: 0.09
Nodes (25): dependencies, @capacitor/android@^8.6.2, @capacitor/core@^8.6.2, react@^19.3.1, react-dom@^19.3.1, devDependencies, @capacitor/cli@^8.6.2, vite@^8.3.8 (+17 more)

### Community 10 - "Habit and Retention Research"
Cohesion: 0.50
Nodes (4): Fitbod Study: Median Dropout at 19 Weeks, Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study, Singh 2024: Habit Formation Median 59-66 Days

### Community 18 - "F27 Split checker (suggests, never blocks)"
Cohesion: 0.24
Nodes (7): Custom exercises, F12 Backup export and import, F21 AI coach (bring your own key), F25 Custom splits, flexible sets, load types, units, F27 Split checker (suggests, never blocks), F2 Weekly plan (split picker, fixed or rotation), Pelland/Robinson 2024: Volume Drives Muscle Growth

### Community 19 - "Gentle mode"
Cohesion: 0.12
Nodes (11): F11 Modes: gentle, quiet, advanced, F16 Family mode + gentle family app, F1 Onboarding and safety screener, F28 Make a plan for someone, F8 Kara mascot reactions, Gentle mode, Quiet mode, Phase 3: Family mode (+3 more)

### Community 20 - "Carabuff Core Features v1 (FINAL)"
Cohesion: 0.14
Nodes (18): Bottom tab bar: Home, Plan, Check-in, Family, Activity, Carabuff Core Features v1 (FINAL), Everkinetic / wger images (CC BY-SA fallback), F15 Activity rings and streak cards, F17 Advanced analytics, F20 Gear tips, F22 Form checker (on-device), F26 Cardio and walking log (+10 more)

### Community 21 - "Rules coach (progression, deload, sets-per-muscle, plate math)"
Cohesion: 0.20
Nodes (8): Approved additions P1-P11, Calisthenics ladders, F23 Training styles: Gym, Home basics, Calisthenics, F5 Workout session and lifting log, Home basics program, Rules coach (progression, deload, sets-per-muscle, plate math), Warm-up, auto ramp-up sets and cool-down, Robinson 2024: Proximity to Failure (0-3 RIR)

### Community 23 - "kara-icons.ps1"
Cohesion: 0.83
Nodes (3): B(), C(), Draw-Kara()

### Community 31 - "Gamification"
Cohesion: 0.13
Nodes (14): Planned Stack (React + Vite PWA, IndexedDB), F10 Reminders via .ics calendar file, F14 Town that grows, Switching splits, Carabao mascot, Clucky inspiration (approach, not copy), Family quest (co-op), Gamification (+6 more)

### Community 32 - "rig.js"
Cohesion: 0.31
Nodes (10): add(), dir(), dist(), GROUND, ik(), L, lerp(), rad() (+2 more)

### Community 33 - "F13 XP, levels and badges"
Cohesion: 0.29
Nodes (6): Build order for version 1, F13 XP, levels and badges, F18 First 90 days journey, Data model (Phase 1), XP table, Gamification Meta-analyses (Small Effect)

## Knowledge Gaps
- **34 isolated node(s):** `Lally 2010: Exercise Habits About 91 Days`, `Mammoth Hunters Retention Study`, `Cochrane: Progressive Resistance Training in Older People`, `2025 Elastic Bands Meta-analysis for Older Adults`, `Autoregulation Meta-analysis (Same Gains as Fixed Plans)` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 111 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.jsx` to `io.js`, `Exercise Library and Research`, `App.jsx`, `Session.jsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `Lally 2010: Exercise Habits About 91 Days`, `Mammoth Hunters Retention Study`, `Cochrane: Progressive Resistance Training in Older People` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Laws of UX (30 laws)` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Core Features v1 (FINAL)` connect `Carabuff Core Features v1 (FINAL)` to `F13 XP, levels and badges`, `Carabuff Gym App Plan`, `Carabuff Core Features v1 (FINAL)`, `Carabuff Handoff`, `F27 Split checker (suggests, never blocks)`, `Gentle mode`, `Rules coach (progression, deload, sets-per-muscle, plate math)`, `Gamification`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10289115646258504 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Gym App Plan` connect `Carabuff Gym App Plan` to `F13 XP, levels and badges`, `Carabuff Core Features v1 (FINAL)`, `Carabuff Handoff`, `Gentle mode`, `Carabuff Core Features v1 (FINAL)`, `Gamification`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Carabuff Gym App Plan` be split into smaller, more focused modules?**
  _Cohesion score 0.13725490196078433 - nodes in this community are weakly interconnected._