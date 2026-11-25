# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- 4 files · ~10,677 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 116 nodes · 160 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 74% EXTRACTED · 26% INFERRED · 0% AMBIGUOUS · INFERRED: 42 edges (avg confidence: 0.84)
- Token cost: 117,326 input · 0 output

## Community Hubs (Navigation)
- Project docs and Kara
- Plans, sessions and coach
- Family, onboarding and gentle mode
- Adaptive engine, modes and exercises
- Streaks, XP and 90 days
- Check-in, skips and evidence
- Stack, style and budget
- Activity, analytics and form checker
- Philippines market and validation
- Risks

## God Nodes (most connected - your core abstractions)
1. `Carabuff Handoff for Any AI Assistant` - 15 edges
2. `F4 Adaptive Workout Engine (Plain Rules, No AI)` - 9 edges
3. `Carabuff AI Assistant Rules (CLAUDE.md)` - 7 edges
4. `Carabuff Core Features v1 Spec (Final)` - 7 edges
5. `F6 Skipping Is Earned` - 7 edges
6. `F16 Family Mode` - 7 edges
7. `openGym (AGPL-3.0, Ideas Only)` - 7 edges
8. `Rules Coach (Free, No AI)` - 6 edges
9. `F7 Streak with Rest Tokens` - 6 edges
10. `F9 Exercise Library (About 40)` - 6 edges

## Surprising Connections (you probably didn't know these)
- `Carabuff Handoff for Any AI Assistant` --references--> `Target users: 18-30, Philippines first test market`  [INFERRED]
  HANDOFF.md → gym-app-plan.md
- `F20 Gear Tips (Straps, Cuffs, Wraps, Sleeves)` --references--> `Gym App Research Notes`  [INFERRED]
  core-features.md → gym-app-research.md
- `Carabuff Core Features v1 Spec (Final)` --conceptually_related_to--> `Plan open decisions`  [INFERRED]
  core-features.md → gym-app-plan.md
- `F7 Streak with Rest Tokens` --implements--> `Streaks with mercy (1 rest token per week)`  [INFERRED]
  core-features.md → gym-app-plan.md
- `F9 Exercise Library (About 40)` --implements--> `Exercise tags: muscle, stresses, level, place, equipment`  [INFERRED]
  core-features.md → gym-app-plan.md

## Hyperedges (group relationships)
- **Values calculated from the log, not stored** — gym_app_plan_data_model, core_features_f7_streak_rest_tokens, core_features_f13_xp_levels_badges, core_features_f12_backup_export_import [INFERRED 0.85]
- **The Hook: Check-in, Adapt, Earned Skip** — core_features_f3_daily_body_checkin, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values Calculated From the Log, Never Stored** — handoff_derive_from_log_rule, core_features_f7_streak_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days, core_features_f12_backup_export_import [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym, core_features_progression_modes, core_features_deload_on_stall, core_features_plate_math, core_features_fixed_or_rotation_plan, core_features_f21_ai_coach_byok [EXTRACTED 1.00]

## Communities (10 total, 1 thin omitted)

### Community 0 - "Project docs and Kara"
Cohesion: 0.18
Nodes (17): Carabuff AI Assistant Rules (CLAUDE.md), Approved Additions P1-P11 (2026-11-25), F14 Town That Grows, F8 Mascot Kara Reactions, Carabuff Core Features v1 Spec (Final), Carabao mascot, Carabuff Gym App Plan, Growing town world (Baryo theme) (+9 more)

### Community 1 - "Plans, sessions and coach"
Cohesion: 0.14
Nodes (17): Optional Cool-down, Deload -10% After 2 Stalls, F21 AI Coach (Bring Your Own Key), F2 Weekly Plan, F5 Workout Session and Lifting Log, Fixed Week or Rotation Plans, Plate Math, Progression Modes: Linear and Double Progression (+9 more)

### Community 2 - "Family, onboarding and gentle mode"
Cohesion: 0.14
Nodes (14): Bottom Tab Bar: Home, Plan, Check-in, Family, Activity, F16 Family Mode, F19 Leaderboards by Showing Up, F1 Onboarding and Safety Screener, Gentle Family App for Older Members, Gentle Mode, Kara Voice Levels: Gentle, Normal, Savage, Today's Movement One-Button Session (+6 more)

### Community 3 - "Adaptive engine, modes and exercises"
Cohesion: 0.14
Nodes (16): F11 Modes: Gentle, Quiet, Advanced, F4 Adaptive Workout Engine (Plain Rules, No AI), F9 Exercise Library (About 40), Home Exercise Set (Bands, Chair, Wall), Quiet Mode (Machines First), Adaptation rules table (plain rules, no AI), Advanced mode (RPE, periodization), Core loop (reminder, check-in, adapt, earned skip, done) (+8 more)

### Community 4 - "Streaks, XP and 90 days"
Cohesion: 0.18
Nodes (15): Build Order for Version 1, F12 Backup: JSON Export and Import, F13 XP, Levels and Badges, F18 First 90 Days Journey, F7 Streak with Rest Tokens, Phase 1 data model (on the phone), Gamification (reward showing up and honesty), Streaks with mercy (1 rest token per week) (+7 more)

### Community 5 - "Check-in, skips and evidence"
Cohesion: 0.22
Nodes (10): F20 Gear Tips (Straps, Cuffs, Wraps, Sleeves), F3 Daily Body Check-in (3 Taps), F6 Skipping Is Earned, Approved Mini Mission List, Phase 2: Test with real people, Success metrics (week-4 retention north star), Autoregulation Meta-analysis (Same Gains as Fixed Plans), Dutch Commitment Lottery Cluster RCT (+2 more)

### Community 6 - "Stack, style and budget"
Cohesion: 0.25
Nodes (7): Planned Stack: React + Vite PWA with IndexedDB, F10 Reminders via Calendar (.ics) File, Out of Version 1 on Purpose, my-design-system skill, Tech stack (all free), Visual identity: jungle green #12805C, gold, cream, UI Style: Jungle Green, Gold, Cream, Nunito, Feather, motion.dev

### Community 7 - "Activity, analytics and form checker"
Cohesion: 0.29
Nodes (6): F15 Activity Rings and Streak Cards, F17 Advanced Analytics (Charts, e1RM, Periodization), F22 On-Device Form Checker, Phase 4: Polish and growth, MediaPipe / MoveNet Pose Estimation Accuracy, BrewedOps Motion Library

### Community 8 - "Philippines market and validation"
Cohesion: 0.67
Nodes (3): Phase 0: Validate (survey), Philippines Fitness Market Data (Weak, Dated), Philippines Adult Inactivity (DOST-FNRI)

## Knowledge Gaps
- **29 isolated node(s):** `Success metrics (week-4 retention north star)`, `Phase 0: Validate (survey)`, `Risks and mitigations`, `Work App Idea (shared XP module reuse)`, `Core loop (reminder, check-in, adapt, earned skip, done)` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 32 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `F4 Adaptive Workout Engine (Plain Rules, No AI)` connect `Adaptive engine, modes and exercises` to `Project docs and Kara`, `Plans, sessions and coach`, `Streaks, XP and 90 days`, `Check-in, skips and evidence`?**
  _High betweenness centrality (0.413) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `Carabuff Handoff for Any AI Assistant` (e.g. with `Carabao mascot` and `Clucky-inspired style (not a copy)`) actually correct?**
  _`Carabuff Handoff for Any AI Assistant` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Success metrics (week-4 retention north star)`, `Phase 0: Validate (survey)`, `Risks and mitigations` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Plans, sessions and coach` be split into smaller, more focused modules?**
  _Cohesion score 0.13725490196078433 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Handoff for Any AI Assistant` connect `Project docs and Kara` to `Family, onboarding and gentle mode`, `Adaptive engine, modes and exercises`, `Stack, style and budget`?**
  _High betweenness centrality (0.372) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `F4 Adaptive Workout Engine (Plain Rules, No AI)` (e.g. with `F9 Exercise Library (About 40)` and `Advanced mode (RPE, periodization)`) actually correct?**
  _`F4 Adaptive Workout Engine (Plain Rules, No AI)` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Family, onboarding and gentle mode` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._