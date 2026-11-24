# Graph Report - carabuff  (2026-11-24)

## Corpus Check
- Corpus is ~5,200 words - fits in a single context window. You may not need a graph.

## Summary
- 71 nodes · 80 edges · 12 communities (6 shown, 6 thin omitted)
- Extraction: 74% EXTRACTED · 26% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.87)
- Token cost: 107,237 input · 0 output

## Community Hubs (Navigation)
- Core hook and workout loop
- Project docs and phases
- Target users and research
- Gamification and data model
- Mascot and visual identity
- Family mode and retention
- Reminders and risks
- Validation survey
- Testing and success metrics
- History and insights
- Weekly plan
- Open decisions

## God Nodes (most connected - your core abstractions)
1. `Carabuff (project overview)` - 6 edges
2. `Core Features version 1 spec` - 5 edges
3. `F6 Skipping is earned` - 5 edges
4. `Gamification (reward showing up and honesty)` - 5 edges
5. `Women: barriers are social, not knowledge` - 5 edges
6. `The hook: F3 + F4 + F6` - 4 edges
7. `F3 Daily body check-in` - 4 edges
8. `F4 Adaptive workout engine` - 4 edges
9. `F11 Modes: gentle, quiet, advanced` - 4 edges
10. `Adaptation rules table (plain rules, no AI)` - 4 edges

## Surprising Connections (you probably didn't know these)
- `The hook: F3 + F4 + F6` --semantically_similar_to--> `Core loop (reminder, check-in, adapt, earned skip, done)`  [INFERRED] [semantically similar]
  core-features.md → gym-app-plan.md
- `F11 Modes: gentle, quiet, advanced` --implements--> `Advanced mode (RPE, periodization)`  [INFERRED]
  core-features.md → gym-app-plan.md
- `Target users: 18-30, Philippines first test market` --cites--> `Women: barriers are social, not knowledge`  [INFERRED]
  gym-app-plan.md → gym-app-research.md
- `Core loop (reminder, check-in, adapt, earned skip, done)` --cites--> `Why people quit apps`  [INFERRED]
  gym-app-plan.md → gym-app-research.md
- `Carabuff (project overview)` --references--> `Gym App Research Notes`  [EXTRACTED]
  CLAUDE.md → gym-app-research.md

## Hyperedges (group relationships)
- **Carabuff hook: check-in, adapt, earned skip** — core_features_f3_daily_body_checkin, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, core_features_mission_list [EXTRACTED 1.00]
- **Values calculated from the log, not stored** — gym_app_plan_data_model, core_features_f7_streak_rest_tokens, core_features_f13_xp_levels_badges, core_features_f12_backup_export_import [INFERRED 0.85]
- **Menstrual cycle evidence base** — gym_app_research_niering_2024, gym_app_research_blagrove_2020, gym_app_research_colenso_semple_2023, gym_app_research_menstrual_cycle_weak_evidence [EXTRACTED 1.00]

## Communities (12 total, 6 thin omitted)

### Community 0 - "Core hook and workout loop"
Cohesion: 0.15
Nodes (15): F12 Backup: export and import, F13 XP, levels and badges, F3 Daily body check-in, F4 Adaptive workout engine, F5 Workout session and lifting log, F6 Skipping is earned, F9 Exercise library (about 40), Approved mini mission list (joint-tagged) (+7 more)

### Community 1 - "Project docs and phases"
Cohesion: 0.25
Nodes (10): Carabuff (project overview), Design canvas artifact, Graphify setup (blocked, not on PATH), F17 Advanced analytics (Phase 4), Core Features version 1 spec, Advanced mode (RPE, periodization), Carabuff Gym App Plan, Phase 1: Solo MVP as a PWA (+2 more)

### Community 2 - "Target users and research"
Cohesion: 0.18
Nodes (10): F11 Modes: gentle, quiet, advanced, F1 Onboarding and safety screener, Target users: 18-30, Philippines first test market, Burton 2017 systematic review, Cowley & Schneider 2025 (PLOS ONE, 279 women), 2026 Frontiers review (12+ week programs), Mammoth Hunters retention study 2026, Older adults: fear and misinformation (+2 more)

### Community 3 - "Gamification and data model"
Cohesion: 0.28
Nodes (9): Planned stack: React + Vite PWA with IndexedDB, F7 Streak with rest tokens, Phase 1 data model (on the phone), Gamification (reward showing up and honesty), Streaks with mercy (1 rest token per week), my-design-system skill, Tech stack (all free), Work App Idea (shared XP module reuse) (+1 more)

### Community 4 - "Mascot and visual identity"
Cohesion: 0.29
Nodes (7): F14 Town that grows, F8 Mascot reactions, Mascot voice levels: gentle, normal, savage, Carabao mascot, Growing town world (Baryo theme), Taglish language and theme pack, Visual identity: jungle green #12805C, gold, cream

### Community 5 - "Family mode and retention"
Cohesion: 0.33
Nodes (6): F16 Family mode (Phase 3), Family quest and streak-only leaderboard, Phase 3: Family mode (backend), Fitbod dropout study (median 19 weeks), Social support as strongest retention lever, Why people quit apps

## Knowledge Gaps
- **26 isolated node(s):** `Planned stack: React + Vite PWA with IndexedDB`, `Graphify setup (blocked, not on PATH)`, `F2 Weekly plan`, `F10 Reminders via calendar file`, `F12 Backup: export and import` (+21 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 27 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `F11 Modes: gentle, quiet, advanced` connect `Target users and research` to `Project docs and phases`?**
  _High betweenness centrality (0.311) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Women: barriers are social, not knowledge` (e.g. with `Target users: 18-30, Philippines first test market` and `F11 Modes: gentle, quiet, advanced`) actually correct?**
  _`Women: barriers are social, not knowledge` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Planned stack: React + Vite PWA with IndexedDB`, `Graphify setup (blocked, not on PATH)`, `F2 Weekly plan` to the rest of the system?**
  _26 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Core hook and workout loop` be split into smaller, more focused modules?**
  _Cohesion score 0.14705882352941177 - nodes in this community are weakly interconnected._
- **Why does `Women: barriers are social, not knowledge` connect `Target users and research` to `Gamification and data model`?**
  _High betweenness centrality (0.234) - this node is a cross-community bridge._
- **Why does `Phase 1: Solo MVP as a PWA` connect `Project docs and phases` to `Core hook and workout loop`?**
  _High betweenness centrality (0.234) - this node is a cross-community bridge._