# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- Corpus is ~11,767 words - fits in a single context window. You may not need a graph.

## Summary
- 113 nodes · 167 edges · 13 communities (11 shown, 2 thin omitted)
- Extraction: 77% EXTRACTED · 23% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.82)
- Token cost: 98,725 input · 0 output

## Community Hubs (Navigation)
- Retention: log, rings, XP, 90 days
- Project docs and main flow
- The hook: check-in, skips, town
- Plan, stack and build order
- Modes, rules coach and splits
- Adaptive engine and analytics
- Family, leaderboards and honor system
- Exercise library and demos (2D/3D)
- Hard rules, style and Kara
- Training styles and onboarding
- Philippines market and validation
- Risks
- Menstrual cycle evidence

## God Nodes (most connected - your core abstractions)
1. `Carabuff Handoff` - 14 edges
2. `Core Features v1 Spec (Final)` - 10 edges
3. `F9 Exercise Library` - 8 edges
4. `Hard Rules` - 7 edges
5. `Product in One Screen` - 7 edges
6. `F4 Adaptive Workout Engine` - 7 edges
7. `Rules Coach` - 7 edges
8. `F6 Skipping Is Earned` - 7 edges
9. `F7 Streak with Rest Tokens` - 7 edges
10. `Gentle Mode / Today's Movement` - 7 edges

## Surprising Connections (you probably didn't know these)
- `F7 Streak with Rest Tokens` --implements--> `Streaks with mercy (1 rest token per week)`  [INFERRED]
  core-features.md → gym-app-plan.md
- `Product in One Screen` --conceptually_related_to--> `Core loop (reminder, check-in, adapt, earned skip, done)`  [INFERRED]
  HANDOFF.md → gym-app-plan.md
- `F9 Exercise Library` --implements--> `Exercise tags: muscle, stresses, level, place, equipment`  [INFERRED]
  core-features.md → gym-app-plan.md
- `F8 Mascot Kara Reactions` --implements--> `Carabao mascot`  [INFERRED]
  core-features.md → gym-app-plan.md
- `F20 Gear Tips` --references--> `Gym App Research Notes`  [INFERRED]
  core-features.md → gym-app-research.md

## Hyperedges (group relationships)
- **Exercise Demo Pipeline (pose data to 2D/3D)** — core_features_f9_exercise_library, core_features_figure_rig, core_features_f24_3d_demo_figure, core_features_three_js [EXTRACTED 1.00]
- **The Hook: Check-in, Adapt, Earned Skip** — core_features_f3_daily_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Values calculated from the log, not stored** — gym_app_plan_data_model, core_features_f7_streak_rest_tokens, core_features_f13_xp_levels_badges [INFERRED 0.85]
- **Retention Through the First 3 Months** — core_features_f15_activity_rings, core_features_f18_first_90_days, core_features_f7_streak_rest_tokens, core_features_f8_kara_reactions [INFERRED 0.85]

## Communities (13 total, 2 thin omitted)

### Community 0 - "Retention: log, rings, XP, 90 days"
Cohesion: 0.18
Nodes (14): F12 Backup: Export and Import, F13 XP, Levels and Badges, F15 Activity Rings and Streak Cards, F18 First 90 Days Journey, F5 Workout Session and Lifting Log, F7 Streak with Rest Tokens, Warm-up and Auto Ramp-up Sets, Behm 2016: Static vs Dynamic Stretching (+6 more)

### Community 1 - "Project docs and main flow"
Cohesion: 0.23
Nodes (13): Carabuff AI Assistant Rules (CLAUDE.md), F20 Gear Tips, Final Screens and Main Flow, Core Features v1 Spec (Final), Carabuff Gym App Plan, Evidence Summary by Feature, Gym App Research Notes, BrewedOps Motion Library (+5 more)

### Community 2 - "The hook: check-in, skips, town"
Cohesion: 0.20
Nodes (12): F14 Town That Grows, F3 Daily Body Check-in, F6 Skipping Is Earned, Approved Mission List, Growing town world (Baryo theme), Phase 2: Test with real people, Success metrics (week-4 retention north star), Taglish language and theme pack (+4 more)

### Community 3 - "Plan, stack and build order"
Cohesion: 0.18
Nodes (10): Planned Stack: React + Vite PWA with IndexedDB, Build Order for Version 1, F10 Reminders via Calendar File, F2 Weekly Plan, Phase 1 data model (on the phone), my-design-system skill, Tech stack (all free), Work App Idea (shared XP module reuse) (+2 more)

### Community 4 - "Modes, rules coach and splits"
Cohesion: 0.24
Nodes (9): Approved Additions P1-P11, F11 Modes: Gentle, Quiet, Advanced, F21 AI Coach (Bring Your Own Key), Quiet Mode, Split Picker, Target users: 18-30, Philippines first test market, Cowley & Schneider 2025: Women's Gym Barriers Are Social, Robinson 2024: Proximity to Failure (0-3 RIR) (+1 more)

### Community 5 - "Adaptive engine and analytics"
Cohesion: 0.20
Nodes (11): F17 Advanced Analytics, F22 Form Checker (On-device), F4 Adaptive Workout Engine, Adaptation rules table (plain rules, no AI), Advanced mode (RPE, periodization), Core loop (reminder, check-in, adapt, earned skip, done), Exercise tags: muscle, stresses, level, place, equipment, Phase 1: Solo MVP as a PWA (+3 more)

### Community 6 - "Family, leaderboards and honor system"
Cohesion: 0.22
Nodes (8): Bottom Tab Bar, F16 Family Mode + Gentle Family App, F19 Leaderboards by Showing Up, Family quest and streak-only leaderboard, Gamification (reward showing up and honesty), Streaks with mercy (1 rest token per week), Phase 3: Family mode (backend), 2025 Family Program Meta-analysis (Children Not Parents)

### Community 7 - "Exercise library and demos (2D/3D)"
Cohesion: 0.20
Nodes (9): Everkinetic / wger Art (CC BY-SA fallback), F24 3D Demo Figure (three.js), F9 Exercise Library, Home Basics Program Ladders, Open Decisions (none for v1), Plan open decisions, Cochrane: Progressive Resistance Training in Older People, 2025 Elastic Bands Meta-analysis for Older Adults (+1 more)

### Community 8 - "Hard rules, style and Kara"
Cohesion: 0.29
Nodes (4): three.js (approved for F24 only), Carabao mascot, Visual identity: jungle green #12805C, gold, cream, UI Style (green/gold/cream, Nunito, Feather, motion.dev)

### Community 9 - "Training styles and onboarding"
Cohesion: 0.38
Nodes (7): Calisthenics Ladders (2-session unlock rule), F1 Onboarding and Safety Screener, F23 Training Styles: Gym, Home Basics, Calisthenics, F8 Mascot Kara Reactions, Gentle Mode / Today's Movement, Burton 2017: Older Adult Participation Barriers, WHO: Strength and Balance 3 Days a Week for Older Adults

### Community 10 - "Philippines market and validation"
Cohesion: 0.67
Nodes (3): Phase 0: Validate (survey), Philippines Fitness Market Data (Weak, Dated), Philippines Adult Inactivity (DOST-FNRI)

## Knowledge Gaps
- **27 isolated node(s):** `Plan open decisions`, `Robinson 2024: Proximity to Failure (0-3 RIR)`, `Phase 0: Validate (survey)`, `Philippines Adult Inactivity (DOST-FNRI)`, `Risks and mitigations` (+22 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 28 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Carabuff Handoff` connect `Project docs and main flow` to `Hard rules, style and Kara`, `The hook: check-in, skips, town`, `Family, leaderboards and honor system`?**
  _High betweenness centrality (0.213) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Product in One Screen` (e.g. with `Core loop (reminder, check-in, adapt, earned skip, done)` and `Target users: 18-30, Philippines first test market`) actually correct?**
  _`Product in One Screen` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Plan open decisions`, `Robinson 2024: Proximity to Failure (0-3 RIR)`, `Phase 0: Validate (survey)` to the rest of the system?**
  _27 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `Hard Rules` connect `Hard rules, style and Kara` to `Retention: log, rings, XP, 90 days`, `Project docs and main flow`, `Plan, stack and build order`, `Adaptive engine and analytics`, `Family, leaderboards and honor system`?**
  _High betweenness centrality (0.188) - this node is a cross-community bridge._
- **Why does `F6 Skipping Is Earned` connect `The hook: check-in, skips, town` to `Retention: log, rings, XP, 90 days`, `Family, leaderboards and honor system`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._