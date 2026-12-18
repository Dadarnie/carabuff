# Carabuff: Handoff for Any AI Assistant

Read this first. Then read `core-features.md`, which is the source of truth for version 1.

## What it is
Carabuff is a gym app. It makes skipping the gym harder than going, adapts each workout to how your body feels today, and lets you bring your family in. Kara, a buff carabao (water buffalo), is the mascot. The style is playful, inspired by the alarm app Clucky but not a copy of it.

## Status (2026-12-16)
- **The product is the Unity 6 Android app in `game/`.** The React + Vite PWA in `src/` is frozen as the reference and golden tester; don't delete it.
- Audience is 13+ (teens and adults), with standard teen rules. Nothing leaves the phone: no accounts, no analytics, no server. Family mode and the AI coach are held out of v1 (`src/v1.js`).
- Currency is Iron + Coins only. Unity is clean; the frozen PWA still calls Iron "Sweat" in its game engine (see `core-features.md`, Open decisions).
- Build: `npm test` (web, 128 tests), then the Unity batch build (`game/Assets/Editor/BuildApk.cs`) writes `game/Builds/carabuff.apk`. Feature gaps between the two apps are in `parity-audit.md`.
- Code lives at github.com/Dadarnie/carabuff (public since 2026-12-18; commits use the GitHub no-reply email). Images, models and the APK go through Git LFS.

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
