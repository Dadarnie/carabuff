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
| F14 | Gym that grows | Should | Home (gym card), Gym tab | Ours |
| F23 | Training styles: Gym, Home basics, Calisthenics | Must | Style picker, Skills | Practical (home bands: Strong) |
| F20 | Gear tips (straps, cuffs, wraps, sleeves) | Should (v1.1) | (inside Session) | Practical, not studied |
| F24 | 3D demo figure (three.js, drag to rotate) | Should (v1.1) | Exercise demo | — |
| F25 | Custom splits, flexible sets, load types, kg/lb | Must | (to design: split builder, settings) | — |
| F26 | Cardio and walking log | Must | Log cardio | Strong (WHO guideline) |
| F27 | Split checker: suggestions, never blocks | Must | Split check | Strong (volume) / practical (recovery) |
| F28 | Make a plan for someone (e.g. a parent) | Should (v1.1, share by file/QR; live sync Phase 3) | Plan for someone | Strong (older-adult guidance) |
| F29 | Flex poses and progress photos | Should | Flex poses | Practical (same pose + light makes photos comparable) |
| F16 | Family mode + gentle family app | Later (Phase 3) | Family town, Invite family | Weak, test it |
| F19 | Leaderboards by showing up | Later (Phase 3 / later) | (to design) | — |
| F21 | AI coach, bring your own key | Later | (to design) | — |
| F22 | Form checker (on-device camera) | Later (Phase 4) | (to design) | Medium (small studies) |
| F17 | Charts, estimated 1RM, periodization | Later (Phase 4) | History v2 (stats) | — |

**Main user:** young men, late teens to 30 (the app is 13+; teens get the "Under 18" safety rules). Women and beginners are served by quiet mode. Families and older adults come in through invites, with the gentle program for them.

The **hook** is F3 + F4 + F6: check in, get a workout that fits your body, and you can't skip for free. F15 and F18 keep people coming back through the first 3 months, when most quit.

**Bottom tab bar (final):** Home · Plan · (+) Check-in · Family · Activity. In version 1 the Family tab opens the Invite screen with "Coming soon". Family mode itself is Phase 3.

---

## F1. Onboarding and safety screener (Must)
**Story:** As a new user, I set up in under 2 minutes and know the app is safe for my body.
- **5 steps max** (simple by default, see `ux-principles.md` rule zero):
  1. Goal (get consistent, build muscle, get fitter, stay healthy), on one screen.
  2. Days per week (2–6). Kara picks the weekdays and the split.
  3. Where and how you train: gym, home basics, calisthenics, or a mix (the F23 style picker). Experience is asked here as one tap: new, some, experienced.
  4. Safety screener, 5 yes/no questions: heart condition, high blood pressure, joint or back problem, pregnancy, dizziness or chest pain when active.
  5. Meet **Kara**: voice level (gentle, normal, savage). Normal is preselected.
- **Not asked in onboarding:** units (guessed from the phone's region), sets, rest, custom split, equipment. Defaults are used, and all of these are changeable later.
- **Progressive reveal:** after onboarding, Home shows only the check-in, today's workout, the streak and Kara. Other features appear on the schedule in `ux-principles.md` rule zero, each introduced once by Kara when it becomes useful. Advanced mode shows everything at once.
- Any "yes" on the screener shows "check with a doctor first" and turns on gentle mode. The user can change it later.
- Shows "Carabuff gives general guidance, not medical advice."
- **Done when:** a new user reaches Home with a plan for this week; screener answers are stored only on the phone.

## F2. Weekly plan (Must)
**Story:** As a user, I know what I'm doing each day without designing a program.
- **Split picker.** The default comes from days per week, and the user can choose another:
  | Split | Days | Each muscle per week | Default for |
  |---|---|---|---|
  | Full body 3x | 3 | 3x | 2–3 days, beginners |
  | Full body every other day | ~3.5 | ~3.5x | flexible schedules |
  | Upper / lower | 4 | 2x | 4 days |
  | Anterior / posterior | 4 | 2x | 4 days, easier on the lower back |
  | Push / pull / legs | 3 or 6 | 1x or 2x | 5–6 days |
  | Arnold (chest+back / shoulders+arms / legs) | 6 | 2x | advanced |
  | Bro split | 5 | 1x | users who want it |
  - Home and gentle programs are separate options (see F9 and F11).
- **Fixed week or rotation.**
  - Fixed: a session on set weekdays.
  - Rotation: A, B, C, A..., where the next session is the next one not yet done.
- The user can tap a future day to switch it between training and planned rest, or move a session to another day without editing the plan. Planned rest counts for the streak.
- Science note: the split is a preference. When volume is equal, frequency barely changes growth. The coach (F4) checks weekly sets per muscle instead.
- **Done when:**
  - Each planned day shows a named workout ("Leg day", 6 exercises, about 45 min).
  - Every split gives each muscle about 10–20 sets a week at default settings.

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
- **Rules coach (free, no AI):**
  - **Progression modes** per exercise:
    - Linear: add weight when all reps are done.
    - Double progression: fill the rep range, then add weight.
  - Every target says **why** it's that number: "Last time 3×10 at 40 kg, so 42.5 kg today."
  - Missed reps never add load. 2 stalls in a row trigger a deload of -10%.
  - Effort target: most working sets stop 0–3 reps short of failure (RIR shown in Advanced mode).
  - **Weekly sets-per-muscle check:** "Back: 6 sets this week, aim for 10+." It counts indirect work as half a set.
  - **Untrained hint:** "Your back hasn't had work in 7 days."
  - **Plate math:** which plates go on each side of the bar.
- **Done when:** a small test file proves that every rule produces the expected workout, including the progression and deload rules. This is the riskiest logic, so it gets the one runnable check.

## F5. Workout session and lifting log (Must)
**Story:** At the gym, logging a set takes one tap, and I see whether I beat last time.
- **Warm-up, about 5 min, skippable:**
  1. 2–3 min of easy movement.
  2. Dynamic mobility for today's muscles.
  3. 1–2 extra drills for any sore joint from the check-in.
  - Gentle mode: a 5 min walk or march in place.
  - No long static holds before heavy sets.
- **Auto ramp-up sets** before the first heavy lift: 50% × 8, 70% × 5, 85% × 2–3 of the working weight.
  - Marked "warm-up".
  - Excluded from PRs, progression and volume.
- Per exercise:
  - Shows last session's numbers.
  - Pre-fills today's set from them.
  - Tap ✓ to confirm, or adjust with + and − buttons (2.5 kg steps).
- Rest timer ring after each set. Default 90 s, or 120 s in gentle mode.
- PR badge (+20 XP) when weight × reps beats your best.
- Can swap an exercise mid-session ("machine taken" or "this hurts").
- **Cool-down, 3–5 min, optional:** easy walk or breathing, plus optional light stretching. Presented as relaxation and mobility, never as "prevents soreness".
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
- **Home set:** bands, chair, wall, bodyweight and a light dumbbell pair. It covers every muscle group, so a full program works with no gym. Evidence: elastic bands improve older adults' strength and balance (2025 meta-analysis, 25 studies).
- **Data rule:** we write our own names and instructions. exercises-dataset (MIT text) is a reference only. Never ship Gym visual media. Never copy openGym code (AGPL).
- **Demonstrations (Must):** every exercise and ladder step has a "How to" sheet, opened by tapping the exercise name or "How to" in the session, warm-up, skills and missions screens.
  - **Figure rig, no images.** One flat SVG body (head, torso, arms, legs) drawn from joint positions. Each exercise is just data: a start pose and an end pose (head, shoulder, elbow, hand, hip, knee, ankle, plus a far leg for stances), and props (chair, bench, bar, dip bars, band, weight). The app blends between the two poses.
    - Adding an exercise means adding numbers, not drawing art.
    - The real app should store joint *angles* so limbs keep their length.
  - **Drag to scrub:** a slider moves the figure through the full rep, start → end. Also Play/Pause and Start/End pose buttons. Reduced motion turns autoplay off.
  - **3 steps**, 2–3 form cues, 1–2 common mistakes, target muscles, and easier/harder variant buttons. Gear tip when relevant (F20).
  - Works offline. Media ships with the app and is never streamed.
- **Where the art comes from ($0):**
  1. **v1:** our own flat SVG poses (start and end), drawn in the Kara style. We own them, there are no license issues, and they match the app.
  2. **Fallback, check before use:** Everkinetic pose drawings (used by Workout Guide), and wger images, are reported as CC BY-SA. Commercial use is OK with attribution, and any modified image must stay CC BY-SA. Read each repo's LICENSE file and per-image license first.
  3. **v1.1:** short real video loops the owner records (own rights), for complex lifts.
  - **Never:** Gym visual, ExerciseDB or WorkoutLabs art, or ripped YouTube or app videos.
- **Done when:**
  - Every exercise has at least one swap for each joint it stresses.
  - Every gym exercise has a home alternative.
  - Every exercise and ladder step has a demo with start and end poses, steps and cues.

## F10. Reminders via calendar file (Must)
- "Add reminders to my calendar" on the plan screen exports the planned days as an `.ics` file with alarms (for example 1 hour before).
- The phone's own calendar does the reminding, for free, including on iPhone.
- **Done when:** importing the file into iPhone and Android calendars creates repeating events with alerts.

## F11. Modes (Must: gentle and quiet. Should: advanced)
- **Gentle mode:** bigger text and buttons, chair, wall, band and walking exercises, longer rests, gentle voice only.
  - **"Today's movement":** one big button that starts about 10 min of home strength and balance work.
  - Default 3 days a week, following the WHO advice for older adults.
  - Never shows weights, RPE or rankings.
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

## F14. Gym that grows (Should)
- Your own gym, shown as a 2D isometric scene in the dark + lime style. Iron from training buys equipment (squat rack, bench, dumbbell rack, machines) that you place and upgrade; the room gets more lights, plates and decor as it fills.
- Named "Buff Gym"; the tab is GYM. It is not a village: no houses or town buildings (renamed from "Town", 2026-12-11).

## F20. Gear tips (Should, v1.1)
Shown on an exercise when the check-in, a swap or repeated grip failure calls for it. Always add "If pain continues, see a professional."
| Problem | Tip |
|---|---|
| Grip gives out before the target muscle | Lasso straps; figure-8 straps for heavy pulls |
| Hand or finger pain when gripping | Straps, or thick or neutral handles |
| Wrist discomfort on presses | Wrist wraps, neutral-grip dumbbells, machines |
| Cable kickbacks or leg raises | Ankle cuff |
| Cold or stiff knees | Knee sleeves (warmth, not a fix for pain) |
| No gym | Resistance bands, chair, wall |
| Shoulder pain overhead | Landmine press, band or cable raises |

## F23. Training styles: Gym, Home basics, Calisthenics (Must)
**Story:** Whether I lift at a gym, train at home with nothing, or want bodyweight skills, the app has a real program for me.
- Picked in onboarding (new step after "Where"), and changeable in Settings. Styles can mix: for example gym on weekdays and home on Saturday.

| Style | For | Equipment |
|---|---|---|
| **Gym** | lifting, the main target | gym machines and free weights |
| **Home basics** | beginners, busy days, no gym, older users | nothing, or a band, a chair, a backpack |
| **Calisthenics** | bodyweight strength and skills | floor; a pull-up bar, dip bars or rings help |
| **Gentle** | older users (set automatically by the screener) | chair, wall, band |

- **Home basics program:** full body 3x a week, about 25–30 min. Each pattern has an easy-to-hard ladder:
  - Squat: chair sit-to-stand → bodyweight squat → split squat → Bulgarian split squat
  - Push: wall push-up → incline (table) push-up → knee push-up → push-up
  - Hinge: glute bridge → single-leg glute bridge → backpack hip thrust
  - Pull: band row → towel door row → table (inverted) row
  - Core: dead bug → plank → side plank
  - Balance and carry: single-leg stand → backpack carry
  - **Load:** add a backpack with books or water bottles once 3×15 feels easy.
- **Calisthenics ladders:** reach the top of the rep range (for example 3×8–12) in 2 sessions in a row, and the next step unlocks.
  - Kara celebrates each unlock as a badge.
  - The rules coach (F4) treats a step change like a weight increase.
  - Push: incline → push-up → diamond → archer → one-arm push-up
  - Pull: dead hang → scapular pull → negative pull-up → band-assisted pull-up → pull-up → chest-to-bar → muscle-up
  - Dip: bench dip → support hold → negative dip → dip
  - Legs: air squat → split squat → Bulgarian split squat → shrimp squat → pistol squat
  - Core: plank → hollow hold → tuck L-sit → L-sit
  - Handstand: wall plank → wall walk → chest-to-wall handstand → freestanding handstand
- **Skills screen:** each ladder is a row, showing done steps, the current step and locked steps, with today's target.
- Sore-joint swaps (F4) and missions (F6) work the same in every style. Wrist pain, for example, swaps push-ups for push-ups on fists or handles, or for band presses.
- Evidence: the bodyweight ladders are standard coaching practice. The home and band evidence is in research §16. Calisthenics-specific studies weren't searched yet.
- **Done when:** every style produces a full week plan. Every ladder step has an easier and a harder neighbour. A step unlock follows the 2-session rule in tests.

## F24. 3D demo figure (Should, v1.1)
Approved by the owner on 2026-11-25. three.js is approved as a dependency for this feature only.
- A rotatable 3D mannequin built in code with three.js: boxes and capsules for body parts, with no model files or images, so it loads fast.
- **Drag to rotate** around the lift (front, side, back). The F9 **scrub slider** still moves through the rep. Tap a body part to see the muscles it works.
- Reuses the F9 pose data, stored as joint angles, plus depth.
- **Performance:**
  - Quality levels (high, mid, low) picked by device. Low skips shadows and renders at a lower resolution.
  - Pauses when the screen or tab is hidden.
  - Cleans up when the user leaves the screen.
- Respects reduced motion. Falls back to the 2D rig when WebGL is missing or the phone is too weak.
- Build it after the 2D rig works. Pin the exact three.js version.
- **Done when:** every exercise with 2D pose data also plays in 3D, rotates smoothly on a mid-range phone, and falls back to 2D without errors.

## F25. Custom splits, flexible sets, load types and units (Must)
**Story:** I train my way: my own split, my own set counts, my own equipment and units.
- **Custom split builder:**
  - Start from any template (F2), or from blank.
  - Add, rename, reorder and delete days. Add exercises from the library with search and filters. Drag to reorder exercises.
  - Set the type of each day: lifting, calisthenics, home, cardio or rest.
  - Save as fixed week or rotation.
  - The coach (F4) still checks weekly sets per muscle and warns, never blocks: "Chest: 4 sets this week, aim for 10+."
- **Flexible set counts:**
  - Each exercise has its own default sets (1–10), rep range and rest time.
  - In a session, tap "+ Add set" or swipe to remove a set. Drop sets and top-set + back-off sets are allowed.
  - Volume and progression count the sets actually done, not the planned number.
- **Load types,** each logged the right way:

| Type | Logs | Example |
|---|---|---|
| Barbell | total weight (plate math helps) | squat 100 kg |
| Dumbbell / kettlebell | weight **per hand** (toggle: per hand or total) | 2 × 20 kg press |
| Machine / cable | stack number or weight | lat pulldown 55 |
| Bodyweight | reps only | push-ups × 15 |
| Bodyweight + added weight | added load (belt, vest, dumbbell between feet) | weighted dip +10 kg |
| Assisted | assistance as a minus (band or machine) | pull-up −20 kg assist |
| Timed hold | seconds | plank 45 s, L-sit 10 s |
| Distance / carry | distance or time + load | farmer carry 40 m × 24 kg |

- **Weighted calisthenics:** when a ladder's top step is reached (for example the dip), progression continues by adding weight in small steps (2.5 kg or 5 lb), using the "+ added weight" type. Assisted steps (band pull-ups) progress by *less* assistance.
- **Switching splits (any time):**
  - "My splits" keeps every split the user has used, so switching back is one tap. Nothing is deleted.
  - Choose when it starts: **today** or **next week**. A session in progress is never interrupted.
  - **What carries over:** all history, PRs, streak, XP and rest tokens. Progression and last weights belong to the *exercise*, not the split, so every exercise in both splits keeps its numbers. New exercises start from an estimate, or one easy calibration set.
  - Before confirming, Kara shows the change in weekly sets per muscle ("Chest 10 → 12, Back 12 → 9") and which exercises are new.
  - Calendar reminders (F10) re-export for the new days.
- **Your own exercises (custom):**
  - Create from scratch, or "Like…" an existing exercise to copy its muscles, joint tags and demo pose, then edit. Built-in exercises can also be duplicated and edited.
  - **Fields:** name, primary and secondary muscles (body map), equipment, load type, place (gym/home), one side at a time, default sets × reps and rest.
  - **Joints it loads** (knee, back, shoulder, wrist, none): **required**, because sore-joint swaps (F4) depend on it. If unsure, mark "not sure". The exercise is then never offered as a swap for a sore joint.
  - **Demo:** the user's own photo or short video (stays on the phone), or the copied pose from "Like…", or a plain card with their steps.
  - Custom exercises appear in search with a "Yours" tag, count for volume, progression and PRs like any other, and are included in backup export/import (F12).
- **Done when:**
  - Switching splits keeps every matching exercise's weights and PRs, and switching back restores the old split exactly.
  - A custom exercise with joint tags gets swapped correctly for a sore joint. One marked "not sure" is never suggested as a swap.
- **Units:**
  - Global kg or lb, set in onboarding and Settings. It can be overridden per exercise, since some gyms label machines in lb.
  - Data is stored in kg and shown in the chosen unit, so switching units never changes history.
  - Increments follow the unit: 2.5 kg or 5 lb by default. Dumbbell jumps match the user's rack (for example 2 kg or 5 lb). The user can set their available plates and dumbbells, and plate math uses them.
- **Done when:**
  - A user can build a split from blank, with any set counts, and run it.
  - Every load type logs and progresses correctly.
  - Switching kg ↔ lb shows the same history converted, with no rounding drift (stored values are unchanged).

## F26. Cardio and walking log (Must)
**Story:** My runs, walks and bike rides count too.
- **Activities:** walk, run, bike, swim, row, jump rope, hike, sports, other. Saved favorites appear first.
- **Log fields:** duration (required), and optionally distance, effort (easy, moderate, hard, or RPE in Advanced mode) and a note. Pace is calculated from distance and time.
- Manual entry in version 1. GPS tracking is later and would need location permission, which keeps the "data stays on the phone" rule.
- **Counts toward:**
  - The Move ring (F15): minutes.
  - The streak (F7): any logged cardio counts as showing up.
  - A weekly aerobic target: the WHO advice is 150–300 min of moderate activity a week.
- Cardio days can be planned in the split builder (F25). Walks also work as "skipping is earned" missions (F6).
- **Units:** distance in km or mi, following the kg/lb choice by default, changeable separately.
- **Done when:** a logged run fills the Move ring, keeps the streak and shows in history, and km ↔ mi converts without changing stored data.

## F27. Split checker (Must)
**Story:** When I build or edit a split, Kara points out problems and suggests fixes, but I decide. The app never stops me from training the way I enjoy.
- Runs when a split is saved or switched (F25), and on any plan made for someone else (F28). Free, plain rules, no AI.
- **Checks and suggestions:**

| Check | Flags when | Suggestion (one tap to apply) |
|---|---|---|
| **Volume per muscle** | under ~10 or over ~20–25 weekly sets (indirect sets count half) | add a set or exercise / move sets to another day |
| **Redundant exercises** | 3+ exercises of the same movement pattern in one session (e.g. bench + incline + machine press) | replace one with a missing pattern (e.g. a row) |
| **Overlap and recovery** | the same muscle trained hard on back-to-back days (e.g. push then shoulders; deadlift the day before squats) | swap two days, or make one of them light |
| **Balance** | push:pull far apart, quads with no hamstrings, a muscle never trained | add the missing pattern |
| **Session too long** | over ~25 working sets or about 75+ min | split it, or trim isolation work |
| **Joint load** | several exercises loading the same sore or flagged joint (from F1 or F4 tags) | joint-friendly swaps |
| **Older or gentle profile** | no balance work, or under 2–3 strength days, or high-impact moves | add balance moves, a chair version, lighter options (WHO advice) |

- **Never blocks:**
  - Every finding has **"Fix it"** and **"Keep it, I like it"**. Keeping it is remembered, so it isn't nagged again.
  - Tone: "Just a heads-up, your call."
  - Findings are ranked by importance, with at most 3 shown at once (Hick, Cognitive Load).
- Evidence and thresholds: weekly-volume guidance is from research §14. Recovery and overlap rules are common coaching practice, so they're worded as suggestions, never as warnings.
- **Later:** the optional AI coach (F21, bring your own key) can explain findings or draft a whole split in plain words. The rules still check its output.
- **Done when:** every check has a test case, "Fix it" changes the split as described, and "Keep it" saves the split unchanged with no further prompts for that finding.

## F28. Make a plan for someone (Should, v1.1)
**Story:** I can build a safe, simple plan for my mom or dad, and they get it on their own phone.
- Pick **"Make a plan for someone"** and enter their profile:
  - Age range, goal, days per week, where they train (usually home).
  - Gentle mode is the default for 60+.
  - **Joints to be careful with** (knee, back, shoulder, wrist).
- Kara drafts the plan with gentle defaults: home basics or chair and wall moves, balance work 3x a week, 10–25 min sessions, low-impact cardio such as walking. The F27 checker then runs with the stricter older-adult rules.
- **Sharing in v1.1 (no server):** a share file or QR code. They open it on their phone, and it imports into their own Carabuff.
- **Their own safety screener (F1) runs on their phone** when they open it. Health answers are theirs and are never sent to the person who made the plan.
- **Phase 3 (family mode):** live updates. The plan maker can tweak the plan and see "moved today", never health details.
- **Done when:** a plan made for a 60+ profile passes the older-adult checks, imports from a QR or file on another phone, and triggers that person's own safety screener.


## F29. Flex poses and progress photos (Should)
- A guide for progress photos: 4 core poses (relaxed front, front double biceps, back double biceps, side chest). 3 more (most muscular, abs and thigh, front lat spread) sit behind "+ 3 more".
- Each pose shows the figure rig (same SVG body as the exercise demos, F9), a front or back view tag, and 3 short tips.
- "Take photo" uses a 5-second timer. Photos stay on the phone, like all other data. Kara suggests a reshoot every 4 weeks, same spot and light.
- Entry: from Activity. Later, side-by-side compare of old and new photos.
## F16. Family mode (Later, Phase 3)
- Groups, invite by code or QR, nudges, family quest, a leaderboard by streak, the shared town.
- Needs a backend. Spec in `gym-app-plan.md` Phase 3.
- **Gentle family app** for older members:
  - "Today's movement" (F11).
  - A face-only check-in.
  - Their own house in the family town that grows as they move.
  - One-tap hearts and nudges, no typing.
  - Their moves count toward the family quest the same as a gym session.
  - Never ranked against younger members.
- Evidence is **weak**: family programs raised children's activity, not parents' (2025 meta-analysis). Test before investing. Keep it flexible and judgment-free.

## F19. Leaderboards by showing up (Later)
- Rank by days moved and streak. Never by weight, kilos or body weight.
- **Family** (Phase 3): co-op first ("Team Santos moved 18 times").
- **Friends / gym crew** (Phase 3): opt-in, the main competitive board for young men.
- **Global weekly leagues** (later): opt-in, brackets of about 30 by level.
  - Needs accounts, a server and proof against cheating, since the honor system is too easy to fake on a public board.
- Gentle-mode users see only the family co-op view by default.

## F21. AI coach (Later)
- Optional and off by default. The user brings their own AI key. The default app never calls AI.
- Drafts a week and suggests changes from the log. **The user approves every change**, and any change can be undone.

## F22. Form checker (Later, Phase 4)
- On-device pose detection (MediaPipe or MoveNet) in the browser. Video never leaves the phone.
- Scope: rep counting, squat depth, knees caving in, back angle, tempo. Simple lifts, side or front view.
- Shown as "form tips", not medical or injury advice.
- It's a new dependency, so ask the owner before adding it.

## F17. Advanced analytics (Later, Phase 4)
Progress charts, the stats screen (History v2), estimated 1RM, weekly volume per muscle, periodization blocks with deloads.

---

## Build order for version 1
1. Data model + F4 rules engine + its test (`gym-app-plan.md` §9).
2. F9 exercise library, missions, and the F23 home and calisthenics ladders.
3. F1 onboarding (with the F23 style picker) → F2 plan → F3 check-in → F5 session (warm-up first).
4. F6 skip flow → F7 streak → F15 Activity → F18 90 days.
5. F8 Kara lines and moods → F11 modes → F10 reminders → F12 backup.
6. Should items if time allows: F13, F14, F20, F24 (3D demos, after the 2D rig).

## Out of version 1 on purpose
Accounts, server, push notifications, AI, photo food logging, voice logging, social feed, payments, separate history and stats screen.

## Final screens (canvas)
**FINAL, 2026-11-25.** The canvas page "v1 Final" lays these out in flow order, one row per flow. Old v1 screens are on the "Archive" page.

**1 · Onboarding (5 steps):** Goal → Days per week → How you train → Safety check → Meet Kara → Weekly plan.

**2 · Daily loop:** Home → Check-in → Warm-up → Workout session (How to → Exercise demo) → Workout finished → Home.

**3 · Side paths:**
- Home → Skip? → mission → Home.
- Home tab bar → Activity → Log cardio → Activity.
- Plan → Calisthenics skills → How to / Start skill session.

**4 · Customize and settings (layer 2, never required):**
- Plan → Split builder → **Check and save (Split check)** → Plan. From the builder: Switch split, or Create your own exercise.
- Family tab (Invite) → **Make a plan for someone** → Edit (split builder) or Share by QR.
- Home (gear icon) → Settings → Units and equipment.

**5 · Later phases:** Invite family and Family town (Phase 3); Stats (Phase 4).

**Navigation rules:**
- Every screen has a back button, or is a tab.
- Tab bar: Home · Plan · (+) Check-in · Family · Activity. Settings is behind the gear on Home.
- No final screen links to an archived screen.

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

## Approved additions (2026-11-25)
The owner approved P1–P11 on 2026-11-25, and they're merged into the features above. Evidence is in `gym-app-research.md` §12–17.

| # | Proposal | Suggested priority |
|---|---|---|
| P1 | **Main target = young men 18–30.** Women and beginners are still served by quiet mode. Families come in through invites. | v1 (wording only) |
| P2 | **Split picker:** full body 3x, full body every other day, upper/lower, anterior/posterior, PPL, Arnold, bro split. The default comes from days per week. Fixed-week or rotation plans. | v1 (extends F2) |
| P3 | **Rules coach:** progression modes (linear, double progression) with "why this number". Missed reps never add load. Stall → deload. Warm-ups excluded. Weekly sets-per-muscle check (aim for 10–20). "Untrained for 7 days" hints. Plate math. | v1 (extends F4/F5) |
| P4 | **Home and gentle program:** bands, chair, wall, light dumbbells. A "Today's movement" one-button screen for older users. | v1 (extends F9/F11) |
| P5 | **Gear tips:** straps, figure-8, wrist wraps, ankle cuff, knee sleeves, neutral handles. Shown on an exercise when the check-in or a swap calls for it. | v1.1 |
| P6 | **Family gentle app:** grandparent's house in the town, one-tap hearts, moves count toward the family quest. | Phase 3 (extends F16) |
| P7 | **Leaderboards by showing up:** family (co-op) and friends (opt-in) in Phase 3. Global weekly leagues later, opt-in, and they need proof against cheating. | Phase 3 / later |
| P8 | **AI coach:** optional, bring your own key, you approve every change. | Later |
| P9 | **Form checker:** on-device MediaPipe or MoveNet. Rep count, squat depth, knees caving in. Video never leaves the phone. New dependency, so ask first. | Phase 4 |
| P11 | **Warm-up and cool-down:** a skippable 5-min warm-up (easy movement, dynamic mobility for today's muscles, extra drills for sore joints) plus **auto ramp-up sets** before the first heavy lift (excluded from stats). Optional 3–5 min cool-down: walk, breathing, light stretch. No static holds right before heavy sets. Never claim it prevents soreness. | v1 (extends F5) |
| P10 | **Exercise data:** keep writing our own. Use exercises-dataset (MIT text) as reference only. No Gym visual media. Never copy openGym code (AGPL). | Rule |

## Open decisions
None for version 1. P12 was approved on 2026-11-25 and is now F24.

- **2026-12-09, v2 direction (decided by owner):** Carabuff becomes a base-building strategy game (own art, Kara and carabao units) where real workouts fuel resources. Engine: Unity, chosen for the iOS path, store and Health SDKs, and genre resources. Plan and open questions are in `game-plan.md`. The React app stays as the working reference until the game logs workouts as well.
- **2026-11-25, app and PWA (decided):** the owner wants Carabuff to be a real installable app, and wants to keep the PWA. Plan: one React + Vite codebase. First it ships as a PWA (fast to test, $0, works on iPhone). Then the same code is wrapped as an Android app for the Play Store. Keep the code free of wrapper-only APIs so the PWA never breaks. Still open: which wrapper (for example Capacitor, or a Trusted Web Activity), and when to install the Android SDK. Both need the owner's OK first.
- **2026-11-25, APK (decided):** the Android output is an APK the owner can install directly on phones, without the Play Store. Play Store comes later. Recommended wrapper: Capacitor, because it puts the app files inside the APK, so it runs offline with data on the phone. A Trusted Web Activity loads the hosted site instead, so it fits less. **Approved by the owner on 2026-11-25** as a dependency, for the APK wrapper only. Add it after the web version works.
- **2026-11-25, build step 1 done:** React 19 + Vite 8, plain JavaScript, npm, code in this repo. Approved dependencies: react, react-dom, vite, @vitejs/plugin-react. Tests use Node's built-in runner (`npm test`, 21 tests). Data model change: each logged exercise also stores its `target` ({ reps, weight }), so the coach can tell a missed rep from a planned one. Swaps never pick a move that the day already has. If no safe swap exists for a mildly sore joint, the move stays with one set fewer.
- **2026-11-25, build step 2 done:** the library has 65 exercises, not about 40, because every home and calisthenics ladder step is its own exercise. Each has 3 how-to steps, 2 cues and a common mistake. There are 10 missions with joint tags (`pickMissions` puts the best fits first and dims sore-joint ones), 6 home ladders and 6 calisthenics ladders, a 2-session unlock rule and a gentle full-body day. Glute bridge is now gentle-mode, as the mission table says. Home basics has no shoulder ladder, as in F23. Deferred to build step 3: the start/end poses for the figure rig (F9 demos), which come with the demo screen. 32 tests.
- **2026-11-25, build step 3 done:** real screens for onboarding (5 steps) → weekly plan → Home → check-in → warm-up → session → finish, plus a "Rest counts too" screen for sharp pain. Data is one localStorage JSON blob on the phone (`src/store.js`); IndexedDB comes later. Choices made:
  - **Splits:** 2 days = full body A/B, 3 = full body, 4 = upper/lower, 5 = push/pull/legs + upper/lower, 6 = push/pull/legs ×2. Set counts are tuned so each main muscle gets about 9–24 sets a week (`plan.test.js`).
  - **Styles:** gentle mode (screener "yes") wins, then gym, calisthenics, home. Home, calisthenics and gentle plans are full body, capped at 3 days.
  - **Onboarding:** the "Gentle" style tile is gone. Gentle comes only from the screener, as F23 says.
  - **Home:** layer 1 only, so no Skip, Activity or Family tabs yet. The tab bar is Home · (+) Check in · Plan. "Check in anyway" on a rest day trains the first workout of the plan.
  - **Check-in:** neck is in the sore list but changes nothing yet, because no exercise is tagged with neck. The optional sleep, stress and water tiles are not built yet.
  - **Session:** starter weights are 20 kg on a bar, 10 kg on machines and dumbbells, and 0 for bodyweight. Ramp-up sets go on the first barbell lift if its working weight is 40 kg or more. PR = weight × reps beats an earlier best (no PR on the first time). The cool-down, XP and streak on the finish screen come in build steps 4–6.
  - **Not built yet:** figure-rig poses (How to is text only for now), the units screen (kg only), Advanced mode RPE.
- **2026-11-25, build step 4 done:** skip flow (F6), streak with rest tokens (F7), Activity rings and streak cards (F15), and first-90-days milestones (F18). All are calculated from the log in `src/engine/streak.js` (`streak.test.js`). Choices made:
  - **Streak:** counts days with a session, a mission, a planned rest day, a sharp-pain rest, or the weekly token. The token covers the first missed training day of each Mon–Sun week. Today never breaks the streak until the day is over, except after an explicit "Skip anyway" or "Tell a buddy why", which settle today right away (token, or a break). Days before sign-up are ignored, which fixes the mid-week sign-up issue from step 3.
  - **Skip screen:** "Skip?" is a small link under the main button on training days. Kara explains "skipping is earned" the first time. Missions are sorted by `pickMissions`, with Kara's pick on top and sore-joint ones dimmed. "Tell a buddy why" saves a reason, but it is still a skip (it uses the token), as F6's "done when" says.
  - **Missions:** honor system. The timer is optional, and minutes come from the timer or the mission's dose.
  - **Activity:** Move, Train and Check-in rings for any day this week. Check-in uses lime, not blue, because blue means cardio (Law of Similarity). Rings animate with CSS, which reduced motion turns off. The water streak card waits for the optional water tile. There are no count-up numbers yet.
  - **Tab bar:** Home · (+) Check in · Plan · Activity, shown from day 1 instead of the rule-zero "day 3" (simpler).
  - **90 days:** Home shows "Day N of 90" and the extra-encouraging lines until a 90-day best. Milestones 7/30/60/90 come from the best streak, show once on Home, and are stored as badges when you tap "Thanks, Kara".
- **2026-11-25, build step 5 done:** Kara moods and lines (F8), Settings with modes (F11), calendar reminders (F10) and backup (F12). Choices made:
  - **Kara:** 4 moods drawn in SVG (determined, cheering, resting, sad). There are 36 lines in 9 moments × 3 voices (`src/data/kara.js`), with the same line all day, seeded by the date. Gentle mode always uses gentle lines (tested). Home shows Strength (1 + sessions ÷ 3) and Mood (% of the last 14 days that counted), both from the log. The Taglish pack is not built yet.
  - **Settings:** behind the gear on Home. It has gentle, quiet and advanced toggles, Kara's voice (locked to gentle in gentle mode) and backup.
    - Turning gentle mode on or off rebuilds the plan.
    - Gentle mode makes text and buttons bigger and hides Strength and Mood. Home shows one "Start today's movement" button.
    - The gentle day is now 6 moves × 1 set. Its estimate says about 25 min, because it counts the 5-min walk warm-up and setup. That's longer than F11's "about 10 min", so trim it if testers find it long.
  - **Advanced mode:** an RPE button on each set cycles 7–10. If last time had RPE 9+ and today's energy is low, the weight drops 10%.
  - **Reminders:** the Plan screen has a training-time picker and "Add reminders to my calendar". The `.ics` file has one weekly repeating event per training day, with an alarm 1 hour before, in floating local time. The ics text is unit-tested. I have not tried importing it into real iPhone or Android calendars yet.
  - **Backup:**
    - Export downloads `carabuff-backup-DATE.json`. Import asks for confirmation, then replaces everything. Bad or newer files are rejected with a clear message.
    - Home shows a "Back up your data" card after 14 days with no backup, and Settings shows "Last backup: X days ago".
    - The export, wipe and import round trip is unit-tested. I didn't click the download buttons in the test browser.
- **2026-11-25, first APK:** Capacitor 8 (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`) with app id `app.carabuff`, plus the Android project in `android/`. Microsoft OpenJDK 21 and the Android SDK command-line tools are installed in `C:\Users\darnie\Android\` (platform-tools, Android 36, build-tools 36 and 35). All Android SDK package licenses were accepted on the owner's OK. `npm run apk` builds a debug APK (about 4 MB, Android 7.0+, target 36).
  - **Not done yet:**
    - ~~The app icon and splash are still Capacitor's defaults.~~ Done the same day: the Kara icon is an adaptive vector (`res/drawable/ic_launcher_foreground.xml`) on deep green. The Android 7 PNGs are drawn by `scripts/kara-icons.ps1` (no new dependency). The splash is deep green with Kara, also on Android 12+.
    - The Nunito font loads from Google Fonts, so offline it falls back to the system font. Bundle it later.
    - The APK is debug-signed, which is fine for sideloading. Play Store needs a release key.
    - Not tested on a real phone yet.
- **2026-11-25, build step 6 (Should items) done:** F13 XP, levels and badges, F14 town and F20 gear tips. All are calculated from the log (`src/engine/xp.js`, `src/engine/gear.js`, `xp.test.js`). Choices made:
  - **XP:** check-in 5, session 50, mission 25, honest rest day with a check-in 10, PR 20 (§5b). XP survives export and import because it's calculated (tested).
  - **Levels:** level L needs 100 + 25 × (L − 1) more XP. Titles: Rookie (levels 1–4), Regular (5–9), Grinder (10–14), Beast (15–19), Legend (20+).
  - **Level-up:** Kara grows flexing arms at level 3 and bigger ones at level 8. A level-up gives a pop animation and a "Kara got buffer" line on the finish screen.
  - **Where XP shows:** the Home Kara card shows the level and XP bar from the first workout on, as rule zero says. The finish screen shows the XP gained and "N XP to unlock the …".
  - **Badges:** first session, first PR, 4-week streak, first skip turned into a mission, and first deload (a target weight lower than the last one), plus the 4 F18 milestones. "Brought a parent" waits for Phase 3. They show on Activity.
  - **Town:** 10 buildings unlocked by level (hut 1, garden 2, court 4, shop 5, gym 7, school 9) or best streak (well 7, park 30, stage 60, clock tower 90). It's one static SVG scene, and locked buildings are faded. Open it from the Town card on Activity.
  - **Gear tips:** shown in the session only when called for. That means wrist pain on presses, shoulder pain on overhead work, a sore knee on legs, hand or wrist pain on pulls, missed reps on a pull 2 sessions in a row (grip), or bands at home. Pain tips end with "If pain continues, see a professional."
  - **Not built yet:** the 2D figure-rig demos (F9) and the F24 3D demos, which need the 2D rig first.
- **2026-11-25, 2D exercise demos done (F9):** `src/engine/rig.js` is a flat side-view figure. Each pose is a few targets: hip, trunk angle, hands and feet. Elbows and knees come from 2-bone IK, so limbs keep their length in every frame. This is a variation on "store joint angles": the targets blend smoothly and keep feet planted. The angles are computed, so F24 can still reuse them.
  - **Data:** `src/data/demos.js` has about 50 movement patterns with start and end poses and props (bar, dumbbell, bench, chair, wall, pull-up bar, dip bars, band, cable, table, door and more). Every one of the 65 exercises maps to one. Push-up variants share the push-up pattern for now.
  - **Player** (`src/screens/Demo.jsx`): drag to scrub, Play/Pause, Start/End. It autoplays a 1.2 s down and 1.2 s up loop, and autoplay is off with reduced motion. It's shown in the session's How-to sheet (with the muscles worked) and on mission screens that have an exercise.
  - **Gallery:** open the app with `#demos` to see every exercise at start, middle and end. Use it to check new pose data.
  - **Tests:** `rig.test.js` checks that every exercise has a demo, that limbs keep their length, and that the figure stays on stage. Some poses are rough (wall walk, support hold, tuck L-sit) and can be polished later.
- **2026-11-26, 3D demos done (F24):** three.js **0.187.0**, pinned exactly. It's approved for this feature only.
  - **Build:** `src/engine/rig3d.js` turns each 2D rig frame into 9 capsules plus a head. The near-side limbs sit in front and the far-side limbs behind. There are no model files, and limb lengths match the 2D rig (tested).
  - **Player** (`src/screens/Demo3D.jsx`): a "3D" button sits next to Start/Pause/End in How to.
    - Drag to rotate, and the same scrub slider moves through the rep.
    - Tapping a body part says whether this exercise works it.
    - Common props are 3D: bar, dumbbell, bench, chair, wall, pull-up bar, dip bars. The 2D view still draws all props.
  - **Performance:**
    - **Quality:** high, mid or low, picked from CPU cores and memory. Low skips shadows and renders at pixel ratio 1.
    - **Rendering:** it draws only when the rep moves or the view turns. Autoplay stops when hidden, because requestAnimationFrame pauses.
    - **Cleanup:** it disposes everything when closed.
    - **Loading:** three.js is a separate 537 kB file, loaded only when 3D is tapped.
  - **Fallbacks:** with no WebGL there is no 3D button, and if three.js fails it falls back to 2D. Reduced motion keeps autoplay off.
  - **Not checked yet:** smoothness on a mid-range phone.
- **2026-11-26, fix:** the streak start used the UTC date of sign-up, so a morning sign-up in the Philippines counted the day before. It now uses the local day.
- **2026-11-26, demos made easier to understand (2D and 3D):**
  - **Muscle colors:** the main muscle is lime and helper muscles pale lime, with a small legend. The mapping is legs → thighs and calves; chest, back and core → torso; shoulders → upper arms; arms → upper arms and forearms (`highlights()` in `rig3d.js`).
  - **2D guides:** a faint "ghost" of the other end of the rep, plus a dashed arrow for the joint that travels most. The face has an eye and a nose, so you can tell which way Kara faces. Far-side limbs are lighter, so near and far read apart. Hands are drawn as fists.
  - **Tempo:** hold the start 0.6 s, move 1.5 s (eased), hold the end 0.6 s, come back. A step label shows "Start position", "Move", "End position" or "Back to start".
  - **3D:** the same colors, a nose, and Side, Front and Back view buttons. It opens at a slight angle.
  - **Poses fixed:** dips, negative dip and support hold now lock the arms at the top, with shoulders above the bars and legs hanging.
- **2026-11-26, wider hands and feet in demos:**
  - **3D spacing:** joints sit apart by real widths: shoulders ±0.17 m, hips ±0.10 m, and each exercise has its own grip and stance (`WIDTH` in `demos.js`). Examples:
    - back squat: wide grip, shoulder-wide stance
    - bench and pull-ups: wide grip
    - split squats: hip-wide feet
    - push-ups: hands wider than shoulders
  - **3D details:** elbows and knees flare out a little between their ends. The bar spans the grip, and dumbbells sit in both hands.
  - **2D:** the far-side arm and leg are drawn slightly back and up, a light 3/4 view, so both hands and both feet show. The far side uses lighter colors.
  - **Tests:** the side view still matches the 2D rig exactly, and hands are never narrower than the shoulders unless the grip is set close on purpose.
- **2026-11-26, demo form fixes:**
  - **Bench press and dumbbell press:** the bar now lowers to mid-chest, toward the hips, with the elbows below the bench. Before, it came down toward the face like a JM press.
  - **Romanian deadlift:** hips push far back while the shoulders and bar stay over mid-foot, close to the legs. Before, the bar hung far out in front.
  - **Deadlift start:** the bar sits over mid-foot with the shoulders over it.
  - **Bent-over row:** a proper hinge, with the bar pulled straight up to the belly.
  - **Overhead press:** starts at the collarbone, in front of the chin, and finishes over the shoulders.
  - **Lateral raise:** the arm stays straight and goes out to the side. In 2D it looks shorter (`straightArms`) instead of bending like a curl, and 3D adds the sideways reach at full arm length (tested).
- **2026-11-26, game mode (decided, being planned):** the owner wants a game that keeps people training. It combines a gym-simulator avatar that gets visibly buffer from REAL logged training with a Clash of Clans-style base or gym town, built with resources earned from workouts, check-ins and missions, plus daily quests and timers. It will be **part of Carabuff**, growing F13 XP and the F14 town, not a separate game. The art style is chunky and isometric (Clucky-inspired mood, our own art). The plan is being written in a separate session as `game-mode-plan.md`. Decided the same day: solo first (social later), free with no pay-to-win, honor system for logged workouts, and a 3D isometric town. Choosing 3D approves three.js (0.187.0) for the town as well as the exercise demos.
- **2026-11-26, game mode G1 built:** the 3D isometric town, an avatar body grown from real training, a man/woman choice and a 2D avatar card on Home. Details are in `game-mode-plan.md` under Progress. three.js is now used for the town as well, as the owner approved.
- **2026-11-26, "life" and usability pass (owner request):**
  - **Sounds** are synthesized with Web Audio (no files): tap, set done, success, level up, rest-timer end, and an error buzz.
  - **Vibration** uses `navigator.vibrate` (VIBRATE permission added). Both can be turned off in Settings.
  - **Every tap** shrinks the button slightly and shows a ripple.
  - **Screens** fade up as they open, with their cards following one by one.
  - **Gradients** on hero cards, buttons and the page. All motion turns off with reduced motion.
  - **Toasts** show what happened, and **why you can't go on**. Blocked buttons now explain themselves instead of staying grey:
    - onboarding: "pick a style"
    - check-in: lists what's missing
    - past plan days, dimmed missions
    - rest timer done, skip, a workout ended with nothing logged (asks first)
  - **Bottom nav: 5 tabs** — Home · Plan · (+) Check in · Gym · Activity. Gym replaces Family until Phase 3. (Tab was "Town" until 2026-12-11.)
  - **Home dashboard:**
    - **Header:** streak, bell and settings.
    - **Hero card:** today's workout with its time, the week strip, and the Start button inside it. A "Can't today?" link goes to Skip.
    - **3 tiles:** workouts this week, level with XP bar, and town progress (each opens its tab).
    - Kara's line, and the avatar card.
  - **Notifications:**
    - **Bell inbox:** what needs you now (today's workout, streak at risk after 6 pm, backup due, turn on reminders), plus recent wins (level-ups, badges, workouts) with an unread badge.
    - **Phone reminders:** with `@capacitor/local-notifications` **8.3.1** (approved, pinned). Re-planned for the next 7 days on every app start and after each workout or mission. One at the user's reminder time on training days, and a streak saver at 8:30 pm, skipped on days already done. Turned on in Settings, which asks for permission (POST_NOTIFICATIONS added). No server.
  - **Town:** a sky-to-grass gradient behind the scene, the town fades in, tapped buildings squash and stretch with a pop sound, info cards pop in, locked ones say what level unlocks them, and the "Next:" building shows under the town.
- **2026-11-26, game mode G2 (Sweat, coins, Gym HQ, build timers):**
  - **Engine:** `src/engine/build.js`, tested in `game.test.js`. Sweat (session 50, PR 20, mission 25) and coins (check-in day 5, honest rest 10) come from the log. Only spending, building levels and the running build are stored in `db.game`, which is in the backup.
  - **Unlock vs build:** a level or streak now only unlocks a building. You spend Sweat to build it, and a real-time timer runs (1, 2, 4, 8, 12, then 24 h per level). One builder at a time. Cost: 60 Sweat × level, Gym HQ 150 × level.
  - **Gym HQ:** the old "Town gym" (was level 7) is now the Gym HQ, there from the start. Its level caps other buildings (max 5). HQ level n needs player level 3 × (n − 1), up to level 6. Each HQ level grows the base by 4 tiles per side (12 → 32). Buildings keep their fixed spots, so the new space is for G4 placing.
  - **Speed-up:** finishing a workout completes the running build. Missions don't, to keep the reward on real sessions.
  - **Existing players:** everything the old town had unlocked counts as built, so nobody loses a building. New players start with Gym HQ and Kara's hut, and the garden being built for free (1 hour).
  - **Feedback:** a toast and an inbox line when a build finishes. A phone notification is scheduled for the finish time. The finish screen shows +Sweat and "Build finished!".
  - **Not yet:** the plan's new building list (squat rack yard, running track, trophy hall and so on) still waits. It needs new 3D and 2D art, so the F14 list stays for now. Coins can't be spent until G4 (Protein shop). The 2D fallback town (no WebGL) shows unlocks only, with no build actions.
- **2026-11-26, dashboard life, safe areas, town full screen:**
  - **Kara on Home:**
    - She breathes and bobs all the time.
    - Tap her and she hops (squash and stretch), cheers, makes a pop sound and says another line.
    - The streak flame flickers, and XP bars fill in when Home opens.
    - Reduced motion turns all of this off.
  - **Safe areas:**
    - Every screen, the tab bar, the toasts, sheets and the rest overlay keep clear of the notch, the status bar and the gesture bar.
    - The CSS uses `--sat/--sab/--sal/--sar`. They read Capacitor's `--safe-area-inset-*` variables on Android and fall back to `env(safe-area-inset-*)` in browsers.
  - **Town full screen:**
    - The ⛶ button fills the screen with the town, inside the safe area, and hides the tab bar. It also asks for the browser or phone's real full screen when that's allowed.
    - ⟳ locks landscape or portrait where the device allows it. Otherwise a toast asks you to turn the phone.
    - The camera keeps the shorter side at the same zoom, so landscape shows more of the town instead of zooming in.
    - Not verified on the phone yet. The Android WebView may refuse real full screen and the orientation lock; then the in-app full screen and turning the phone by hand still work.
- **2026-11-26, game-style UI polish (patterns from popular mobile runner games, own colors and art):**
  - **Top HUD** on Home, the town and the full-screen town:
    - A hexagon level badge with an XP bar; tap it to open Activity.
    - Dark resource pills for Sweat and coins.
  - **Chunky look:**
    - Raised buttons with a darker edge that sink in when pressed.
    - Cards and tiles have a soft bottom edge.
    - The active tab sits on a tinted tile.
    - "Buff Town" and "You showed up." use an outlined white title.
  - **Reward reveal:** a full-screen "Tap to continue" screen for level-ups and finished builds, with glow, spinning rays, sparkles and the prize popping in.
    - Level-ups show buff Kara. Builds show a hammer.
    - A build that finishes during a workout stays a small toast, so the workout isn't interrupted.
  - **Kept our own palette** (green and lime), not the blue and purple of the reference. No copied art or fonts.
- **2026-11-26, check-in made clearer (user said it was confusing):**
  - Three numbered cards: 1 mood, 2 energy, 3 pain. Each shows ✓ when answered. The next unanswered card has a lime outline, the screen scrolls to it, and a 0/3 counter sits by the title.
  - **Pain is asked first as two choices:** "Nothing hurts" or "Something's sore". Only "Something's sore" shows the joint grid, with a colored legend (1× mild, 2× sharp, 3× fine) instead of small hint text.
  - **Clearer choices:** each mood face is tinted from red to green and fills when picked. Energy is three big tiles with icons.
  - **The button counts down** ("2 more to go"), and tapping it early names the step that's missing. Blocked buttons no longer look raised.
  - It's still 3 taps when nothing hurts.
- **2026-11-26, soft and floaty pass, plus a gym backdrop on Home:**
  - **No sharp edges:** the HUD level badge is round instead of a hexagon, and the HUD bar has rounded ends. The tab bar is a floating rounded pill. The 3D town uses rounded boxes with smooth shading (`RoundedBoxGeometry` from three.js's own addons, no new dependency). Ground and tiles stay flat because there are many of them.
  - **Depth:** shared soft shadow tokens (`--sh-1/2/3`) and a light top edge (`--hi`) on cards, tiles, round buttons and choice tiles. Kara casts a drop shadow.
  - **Buttons:** a glossy top light, a darker edge underneath and a soft shadow. Main buttons gently float up and down (CSS `translate`, so pressing still sinks them).
  - **Home backdrop:** `src/screens/GymScene.jsx`, our own SVG gym. A runner on a treadmill, a bench press and a lat pulldown each loop, the belt moves, and the bottom fades out. It sits in its own band between the greeting and today's card, which moved down 98 px so the people stay visible. Reduced motion stops the loops.
- **2026-11-26, Home as a game lobby over a 3D gym (inspired by mobile game lobbies, our own art):**
  - **Backdrop:** `src/screens/GymBackdrop3D.jsx` (three.js, lazy-loaded, rounded shapes) fills the whole screen behind Home.
    - A runner on a treadmill, a bench press and a lat pulldown, with the bars following the hands and the cable stretching.
    - A dumbbell rack, kettlebells, plants, windows, and Kara the coach bobbing in front.
    - It uses the same quality levels as the town (30 fps on low-end phones), pauses when the app is hidden, and stays still with reduced motion.
    - Without WebGL, the 2D `GymScene` SVG fills the screen instead.
  - **Layout:** the UI sits around the edges on see-through (frosted) panels, so the scene is never covered in the middle.
    - **Top:** HUD, greeting, streak, bell, settings.
    - **Right:** small widgets for the week, the town and your avatar.
    - **Middle:** open, so the gym shows.
    - **Bottom:** Kara's speech bubble, pointing at the 3D Kara (tap it for another line), then today's card with the main button.
    - The camera is shifted (`setViewOffset`) so the people sit in the open middle band.
  - **Removed from Home:** the level tile (the HUD shows the level), the separate avatar card (now a widget) and the backup card (the bell inbox already has it).
- **2026-11-26, 3D Kara head:** `public/models/kara-head.glb` (7.5k faces, 268 KB) replaces the boxy head on Kara in the Home gym and the town.
  - **How it was made:** Hunyuan3D-2.1's free Hugging Face demo turned Kara's 2D art into a shape. The free tier is too short for textures. Blender then colored it from the art, added the horns and simplified it. The steps and scripts are in `assets-src/README.md`.
  - **Loading:** three.js's own GLTFLoader, through `src/screens/karaModel.js`. It loads once and is shared. The boxy head shows until the model arrives, and if it fails (offline).
  - **License:** Tencent Hunyuan 3D 2.1 Community License. It doesn't apply in the EU, UK or South Korea, and above 1M monthly users a separate license is needed. Fine for the Philippines launch; recheck before any EU or UK release.
  - **Not available here:** this PC has an AMD RX 5700 XT with no CUDA, so none of these models run locally. Only the online demos work.
  - **2026-11-26 fix:** the face looked broken, because the AI-made eye and muzzle bumps had ragged color edges. The face is now rebuilt in Blender with clean shapes: round white eyes with pupils and a shine, a smooth muzzle and a curved smile. The AI shape is kept for the head, ears and headband. The model is now 9.8k faces and 329 KB. Look target noted: chunky, flat-colored, cartoony 3D, like mobile games such as Rodeo Stampede.
- **2026-11-26, jacked Kara and the cartoon restyle:**
  - **Kara:** now a full-body 3D model (`public/models/kara.glb`, built in code by `assets-src/build_kara_body.py`). She's a carabao standing on two legs with a bodybuilder V-shape: big chest, shoulders and arms, and legs that clearly don't skip leg day. Her face follows real carabao art, and she wears the lime headband and green shorts. She does a double-biceps flex every few seconds in the gym and the town. This replaces the AI-made head, whose files are deleted. The body proportions take after jacked cartoon characters, but the design is our own.
  - **Cel shading:** `src/screens/toon.js` gives both scenes cartoon shading with 3 soft light bands, including Kara.
  - **Gym:** a warm palette with a wood floor, mint walls and brighter equipment, plus warm light.
  - **Town:** grass tiles instead of white ones, sandy dirt paths along row 7 and column 5 (always free of buildings), stacked-pine and round cartoon trees, sandy base edges and warm light. The target look is chunky cartoon mobile games (Rodeo Stampede, village builders).
- **2026-11-26, all remaining v1 features built (UI polish comes next):**
  - **F25 custom splits:**
    - **My splits** (Plan › My splits) keeps every split you've used, and switching back is one tap. The plan you leave is saved as "(original)".
    - **Building a split:** start from your current plan, a template or blank. Add, rename, reorder and delete days; each day has a type (lifting, calisthenics, home, cardio or rest). Each exercise has its own sets (1–10), rep range and rest.
    - **Schedule:** a fixed week, or a rotation, where training days take the next workout in order (`plan.cycle`, `plan.cycleDone`).
    - **Switching:** starts today or next week (`pendingPlan`). Kara previews the change in sets per muscle and lists the new exercises. History, PRs and weights belong to the exercise, so they carry over.
    - **Your own exercises:**
      - "Like…" copies an exercise's muscles, joints and demo pose.
      - Saying which joints it loads is required.
      - "Not sure" counts as loading every joint, so it's never offered as a swap for a sore joint and is swapped out when any joint is sore.
      - The demo is the borrowed pose, or a plain steps card. Your own photo or video demo comes later.
    - **Load types:** barbell, dumbbell (per hand), machine, bodyweight, bodyweight + added weight, assisted (progress means less help), timed hold and distance. PRs are scored per type (`src/engine/load.js`). Bodyweight and timed moves now get rep and time PRs.
    - **Units:** kg or lb overall (guessed from the phone's region at sign-up), overridable per exercise by tapping the unit. Everything is stored in kg, so switching never changes history. Steps are 2.5 kg or 5 lb. Plate math uses your own plates (Settings). The set screen has "− Remove last set".
    - **Not done:** dragging to reorder (↑/↓ buttons instead), and a per-split rep range on progression-type ladders.
  - **F27 split checker** (`src/engine/splitcheck.js`): checks joint load, sessions over 25 sets, the same muscle trained hard on back-to-back days, volume (under 10 or over 22 sets), push vs pull balance, 3+ moves of the same pattern, and gentle rules (balance work, 2+ days). Every finding has a test.
    - Each has "Fix it" and "Keep it, I like it" (stored in `kept`), and at most 3 are shown, ranked. Gentle profiles aim for 4+ sets on legs, back and chest only.
  - **F26 cardio log:**
    - **Logging:** walk, run, bike, swim, row, jump rope, hike, sports or other, with your favorites first. Duration is the only required field; distance gives a pace. Effort is easy, moderate or hard, or RPE in Advanced mode, plus an optional note.
    - **What it counts for:** the streak (showing up), the Move ring, the Train ring and the weekly WHO target of 150–300 min (hard minutes count double, easy ones half, except walks).
    - **Rewards:** 25 XP and 25 Sweat once per day, the same as a mission (decided here).
    - **Units:** km or mi (Settings), stored in km.
    - **Where to log it:** Home (a 🏃 widget, and the day's button on cardio days) and Activity.
  - **G3 quests and chest** (`src/engine/quests.js`):
    - **Quests:** 3 a day. First check in, then train (or log cardio, or rest), then one picked by date from warm-up, beat a number, 12+ sets, a 10-minute walk, water, stretch or sleep. Water, stretch and sleep are honor-system ticks. A sore knee never gets the walk.
    - **Coins:** each finished quest pays 10 coins once (`questLog`).
    - **Weekly chest:** opens after 4 good days (trained, a mission or a planned rest day). It gives 40–80 coins and about 1 week in 3 a decoration, fixed per week. A new one comes every Monday, with no expiring timers.
    - **Where to see them:** the Town screen, and a 📜 widget on Home.
  - **G4 town:**
    - **Building list** (ids kept so saved towns stay the same): squat rack yard (level 2), running track (level 3) and protein shop (level 4). The rest garden unlocks on your first honest rest day, the new trophy hall on your first badge, and the calisthenics park on your first home or skills session. Each has a new 3D model.
    - **Edit town:** move buildings and place or put away decorations, inside the base, off the paths and not on top of anything.
    - **Protein shop:** coins only. Shirts, shorts and headbands for the avatar, and 6 decorations.
  - **F28 plan for someone:**
    - Kara drafts a gentle plan from a short profile: age range, days, place and joints to protect. It has balance work each session and an easy walk day, and the stricter checker rules run on it.
    - It's shared as a file. Sharing by QR code would need a new package, so it's not done; ask first.
    - The receiver imports it in Settings, and their own safety check runs first. Their answers stay on their phone, and any "yes" turns on gentle mode.
  - **F29 flex poses:**
    - 4 core poses plus 3 more. Each shows the demo rig (side-on), the camera view to use and 3 tips.
    - Photos use a 5-second timer with a live camera (CAMERA permission added), or fall back to the phone's camera picker.
    - Photos stay on the phone in their own storage keys and are not in the JSON backup. The first and latest photo of each pose show side by side, and the inbox reminds you after 28 days.
  - **PWA:** a manifest, Kara icons (192, 512 and SVG) and a hand-written service worker (no package) for offline use in browsers. It's not registered inside the Android app.
  - **Town from day one (owner's call, replaces the week-2 lock):** the town is open from the first day but starts basic, like a first Clash base: Gym HQ, Kara's hut, the free starter build, quests and the chest. Edit town appears from week 2, or right away in Advanced mode. The Shop button appears once the Protein shop is built.
- **2026-11-26, the planner shows the moves and warns live:**
  - **Demos:** every exercise in the split editor plays a small looping demo of the move; tap it for the full demo with steps. The add-exercise list shows a still figure.
  - **Joint tags:** each exercise shows the joints it loads. Joints sore in the last 2 weeks of check-ins, or flagged by the safety check, show in red, and the checker counts them as flagged (2+ moves on one day triggers a warning).
  - **Live warnings:** when an edit creates a new warning, Kara shows it right away with a toast and a buzz, and highlights the day and exercises involved.
  - **Speech:** for the big warnings (joint load, overlong day, overlap) she also reads it aloud with the phone's built-in Web Speech. It can be turned off in Settings ("Kara speaks warnings"). Android's in-app WebView usually has no speech, so the APK shows the toast and buzz only. Speech in the APK would need a new package; ask first.
- **2026-11-26, home and basic movements in the planner:** My splits now has templates for Home basics, Calisthenics and Gentle full body (3 days each, with today's ladder steps or the gentle set), next to the gym templates. The exercise picker has an "easy moves" filter, and "home" includes the chair moves. All 49 home and basic moves have animated demos and joint tags, so the live warnings cover them too. A copied home template keeps the moves you pick; only the built-in home plans level up their ladders automatically.
- **2026-11-26, easier to get around, less burnout:**
  - **Navigation:**
    - The Plan screen has a "Training tools" grid: My splits, Log cardio, Plan for family and Calendar.
    - Activity opens with 4 shortcuts: Cardio, Photos, Town and Badges.
  - **Take a break** (Settings › Rest, or "Need a break?" on Home), for 3, 7 or 14 days:
    - Paused days freeze the streak (they neither add to it nor break it).
    - Reminders stop, and Home shows "On a break" with "I'm back, end the break".
    - Stored in `db.pauses`.
  - **Tiredness check:** after 3 check-ins in a row with low energy or a mood of 2 or below (within 5 days), Home offers "Rest today". It makes today a planned rest day (streak-safe), or you can say "I'm okay". Low energy already trims sets (F4).
  - **Calmer nudges:** the 8:30 pm streak saver (phone and inbox) comes only once the streak is 3+ days, and can be turned off in Settings ("Evening streak saver").
- **2026-11-26, easier to find and tap things:**
  - **"Find anything"** (🔍 on Home and Plan) searches every place in the app with plain words: "cardio", "kg", "break", "shop", "backup" and so on, and every exercise by name, muscle or equipment. A place opens straight away; an exercise shows its demo.
  - **Split editor rows:** the name, joint tags and ✕ sit on top. Sets, reps, rest and ↑/↓ sit in one roomy row underneath.
  - **Home header:** a short date, a one-line greeting, and the side widgets start below the header (they used to cover the settings gear).
- **2026-11-26, Carabuff's own icons:** `src/icons.jsx` holds about 50 icons in our style: chunky, rounded, duotone (dark green outline with a lime fill, and its own colour where that helps, like a gold coin, a blue sweat drop or an orange flame).
  - **Replaced emoji** (which look different on every phone brand) in: the Home widgets and header (search, bell, gear), the Plan and Activity tool grids, Find anything, the HUD's Sweat and coins, the Town's tools, shop, quests, chest and decorations, the cardio activities, check-in energy and pain, the inbox, the finish screen and the reward screens.
  - **Toasts** are plain words now.
  - **Previews:** all the icons show at the top of the `#demos` dev page.
- **2026-11-28, colour by area:** on top of the brand green, each area of the app has one accent colour (`TONES` in `src/icons.jsx`):
  - **Areas:** train is green, cardio sky blue, rest lavender, rewards and game gold, family pink, progress teal and alerts coral. Anything else is neutral.
  - **Icons:** every icon takes its area's colours (deep outline, soft fill) and shares the same drawing rules (24 px grid, 2 px rounded lines).
  - **Icon tiles:** `IconTile` sets an icon on a soft rounded tile in its colour, used for the Home widgets, the Plan and Activity tools, Find anything and the inbox.
  - **Area cards:** cards get a light wash of their area's colour: cardio cards blue, break and tired cards lavender, quests gold.
  - **Dark and selected surfaces:** icons turn white there.
  - **Redrawn icons:** flex (now a flexed bicep), rowing and the Kara statue.
- **2026-11-28, new theme "Iron & Volt" (owner's pick, replaces the soft green that read as a plant or wellness app):**
  - **Research:** training apps use dark surfaces with one energetic accent (volt, orange or electric blue), soft greens signal wellness, and about 55% of health and fitness design systems default to dark. The owner compared three mockups and picked Iron & Volt.
  - **Colours:** charcoal page (#121418), steel cards (#1C2027 and #252A33), volt (#C8FF00) as the one main colour, with dark text on volt, light text (#F2F4F7) and grey supporting text (#9AA3AF). The tokens live at the top of `src/styles.css`, with component fixes at its end.
  - **Area colours** (icons and tiles) switched to a dark set: bright outline on a deep fill.
  - **Activity rings:** Move is volt, Train orange, Check-in blue.
  - **3D gym:** charcoal walls, a rubber floor, a glowing volt stripe with a volt light, and cool light.
  - **Phone theme colour and app manifest:** #121418.
  - **Home widgets:** slim pills (icon and number) in one row under the header, so they no longer cover today's card or the people in the gym. The avatar widget is gone (your avatar is in the Town).
  - **Today in the plan:** a volt outline instead of a fill.
  - **Contrast:** checked on Home, Plan, Activity, Town and Settings; all text passes 4.5:1. The Town keeps its bright daytime game world.
- **2026-11-30, game polish round (owner's list):**
  - **Game-style icons** (after the owner's Roblox-style examples):
    - Every icon has a glossy three-stop gradient in its area colour, a near-black outline and a drop shadow. Line-only icons get a thick dark underlay with coloured lines on top (sticker look).
    - `IconTile` is now a dark beveled tile.
    - `GameButton` is a big tile with a bold outlined label and an optional badge, used for the Town tools (Edit, Shop, Quests with an open-quest count, Ranks) and the Activity shortcuts.
  - **Swap animation:** in a workout the exercise block slides in on next/back and flips in when you swap to another variation, with a looping mini demo next to the name.
  - **Gear that helps and alternatives** (`gearFor` in `src/engine/gear.js`, `ExerciseExtras.jsx`): every How-to sheet (workout, planner, Find anything) lists up to 4 gear tips for the move and up to 6 alternatives (easier/harder, safe swaps, home options). Tapping an alternative in a workout swaps to it.
    - **Gear covered:** lifting straps, chalk, resistance band, dip belt, ankle cuff strap, knee sleeves, belt, flat shoes, wrist wraps, push-up handles, EZ bar or rope, door anchor and mat.
    - Matching uses whole words of the exercise id ("machine" doesn't match "chin").
  - **Flex poses:** each pose sits on a stage with a 2D/3D toggle (the same rig as the demos), its camera view and numbered tips.
  - **Ranks (F19 early, no server):** a weekly friends leaderboard by share code (`src/engine/leaders.js`, `Leaderboard.jsx`; Town › Ranks or Find anything).
    - Points are this week's XP-weighted showing up: workouts, missions, cardio, check-ins and PRs.
    - You pick a display name; nothing else is shared. Codes start with `CB1.` and change weekly, and older codes are listed as waiting. Honor system; online leagues need a server later.
  - **More detailed 3D:**
    - **Town:** a wooden fence around the base, lamps along the paths, drifting clouds, two joggers on the main path, a waving flag on the Gym HQ and chimney smoke from Kara's hut.
    - **Gym:** ceiling light bars, a mirror wall, plate stacks and a swinging punching bag.
  - Vibration waits for the first tap (browsers block it before then).
- 2026-11-30: Home widgets use 3D Blender icons (iron style: calendar, house, clipboard, stopwatch) from `assets-src/icons3d.py`, rendered to `public/icons3d/`. Other screens keep the SVG icons until the owner picks.
- 2026-12-01: 3D icons get their own pose each plus an overlapping prop (dumbbell, kettlebell, pencil, gym sign) instead of one shared slant, like mobile game icons (owner asked).
- 2026-12-01: Dashboard fully on 3D icons: streak flame, search, bell, gear, sweat drop, coin, tabbar (dumbbell, calendar, house, activity rings). New `Icon3D` in `ui.jsx`. Header greeting shortened to one word ("Afternoon!") so the header fits 375px phones; it overflowed before.
- 2026-12-01: 3D icons re-rendered clean and brighter. Grain came from light shadows of the black outline shell, so icon lights cast no shadows. Dark parts are slate blue `#34406A` instead of grey; softer coat; harder bevel normals.
- 2026-12-02: Owner mockup applied: navy icon outlines, 3D tab icons (blue dumbbell, calendar, lime plus, mini city, target), orange streak bubble, bigger widget icons, glossy outlined primary button.
- 2026-12-02: Android app runs full screen (status and nav bars hidden; swipe from an edge shows them briefly), set in `MainActivity.java`. Tab bar is Subway-style: full-width tiles, big 3D icons, yellow active tile, Lilita One game lettering (Google Fonts, like Nunito; falls back to Nunito offline). HUD sits at the top edge.
- 2026-12-02: Tab bar made our own (owner: looked too much like Subway Surfers): steel gym-plate tiles with bolts on a knurled bar, volt active tile, round volt weight-plate check-in, Nunito lettering. Navigation: active icon hops, new screen slides in from the tapped side (off with reduced motion).
- 2026-12-02: Town graphics upgrade (owner refs: cartoon RTS / Clash): code-painted grass and dirt textures (no image files), seamless base grass, dense instanced pine forest ring, warmer sun, cool sky fill, soft shadows.
- 2026-12-02: Town detail pass: buildings get stone plinths, framed windows, doors, eaves, corner beams, chimney, tower battlements; 4 chibi joggers (faces, hair styles, caps, shoes, swinging arms); avatar gets a face, ears and shoes.
- 2026-12-02: Exercise demos are Kara now: 2D and 3D figures get a carabao head (muzzle, nostrils, eye, ear, crescent horns, lime headband) and dark hooves; the rig and motion are unchanged.

- 2026-12-09 (F17/F21/F22/F16/G5 built): F17 blocks are 4 weeks, week 4 deload at 60% sets, early deload after 3 low-energy check-ins. F21 calls the Anthropic API from the phone with the user's own key (`claude-haiku-5-5`); only plan + 4-week log + energy are sent; approved changes save as a new split, old plan kept for Undo. F22 uses MediaPipe Tasks Vision 1.3.0 (model and wasm fetched from Google/jsDelivr on first use; frames never leave the phone); squat only. F16/G5 use the family's own free Supabase project (`supabase/schema.sql`), anonymous accounts, join by code via RPC so codes can't be listed; QR invite skipped (share sheet instead); town visits show a building list, not the 3D town. Gentle users opening the leaderboard get the family co-op view.
- 2026-12-09: Dropped the 18+ gate in onboarding; "Under 18" is now a safety option (lighter weights, form focus). Safety step gained extras (65+, asthma, diabetes, recent injury/surgery → gentle mode, heavy joints) and a free-text note; all editable in Settings. Users pick their own training days (profile.slots); week tips warn on 4+ days in a row and back-to-back days sharing a muscle trained by 2+ exercises.
- 2026-12-09 (M1 engine port): all PWA rules ported to C# in `game/Assets/Scripts/Engine` with matching NUnit tests (65 pass). `build.js` (Sweat/coins town builds) was not ported: the Unity game uses its own economy (`Bank`, `BuildingDefs`, Iron). Splits and ladders are hard-coded in C# because JsonUtility cannot read dictionaries; `Js.Round` copies JS Math.round so numbers match.
- 2026-12-09 (M3): Unity saves Engine.Db with Newtonsoft JSON (`com.unity.nuget.newtonsoft-json` 3.2.1, owner approved) to `persistentDataPath/carabuff.json`, same shape as the web backup. Flow screens are full-screen UI Toolkit over the gym; finishing a session saves it and also pays game resources through `Town.FinishWorkout`.
- 2026-12-09 (M4): demo poses are precomputed in JS (`scripts/export-unity-demos.mjs`, 21 frames per pattern from the tested rig) instead of porting the IK to C#. Kara is exported as `kara_rig.fbx` (`assets-src/kara_export_rig_fbx.py`); her skin node graph is baked to `kara_skin.png` because FBX cannot carry it. Highlight uses a vertex-colour surface shader (`Resources/Shaders/DemoHighlight`). Check renders: `Unity -batchmode -executeMethod DemoSnapshot.Run -quit` writes `game/Logs/demo-*.png`.
- 2026-12-09: GPS cardio for walk/run/bike/hike: @capacitor-community/background-geolocation 1.3.2 (v2 needs Capacitor 9) keeps tracking with the screen off; Leaflet 1.9.4 + free OpenStreetMap tiles for the map. Swim, row, rope, sports stay manual. Share card is drawn on a canvas (route + stats, transparent or dark). Phone notifications use a high-importance channel and open their screen on tap. Achievements restyled to app theme (level pips, no stars).
- 2026-12-09, Unity M6–M9 and the rest of the screens: Unity 6.6 builds Android for ARM64 only, so the Unity app runs on a new Google APIs emulator (`carabuff_arm`, Vulkan off); the old `carabuff` AVD keeps the web app. Phone builds need an explicit UI theme (`Resources/UI/CarabuffTheme.tss`), and pill radii are half the height instead of 999. Form check uses Unity's BlazePose lite landmark model (Apache-2.0) without the detector stage. Backup restore and plan import read the clipboard (no file picker plugin). The AI coach with your own key, custom exercises and the split safety checker are not ported yet.
- 2026-12-10: Currencies final for v1: Iron (from training, spent on the gym) + Coins (from showing up, spent on Kara cosmetics) only. Sweat (web `build.js`) and Energy + Gems (Unity `Bank.cs`) are removed when the economy is built. The check-in energy level (low/ok/high) stays as a workout input; it is not a currency. Parked for Phase 4+: Gems may return post-launch as a cosmetic-only premium currency (exclusive Kara outfits), never time-skips or anything touching training.
- 2026-12-10: Audience is 13+ (teens and adults), not under-13; this replaces the old 18+ gate (F1 step 1 and the "Tick 18+" toast are gone; "Under 18" stays a safety option). Store path: Google Play Families policy, so keep no data collection, no server, no accounts, no ads. Body-image safety is a hard rule for this audience: the savage voice's banned topics (weight, body, food, comparison) are mandatory for every voice; no calorie counting, calorie restriction or weight-loss pressure anywhere, the fat-loss goal included; general guidance, not medical advice.
- 2026-12-10 (v1 scope for a 13+ audience): Savage line "go eat some protein" replaced with "Now go brag about it" (no food talk). Goal "Lose weight" relabeled "Get fitter" (id `lose` and its program unchanged). GPS cardio is foreground-only: background-geolocation plugin removed, tracking pauses when the app leaves the screen (web `src/location.js`, Unity `OnApplicationPause`). Out of v1, code kept as reference (`src/v1.js` flags): F29 progress photos (entry points and the "Mirror, Mirror" badge removed in both apps), F16/F19/G5 family mode (needs a Supabase server; if it returns, use the offline QR/file-share approach) and F21 AI coach (sends data to api.anthropic.com; the built-in plan check stays). Anything that returns must be explicit opt-in, off by default, with clear consent.
- 2026-12-11 (owner): "Town" is renamed "Gym" everywhere, and the concept changes from a village that grows to your own gym that grows: one room in the 2D isometric dark + lime style, filled with equipment you buy with Iron (squat rack, bench, machines). Tab label GYM, screen titles "Your gym" / "Buff Gym". Done in both apps' visible text and the living spec; dated log entries above keep the old word as history. Internal ids (`town` route, save keys, `Town.cs`, `townLayout.js`) stay so saves and backups keep working. The PWA's 3D village art is not redrawn (the PWA is frozen as the reference).
- 2026-12-11 (owner): Unity is 2D. The 3D Kara exercise demo is retired (`DemoStage.cs`, `DemoSnapshot.cs`, `kara_rig.fbx`, `demos.json`, the DemoHighlight shader removed). Demos are the PWA's 2D figure: `scripts/export-unity-demos.mjs` now writes `Resources/Data/demos2d.json` (21 frames per move from the tested JS rig) and `Kara2D.cs` draws it with Painter2D (full player with Start / Pause / End, and looping thumbnails in the split builder, picker, swap sheet and session). The 3D Kara model in the gym scene stays for now. Also ported for parity: the F27 split checker (`Engine/SplitCheck.cs`, with `db.kept`), per-exercise reps and rest in splits (`DayItem.reps`, `restSec`), per-exercise kg/lb (`profile.exUnits`), the swap sheet, the plate helper, and Log cardio with clay activity icons. The PWA still shows 3D demos when the phone can draw them; it is frozen, so it is not changed.
- 2026-12-11 (owner): Unity parity block 1. Unity's save keeps every field a web backup has: screener answers + the six extras, `advanced`, `dist`, `plates`, `sound/haptics/speech/streakNudge`, `customExercises`, badges; unknown fields ride along (`[JsonExtensionData]`). `remindAt` is saved as the web's `remindTime`. Health and safety is editable in Settings; the screener's joint answer makes the split checker stricter. The gym-room Kara is the 2D figure (Hud overlay, mood face from Home); the 3D Kara model is out of the room, so she always draws in front of equipment. The weekly chest gives coins only (decorations left with the Iron + Coins pivot). Not ported on purpose: flex-photo first-vs-latest compare (deferred for teen safety), AI coach and family visits (deferred), spoken warnings (needs an Android TTS plugin).
- 2026-12-11 (owner): 3D Kara comes back, but only inside the exercise demo panel (toon-shaded in the dark + lime palette); the gym room and all UI stay 2D. Kara has a Mixamo-named humanoid skeleton (`assets-src/kara_mixamo.blend`) and clips go through `assets-src/kara_retarget.py` (Mixamo, Rokoko, DeepMotion, BVH). A move plays its 3D clip when one exists (by exercise id, else by 2D pattern) with a 3D / 2D switch; every other move keeps the 2D demo. Steps: `assets-src/KARA-ANIMATIONS.md`. Kara speaking warnings aloud stays out of v1 (text + sound + vibration is enough).
- 2026-12-11 (owner): 3D Kara deformation is fixed with weights only (lats, armpit, elbow; 4 bones per vertex) because that is what Unity uses; Preserve Volume and Corrective Smooth are Blender preview only. Corrective blend shapes only if a real demo clip still breaks. No retopo: at squat, bench and deadlift demo poses the weights read clean at demo size; retopo only if the shard or elbow pinch shows at a normal demo pose.
- 2026-12-14 (owner): 3D Kara's face is painted, not modeled (PS2 / anime-game style): the head stays smooth, eyes, brows, nostrils and mouth are a texture, and moods are texture swaps (rest, smile, frown, open). No 3D eyeballs.
- 2026-12-14 (owner): 3D Kara uses a soft Pixar / Clash-of-Clans look, not cel shading or ink outlines: smooth PBR (Unity Standard lighting via Shaders/KaraPBR; Principled BSDF in Blender), charcoal fur, tan-to-ivory horns, athletic greens, a soft 3-point studio light, baked soft occlusion for rounded muscles. Friendly painted face (big eyes with catchlights), still swapped per mood. Replaces the cel look tried the same day.
- 2026-12-15: Unity port of the last 6 PWA features. (1) Burnout card on Home reuses `Streak.TiredSignal`; "Rest today" sets a rest override for today, "I'm okay" hides it for the day (`seen["tired-<date>"]`). (2) "Kara speaks warnings" uses Android's built-in TextToSpeech through `KaraVoice.cs` (no plugin, offline); it reads the burnout prompt, a sharp-joint rest warning, the doctor note when gentle mode turns on, and split-check findings. (3) The evening streak saver (ids 2000-2006, 8:30 pm on unlogged training days) runs even when workout reminders are off (the PWA ties it to reminders), and is rebuilt on every launch, because an app update or force-stop clears scheduled notices. (4) Distance unit is `profile.dist`, falling back to mi when weights are lb; distances are still stored in km. (5) The onboarding health note is saved as `profile.screener.note` like the PWA; Unity's screener became a `Screener` type (bool answers + `note`) with a converter, so web backups round-trip. (6) Plan shows the training-time pills and "Add reminders to my calendar" too; Settings keeps them.
- 2026-12-15: Flex poses had no way in (PWA passes `onFlex` to Activity but never uses it). Unity adds a Find entry "Flex poses & progress photos"; the PWA is frozen and keeps the gap.
- 2026-12-15: UI polish pass 3 (Unity). Motion uses UI Toolkit transitions and timers, not motion.dev (a React library; the PWA is frozen), and switches off when Android's "Remove animations" is on. One surface token set in Ui.cs (radius 20, padding 14/16, 3 px lip, 44 px icon slots). Missing art shows as an `IconSlot` placeholder with a `// TODO icon:` note (Iron, Coins, Plan for family, the four split templates, empty-state art); the owner supplies final art. Nav icons stay the clay set until flat line art exists, because this pass adds no icon art.
- 2026-12-15: Onboarding pass (Unity). "Step X of 5" sits in the top bar beside the back button, with a 5-segment progress bar under it. Steps slide in (off with reduced motion). Titles wrap instead of clipping. Kara placeholder slots on steps 1 and 5 (`// TODO Kara intro/hero art`). The step 3 "ghost Next" did not show in the code or in the latest emulator shot, so nothing was removed for it.
- 2026-12-15: Check-in juice pass (Unity). Mood faces are drawn in code (glossy fill, shading, highlight, shadow), no new art files, and the new look shows everywhere Face() is used. Picked tiles rest at 104% and get a lime tick. The 3rd answer fires confetti and a one-time glow on the button. The faint vignette and dot/horn pattern are only on the check-in screen for now. Motion is UI Toolkit, not motion.dev (React only).
- 2026-12-15: Check-in spacing pass. Tiles have one fixed height per row and an 8 px gap. A picked tile only scales, with no lift and no corner tick, so nothing reflows. Panels keep the same border widths, so the lime highlight never shifts content. The picked-tile green gradient and the deeper lime button gradient apply everywhere those components appear.
- 2026-12-15: The check-in header tick and the three energy batteries (1 red bar, 2 lime, 4 lime plus a bolt) are now drawn in code. The old battery/bolt PNGs stay in Resources for anything else that uses them.
- 2026-12-15: Workout pass (Unity). One set row everywhere sets are logged (label, weight and reps steppers, a Done box that fills lime with a bold tick). kg/lbs is a sliding segmented switch; "lb" stays the stored value, "lbs" is the label. Every move, mission and warm-up row has a demo slot: Kara (still) when a 2D demo exists, otherwise a placeholder (TODO Kara demo art). It opens the existing demo viewer, which now expands to full screen and says "on the way" for moves without a demo. Choice rows use the check-in gradients. The finish "gym can grow" card opens Build. Only the "squat" pattern has a 3D clip, so Back squat (pattern back_squat) still opens the 2D demo.
- 2026-12-15: Kara demo is one component and 3D only (no ▶, no 2D/3D toggle, no 2D fallback). The inline full-width square has three states: normal, expanded (floats over a dimmed backdrop, ✕ returns) and minimized (− shrinks it, restore brings it back; remembered while the app runs). List rows (warm-up, skip today, workout preview, split editor) get a compact tile that opens the expanded window. Moves without a 3D clip show an empty placeholder square. Motion uses UI Toolkit transitions, not motion.dev (that is React-only), and respects Reduce motion. Kara flex poses (Progress) keep their 2D player; they are a separate feature.
- 2026-12-15: Workout complete has glossy placeholder icons (XP star, iron, coins, streak flame, gym rack), a Kara celebration slot and a light confetti burst. The numbers already counted up.
- 2026-12-15: Free exercise order in a session. "Exercise N of M" opens a picker: tap to jump, arrows to reorder. Logs move with their exercise. Next goes to the next move not yet moved on from, wrapping around; when none are left, the button says Finish.
- 2026-12-15: Icon set house style lives in `icon-lab/lab.js` (three.js clearcoat MeshPhysicalMaterial, RoomEnvironment, one ortho 3/4 camera, soft contact shadow, transparent PNG). NeutralToneMapping, not ACES, so lime stays vivid. Registry is `icon-lab/icons.js` (28 icons incl. batteries and mood faces rebaked); `icon-lab/export.html` writes `assets-src/icons/<id>.png` (512) and `<id>@2x.png` (1024) through a dev-only, localhost-only Vite route `/__icon-save`. Not wired into Unity yet.
- 2026-12-15: Icon lab now draws dark outline strokes (inverted hull on smoothed normals, width 1.6% of icon size; `outline: false` turns it off per icon) and a soft overhead drop shadow (VSM blur), per owner request. This replaces the earlier "no hard outline" rule. Nav set: home-dumbbell-blue, plan-calendar, checkin-cross, nav-gym-bench (Town becomes Gym), nav-activity-target.
- 2026-12-16: Icon kit (`icon-lab/lab.js`) follows the PWA icons3d.py look: one fixed front camera 15 degrees up for every icon, framing so the biggest side fills 80% and is centred, no tone mapping (plain sRGB), 20% self-glow, specular 0.4, stronger fill, key light overhead for a small soft shadow under the icon, navy #141B3A outlines, and the icons3d.py palette (orange #FF7A1A, blue #3D7BFF, red #FF4A4A, slate #34406A, cream #FFE9C4). The Check-in coin faces the camera square on.
- 2026-12-16: Unity tab bar: tiles are brushed-steel plates with four screws (`Plate()` in Hud.cs, textures from `assets-src/textures/nav_parts.py`), a dark grooved metal panel starts just above the tiles (`nav_metal.py`), labels are bigger (15 px, 14 for ACTIVITY), and a tap plays a press: the icon shrinks 14% and the tile 5% in 0.1 s, then eases back with a small settle (0.38 s total, no hop; owner asked to drop the jump). Tabs that open a screen wait 180 ms so the press is seen (no wait with Reduce motion).
- 2026-12-16: Nav bar pass to match the owner's reference: five equal tabs (flex basis 0, even 6 px gaps), solid fills with radius 10 (active = lime fill only), denser 18 px metal grooves over a soft top-to-bottom gradient, a rounder medical cross on Check-in with brighter self-glow plus a lime halo (`nav_glow`). Icon lab now draws inner navy strokes on creases (EdgesGeometry, 38°, LineSegments2) on every icon; smooth forms that showed seams (Check-in cross, target) opt out with `crease: 181` or `userData.noHull`.
- 2026-12-16: Home icons swapped for the owner's icon-lab renders (gear, magnifier, bell without the baked '1' since the HUD draws a live count, fire, stopwatch, trophy, dumbbell coin, stroked iron ingots), saved at 192 px. The Iron/Coins counters now show their art instead of the placeholder slot. Check-in plus rebuilt as the PWA's Blender plus (crossed rounded boxes, #5E9A00 edge, navy hull). Test emulator is now `carabuff_phone` (6 GB data, same Android 14 x86_64 image); `carabuff_arm` was deleted after a power cut corrupted its disk.
- 2026-12-16: Swapped the Home/HUD icons to the icon-row.html set (2D navy silhouette outline, no inner strokes): gear, trophy, fire→flame, stopwatch, bell, magnifier→search, coin, ingots→iron, from assets-src/icons/row-*@2x.png at 192 px.
- 2026-12-16: Home HUD redone Subway Surfers style: avatar portrait (IconSlot placeholder, opens Avatar) with the level badge on it, XP bar, Iron and Coin capsules (no (i); coin '+' opens the shop), bare gear top-right; bare flame/search/bell (bell re-rendered without its red ball); the date sits on a slanted blue season-pass plate. The quest pill row and drawer are gone (owner chose this); Week, Build, Quests and Log moved to bare-icon side rails left and right of the gym stage.
- 2026-12-16: Home HUD moved to one container kit (Hud.cs Juicy): radius 14, 2 px navy outline, vertical gradient, top bevel + bottom inner shadow, colour glow (radial made in code) and drop shadow on every piece. Colours: avatar lime, XP slate, iron steel, coin gold, gear grey, day pill deep blue with a code-drawn sun, streak red, search blue, bell gold, Week blue, Quests purple, Build gold, Log coral. Rails are 66x80 in the four corners; the slanted banner is gone.
- 2026-12-16: Juicy kit toned down to subtle depth: top sheen alpha 0.16 (was 0.42), bottom edge 0.18, glow alpha 0.14 with 6 px spread (was 0.4 / 12 px), gradient flattened to 18%-72% of the hi-lo range. Nav labels: one size (11) for all five, no wrap, centred; ACTIVITY fits its 20% tab.
- 2026-12-16: Home HUD back to calm compact (Option A): joined avatar frame (lime rim, lime level band at its foot), flat XP bar, flat Iron/Coin capsules (no '+'), bare gear; quest pill with chevron drawer (Week/Build/Quests/Log) restored; bare flame/search/bell, bell count is a lime dot; date banner, side rails and the glossy Juicy kit removed. Only flat CardBg fills with a 1 px Line rim; lime is the one strong accent.
- 2026-12-16: Avatar + level are one tappable block (slim 1.5 px lime rim at 70%, portrait square + a quiet LV chip in lime at 14% fill); the XP (i) is gone and its rule moved into a new Profile sheet (portrait, name, level, XP bar, 'Change avatar' to the Avatar screen). The block uses the standard Press scale.
- 2026-12-16: Top bar depth back: Iron (silver) and Coin (gold) capsules are raised again with the Depth recipe (light top edge, dark 3 px bottom lip; no glow, no '+'). Avatar + level is one raised block: one fill, 1.5 px lime rim with a dark-lime bottom lip, a code-drawn silhouette placeholder and 'LV 1' text in the same container (no inner boxes). Streak (i) removed.
- 2026-12-16: Home rebuilt to the owner's mockup: HUD sits inside the safe area; one bronze-rimmed player pill (round avatar, green LV badge, green XP bar) opens the Profile sheet; dark raised Iron/Coin capsules with a gold '+' on the icon (Iron tap explains Iron, Coin tap opens the shop); front-facing grey gear in its own square. Rails: Week + Streak left, Bell + Build right. Search, Quests and Log left the HUD: Plan now has 'Daily quests' and 'Search' buttons, Activity has 'Log cardio'. Warm amber radial glow (code texture) behind the room. Kara's PWA portrait (kara-normal) sits beside her tip bubble. Day card: gold rim, today's cell lime-rimmed with a lit dot, Rest-day CTA is the big lime Primary button. Brand lime kept instead of the mockup's green.
- 2026-12-16: Colour fixes: player pill lost its bronze rim (dark raised pill, 1 px rim); avatar has a lime rim and a lime halo (ring-shaped glow texture made in code); level badge is a lime circle with the bare number; Iron/Coin capsules back to raised silver/gold with no '+'; day card's gold rim removed.
- 2026-12-16: Check-in icons are now 3D art from icon-lab/checkin-row.html (faces, batteries, bandaid), toned down to the Home set: clearcoat 0.35 (faces 0.15), top gloss 0.28, glass reflections halved, face colours a shade deeper. Ui.Face/Ui.Battery use mood_*/battery_* art when present and fall back to the drawn versions. The old battery_low.png icon was replaced (it had no other users).
- 2026-12-16: Check-in art fixes: face decals are tessellated before being bent onto the sphere (long flat triangles dipped under it and notched Good's mouth and Great's teeth); Good's blush is pink 0.8 (was tan); battery fills are rich, slightly self-lit colours from the face palette (red D9152E, amber F59200, green 12A847) under thinner glass (opacity 0.08).
- 2026-12-16: Workout-complete rewards use the 3D set art bare (no orb): new lime star 'xp' icon (icon-lab/icon-row.html, exported row-xp), the iron ingots and the flame. The gym card keeps its GlossIcon orb until it gets real art.
- 2026-12-16: My splits template tiles use the template-row art (tpl_gym, tpl_home, tpl_calisthenics, tpl_gentle) instead of placeholder slots. Disk: C: ran out mid-build; with owner approval the old 'carabuff' AVD (3.5 GB) and game/Library/Bee (5.1 GB, regenerates) were deleted. A full rebuild needs ~9 GB free.
- 2026-12-16: Screen icons from icon-lab/extra-row.html wired in: family (Plan for family tile), coach (Coach empty state), import_plan (Import a plan), name_badge (Ranks pick a name), inbox_empty (Notifications empty) and map_pin (GPS map placeholder). Ui.Empty() takes an optional icon. Download arrow kept at the original 0.07 radius (owner preferred it); map pin tip 0.14 -> 0.34 so neither reads sharp.
- 2026-12-16: Activity tab: new cardio_heart (heart + pulse) and recent_bars (rising bars) icons from icon-lab/extra-row.html; the Train ring uses the blue dumbbell (tpl_gym).
- 2026-12-16: Log cardio grid uses new 3D icons from icon-lab/cardio-row.html (cardio_walk/run/bike/swim/row/rope/hike/ball/other), no neon green; the GPS button and the Move ring use cardio_run/cardio_walk. Old walk/run/... PNGs stay for other screens.
- 2026-12-16: Filled the empty icon spaces in Plan (Daily quests, Search, rest-day moon), Find (icon per destination, dumbbell for exercises) and Settings (section headers + rows) via Flow.RowIcons / GoIcon. New art from icon-lab/settings-row.html: moon, person, speaker, heart_shield, cloud_up, more_dots, clip_heart, restore, camera. Reused cardio_run for the shoe, kara_bust for Avatar, and the blue dumbbell (tpl_gym) for the Training header.
- 2026-12-16: openGym (AGPL-3.0) is used for ideas only: no code or exercise media copied, so Carabuff stays closed-source. Built our own versions of its body map (front/back figure on each Plan day, Flow.BodyMap) and Strong/Hevy/FitNotes CSV import (Engine/CsvImport.cs, Settings → Backup, pasted from the clipboard since there's no file picker; unmatched exercises and warm-up sets are skipped). Plate math and the one-tap swap already existed.
- 2026-12-16: Nav bar stays on every Flow page (Hud panel sorts above Flow); PLAN/GYM/ACTIVITY tabs open pages, HOME closes them. "Buff Town" is now the Gym page with a live camera view.
- 2026-12-16: Pre-release audit. No secrets in the repo or its history; the APK makes no network calls in v1 (Family/Supabase code is unreachable, Unity Analytics and all Unity Cloud services are off). Removed dead HUD/Settings helpers, throttled the workout and rest timer text to once a second, ran `npm audit fix` (dev tools only) and `git gc`. Still open for the owner: drop the INTERNET permission, self-host the PWA fonts, turn on R8 minify with keep rules, set up a release keystore, rename the PWA's Sweat to Iron.
- 2026-12-16: Owner approved the six audit items. Unity: family code behind CARABUFF_FAMILY and no forced INTERNET permission; R8 minify on with keep rules (Assets/Plugins/Android/proguard-user.txt); release signing from env vars CARABUFF_KEYSTORE / CARABUFF_KEYSTORE_PASS (/ CARABUFF_KEY_ALIAS, CARABUFF_KEY_PASS), keystore kept outside the repo, debug key when unset. PWA: fonts self-hosted in public/fonts (OFL), Sweat renamed to Iron (old saves' spent.sweat still read), Capacitor 8 → 9 (npx cap migrate; SystemBars insetsHandling kept on css). npm audit: 0.
