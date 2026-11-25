# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- Corpus is ~11,439 words - fits in a single context window. You may not need a graph.

## Summary
- 136 nodes · 204 edges · 13 communities (11 shown, 2 thin omitted)
- Extraction: 75% EXTRACTED · 25% INFERRED · 0% AMBIGUOUS · INFERRED: 51 edges (avg confidence: 0.83)
- Token cost: 96,570 input · 0 output

## Community Hubs (Navigation)
- Project docs and Kara
- Plans, stack and AI coach
- Training styles and onboarding
- Family mode and v1 scope
- Exercise library and demos
- Skips, decisions and leaderboards
- Streaks, rings and 90 days
- Modes, analytics and form checker
- The hook: check-in and adaptive engine
- Session, warm-up and XP
- Philippines market and validation
- Risks
- Menstrual cycle evidence

## God Nodes (most connected - your core abstractions)
1. `Carabuff Handoff for Any AI Assistant` - 14 edges
2. `F4 Adaptive workout engine` - 9 edges
3. `Rules coach (free, no AI)` - 9 edges
4. `Gym App Research Notes` - 7 edges
5. `F6 Skipping is earned` - 7 edges
6. `F7 Streak with rest tokens` - 7 edges
7. `Gentle mode` - 7 edges
8. `F16 Family mode + gentle family app` - 7 edges
9. `Carabuff AI Assistant Rules (CLAUDE.md)` - 6 edges
10. `F9 Exercise library (about 40)` - 6 edges

## Surprising Connections (you probably didn't know these)
- `F7 Streak with rest tokens` --implements--> `Streaks with mercy (1 rest token per week)`  [INFERRED]
  core-features.md → gym-app-plan.md
- `F8 Mascot Kara reactions` --implements--> `Carabao mascot`  [INFERRED]
  core-features.md → gym-app-plan.md
- `Open decisions (none for version 1)` --conceptually_related_to--> `Carabuff AI Assistant Rules (CLAUDE.md)`  [INFERRED]
  core-features.md → CLAUDE.md
- `F20 Gear tips (straps, cuffs, wraps, sleeves)` --references--> `Gym App Research Notes`  [INFERRED]
  core-features.md → gym-app-research.md
- `Carabuff Handoff for Any AI Assistant` --references--> `Target users: 18-30, Philippines first test market`  [INFERRED]
  HANDOFF.md → gym-app-plan.md

## Hyperedges (group relationships)
- **Check-in, adapt, earned-skip hook loop** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, core_features_f7_streak_rest_tokens [EXTRACTED 1.00]
- **State calculated from the log (streak, XP, rings, milestones)** — core_features_derived_from_log, core_features_f7_streak_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days [EXTRACTED 1.00]
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym, core_features_progression_modes, core_features_plate_math, core_features_f21_ai_coach_byok [EXTRACTED 1.00]
- **Values calculated from the log, not stored** — gym_app_plan_data_model, core_features_f7_streak_rest_tokens, core_features_f13_xp_levels_badges, core_features_f12_backup_export_import [INFERRED 0.85]
- **Progression rules across lifting and bodyweight** — core_features_rules_coach, core_features_progression_modes, core_features_stall_deload_rule, core_features_calisthenics_ladders, core_features_home_basics_program [INFERRED 0.85]

## Communities (13 total, 2 thin omitted)

### Community 0 - "Project docs and Kara"
Cohesion: 0.17
Nodes (16): Carabuff AI Assistant Rules (CLAUDE.md), Carabuff Core Features (version 1, FINAL), F14 Town that grows, Open decisions (none for version 1), Priority key (Must / Should / Later), Carabao mascot, Carabuff Gym App Plan, Growing town world (Baryo theme) (+8 more)

### Community 1 - "Plans, stack and AI coach"
Cohesion: 0.16
Nodes (11): Planned Stack: React + Vite PWA with IndexedDB, Approved additions P1-P11 (2026-11-25), F10 Reminders via calendar file (.ics), F21 AI coach, bring your own key, F2 Weekly plan, Fixed week or rotation plan, Plate math, Split picker (full body, upper/lower, PPL, Arnold, bro split) (+3 more)

### Community 2 - "Training styles and onboarding"
Cohesion: 0.16
Nodes (13): F1 Onboarding and safety screener, F23 Training styles: Gym, Home basics, Calisthenics, F8 Mascot Kara reactions, Gentle mode, Home basics program (ladders, backpack load), Home set (bands, chair, wall, bodyweight, light dumbbells), Kara voice levels (gentle, normal, savage), Skills screen (+5 more)

### Community 3 - "Family mode and v1 scope"
Cohesion: 0.15
Nodes (11): Bottom tab bar (Home, Plan, Check-in, Family, Activity), F12 Backup: export and import, F16 Family mode + gentle family app, Version 1 = Phase 1 solo PWA (no server, no accounts), Family quest and streak-only leaderboard, Gamification (reward showing up and honesty), Streaks with mercy (1 rest token per week), Phase 1: Solo MVP as a PWA (+3 more)

### Community 4 - "Exercise library and demos"
Cohesion: 0.18
Nodes (11): Build order for version 1, Everkinetic and wger images (CC BY-SA), Exercise demonstrations (How to sheet, 2-frame SVG), F20 Gear tips (straps, cuffs, wraps, sleeves), F9 Exercise library (about 40), Phase 1 data model (on the phone), my-design-system skill, Tech stack (all free) (+3 more)

### Community 5 - "Skips, decisions and leaderboards"
Cohesion: 0.18
Nodes (12): Decisions (all final), Evidence key (Strong / Medium / Weak / Ours), F19 Leaderboards by showing up, F6 Skipping is earned, Final screens (canvas v2 set) and main flow, Mini mission (about 5 min), Approved mission list (tagged by joint stress), Phase 2: Test with real people (+4 more)

### Community 6 - "Streaks, rings and 90 days"
Cohesion: 0.26
Nodes (10): F13 XP, levels and badges, F15 Activity rings and streak cards, F18 First 90 days journey, F7 Streak with rest tokens, Fitbod Study: Median Dropout at 19 Weeks, Gamification Meta-analyses (Small Effect), Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study (+2 more)

### Community 7 - "Modes, analytics and form checker"
Cohesion: 0.20
Nodes (9): F11 Modes: gentle, quiet, advanced, F17 Advanced analytics (charts, 1RM, periodization), F22 Form checker (on-device MediaPipe/MoveNet), Main user: young men 18-30, Advanced mode (RPE, periodization), Phase 4: Polish and growth, Target users: 18-30, Philippines first test market, Cowley & Schneider 2025: Women's Gym Barriers Are Social (+1 more)

### Community 8 - "The hook: check-in and adaptive engine"
Cohesion: 0.33
Nodes (7): F3 Daily body check-in, F4 Adaptive workout engine, Adaptation rules table (plain rules, no AI), Core loop (reminder, check-in, adapt, earned skip, done), Exercise tags: muscle, stresses, level, place, equipment, Autoregulation Meta-analysis (Same Gains as Fixed Plans), Knee OA: Low-Moderate Intensity Strength Training

### Community 9 - "Session, warm-up and XP"
Cohesion: 0.25
Nodes (7): F5 Workout session and lifting log, PR badge (+20 XP), Warm-up and cool-down, Work App Idea (shared XP module reuse), XP table, Behm 2016: Static vs Dynamic Stretching, Warm-up and Cool-down Evidence (Weak to Medium)

### Community 10 - "Philippines market and validation"
Cohesion: 0.67
Nodes (3): Phase 0: Validate (survey), Philippines Fitness Market Data (Weak, Dated), Philippines Adult Inactivity (DOST-FNRI)

## Knowledge Gaps
- **26 isolated node(s):** `Shipframe App Store Screenshots`, `xtool Native iOS Route (Optional)`, `Behm 2016: Static vs Dynamic Stretching`, `Robinson 2024: Proximity to Failure (0-3 RIR)`, `Warm-up and Cool-down Evidence (Weak to Medium)` (+21 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 31 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Carabuff Handoff for Any AI Assistant` connect `Project docs and Kara` to `The hook: check-in and adaptive engine`, `Plans, stack and AI coach`, `Family mode and v1 scope`, `Modes, analytics and form checker`?**
  _High betweenness centrality (0.286) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `Carabuff Handoff for Any AI Assistant` (e.g. with `Carabao mascot` and `Clucky-inspired style (not a copy)`) actually correct?**
  _`Carabuff Handoff for Any AI Assistant` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Shipframe App Store Screenshots`, `xtool Native iOS Route (Optional)`, `Behm 2016: Static vs Dynamic Stretching` to the rest of the system?**
  _26 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `F4 Adaptive workout engine` connect `The hook: check-in and adaptive engine` to `Project docs and Kara`, `Plans, stack and AI coach`, `Exercise library and demos`, `Modes, analytics and form checker`?**
  _High betweenness centrality (0.233) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Rules coach (free, no AI)` (e.g. with `F21 AI coach, bring your own key` and `Robinson 2024: Proximity to Failure (0-3 RIR)`) actually correct?**
  _`Rules coach (free, no AI)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Why does `Rules coach (free, no AI)` connect `Plans, stack and AI coach` to `The hook: check-in and adaptive engine`, `Training styles and onboarding`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._