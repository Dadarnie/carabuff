# Carabuff: Handoff for Any AI Assistant

Read this first. Then read `core-features.md`, which is the source of truth for version 1.

## What it is
Carabuff is a gym app. It makes skipping the gym harder than going, adapts each workout to how your body feels today, and lets you bring your family in. Kara, a buff carabao (water buffalo), is the mascot. The style is playful, inspired by the alarm app Clucky but not a copy of it.

## Status (2026-11-24)
- **Planning and design are done. There's no code yet.**
- The version 1 spec is final, and all decisions are closed.
- Version 1 is being built as a React + Vite PWA (see Build order in `core-features.md`). Steps 1 (rules engine), 2 (library, missions, ladders) 3 (main screens), 4 (skip flow, streak, Activity, 90 days) 5 (Kara moods, modes, calendar reminders, backup) and 6 (XP, levels, badges, town, gear tips) are done, with tests. An Android APK builds with `npm run apk`. 2D and 3D exercise demos are done. Still open: the PWA manifest and testing on a real phone. The same code will later be wrapped as an Android app for the Play Store; the PWA stays (see "Open decisions" in `core-features.md`).

## Files
| File | What |
|---|---|
| `core-features.md` | **Final version 1 spec:** 14 Must features, build order, final screens, decisions, mission list |
| `gym-app-plan.md` | The why: users, core loop, adaptation rules (§5), gamification (§5b), phases 0–4, stack (§8), data model (§9), safety (§10), metrics, risks |
| `gym-app-research.md` | Evidence with sources, and how strong the support is for each feature (§6–11) |
| `CLAUDE.md` | Rules for AI assistants on this project |
| `graphify-out/` | Knowledge graph of the docs. Open `graph.html` in a browser. `GRAPH_REPORT.md` is the summary |
| Design canvas | https://claude.ai/artifact/PoWRqSmVdevXkLTYrQQbdx (private to the owner, so share it from its Share menu first) |

## The product in one screen
- **Hook:**
  1. Check in with 3 taps: mood, energy, sore spots.
  2. The workout adapts with plain rules, no AI. Sore joints get safe swaps, and low energy means 30% less volume.
  3. "Skip?" makes you earn it: a 5-minute mission, telling a buddy why, or a valid rest.
- **Keeps people going:**
  - A streak with 1 free rest token per week.
  - Activity rings: Move, Train, Check-in.
  - Kara's reactions, with gentle, normal and savage voices.
  - A "First 90 days" journey with milestones at days 7, 30, 60 and 90.
- **Modes:** gentle (older users, joint issues), quiet (intimidated beginners: machines first), advanced (RPE).
- **Training (approved 2026-11-25):**
  - A split picker: full body, upper/lower, anterior/posterior, PPL, Arnold, bro.
  - Fixed-week or rotation plans.
  - A rules coach: progression with "why this number", deloads, a weekly 10–20 sets-per-muscle check.
  - A warm-up with auto ramp-up sets, and an optional cool-down.
  - A home program with bands and a chair.
  - Gear tips (straps, cuffs, wraps) in v1.1.
  - Exercise demos: a 2D figure rig with a drag-to-scrub slider in v1, then a rotatable three.js 3D figure in v1.1 (three.js approved for this only).
  - Later: leaderboards by showing up, an AI coach with your own key, and an on-device form checker.
- **Users:** young men aged 18–30 are the main target; women are also served. Parents and grandparents come in later through family mode (Phase 3). The Philippines is the first test market, and the app is not Filipino-only. English is the default, with an optional Taglish pack.

## Hard rules
- **$0 budget.**
  - Version 1 is a PWA with no server, no accounts, and data in IndexedDB on the phone.
  - Hosting on the Vercel free tier.
  - Reminders through an `.ics` calendar export.
- Health data never leaves the phone. The app gives general guidance, not medical advice. Sharp pain means no workout. Users are 13+ (teens and adults); not for under-13. No 18+ gate.
- **Families-safe (store path: Google Play Families policy):** no data collection, no server, no accounts, no ads or ad SDKs, everything on the phone. Never add anything that breaks this.
- **Body-image safety:** no Kara voice (savage included) mentions weight, body, food, or compares the user to others. No calorie counting, calorie restriction, or weight-loss pressure anywhere, the fat-loss goal included. Progress is measured in showing up.
- Ask the owner before adding any dependency.
- UI style:
  - Light gray background, white rounded cards, near-black feature tiles.
  - Colors: deep green `#0F5C45` (main buttons with pale lime text `#D9F5B8`, hero cards, active states), soft lime `#A6E07A` (Kara's headband, tags), pale lime tints `#E3F6CF`, orange `#FF8A3D` (rewards only), blue `#2F5BEA` (cardio), coral `#FF6B4A` (family), cream `#FBF1DF`, pale green-white `#F3FAEA` base. See the color rules in `ux-principles.md`.
  - Font: Nunito (900 for headings).
  - Feather icons, motion.dev for animation.
- Calculate streak, XP and rings from the log. Don't store them.
- The F4 rules engine needs a runnable test.

## Saved references
- BrewedOps Motion Library (free, commercial use OK): https://brewedops.cloud/motionlibrary/#app-mobile. Use its "Fitness activity rings" and "Habit tracker with streaks" cards. Prefer motion.dev over GSAP.
- Shipframe: app store screenshots at launch time. https://getshipframe.com/
- iOS without a Mac: start as a PWA. xtool is the optional native route later.

## Not decided (only after version 1)
- The database for Phase 3 family mode.
- Monetization: free, or a one-time price under ₱300. No subscription.
