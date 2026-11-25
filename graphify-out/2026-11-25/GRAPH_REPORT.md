# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- 21 files · ~23,710 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .css 1)

## Summary
- 221 nodes · 355 edges · 17 communities (11 shown, 6 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.86)
- Token cost: 625,293 input · 0 output

## Graph Freshness
- Built from commit: `03e4b8e4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Rule zero: simple by default, powerful on request
- Project Setup and Stack
- library.test.js
- Plan Phases and Core Loop
- Brand Colors and UX Laws
- Carabuff Core Features v1 (FINAL)
- F9 Exercise library (~40)
- Mascot, Streaks and Town
- engine.test.js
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
2. `Laws of UX (30 laws)` - 22 edges
3. `Carabuff Gym App Plan` - 18 edges
4. `Gamification` - 11 edges
5. `Carabuff Handoff` - 10 edges
6. `F4 Adaptive workout engine` - 10 edges
7. `F6 Skipping is earned` - 10 edges
8. `Carabuff Project Instructions` - 9 edges
9. `F27 Split checker (suggests, never blocks)` - 8 edges
10. `Rule zero: simple by default, powerful on request` - 7 edges

## Surprising Connections (you probably didn't know these)
- `F7 Streak with rest tokens` --semantically_similar_to--> `Streak with mercy`  [INFERRED] [semantically similar]
  core-features.md → gym-app-plan.md
- `F26 Cardio and walking log` --cites--> `WHO: Strength and Balance 3 Days a Week for Older Adults`  [INFERRED]
  core-features.md → gym-app-research.md
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `Success metrics` --conceptually_related_to--> `F6 Skipping is earned`  [INFERRED]
  gym-app-plan.md → core-features.md
- `Cognitive Bias (no dark patterns)` --conceptually_related_to--> `F7 Streak with rest tokens`  [INFERRED]
  ux-principles.md → core-features.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (17 total, 6 thin omitted)

### Community 0 - "Rule zero: simple by default, powerful on request"
Cohesion: 0.14
Nodes (11): F11 Modes: gentle, quiet, advanced, F16 Family mode + gentle family app, F1 Onboarding and safety screener, F28 Make a plan for someone, F8 Kara mascot reactions, Gentle mode, Quiet mode, Phase 3: Family mode (+3 more)

### Community 1 - "Project Setup and Stack"
Cohesion: 0.13
Nodes (14): Carabuff Project Instructions, Planned Stack (React + Vite PWA, IndexedDB), F10 Reminders via .ics calendar file, F24 3D demo figure (three.js), Open decisions (none for v1), Switching splits, three.js (approved for F24 only), my-design-system skill (+6 more)

### Community 2 - "library.test.js"
Cohesion: 0.14
Nodes (16): ANY, BY_ID, EXERCISES, HOME, CALI_LADDERS, HOME_LADDERS, LADDERS, variants() (+8 more)

### Community 3 - "Plan Phases and Core Loop"
Cohesion: 0.14
Nodes (17): Adaptation rules (plain rules, no AI), Advanced mode, Carabuff Gym App Plan, Core loop (reminder, check-in, adapt, earned skip, done), Open decisions (plan), Phase 0: Validate, Phase 1: Solo MVP PWA, Phase 2: Test with real people (+9 more)

### Community 4 - "Brand Colors and UX Laws"
Cohesion: 0.08
Nodes (10): Approved additions P1-P11, Calisthenics ladders, F23 Training styles: Gym, Home basics, Calisthenics, F5 Workout session and lifting log, Home basics program, Rules coach (progression, deload, sets-per-muscle, plate math), Warm-up, auto ramp-up sets and cool-down, Visual identity (deep green + soft lime) (+2 more)

### Community 5 - "Carabuff Core Features v1 (FINAL)"
Cohesion: 0.11
Nodes (27): Bottom tab bar: Home, Plan, Check-in, Family, Activity, Build order for version 1, Carabuff Core Features v1 (FINAL), Custom exercises, F12 Backup export and import, F15 Activity rings and streak cards, F17 Advanced analytics, F19 Leaderboards by showing up (+19 more)

### Community 6 - "F9 Exercise library (~40)"
Cohesion: 0.25
Nodes (8): Everkinetic / wger images (CC BY-SA fallback), F20 Gear tips, F29 Flex poses and progress photos, F9 Exercise library (~40), 2D figure rig with drag-to-scrub, Exercise tags (muscle, stresses, level, place, equipment), Evidence Summary by Feature, Gym App Research Notes

### Community 7 - "Mascot, Streaks and Town"
Cohesion: 0.13
Nodes (14): F13 XP, levels and badges, F14 Town that grows, F18 First 90 days journey, Carabao mascot, Clucky inspiration (approach, not copy), Data model (Phase 1), Family quest (co-op), Gamification (+6 more)

### Community 8 - "engine.test.js"
Cohesion: 0.24
Nodes (8): cap(), daysBetween(), hitAll(), nextTarget(), plateMath(), roundTo(), untrained(), weeklySets()

### Community 9 - "Exercise Library and Research"
Cohesion: 0.09
Nodes (26): dependencies, react@^19.3.1, react-dom@^19.3.1, devDependencies, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, name, private (+18 more)

### Community 10 - "Habit and Retention Research"
Cohesion: 0.50
Nodes (4): Fitbod Study: Median Dropout at 19 Weeks, Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study, Singh 2024: Habit Formation Median 59-66 Days

## Knowledge Gaps
- **34 isolated node(s):** `Everkinetic / wger images (CC BY-SA fallback)`, `Quiet mode`, `Evidence Summary by Feature`, `BrewedOps Motion Library`, `Burton 2017: Older Adult Participation Barriers` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 68 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Carabuff Core Features v1 (FINAL)` connect `Carabuff Core Features v1 (FINAL)` to `Rule zero: simple by default, powerful on request`, `Project Setup and Stack`, `Plan Phases and Core Loop`, `Brand Colors and UX Laws`, `F9 Exercise library (~40)`, `Mascot, Streaks and Town`?**
  _High betweenness centrality (0.223) - this node is a cross-community bridge._
- **What connects `Everkinetic / wger images (CC BY-SA fallback)`, `Quiet mode`, `Evidence Summary by Feature` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Rule zero: simple by default, powerful on request` be split into smaller, more focused modules?**
  _Cohesion score 0.14166666666666666 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Gym App Plan` connect `Plan Phases and Core Loop` to `Rule zero: simple by default, powerful on request`, `Project Setup and Stack`, `Carabuff Core Features v1 (FINAL)`, `Mascot, Streaks and Town`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Should `Project Setup and Stack` be split into smaller, more focused modules?**
  _Cohesion score 0.12631578947368421 - nodes in this community are weakly interconnected._
- **Why does `Laws of UX (30 laws)` connect `Brand Colors and UX Laws` to `Project Setup and Stack`, `Carabuff Core Features v1 (FINAL)`, `Mascot, Streaks and Town`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `library.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13846153846153847 - nodes in this community are weakly interconnected._