# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- 34 files · ~29,568 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .css 1)

## Summary
- 282 nodes · 590 edges · 17 communities (10 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.86)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `1fd499cc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Rule zero: simple by default, powerful on request
- Project Setup and Stack
- library.test.js
- Plan Phases and Core Loop
- App.jsx
- Carabuff Core Features v1 (FINAL)
- store.js
- Mascot, Streaks and Town
- Session.jsx
- Exercise Library and Research
- Habit and Retention Research
- Older Adult Strength Research
- Autoregulation Research
- Stretching Research
- Exercise Dataset License
- Menstrual Cycle Evidence
- Warm-up Evidence

## God Nodes (most connected - your core abstractions)
1. `Carabuff Core Features v1 (FINAL)` - 40 edges
2. `App()` - 22 edges
3. `Laws of UX (30 laws)` - 22 edges
4. `Carabuff Gym App Plan` - 18 edges
5. `Btn()` - 17 edges
6. `BY_ID` - 12 edges
7. `Check()` - 11 edges
8. `Gamification` - 11 edges
9. `Session()` - 10 edges
10. `Carabuff Handoff` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `F7 Streak with rest tokens` --semantically_similar_to--> `Streak with mercy`  [INFERRED] [semantically similar]
  core-features.md → gym-app-plan.md
- `Gentle mode` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md
- `Burton 2017: Older Adult Participation Barriers` --rationale_for--> `Gentle mode`  [INFERRED]
  gym-app-research.md → core-features.md
- `F26 Cardio and walking log` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (17 total, 7 thin omitted)

### Community 1 - "Project Setup and Stack"
Cohesion: 0.07
Nodes (16): Carabuff Project Instructions, Planned Stack (React + Vite PWA, IndexedDB), F10 Reminders via .ics calendar file, F24 3D demo figure (three.js), Open decisions (none for v1), Switching splits, three.js (approved for F24 only), my-design-system skill (+8 more)

### Community 2 - "library.test.js"
Cohesion: 0.15
Nodes (15): ANY, BY_ID, EXERCISES, HOME, CALI_LADDERS, HOME_LADDERS, LADDERS, pushLadder (+7 more)

### Community 3 - "Plan Phases and Core Loop"
Cohesion: 0.10
Nodes (22): Everkinetic / wger images (CC BY-SA fallback), F20 Gear tips, F9 Exercise library (~40), Adaptation rules (plain rules, no AI), Advanced mode, Carabuff Gym App Plan, Core loop (reminder, check-in, adapt, earned skip, done), Exercise tags (muscle, stresses, level, place, equipment) (+14 more)

### Community 4 - "App.jsx"
Cohesion: 0.11
Nodes (41): react, App(), DAYS, GENTLE_DAY, SPLITS, UPPER_LOWER, buildPlan(), dayFor() (+33 more)

### Community 5 - "Carabuff Core Features v1 (FINAL)"
Cohesion: 0.06
Nodes (50): Approved additions P1-P11, Bottom tab bar: Home, Plan, Check-in, Family, Activity, Build order for version 1, Calisthenics ladders, Carabuff Core Features v1 (FINAL), Custom exercises, F11 Modes: gentle, quiet, advanced, F12 Backup export and import (+42 more)

### Community 6 - "store.js"
Cohesion: 0.50
Nodes (3): EMPTY, load(), useStore()

### Community 7 - "Mascot, Streaks and Town"
Cohesion: 0.15
Nodes (12): F13 XP, levels and badges, F14 Town that grows, F18 First 90 days journey, Carabao mascot, Clucky inspiration (approach, not copy), Family quest (co-op), Gamification, Growing town (+4 more)

### Community 8 - "Session.jsx"
Cohesion: 0.14
Nodes (19): sessionItem(), variants(), cap(), daysBetween(), hitAll(), nextTarget(), plateMath(), roundTo() (+11 more)

### Community 9 - "Exercise Library and Research"
Cohesion: 0.12
Nodes (18): dependencies, react@^19.3.1, react-dom@^19.3.1, devDependencies, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, name, private (+10 more)

### Community 10 - "Habit and Retention Research"
Cohesion: 0.50
Nodes (4): Fitbod Study: Median Dropout at 19 Weeks, Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study, Singh 2024: Habit Formation Median 59-66 Days

## Knowledge Gaps
- **34 isolated node(s):** `Quiet mode`, `Burton 2017: Older Adult Participation Barriers`, `2025 Family Program Meta-analysis (Children Not Parents)`, `openGym (AGPL-3.0, Ideas Only)`, `Shipframe` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 81 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Carabuff Core Features v1 (FINAL)` connect `Carabuff Core Features v1 (FINAL)` to `Rule zero: simple by default, powerful on request`, `Project Setup and Stack`, `Plan Phases and Core Loop`, `Mascot, Streaks and Town`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **What connects `Quiet mode`, `Burton 2017: Older Adult Participation Barriers`, `2025 Family Program Meta-analysis (Children Not Parents)` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Project Setup and Stack` be split into smaller, more focused modules?**
  _Cohesion score 0.06756756756756757 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Gym App Plan` connect `Plan Phases and Core Loop` to `Project Setup and Stack`, `Carabuff Core Features v1 (FINAL)`, `Mascot, Streaks and Town`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `Plan Phases and Core Loop` be split into smaller, more focused modules?**
  _Cohesion score 0.10276679841897234 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.jsx` to `Session.jsx`, `Exercise Library and Research`, `store.js`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11245791245791245 - nodes in this community are weakly interconnected._