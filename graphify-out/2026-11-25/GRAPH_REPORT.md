# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- 42 files · ~35,218 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .css 1)

## Summary
- 323 nodes · 750 edges · 23 communities (17 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.86)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `d1d3ff87`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- io.js
- Laws of UX (30 laws)
- streak.js
- Plan Phases and Core Loop
- App.jsx
- F6 Skipping is earned
- Session.jsx
- F13 XP, levels and badges
- Session.jsx
- Exercise Library and Research
- Habit and Retention Research
- Older Adult Strength Research
- Autoregulation Research
- Stretching Research
- Exercise Dataset License
- Menstrual Cycle Evidence
- Warm-up Evidence
- Carabuff Core Features v1 (FINAL)
- F27 Split checker (suggests, never blocks)
- Gentle mode
- F9 Exercise library (~40)
- Rules coach (progression, deload, sets-per-muscle, plate math)
- F4 Adaptive workout engine

## God Nodes (most connected - your core abstractions)
1. `Carabuff Core Features v1 (FINAL)` - 40 edges
2. `App()` - 30 edges
3. `Btn()` - 22 edges
4. `Laws of UX (30 laws)` - 22 edges
5. `Carabuff Gym App Plan` - 18 edges
6. `Check()` - 13 edges
7. `todayISO()` - 13 edges
8. `react` - 13 edges
9. `BY_ID` - 12 edges
10. `Home()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `F7 Streak with rest tokens` --semantically_similar_to--> `Streak with mercy`  [INFERRED] [semantically similar]
  core-features.md → gym-app-plan.md
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `Gentle mode` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md
- `Cognitive Bias (no dark patterns)` --conceptually_related_to--> `F7 Streak with rest tokens`  [INFERRED]
  ux-principles.md → core-features.md
- `Success metrics` --conceptually_related_to--> `F6 Skipping is earned`  [INFERRED]
  gym-app-plan.md → core-features.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (23 total, 6 thin omitted)

### Community 0 - "io.js"
Cohesion: 0.16
Nodes (22): karaSay(), karaStats(), LINES, MOOD_FOR, pick(), BACKUP_VERSION, buildICS(), BYDAY (+14 more)

### Community 1 - "Laws of UX (30 laws)"
Cohesion: 0.07
Nodes (10): Carabuff Project Instructions, F24 3D demo figure (three.js), Open decisions (none for v1), three.js (approved for F24 only), Visual identity (deep green + soft lime), Carabuff Handoff, Design canvas, Shipframe (+2 more)

### Community 2 - "streak.js"
Cohesion: 0.17
Nodes (22): App(), MISSIONS, addDays(), checkinStreak(), COUNTS, dayStatuses(), MILESTONES, newMilestones() (+14 more)

### Community 3 - "Plan Phases and Core Loop"
Cohesion: 0.07
Nodes (32): Planned Stack (React + Vite PWA, IndexedDB), F10 Reminders via .ics calendar file, F14 Town that grows, Switching splits, Adaptation rules (plain rules, no AI), Advanced mode, Carabao mascot, Carabuff Gym App Plan (+24 more)

### Community 4 - "App.jsx"
Cohesion: 0.16
Nodes (25): react, pickMissions(), CheckIn(), JOINTS, MOODS, MOUTHS, Finish(), GOALS (+17 more)

### Community 5 - "F6 Skipping is earned"
Cohesion: 0.28
Nodes (9): F19 Leaderboards by showing up, F26 Cardio and walking log, F6 Skipping is earned, F7 Streak with rest tokens, Honor system (proof of going), Mission list, Dutch Commitment Lottery Cluster RCT, Stockholm Gym Commitment Contracts Trial (+1 more)

### Community 6 - "Session.jsx"
Cohesion: 0.29
Nodes (11): sessionItem(), variants(), historyFor(), isPR(), prefill(), rampSets(), swapOptions(), past (+3 more)

### Community 7 - "F13 XP, levels and badges"
Cohesion: 0.29
Nodes (6): Build order for version 1, F13 XP, levels and badges, F18 First 90 days journey, Data model (Phase 1), XP table, Gamification Meta-analyses (Small Effect)

### Community 8 - "Session.jsx"
Cohesion: 0.10
Nodes (28): ANY, BY_ID, EXERCISES, HOME, CALI_LADDERS, HOME_LADDERS, LADDERS, pushLadder (+20 more)

### Community 9 - "Exercise Library and Research"
Cohesion: 0.11
Nodes (18): dependencies, react@^19.3.1, react-dom@^19.3.1, devDependencies, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, name, private (+10 more)

### Community 10 - "Habit and Retention Research"
Cohesion: 0.50
Nodes (4): Fitbod Study: Median Dropout at 19 Weeks, Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study, Singh 2024: Habit Formation Median 59-66 Days

### Community 17 - "Carabuff Core Features v1 (FINAL)"
Cohesion: 0.24
Nodes (10): Bottom tab bar: Home, Plan, Check-in, Family, Activity, Carabuff Core Features v1 (FINAL), F15 Activity rings and streak cards, F17 Advanced analytics, F22 Form checker (on-device), F29 Flex poses and progress photos, 2D figure rig with drag-to-scrub, Final screens (canvas v1 Final) (+2 more)

### Community 18 - "F27 Split checker (suggests, never blocks)"
Cohesion: 0.24
Nodes (7): Custom exercises, F12 Backup export and import, F21 AI coach (bring your own key), F25 Custom splits, flexible sets, load types, units, F27 Split checker (suggests, never blocks), F2 Weekly plan (split picker, fixed or rotation), Pelland/Robinson 2024: Volume Drives Muscle Growth

### Community 19 - "Gentle mode"
Cohesion: 0.20
Nodes (10): F11 Modes: gentle, quiet, advanced, F16 Family mode + gentle family app, F1 Onboarding and safety screener, F28 Make a plan for someone, F8 Kara mascot reactions, Gentle mode, Quiet mode, Phase 3: Family mode (+2 more)

### Community 20 - "F9 Exercise library (~40)"
Cohesion: 0.33
Nodes (6): Everkinetic / wger images (CC BY-SA fallback), F20 Gear tips, F9 Exercise library (~40), Exercise tags (muscle, stresses, level, place, equipment), Evidence Summary by Feature, Gym App Research Notes

### Community 21 - "Rules coach (progression, deload, sets-per-muscle, plate math)"
Cohesion: 0.20
Nodes (8): Approved additions P1-P11, Calisthenics ladders, F23 Training styles: Gym, Home basics, Calisthenics, F5 Workout session and lifting log, Home basics program, Rules coach (progression, deload, sets-per-muscle, plate math), Warm-up, auto ramp-up sets and cool-down, Robinson 2024: Proximity to Failure (0-3 RIR)

### Community 22 - "F4 Adaptive workout engine"
Cohesion: 0.70
Nodes (3): F3 Daily body check-in, F4 Adaptive workout engine, Knee OA: Low-Moderate Intensity Strength Training

## Knowledge Gaps
- **34 isolated node(s):** `Home basics program`, `Robinson 2024: Proximity to Failure (0-3 RIR)`, `Lally 2010: Exercise Habits About 91 Days`, `Mammoth Hunters Retention Study`, `Cochrane: Progressive Resistance Training in Older People` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 88 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Carabuff Core Features v1 (FINAL)` connect `Carabuff Core Features v1 (FINAL)` to `Laws of UX (30 laws)`, `Plan Phases and Core Loop`, `F6 Skipping is earned`, `F13 XP, levels and badges`, `F27 Split checker (suggests, never blocks)`, `Gentle mode`, `F9 Exercise library (~40)`, `Rules coach (progression, deload, sets-per-muscle, plate math)`, `F4 Adaptive workout engine`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `Home basics program`, `Robinson 2024: Proximity to Failure (0-3 RIR)`, `Lally 2010: Exercise Habits About 91 Days` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Laws of UX (30 laws)` be split into smaller, more focused modules?**
  _Cohesion score 0.07226890756302522 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.jsx` to `io.js`, `Exercise Library and Research`, `streak.js`, `Session.jsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Plan Phases and Core Loop` be split into smaller, more focused modules?**
  _Cohesion score 0.0677361853832442 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Gym App Plan` connect `Plan Phases and Core Loop` to `Laws of UX (30 laws)`, `Gentle mode`, `Carabuff Core Features v1 (FINAL)`, `F13 XP, levels and badges`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `Session.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09565217391304348 - nodes in this community are weakly interconnected._