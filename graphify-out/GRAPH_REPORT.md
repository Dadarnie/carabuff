# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- 38 files · ~32,576 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .css 1)

## Summary
- 303 nodes · 671 edges · 23 communities (16 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.86)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `f12696c9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- plan.js
- Laws of UX (30 laws)
- streak.js
- Plan Phases and Core Loop
- App.jsx
- F4 Adaptive workout engine
- Carabuff Handoff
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
- F26 Cardio and walking log
- F10 Reminders via .ics calendar file

## God Nodes (most connected - your core abstractions)
1. `Carabuff Core Features v1 (FINAL)` - 40 edges
2. `App()` - 27 edges
3. `Laws of UX (30 laws)` - 22 edges
4. `Btn()` - 20 edges
5. `Carabuff Gym App Plan` - 18 edges
6. `Check()` - 13 edges
7. `BY_ID` - 12 edges
8. `Kara()` - 11 edges
9. `react` - 11 edges
10. `Gamification` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `F7 Streak with rest tokens` --semantically_similar_to--> `Streak with mercy`  [INFERRED] [semantically similar]
  core-features.md → gym-app-plan.md
- `Gentle mode` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md
- `$0 budget` --conceptually_related_to--> `Tech stack (React + Vite PWA, IndexedDB, Vercel, Render)`  [INFERRED]
  HANDOFF.md → gym-app-plan.md
- `Project Rules` --semantically_similar_to--> `Hard rules`  [INFERRED] [semantically similar]
  CLAUDE.md → HANDOFF.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (23 total, 7 thin omitted)

### Community 0 - "plan.js"
Cohesion: 0.19
Nodes (17): DAYS, GENTLE_DAY, SPLITS, UPPER_LOWER, buildPlan(), dayFor(), keyForWeekday(), mainStyle() (+9 more)

### Community 1 - "Laws of UX (30 laws)"
Cohesion: 0.07
Nodes (11): Approved additions P1-P11, Calisthenics ladders, F1 Onboarding and safety screener, F23 Training styles: Gym, Home basics, Calisthenics, F5 Workout session and lifting log, Home basics program, Rules coach (progression, deload, sets-per-muscle, plate math), Warm-up, auto ramp-up sets and cool-down (+3 more)

### Community 2 - "streak.js"
Cohesion: 0.27
Nodes (13): addDays(), checkinStreak(), COUNTS, dayStatuses(), MILESTONES, rings(), streak(), plan (+5 more)

### Community 3 - "Plan Phases and Core Loop"
Cohesion: 0.08
Nodes (28): Planned Stack (React + Vite PWA, IndexedDB), F14 Town that grows, Adaptation rules (plain rules, no AI), Advanced mode, Carabao mascot, Carabuff Gym App Plan, Clucky inspiration (approach, not copy), Core loop (reminder, check-in, adapt, earned skip, done) (+20 more)

### Community 4 - "App.jsx"
Cohesion: 0.12
Nodes (33): react, App(), sessionItem(), MISSIONS, pickMissions(), rampSets(), newMilestones(), CheckIn() (+25 more)

### Community 5 - "F4 Adaptive workout engine"
Cohesion: 0.24
Nodes (10): F19 Leaderboards by showing up, F3 Daily body check-in, F4 Adaptive workout engine, F6 Skipping is earned, Honor system (proof of going), Mission list, Success metrics, Dutch Commitment Lottery Cluster RCT (+2 more)

### Community 6 - "Carabuff Handoff"
Cohesion: 0.21
Nodes (8): Carabuff Project Instructions, F24 3D demo figure (three.js), Open decisions (none for v1), three.js (approved for F24 only), Carabuff Handoff, Design canvas, Shipframe, Carabuff UX Principles

### Community 7 - "F13 XP, levels and badges"
Cohesion: 0.29
Nodes (6): Build order for version 1, F13 XP, levels and badges, F18 First 90 days journey, Data model (Phase 1), XP table, Gamification Meta-analyses (Small Effect)

### Community 8 - "Session.jsx"
Cohesion: 0.09
Nodes (30): ANY, BY_ID, EXERCISES, HOME, CALI_LADDERS, HOME_LADDERS, LADDERS, variants() (+22 more)

### Community 9 - "Exercise Library and Research"
Cohesion: 0.12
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
Cohesion: 0.22
Nodes (9): F11 Modes: gentle, quiet, advanced, F16 Family mode + gentle family app, F28 Make a plan for someone, F8 Kara mascot reactions, Gentle mode, Quiet mode, Phase 3: Family mode, Burton 2017: Older Adult Participation Barriers (+1 more)

### Community 20 - "F9 Exercise library (~40)"
Cohesion: 0.33
Nodes (6): Everkinetic / wger images (CC BY-SA fallback), F20 Gear tips, F9 Exercise library (~40), Exercise tags (muscle, stresses, level, place, equipment), Evidence Summary by Feature, Gym App Research Notes

### Community 21 - "F26 Cardio and walking log"
Cohesion: 0.40
Nodes (4): F26 Cardio and walking log, F7 Streak with rest tokens, Streak with mercy, WHO: Strength and Balance 3 Days a Week for Older Adults

## Knowledge Gaps
- **34 isolated node(s):** `openGym (AGPL-3.0, Ideas Only)`, `Shipframe`, `Lally 2010: Exercise Habits About 91 Days`, `Mammoth Hunters Retention Study`, `Cochrane: Progressive Resistance Training in Older People` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 86 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Carabuff Core Features v1 (FINAL)` connect `Carabuff Core Features v1 (FINAL)` to `Laws of UX (30 laws)`, `Plan Phases and Core Loop`, `F4 Adaptive workout engine`, `Carabuff Handoff`, `F13 XP, levels and badges`, `F27 Split checker (suggests, never blocks)`, `Gentle mode`, `F9 Exercise library (~40)`, `F26 Cardio and walking log`, `F10 Reminders via .ics calendar file`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `openGym (AGPL-3.0, Ideas Only)`, `Shipframe`, `Lally 2010: Exercise Habits About 91 Days` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Laws of UX (30 laws)` be split into smaller, more focused modules?**
  _Cohesion score 0.06818181818181818 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Gym App Plan` connect `Plan Phases and Core Loop` to `F4 Adaptive workout engine`, `Carabuff Handoff`, `F13 XP, levels and badges`, `Carabuff Core Features v1 (FINAL)`, `Gentle mode`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Plan Phases and Core Loop` be split into smaller, more focused modules?**
  _Cohesion score 0.0812807881773399 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.jsx` to `Session.jsx`, `Exercise Library and Research`, `streak.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11616161616161616 - nodes in this community are weakly interconnected._