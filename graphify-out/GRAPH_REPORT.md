# Graph Report - carabuff  (2026-11-24)

## Corpus Check
- 4 files · ~7,076 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 92 nodes · 112 edges · 18 communities (11 shown, 7 thin omitted)
- Extraction: 85% EXTRACTED · 15% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.89)
- Token cost: 95,258 input · 0 output

## Community Hubs (Navigation)
- Retention loop and rewards
- Check-in and adaptive engine
- Project and v1 spec
- Gamification and data model
- Family mode
- Modes, Activity and motion
- Target users and research
- Onboarding, plan and safety
- Core loop and phases
- Skipping is earned evidence
- Mascot and visual identity
- Testing and success metrics
- Philippines market data
- Plan document
- Plan open decisions
- Validation survey
- Risks

## God Nodes (most connected - your core abstractions)
1. `F4 Adaptive workout engine` - 8 edges
2. `F6 Skipping is earned` - 7 edges
3. `F13 XP, levels and badges` - 7 edges
4. `F7 Streak with rest tokens` - 6 edges
5. `F18 First 90 days journey` - 6 edges
6. `Gamification (reward showing up and honesty)` - 5 edges
7. `Carabuff (project)` - 5 edges
8. `F3 Daily body check-in` - 5 edges
9. `Gentle mode` - 5 edges
10. `Derived-from-log principle (not stored)` - 5 edges

## Surprising Connections (you probably didn't know these)
- `F4 Adaptive workout engine` --references--> `Adaptation rules table (plain rules, no AI)`  [INFERRED]
  core-features.md → gym-app-plan.md
- `Target users: 18-30, Philippines first test market` --cites--> `Women's gym barriers are social`  [INFERRED]
  gym-app-plan.md → gym-app-research.md
- `Phase 1 data model (on the phone)` --shares_data_with--> `F7 Streak with rest tokens`  [INFERRED]
  gym-app-plan.md → core-features.md
- `React + Vite PWA (planned stack)` --references--> `Tech stack (all free)`  [INFERRED]
  CLAUDE.md → gym-app-plan.md
- `F13 XP, levels and badges` --references--> `XP table`  [INFERRED]
  core-features.md → gym-app-plan.md

## Hyperedges (group relationships)
- **Values calculated from the log, not stored** — gym_app_plan_data_model, core_features_f7_streak_rest_tokens, core_features_f13_xp_levels_badges, core_features_f12_backup_export_import [INFERRED 0.85]
- **Hook loop: check in, adapted workout, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, core_features_mini_mission [EXTRACTED 1.00]
- **Progress features calculated from the log** — core_features_f7_streak_rest_tokens, core_features_f8_kara_mascot, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days [EXTRACTED 1.00]
- **Evidence that the first ~3 months decide retention** — gym_app_research_singh_2024, gym_app_research_lally_2010, gym_app_research_fitbod_dropout_study, core_features_f18_first_90_days [EXTRACTED 1.00]

## Communities (18 total, 7 thin omitted)

### Community 0 - "Retention loop and rewards"
Cohesion: 0.23
Nodes (12): F13 XP, levels and badges, F14 Town that grows, F18 First 90 days journey, F5 Workout session and lifting log, F7 Streak with rest tokens, F8 Mascot Kara reactions, Fitbod dropout study (389,481 users), Gamification and streaks evidence (+4 more)

### Community 1 - "Check-in and adaptive engine"
Cohesion: 0.24
Nodes (10): F3 Daily body check-in, F4 Adaptive workout engine, F9 Exercise library, Mini mission (5-minute skip alternative), Approved mission list, Autoregulation (load adjusted to readiness), Blagrove 2020 meta-analysis, Colenso-Semple 2023 umbrella review (+2 more)

### Community 2 - "Project and v1 spec"
Cohesion: 0.29
Nodes (8): Carabuff (project), Design canvas artifact, Graphify knowledge graph, IndexedDB on-phone storage, React + Vite PWA (planned stack), F12 Backup: export and import, Core Features version 1 spec (Phase 1 solo PWA), Evidence summary table

### Community 3 - "Gamification and data model"
Cohesion: 0.29
Nodes (8): Build order for version 1, Phase 1 data model (on the phone), Gamification (reward showing up and honesty), Streaks with mercy (1 rest token per week), my-design-system skill, Tech stack (all free), Work App Idea (shared XP module reuse), XP table

### Community 4 - "Family mode"
Cohesion: 0.38
Nodes (6): Bottom tab bar, F16 Family mode, Family quest and streak-only leaderboard, Phase 3: Family mode (backend), Family programs evidence (2025 meta-analysis), Social support as strongest retention lever

### Community 5 - "Modes, Activity and motion"
Cohesion: 0.29
Nodes (7): BrewedOps Motion Library, F11 Modes: gentle, quiet, advanced, F15 Activity rings and streak cards, F17 Advanced analytics, motion.dev, Quiet mode, Cowley & Schneider 2025 (PLOS ONE)

### Community 6 - "Target users and research"
Cohesion: 0.29
Nodes (7): Target users: 18-30, Philippines first test market, Why people quit fitness apps, Burton 2017 systematic review, Mammoth Hunters retention study (2026), Older adults: fear and misinformation, Target users: women and older adults, Philippines first, Women's gym barriers are social

### Community 7 - "Onboarding, plan and safety"
Cohesion: 0.40
Nodes (6): F10 Reminders via calendar file (.ics), F1 Onboarding and safety screener, F2 Weekly plan, Gentle mode, Mascot voice levels (gentle, normal, savage), Knee osteoarthritis strength training at low-moderate intensity

### Community 8 - "Core loop and phases"
Cohesion: 0.33
Nodes (6): Adaptation rules table (plain rules, no AI), Advanced mode (RPE, periodization), Core loop (reminder, check-in, adapt, earned skip, done), Exercise tags: muscle, stresses, level, place, equipment, Phase 1: Solo MVP as a PWA, Phase 4: Polish and growth

### Community 9 - "Skipping is earned evidence"
Cohesion: 0.50
Nodes (4): F6 Skipping is earned, Commitment devices evidence, Dutch commitment lottery cluster RCT, Stockholm gym commitment contract trial (1,629)

### Community 10 - "Mascot and visual identity"
Cohesion: 0.40
Nodes (4): Carabao mascot, Growing town world (Baryo theme), Taglish language and theme pack, Visual identity: jungle green #12805C, gold, cream

## Knowledge Gaps
- **29 isolated node(s):** `Core loop (reminder, check-in, adapt, earned skip, done)`, `Exercise tags: muscle, stresses, level, place, equipment`, `Phase 4: Polish and growth`, `Carabuff Gym App Plan`, `Plan open decisions` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 32 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `F4 Adaptive workout engine` connect `Check-in and adaptive engine` to `Retention loop and rewards`, `Core loop and phases`, `Gamification and data model`, `Onboarding, plan and safety`?**
  _High betweenness centrality (0.210) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `F4 Adaptive workout engine` (e.g. with `F9 Exercise library` and `Adaptation rules table (plain rules, no AI)`) actually correct?**
  _`F4 Adaptive workout engine` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Core loop (reminder, check-in, adapt, earned skip, done)`, `Exercise tags: muscle, stresses, level, place, equipment`, `Phase 4: Polish and growth` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `F13 XP, levels and badges` connect `Retention loop and rewards` to `Project and v1 spec`, `Gamification and data model`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Why does `F7 Streak with rest tokens` connect `Retention loop and rewards` to `Skipping is earned evidence`, `Gamification and data model`, `Onboarding, plan and safety`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._