# Carabuff: Core Features (version 1 spec)

Date: 2026-11-22. Builds on `gym-app-plan.md` (the why) and the design canvas (the look).
Version 1 = Phase 1 solo PWA: no server, no accounts, everything on the phone.

**Priority key**
- **Must:** version 1 is pointless without it.
- **Should:** in version 1 if time allows, else version 1.1.
- **Later:** Phase 3 or 4.

## Summary

| # | Feature | Priority | Screen on canvas |
|---|---|---|---|
| F1 | Onboarding and safety screener | Must | (to design) |
| F2 | Weekly plan | Must | (to design) |
| F3 | Daily body check-in | Must | Body check-in |
| F4 | Adaptive workout engine | Must | (logic, no screen) |
| F5 | Workout session and lifting log | Must | (to design) |
| F6 | Skipping is earned | Must | Skipping is earned |
| F7 | Streak with rest tokens | Must | Home |
| F8 | Mascot reactions | Must | Home, style sheet |
| F9 | Exercise library (about 40) | Must | (inside F5) |
| F10 | Reminders via calendar file | Must | (inside F2) |
| F11 | Modes: gentle, quiet, advanced | Must (gentle, quiet), Should (advanced) | (settings, to design) |
| F12 | Backup: export and import | Must | (settings) |
| F13 | XP, levels and badges | Should | Home, style sheet |
| F14 | Town that grows | Should | Home card |
| F15 | History and insights | Should | (to design) |
| F16 | Family mode | Later (Phase 3) | Family town |
| F17 | Charts, estimated 1RM, periodization | Later (Phase 4) | — |

The **hook** is F3 + F4 + F6: check in, get a workout that fits your body, and you can't skip for free. Everything else supports that loop.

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
  7. Meet the carabao: pick a mascot voice level (gentle, normal or savage).
- Any "yes" on the screener shows "check with a doctor first" and turns on gentle mode. The user can change it later.
- **Done when:** a new user reaches Home with a plan for this week; screener answers are stored only on the phone.

## F2. Weekly plan (Must)
**Story:** As a user, I know what I'm doing each day without designing a program.
- The app picks the split from days per week:
  - 2–3 days: full body.
  - 4 days: upper / lower.
  - 5–6 days: push / pull / legs.
- The user can move days and mark planned rest days.
- **Done when:** each planned day shows a named workout ("Leg day", 6 exercises, about 45 min).

## F3. Daily body check-in (Must)
**Story:** Before training, I tell the app how I feel in 3 taps.
- Energy: low, okay or high.
- Sore spots (multi-select): knee, lower back, shoulder, wrist, neck. Each one is mild or sharp.
- Optional note.
- **Done when:** the check-in takes 3 taps or less when nothing hurts, and it immediately changes today's workout (F4).

## F4. Adaptive workout engine (Must)
**Story:** Today's workout fits my body, not a generic template.
- Plain rules, no AI. See the rules table in `gym-app-plan.md` §5.
- The swap logic: same muscle, avoids the sore joint, same place (gym, home or chair).
- Sharp pain means no workout. Show the rest screen and "see a doctor if it persists".
- Low energy means volume -30%.
- Advanced mode: high RPE last session plus low energy today means lower the weight.
- Each swap explains itself: "Squats swapped for glute bridges (knee)".
- **Done when:** a small test file proves that every rule produces the expected workout. This is the riskiest logic, so it gets the one runnable check.

## F5. Workout session and lifting log (Must)
**Story:** At the gym, logging a set takes one tap, and I see whether I beat last time.
- Per exercise:
  - Shows last session's numbers.
  - Pre-fills today's set from them.
  - Tap to confirm, or adjust with + and − buttons.
- Rest timer after each set. Default 90 s, or 120 s in gentle mode.
- PR badge when weight × reps beats your best.
- Can swap an exercise mid-session ("machine taken" or "this hurts").
- Finish screen: duration, sets, PRs, XP gained, and a cheering mascot.
- **Done when:** a 6-exercise session can be logged without typing on the keyboard.

## F6. Skipping is earned (Must) — the hook
**Story:** When I want to skip, the app makes skipping take effort, but never punishes real rest.
- Tapping "Skip?" shows the options:
  - **A mini mission of about 5 minutes,** picked to fit the check-in. Missions that load a sore joint are dimmed.
  - **Tell a buddy why** (in version 1 this writes a reason to your log; it's shared in Phase 3).
  - **Rest counts too:** a planned rest day, or pain rest when the check-in says sharp pain. It uses no token and causes no guilt.
- Missions run on a timer with simple guided steps. It's an honor system in version 1.
- **Done when:**
  - Finishing a mission keeps the streak.
  - Skipping with no mission and no valid rest uses a rest token or breaks the streak, and the carabao looks sad.

## F7. Streak with rest tokens (Must)
**Story:** My streak rewards showing up, and one bad day doesn't erase weeks.
- A day counts when it has a gym session, a mini mission or a valid rest.
- 1 free rest token per week covers one missed day automatically.
- The week row shows a mascot face for each done day.
- A broken streak fades to gray. It never flashes red.
- **Done when:** the streak is calculated from the log (not stored) and matches these rules in tests.

## F8. Mascot reactions (Must)
**Story:** The carabao feels alive and on my side.
- 4 moods: determined, cheering, resting, sad. They're already on the style sheet.
- About 30 lines in version 1, grouped by moment: gym day, low energy, skip, finished, PR, streak saved, rest day. English, plus the Taglish pack.
- Voice level from onboarding: gentle, normal or savage.
- **Done when:** every key moment shows a mood plus a line, and gentle mode never uses savage lines.

## F9. Exercise library (Must)
- About 40 exercises written by us. Tags: `muscle`, `stresses`, `level`, `place`, `equipment`.
- Each one has short how-to steps, an easier and a harder variant, and a flat icon.
- **Done when:** every exercise has at least one swap for each joint it stresses.

## F10. Reminders via calendar file (Must)
- One tap exports the planned days as an `.ics` file with alarms (for example 1 hour before).
- The phone's own calendar does the reminding, for free, including on iPhone.
- **Done when:** importing the file into iPhone and Android calendars creates repeating events with alerts.

## F11. Modes (Must: gentle and quiet. Should: advanced)
- **Gentle mode:** bigger text and buttons, chair, wall and walking exercises, longer rests, softer mascot lines.
- **Quiet mode:** prefers machines and floor work over the free-weights area.
- **Advanced mode:** RPE per set (1–10). Phase 4 adds charts and periodization.

## F12. Backup: export and import (Must)
- Export all data to a JSON file. Import it on a new phone.
- A reminder to back up every 2 weeks.
- **Done when:** export, wipe and import restores everything. This guards against data loss, since there's no server.

## F13. XP, levels and badges (Should)
- XP table and badges from `gym-app-plan.md` §5b. XP is calculated from the log.
- Level-up: the carabao gets buffer, with a short pop animation.
- **Done when:** XP is the same after export and import, because it's calculated, not stored.

## F14. Town that grows (Should)
- 10 buildings unlocked by level or streak milestones.
- Version 1 is a static picture per stage. No town-building game yet.

## F15. History and insights (Should)
- A calendar heatmap of days moved.
- Sessions per week.
- How often a skip turned into a mission.
- Advanced: best lifts list.

## F16. Family mode (Later, Phase 3)
Groups, invite by code or QR, nudges, family quest, a leaderboard by streak, the shared town. Needs a backend. Spec in `gym-app-plan.md` Phase 3.

## F17. Advanced analytics (Later, Phase 4)
Progress charts, estimated 1RM, weekly volume per muscle, periodization blocks with deloads.

---

## Out of version 1 on purpose
Accounts, server, push notifications, AI, photo food logging, voice logging, social feed, payments.

## Screens still to design
Onboarding (F1), plan (F2), workout session (F5), finish screen, settings and modes (F11, F12), history (F15).

## Open decisions
1. ~~Proof of going~~ **Decided: honor system in version 1.** No location or photo checks. Revisit proof only if testers say it's too easy to cheat.
2. ~~Mascot voice levels~~ **Decided: keep 3 levels** (gentle, normal, savage). Gentle mode locks the voice to gentle.
3. ~~Mission list~~ **Decided: approved as below.** Each mission is tagged with the joints it stresses, so the check-in can dim it:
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
4. ~~App name~~ **Decided: Carabuff.** Check Play Store, domain and trademark before launch.
