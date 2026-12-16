# Feature-parity audit: PWA (reference) vs Unity — 2026-12-11

> **Update 2026-12-16:** seen in today's Unity screenshots, so these are no longer missing: F1's six "Anything else?" extras on the safety step; F5's live bar (time / volume / sets), rest −15 / +15, "− Remove last set" and "+ Add weight"; F8's Sounds, Vibration and "Kara speaks warnings" toggles; F11's Advanced mode (RPE per set). The rest of the table is from 2026-12-11 and still needs a recheck.

Checked against the code in `src/` (PWA) and `game/Assets/Scripts/` (Unity) on branch `test/ladder-tests`, including today's uncommitted work.
Status is for Unity. **Done** = same behaviour as the PWA. **Partial** = what's missing is listed. **Missing** = not in Unity.

| # | Feature | Status | What Unity is missing (Partial / Missing) |
|---|---|---|---|
| F1 | Onboarding + safety screener | Partial | Five steps and the 5 Yes/No questions are ported, and a "yes" starts gentle mode. **Missing:** the six "Anything else? Tap all that fit" extras (under 18, 65+, asthma, diabetes, recent injury, joints feel heavy), and saving the answers (`Profile` has no `screener` field). Because they aren't saved, they can't be edited in Settings, and the split checker's stricter joint rule never sees a screener "joint" answer. |
| F2 | Weekly plan | Partial | Week list, start/train-anyway and the training tools are ported. **Missing:** week tips under the week on the Plan screen (`WeekTips` only runs during onboarding), and the Plan screen's "Add reminders to my calendar" and Log cardio shortcuts (both live elsewhere in Unity). |
| F3 | Daily check-in | Done | — |
| F4 | Adaptive engine | Done | `Adapt.cs` is ported: sore-joint swaps, gentle, quiet, low energy, place, and now the split's own reps and rest. (The deload trim is under F17.) |
| F5 | Workout session + log | Partial | Ported: sets, ramp sets, rest bar, swap sheet, hints, plates, kg/lb, PR toast, finish screen with rewards. **Missing:** live bar (time / volume / sets); rest timer −15 / +15; "last time" value beside each set; "− Remove last set"; "+ Add weight" on bodyweight moves; tapping the name to open the exercise's progress; the PR card. |
| F6 | Earned skips + missions | Done | Skip screen, missions, ticks. |
| F7 | Streak + rest token | Done | — |
| F8 | Kara reactions | Partial | Ported: Kara's lines and the gentle / normal / savage voices. **Missing:** Kara's four mood faces (determined, cheering, resting, sad) — Unity's Kara is the 3D model with a bob. Also missing: sounds, vibration, and "Kara speaks warnings" (speech). |
| F9 | Exercise library + custom | Partial | Library and exercise page are ported (how-to, cues, common mistake, PRs, history, easier/harder, alternatives, gear). **Missing:** creating your own exercise (MakeExercise: name, "Like…", muscles, load, place, joints, reps, rest, steps). `customExercises` is also not in Unity's save, so a PWA backup's own exercises are dropped on import. |
| F10 | Calendar .ics | Done | Settings → "Add plan to my calendar". |
| F11 | Modes | Partial | Gentle and quiet are ported. **Missing:** advanced mode (RPE per set in the session, RPE slider in Log cardio). |
| F12 | Backup export/import | Partial | Export shares a JSON file. **Missing:** restore from a file — Unity only restores text you copied to the clipboard. Fields a PWA backup has but Unity drops: `customExercises`, `profile.screener`, `profile.advanced`, `profile.dist`, `profile.plates`, `profile.haptics/sounds`. |
| F13 | XP, levels, badges | Done | Awards tab, level-up, award unlocked on finish. |
| F14 | Gym that grows | Partial | Ported: 2D iso room, 12 equipment sprites, build/upgrade timers, Iron costs. **Missing:** stage dressing (now only room brightness); Kara is still the 3D model inside the 2D scene; tap-to-place not yet verified on a device. |
| F15 | Activity rings + streak cards | Done | — |
| F18 | First 90 days | Partial | "Day N of 90" and the milestone badges are ported. **Missing:** the one-time milestone moment on Home with Kara's special line (`Streak.NewMilestones` is never called). |
| F20 | Gear tips | Partial | The gear list on the exercise page is ported. **Missing:** the contextual tip during the session (`Gear.Tip` / `WithPro` exist but are unused). |
| F23 | Training styles | Done | Gym / home / calisthenics / gentle, ladders, style templates. |
| F24 | Exercise demos | Done (2D) | 2D Kara player and looping thumbnails; 3D retired by decision. The demo gallery is listed under extras below. |
| F25 | Split builder, flexible sets, load types, kg/lb | Partial | Ported: builder, templates, sets / reps / rest, reorder, load types, kg/lb per exercise. **Missing:** custom exercises (see F9); a separate distance unit (km/mi follows kg/lb); the custom plate set (`profile.plates`), so the plate helper always assumes standard plates. |
| F26 | Cardio + GPS | Done | Hand log matches the PWA and GPS tracking is ported. The RPE slider is part of advanced mode (F11). |
| F27 | Split checker | Done | All rules, Fix it / Keep it, live toast. Gaps carried over from elsewhere: no screener joint flag (F1) and no spoken alert (F8). |
| F28 | Plan for someone | Done | Draft, share as file, import with their own screener. Import is by clipboard paste, not by opening the file. |
| F29 | Flex poses + photos | Partial | Poses with the 2D Kara and taking a photo are ported. **Missing:** the reshoot countdown ("Next photos in N days", every 28 days) and the first-vs-latest side-by-side compare. |
| F16 | Family (Phase 3) | Partial | Ported: Supabase family, join by code, co-op board, hearts and nudges. **Missing:** "Visit a member's gym". |
| F19 | Ranks / leaderboards | Done | Friend-code board (`OpenLeaders`). |
| F21 | AI coach | Partial | The built-in rules coach (`Coach.cs`) is ported. **Missing:** the bring-your-own-key Claude coach (`aicoach.js`: key field, request, applying its changes). |
| F22 | Form checker | Done | On-device squat check (BlazePose, `FormRules.cs`). |
| F17 | Charts, e1RM, periodization | Partial | Ported: charts, estimated 1RM, "block week N of 4". **Missing:** the deload week doesn't trim sets — `Stats.DeloadSets` is never called at session start (the PWA does this in App.jsx). |
| G1 | Avatar body from training | Partial | Avatar screen with the body and muscle bars is ported. **Missing:** the avatar card with muscle bars on the Gym screen (PWA TownScreen) — Unity only reaches it from Settings → Avatar. |
| G2 | Currencies + build timers | Done | Iron + Coins (pivot), timers, upgrades. |
| G3 | Daily quests + weekly chest | Partial | Daily quests are ported. **Missing:** the weekly chest screen (`Quests.ChestProgress` / `ChestReward` exist but nothing shows them). |
| G4 | Outfits, decorations, placing | Partial | Ported: buying outfits and placing gym pieces. **Missing:** worn outfits are never drawn on Kara (`Shop.OutfitColor` is unused). The decoration shop is absent — gym pieces may be its intended replacement under the Iron + Coins pivot, but no decision records that. |

## PWA features not in the F/G list and missing in Unity

| PWA feature | Where | Missing in Unity |
|---|---|---|
| Demo gallery (browse every move's demo) | `DemoGallery.jsx` | No screen. |
| Sounds, vibration, spoken Kara lines | `feedback.js` (`fx`, `speak`), Settings toggles | No audio, haptics or speech, and no toggles. |
| Evening streak saver reminder | Settings "Evening streak saver" | Unity reminders cover training days only. |
| Health and safety editing in Settings | Settings "Health and safety" | No screener in Settings (answers aren't stored, see F1). |
| Change Kara's voice later | Settings "Kara's voice" | Voice is chosen only in onboarding. |
| Distance unit and plate set | Settings "Units" | Only kg/lb (see F25). |

Unity already covers these PWA extras: Find anything, Inbox, Warm-up, Take a break, Import a plan.

## Port next (priority)

1. **Stop data loss on backups:** add `customExercises`, `profile.screener`, `advanced`, `dist`, `plates`, `haptics`, `sounds` to Unity's `Db`. Small change; it keeps PWA ↔ Unity backups lossless.
2. **Safety (F1, Must):** the screener extras, storing the answers, Health and safety in Settings, and the joint flag into the split checker.
3. **Session gaps (F5, F17, F20):** live bar, rest −15 / +15, "last time" per set, remove set, add weight, gear tip, and applying the deload trim.
4. **Custom exercises (F9 / F25, Must).**
5. **Advanced mode (F11):** RPE per set and in cardio.
6. **Retention moments:** milestone card (F18) and weekly chest (G3).
7. **Kara feel (F8):** mood faces in 2D, sounds and vibration with toggles.
8. **Later:** flex reshoot and compare, outfits on Kara, avatar card on the Gym screen, AI coach (BYO key), demo gallery, restore from file, family gym visits.
