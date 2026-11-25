# Graph Report - carabuff  (2026-11-25)

## Corpus Check
- 4 files · ~15,582 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 150 nodes · 233 edges · 17 communities (10 shown, 7 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- v1 Feature Spec and Screens
- Project Setup and Stack
- Training Styles and Sessions
- Plan Phases and Core Loop
- Brand Colors and UX Laws
- Hook: Check-in, Adapt, Earned Skip
- Splits and Customization
- Mascot, Streaks and Town
- XP and 90-Day Journey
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
- `Visual identity (deep green + soft lime)` --semantically_similar_to--> `Color rules (soft lime and deep green)`  [INFERRED] [semantically similar]
  gym-app-plan.md → ux-principles.md
- `Robinson 2024: Proximity to Failure (0-3 RIR)` --rationale_for--> `Rules coach (progression, deload, sets-per-muscle, plate math)`  [INFERRED]
  gym-app-research.md → core-features.md
- `Rules coach (progression, deload, sets-per-muscle, plate math)` --conceptually_related_to--> `Pelland/Robinson 2024: Volume Drives Muscle Growth`  [INFERRED]
  core-features.md → gym-app-research.md
- `F2 Weekly plan (split picker, fixed or rotation)` --cites--> `Training Split Is a Preference`  [INFERRED]
  core-features.md → gym-app-research.md

## Hyperedges (group relationships)
- **openGym Ideas Adopted Into Carabuff** — gym_app_research_opengym [EXTRACTED 1.00]
- **Core hook: check-in, adapt, earned skip** — core_features_f3_daily_body_check_in, core_features_f4_adaptive_workout_engine, core_features_f6_skipping_is_earned, gym_app_plan_core_loop [EXTRACTED 1.00]
- **Values calculated from the log, never stored** — core_features_f7_streak_with_rest_tokens, core_features_f13_xp_levels_badges, core_features_f15_activity_rings, core_features_f18_first_90_days_journey, gym_app_plan_data_model [EXTRACTED 1.00]
- **Simple by default: progressive disclosure** — ux_principles_rule_zero, ux_principles_two_layers, ux_principles_progressive_feature_unlock, ux_principles_cognitive_load, ux_principles_hick_s_law [INFERRED 0.85]

## Communities (17 total, 7 thin omitted)

### Community 0 - "v1 Feature Spec and Screens"
Cohesion: 0.13
Nodes (21): Bottom tab bar: Home, Plan, Check-in, Family, Activity, Carabuff Core Features v1 (FINAL), F11 Modes: gentle, quiet, advanced, F15 Activity rings and streak cards, F16 Family mode + gentle family app, F17 Advanced analytics, F22 Form checker (on-device), F26 Cardio and walking log (+13 more)

### Community 1 - "Project Setup and Stack"
Cohesion: 0.13
Nodes (14): Carabuff Project Instructions, Planned Stack (React + Vite PWA, IndexedDB), F10 Reminders via .ics calendar file, F24 3D demo figure (three.js), Open decisions (none for v1), Switching splits, three.js (approved for F24 only), my-design-system skill (+6 more)

### Community 2 - "Training Styles and Sessions"
Cohesion: 0.12
Nodes (9): Approved additions P1-P11, Calisthenics ladders, F1 Onboarding and safety screener, F23 Training styles: Gym, Home basics, Calisthenics, F5 Workout session and lifting log, Home basics program, Rules coach (progression, deload, sets-per-muscle, plate math), Warm-up, auto ramp-up sets and cool-down (+1 more)

### Community 3 - "Plan Phases and Core Loop"
Cohesion: 0.15
Nodes (16): Adaptation rules (plain rules, no AI), Advanced mode, Carabuff Gym App Plan, Core loop (reminder, check-in, adapt, earned skip, done), Open decisions (plan), Phase 0: Validate, Phase 1: Solo MVP PWA, Phase 2: Test with real people (+8 more)

### Community 5 - "Hook: Check-in, Adapt, Earned Skip"
Cohesion: 0.24
Nodes (10): F19 Leaderboards by showing up, F3 Daily body check-in, F4 Adaptive workout engine, F6 Skipping is earned, Honor system (proof of going), Mission list, Success metrics, Dutch Commitment Lottery Cluster RCT (+2 more)

### Community 6 - "Splits and Customization"
Cohesion: 0.24
Nodes (7): Custom exercises, F12 Backup export and import, F21 AI coach (bring your own key), F25 Custom splits, flexible sets, load types, units, F27 Split checker (suggests, never blocks), F2 Weekly plan (split picker, fixed or rotation), Pelland/Robinson 2024: Volume Drives Muscle Growth

### Community 7 - "Mascot, Streaks and Town"
Cohesion: 0.18
Nodes (10): F14 Town that grows, F7 Streak with rest tokens, Carabao mascot, Clucky inspiration (approach, not copy), Family quest (co-op), Gamification, Growing town, Streak with mercy (+2 more)

### Community 8 - "XP and 90-Day Journey"
Cohesion: 0.29
Nodes (6): Build order for version 1, F13 XP, levels and badges, F18 First 90 days journey, Data model (Phase 1), XP table, Gamification Meta-analyses (Small Effect)

### Community 9 - "Exercise Library and Research"
Cohesion: 0.33
Nodes (6): Everkinetic / wger images (CC BY-SA fallback), F20 Gear tips, F9 Exercise library (~40), Exercise tags (muscle, stresses, level, place, equipment), Evidence Summary by Feature, Gym App Research Notes

### Community 10 - "Habit and Retention Research"
Cohesion: 0.50
Nodes (4): Fitbod Study: Median Dropout at 19 Weeks, Lally 2010: Exercise Habits About 91 Days, Mammoth Hunters Retention Study, Singh 2024: Habit Formation Median 59-66 Days

## Knowledge Gaps
- **34 isolated node(s):** `exercises-dataset (MIT Text, Media Not Covered)`, `Autoregulation Meta-analysis (Same Gains as Fixed Plans)`, `Cochrane: Progressive Resistance Training in Older People`, `2025 Elastic Bands Meta-analysis for Older Adults`, `Knee OA: Low-Moderate Intensity Strength Training` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 48 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Carabuff Core Features v1 (FINAL)` connect `v1 Feature Spec and Screens` to `Project Setup and Stack`, `Training Styles and Sessions`, `Plan Phases and Core Loop`, `Hook: Check-in, Adapt, Earned Skip`, `Splits and Customization`, `Mascot, Streaks and Town`, `XP and 90-Day Journey`, `Exercise Library and Research`?**
  _High betweenness centrality (0.488) - this node is a cross-community bridge._
- **What connects `exercises-dataset (MIT Text, Media Not Covered)`, `Autoregulation Meta-analysis (Same Gains as Fixed Plans)`, `Cochrane: Progressive Resistance Training in Older People` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `v1 Feature Spec and Screens` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Carabuff Gym App Plan` connect `Plan Phases and Core Loop` to `v1 Feature Spec and Screens`, `Project Setup and Stack`, `Hook: Check-in, Adapt, Earned Skip`, `Mascot, Streaks and Town`, `XP and 90-Day Journey`?**
  _High betweenness centrality (0.255) - this node is a cross-community bridge._
- **Should `Project Setup and Stack` be split into smaller, more focused modules?**
  _Cohesion score 0.12631578947368421 - nodes in this community are weakly interconnected._
- **Why does `Laws of UX (30 laws)` connect `Brand Colors and UX Laws` to `Project Setup and Stack`, `Training Styles and Sessions`, `Splits and Customization`, `Mascot, Streaks and Town`, `XP and 90-Day Journey`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Should `Training Styles and Sessions` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._