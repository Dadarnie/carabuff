# Carabuff: Core Features (version 1, FINAL)

Status: **final for version 1**, 2026-11-24. Changes after this go through "Open decisions" at the bottom.
Builds on `gym-app-plan.md` (the why), `gym-app-research.md` (the evidence) and the design canvas (the look): https://claude.ai/artifact/PoWRqSmVdevXkLTYrQQbdx

Version 1 = Phase 1 solo PWA: no server, no accounts, everything on the phone.

**Priority key**
- **Must:** version 1 is pointless without it.
- **Should:** in version 1 if time allows, else version 1.1.
- **Later:** Phase 3 or 4.

**Evidence key** (from `gym-app-research.md` §6–11): Strong / Medium / Weak / Ours (untested, prove it in Phase 2).

## Summary

| # | Feature | Priority | Final screen (canvas) | Evidence |
|---|---|---|---|---|
| F1 | Onboarding and safety screener | Must | Onboarding: safety check | Strong (safety) |
| F2 | Weekly plan | Must | Weekly plan | — |
| F3 | Daily body check-in | Must | Check-in v2 | Medium |
| F4 | Adaptive workout engine | Must | (logic, shown on Session) | Strong (sore joints) / Medium (check-in) |
| F5 | Workout session and lifting log | Must | Workout session, Workout finished | — |
| F6 | Skipping is earned | Must | Skipping is earned | Medium + Ours |
| F7 | Streak with rest tokens | Must | Home v2, Activity | Medium |
| F8 | Mascot "Kara" reactions | Must | Home v2, style sheet | Ours |
| F9 | Exercise library (about 40) | Must | (inside Session) | Strong (swap rules) |
| F10 | Reminders via calendar file | Must | Weekly plan | — |
| F11 | Modes: gentle, quiet, advanced | Must (gentle, quiet), Should (advanced) | Settings and modes | Strong (gentle) |
| F12 | Backup: export and import | Must | Settings and modes | — |
| F15 | Activity rings and streak cards | Must | Activity | Medium |
| F18 | First 90 days journey | Must | Home v2, Activity | Medium-strong |
| F13 | XP, levels and badges | Should | Home v2, Finish | Medium |
| F14 | Town that grows | Should | Home (town card) | Ours |
| F16 | Family mode | Later (Phase 3) | Family town, Invite family | Weak, test it |
| F17 | Charts, estimated 1RM, periodization | Later (Phase 4) | History v2 (stats) | — |

The **hook** is F3 + F4 + F6: check in, get a workout that fits your body, and you can't skip for free. F15 and F18 keep people coming back through the first 3 months, when most quit.

**Bottom tab bar (final):** Home · Plan · (+) Check-in · Family · Activity. In version 1 the Family tab opens the Invite screen with "Coming soon". Family mode itself is Phase 3.

---

## F1. Onboarding and safety screener (Must)
**Story:** As a new user, I set up in under 2 minutes and know the app is safe for my body.
- Steps:
  1. Age gate (18+).
  2. Goal: get consistent, build muscle, lose weight, or stay healthy.
  3. Experience: new, some, or experienced.
  4. Gym days per week (2–6) and which weekdays.
  5. Where: gym, home, or both.
  6. Safety screener, 5 yes/no questions: heart condition, high blood pressure, joint or back problem, pregnancy, dizziness or chest pain when active.
  7. Meet **Kara** the carabao: pick a voice level (gentle, normal or savage).
- Any "yes" on the screener shows "check with a doctor first" and turns on gentle mode. The user can change it later.
- Shows "Carabuff gives general guidance, not medical advice."
- **Done when:** a new user reaches Home with a plan for this week; screener answers are stored only on the phone.

## F2. Weekly plan (Must)
**Story:** As a user, I know what I'm doing each day without designing a program.
- The app picks the split from days per week:
  - 2–3 days: full body.
  - 4 days: upper / lower.
  - 5–6 days: push / pull / legs.
- The user can tap a future day to switch it between training and planned rest. Planned rest counts for the streak.
- **Done when:** each planned day shows a named workout ("Leg day", 6 exercises, about 45 min).

## F3. Daily body check-in (Must)
**Story:** Before training, I tell the app how I feel in 3 taps.
- **Core (3 taps):**
  - Mood: 5 faces.
  - Energy: low, okay or high.
  - Sore spots: body cards for knee, back, shoulder, wrist (neck in the list). Each is mild or sharp. "No pain" is one tap.
- **Optional tiles:** sleep, stress, water. They can be skipped and never block the workout.
- A live summary shows what changes: "Swapping moves that load your knee."
- Position it as **comfort and safety**, never "faster gains". Research: adapting load is as good as a fixed plan, not proven better.
- **Done when:** the check-in takes 3 taps or less when nothing hurts, and it immediately changes today's workout (F4).

## F4. Adaptive workout engine (Must)
**Story:** Today's workout fits my body, not a generic template.
- Plain rules, no AI. See the rules table in `gym-app-plan.md` §5.
- The swap logic: same muscle, avoids the sore joint, same place (gym, home or chair).
- Sore joint (mild) means keep training it lighter, at low to moderate intensity, in line with the knee-OA evidence.
- Sharp pain means no workout. Show the rest screen and "see a doctor if it persists".
- Low energy, or mood "awful/low", means volume -30%.
- Advanced mode: high RPE last session plus low energy today means lower the weight.
- Each swap explains itself: "Squats swapped for glute bridges (knee)".
- **Done when:** a small test file proves that every rule produces the expected workout. This is the riskiest logic, so it gets the one runnable check.

## F5. Workout session and lifting log (Must)
**Story:** At the gym, logging a set takes one tap, and I see whether I beat last time.
- Per exercise:
  - Shows last session's numbers.
  - Pre-fills today's set from them.
  - Tap ✓ to confirm, or adjust with + and − buttons (2.5 kg steps).
- Rest timer ring after each set. Default 90 s, or 120 s in gentle mode.
- PR badge (+20 XP) when weight × reps beats your best.
- Can swap an exercise mid-session ("machine taken" or "this hurts").
- **Finish screen:** "You showed up.", time, sets, PRs, XP gained, streak, cheering Kara, share card.
- **Done when:** a 6-exercise session can be logged without typing on the keyboard.

## F6. Skipping is earned (Must) — the hook
**Story:** When I want to skip, the app makes skipping take effort, but never punishes real rest.
- Tapping "Skip?" shows the options:
  - **A mini mission of about 5 minutes,** picked to fit the check-in. Missions that load a sore joint are dimmed. The default pick never loads a sore joint.
  - **Tell a buddy why** (in version 1 this writes a reason to your log; it's shared in Phase 3).
  - **Rest counts too:** a planned rest day, or pain rest when the check-in says sharp pain. It uses no token and causes no guilt.
- Missions run on a timer with simple guided steps. **Honor system** in version 1.
- Evidence: commitment contracts raised gym visits 8–21% in a 1,629-person trial, but they used money. Our effort-based version is untested, so measure "skips turned into missions" in Phase 2 (goal: at least 30%).
- **Done when:**
  - Finishing a mission keeps the streak.
  - Skipping with no mission and no valid rest uses a rest token or breaks the streak, and Kara looks sad.

## F7. Streak with rest tokens (Must)
**Story:** My streak rewards showing up, and one bad day doesn't erase weeks.
- A day counts when it has a gym session, a mini mission or a valid rest.
- 1 free rest token per week covers one missed day automatically.
- The week row shows a Kara face for each done day.
- A broken streak fades to gray. It never flashes red.
- **Done when:** the streak is calculated from the log (not stored) and matches these rules in tests.

## F8. Mascot "Kara" reactions (Must)
**Story:** Kara, the buff carabao, feels alive and on my side.
- Name: **Kara** (fixed in version 1).
- 4 moods: determined, cheering, resting, sad (never dies or resets).
- Home hero card: Kara with a speech bubble, plus **Strength** and **Mood** stats.
  - Strength grows with sessions.
  - Mood grows with consistency.
  - Both are calculated from the log.
- About 30 lines in version 1, grouped by moment: gym day, low energy, skip, finished, PR, streak saved, rest day, 90-day milestones. English, plus the Taglish pack.
- Voice level: gentle, normal or savage. Gentle mode locks it to gentle.
- **Done when:** every key moment shows a mood plus a line, and gentle mode never uses savage lines.

## F9. Exercise library (Must)
- About 40 exercises written by us. Tags: `muscle`, `stresses`, `level`, `place`, `equipment`.
- Each one has short how-to steps, an easier and a harder variant, and a flat icon.
- Includes the 10 approved missions (see Decisions).
- **Done when:** every exercise has at least one swap for each joint it stresses.

## F10. Reminders via calendar file (Must)
- "Add reminders to my calendar" on the plan screen exports the planned days as an `.ics` file with alarms (for example 1 hour before).
- The phone's own calendar does the reminding, for free, including on iPhone.
- **Done when:** importing the file into iPhone and Android calendars creates repeating events with alerts.

## F11. Modes (Must: gentle and quiet. Should: advanced)
- **Gentle mode:** bigger text and buttons, chair, wall and walking exercises, longer rests, gentle voice only.
- **Quiet mode:** prefers machines and floor work over the free-weights area. Rationale: women's gym barriers are social, such as judgment and intimidation (Cowley 2025).
- **Advanced mode:** RPE per set (1–10). Phase 4 adds charts and periodization.

## F12. Backup: export and import (Must)
- Export all data to a JSON file. Import it on a new phone.
- A reminder to back up every 2 weeks, with "Last backup: X days ago" in Settings.
- **Done when:** export, wipe and import restores everything. This guards against data loss, since there's no server.

## F15. Activity rings and streak cards (Must)
**Story:** At a glance I see today's progress and my streaks, and it feels good to close the rings.
- **3 rings,** which fill with a short animation:
  - **Move:** active minutes out of a daily goal (default 45).
  - **Train:** 1 gym session. A mini mission fills it halfway.
  - **Check-in:** done today, yes or no.
- **Date strip:** tap any day to see its rings.
- **Streak cards:** showing up, daily check-in, plus one optional habit (water). Each has a count-up number and a 7-day bar.
- Respects reduced motion: no animation when the phone asks for it.
- Version 1 has no separate History screen. Activity replaces it, and the stats screen moves to Phase 4 (F17).
- Design source: BrewedOps Motion Library "Fitness activity rings" and "Habit tracker with streaks". Check each card's code and dependencies before copying. Prefer motion.dev over GSAP.
- **Done when:** ring values come from the log, and the animation works and turns off with reduced motion.

## F18. First 90 days journey (Must)
**Story:** In my first 3 months, when most people quit, the app gives me extra support.
- Milestones at **day 7, 30, 60 and 90** of showing up (streak days, not calendar days).
  - Each gives a badge and a special Kara line.
  - Day 90 gives a "Habit formed" badge.
- Days 1–90: Kara uses extra-encouraging lines, and the Home card shows "Day 23 of 90".
- After day 90, it switches to normal mode.
- Evidence: habit formation takes a median of 59–66 days, and about 91 days for exercise (Singh 2024, Lally 2010). App dropout peaks around week 19 (Fitbod).
- **Done when:** milestone days are calculated from the log and each one triggers once.

## F13. XP, levels and badges (Should)
- XP table and badges from `gym-app-plan.md` §5b. XP is calculated from the log.
- The F18 milestone badges count as badges.
- Level-up: Kara gets buffer, with a short pop animation.
- **Done when:** XP is the same after export and import, because it's calculated, not stored.

## F14. Town that grows (Should)
- 10 buildings unlocked by level or streak milestones.
- Version 1 is a static picture per stage. No town-building game yet.

## F16. Family mode (Later, Phase 3)
- Groups, invite by code or QR, nudges, family quest, a leaderboard by streak, the shared town.
- Needs a backend. Spec in `gym-app-plan.md` Phase 3.
- Evidence is **weak**: family programs raised children's activity, not parents' (2025 meta-analysis). Test before investing. Keep it flexible and judgment-free.

## F17. Advanced analytics (Later, Phase 4)
Progress charts, the stats screen (History v2), estimated 1RM, weekly volume per muscle, periodization blocks with deloads.

---

## Build order for version 1
1. Data model + F4 rules engine + its test (`gym-app-plan.md` §9).
2. F9 exercise library and missions.
3. F1 onboarding → F2 plan → F3 check-in → F5 session.
4. F6 skip flow → F7 streak → F15 Activity → F18 90 days.
5. F8 Kara lines and moods → F11 modes → F10 reminders → F12 backup.
6. Should items if time allows: F13, F14.

## Out of version 1 on purpose
Accounts, server, push notifications, AI, photo food logging, voice logging, social feed, payments, separate history and stats screen.

## Final screens (canvas)
- **Use:**
  - Home v2
  - Check-in v2
  - Skipping is earned
  - Weekly plan
  - Workout session
  - Workout finished
  - Activity
  - Settings and modes
  - Onboarding: safety check
- **Phase 3:** Invite family, Family town.
- **Phase 4:** History v2 (stats).
- **Replaced:** Home (v1), Body check-in (v1) and History (v1) are kept on the canvas for reference only.

## Decisions (all final)
1. **Proof of going:** honor system in version 1. No location or photo checks. Revisit only if testers say it's too easy to cheat.
2. **Mascot voice levels:** 3 levels (gentle, normal, savage). Gentle mode locks the voice to gentle.
3. **Mascot name:** Kara.
4. **Screens:** the v2 set, as listed above.
5. **Activity rings:** Must. They replace the separate History screen in version 1.
6. **First 90 days journey:** in version 1.
7. **App name:** Carabuff. Check the Play Store, domain and trademark before launch.
8. **Mission list:** approved. Each mission is tagged with the joints it stresses, so the check-in can dim it:

| Mission | Time | Stresses | Gentle mode |
|---|---|---|---|
| Walk | 5 min | none | yes |
| Stretch and mobility | 5 min | none | yes |
| Glute bridges | 3 × 12 | none | yes |
| Dead bug | 3 × 10 | none (back-friendly) | no |
| Chair squats | 3 × 8 | knee | yes |
| Wall sit | 2 min | knee | no |
| Plank | 3 × 30 s | wrist, shoulder, back | no |
| Incline push-ups | 3 × 10 | wrist, shoulder | no |
| Shadow boxing | 3 min | shoulder | no |
| Tell a buddy why | — | — | yes |

## Open decisions
None for version 1.
