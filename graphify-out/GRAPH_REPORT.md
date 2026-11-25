# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- Corpus is ~15,137 words - fits in a single context window. You may not need a graph.

## Summary
- 147 nodes · 202 edges · 14 communities (10 shown, 4 thin omitted)
- Extraction: 77% EXTRACTED · 23% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.82)
- Token cost: 110,177 input · 0 output

## Community Hubs (Navigation)
- The hook and adaptive engine
- Training styles, custom exercises, stack
- Modes, rings, streaks, cardio
- Project docs and v1 spec
- Onboarding, split checker, UX laws
- Family, plans for others, build order
- Session, XP and 90 days (retention)
- Rules, safety and visual identity
- Kara, town and style
- Philippines market and validation
- Form checker
- Risks
- Stretching evidence
- Menstrual cycle evidence

## God Nodes (most connected - your core abstractions)
1. `Carabuff Handoff` - 13 edges
2. `F4 Adaptive Workout Engine` - 10 edges
3. `Carabuff Project Instructions` - 9 edges
4. `F6 Skipping Is Earned` - 9 edges
5. `Gym App Research Notes` - 7 edges
6. `Product in One Screen` - 7 edges
7. `Rule Zero: Simple by Default, Powerful on Request` - 7 edges
8. `Hard Rules` - 6 edges
9. `Carabuff Core Features v1 (Final)` - 6 edges
10. `F1 Onboarding and Safety Screener` - 6 edges

## Surprising Connections (you probably didn't know these)
- `F20 Gear Tips` --references--> `Gym App Research Notes`  [INFERRED]
  core-features.md → gym-app-research.md
- `Fixes for the Current Canvas` --references--> `Design Canvas Artifact`  [INFERRED]
  ux-principles.md → HANDOFF.md
- `Hook: Check-in + Adaptive Workout + Earned Skip` --semantically_similar_to--> `Product in One Screen`  [INFERRED] [semantically similar]
  core-features.md → HANDOFF.md
- `Product in One Screen` --conceptually_related_to--> `Core loop (reminder, check-in, adapt, earned skip, done)`  [INFERRED]
  HANDOFF.md → gym-app-plan.md
- `Product in One Screen` --conceptually_related_to--> `Target users: 18-30, Philippines first test market`  [INFERRED]
  HANDOFF.md → gym-app-plan.md

## Hyperedges (group relationships)
- **Daily Hook Loop (check in, adapt, earned skip)** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, core_features_f7_streak_with_rest_tokens [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Simple by Default UX System** — ux_principles_rule_zero, ux_principles_kara_decides, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_screen_budgets [EXTRACTED 1.00]
- **Values calculated from the log, not stored** — gym_app_plan_data_model, core_features_f13_xp_levels_badges [INFERRED 0.85]
- **Split Customization and Checking Flow** — core_features_f2_weekly_plan, core_features_f25_custom_splits_sets_load_types_units, core_features_f27_split_checker, core_features_rules_coach [INFERRED 0.85]

## Communities (14 total, 4 thin omitted)

### Community 0 - "The hook and adaptive engine"
Cohesion: 0.09
Nodes (22): Everkinetic / wger Images (CC BY-SA), F19 Leaderboards by Showing Up, F24 3D Demo Figure, F3 Daily Body Check-in, F4 Adaptive Workout Engine, F6 Skipping Is Earned, F9 Exercise Library, Approved Mini Mission List (+14 more)

### Community 1 - "Training styles, custom exercises, stack"
Cohesion: 0.11
Nodes (12): Planned Stack (React + Vite PWA, IndexedDB), Calisthenics Ladders (2-session unlock rule), Custom Exercises with Joint Tags, F10 Reminders via Calendar File (.ics), F12 Backup Export and Import, F23 Training Styles (Gym, Home, Calisthenics), F25 Custom Splits, Flexible Sets, Load Types, Units, F2 Weekly Plan (Split Picker) (+4 more)

### Community 2 - "Modes, rings, streaks, cardio"
Cohesion: 0.11
Nodes (16): F11 Modes, F15 Activity Rings and Streak Cards, F17 Advanced Analytics, F26 Cardio and Walking Log, F7 Streak with Rest Tokens, Gentle Mode, Quiet Mode, Advanced mode (RPE, periodization) (+8 more)

### Community 3 - "Project docs and v1 spec"
Cohesion: 0.17
Nodes (14): Carabuff Project Instructions, Approved Additions P1-P11, Bottom Tab Bar, Carabuff Core Features v1 (Final), F20 Gear Tips, Final Screens (Canvas v1 Final), Carabuff Gym App Plan, Evidence Summary by Feature (+6 more)

### Community 4 - "Onboarding, split checker, UX laws"
Cohesion: 0.14
Nodes (6): F1 Onboarding and Safety Screener, F21 AI Coach (Bring Your Own Key), F27 Split Checker (Suggests, Never Blocks), Fixes for the Current Canvas, Laws of UX (lawsofux.com), Carabuff UX Principles (Laws of UX)

### Community 5 - "Family, plans for others, build order"
Cohesion: 0.20
Nodes (12): Build Order for Version 1, F16 Family Mode + Gentle Family App, F28 Make a Plan for Someone, Phase 1 data model (on the phone), Family quest and streak-only leaderboard, Gamification (reward showing up and honesty), my-design-system skill, Phase 3: Family mode (backend) (+4 more)

### Community 6 - "Session, XP and 90 days (retention)"
Cohesion: 0.22
Nodes (9): F13 XP, Levels and Badges, F18 First 90 Days Journey, F5 Workout Session and Lifting Log, Fitbod Study: Median Dropout at 19 Weeks, Gamification Meta-analyses (Small Effect), Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study, Singh 2024: Habit Formation Median 59-66 Days (+1 more)

### Community 7 - "Rules, safety and visual identity"
Cohesion: 0.22
Nodes (4): Open Decisions (none for v1), Plan open decisions, Visual identity: jungle green #12805C, gold, cream, UI Style (green/gold/cream, Nunito, Feather, motion.dev)

### Community 8 - "Kara, town and style"
Cohesion: 0.40
Nodes (5): F14 Town That Grows, F8 Mascot Kara Reactions, Carabao mascot, Growing town world (Baryo theme), Taglish language and theme pack

### Community 9 - "Philippines market and validation"
Cohesion: 0.67
Nodes (3): Phase 0: Validate (survey), Philippines Fitness Market Data (Weak, Dated), Philippines Adult Inactivity (DOST-FNRI)

## Knowledge Gaps
- **33 isolated node(s):** `Behm 2016: Static vs Dynamic Stretching`, `Gamification Meta-analyses (Small Effect)`, `Mammoth Hunters Retention Study`, `Warm-up and Cool-down Evidence (Weak to Medium)`, `Evidence Summary by Feature` (+28 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 48 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Carabuff Handoff` connect `Project docs and v1 spec` to `The hook and adaptive engine`, `Modes, rings, streaks, cardio`, `Family, plans for others, build order`, `Rules, safety and visual identity`, `Kara, town and style`?**
  _High betweenness centrality (0.216) - this node is a cross-community bridge._
- **What connects `Behm 2016: Static vs Dynamic Stretching`, `Gamification Meta-analyses (Small Effect)`, `Mammoth Hunters Retention Study` to the rest of the system?**
  _33 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `The hook and adaptive engine` be split into smaller, more focused modules?**
  _Cohesion score 0.08994708994708994 - nodes in this community are weakly interconnected._
- **Why does `F4 Adaptive Workout Engine` connect `The hook and adaptive engine` to `Training styles, custom exercises, stack`, `Modes, rings, streaks, cardio`, `Family, plans for others, build order`, `Rules, safety and visual identity`?**
  _High betweenness centrality (0.197) - this node is a cross-community bridge._
- **Should `Training styles, custom exercises, stack` be split into smaller, more focused modules?**
  _Cohesion score 0.11052631578947368 - nodes in this community are weakly interconnected._
- **Why does `F6 Skipping Is Earned` connect `The hook and adaptive engine` to `Modes, rings, streaks, cardio`, `Onboarding, split checker, UX laws`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Should `Modes, rings, streaks, cardio` be split into smaller, more focused modules?**
  _Cohesion score 0.11052631578947368 - nodes in this community are weakly interconnected._