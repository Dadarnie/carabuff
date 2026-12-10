# Carabuff: Gym App Plan
> v2 direction (2026-12-09): Carabuff becomes a base-building game in Unity where workouts fuel resources. See `game-plan.md`.

Date: 2026-11-22. Research backing: `gym-app-research.md`.

## 1. The idea in one line
An app that makes skipping the gym harder than going, adapts each workout to how your body feels today, and lets you bring your family along.

## 2. Who it is for
- **Market:** anyone, anywhere. The Philippines is the **first test market**, because that's where you can reach testers.
- **Main user:** people aged 18–30, men and women, who skip, quit, or want to stay consistent.
  - **Young men:** the biggest gym-going group and the main route to families. They need basic set, weight and PR logging, or they won't switch from other apps.
  - **Young women and beginners:** they need quiet mode, the check-in, and no judgment.
- **Brought in by the main user:** parents and grandparents, through family mode. The pitch to young men: "Get your parents moving too." They don't need to find the app themselves.
- **Advanced lifters:** served through an optional **Advanced mode** that is hidden by default, so beginners and older users never see it. RPE comes in Phase 1. Periodization and charts come in Phase 4.

## 3. The problem (from research)
- People don't fail at logging. They fail at **showing up**.
- Beginners and women quit apps first. The median app dropout is about 19 weeks, and women leave sooner than men.
- Women's barriers are social: being judged, intimidation, the gym layout.
- Social and family support is the strongest thing keeping people going.
- No app in the Philippine indie scene (Coachr, Jacked, Kabi, GymPal, Laurex) focuses on "I don't go".

## 4. The core loop (every gym day)
1. **Reminder** on a planned day.
2. **Check-in** with 3 taps:
   - Energy: low, okay or high.
   - Pain: tap a body map (knee, lower back, shoulder, wrist, neck, none).
   - Mood or optional note.
3. **Today's workout** adapts to the check-in.
4. **Want to skip?** Skipping is earned. Choose one:
   - Do a 5-minute home mini-workout, which also adapts to the check-in.
   - Write the reason, which is shared with your buddy or family in Phase 3.
   - A rest day is allowed if pain is high or you planned it. The app should never shame real recovery.
5. **Done:** your streak grows and the mascot reacts.

The streak counts **showing up**: a gym session, the mini-workout or a planned rest. It never counts weight or kilos lifted.

## 5. Adaptation rules (version 1: plain rules, no AI)
Rules are simple, readable and free, with no API cost.

| Check-in | What the app does |
|---|---|
| Energy low | Volume -30% (fewer sets), suggest the lighter variant |
| Energy high | Normal plan, offer one optional extra set |
| Pain: knee | Swap squats and lunges for glute bridges or a partial-range leg press |
| Pain: lower back | Swap deadlifts and bent-over rows for chest-supported rows or hip thrusts |
| Pain: shoulder | Swap overhead press and dips for landmine press or lateral raises with a light weight |
| Pain: wrist | Swap push-ups and barbell work for machines and neutral-grip dumbbells |
| Sharp or severe pain | No workout. Show "rest, and see a doctor if it persists" |
| Gentle mode (older users) | Chair, wall and walking exercises only, bigger rest timers |
| "Quiet mode" (intimidated users) | Prefer machines and the stretching area over the free-weights area |

Each exercise in the library carries tags: `muscle`, `stresses` (knee, back, shoulder, wrist), `level`, `place` (gym, home, chair), `equipment`. A swap means "pick the same muscle, no stressed joint, same place".

## 5b. Gamification
**Rule:** reward showing up and honesty, never body weight or kilos lifted. The research says women and beginners quit apps first, so the game has to feel safe for them too.

**What earns XP**
| Action | XP |
|---|---|
| Daily check-in | 5 |
| Gym session done | 50 |
| "Skipping is earned" mini-workout | 25 |
| Planned or pain rest day (with check-in) | 10, because resting honestly is rewarded |
| New PR (Advanced or basic log) | 20 bonus |
| Nudge a family member who then moves | 10 (Phase 3) |

**Core mechanics**
- **Levels:** XP fills a level bar. Each level gets a title, from "Rookie" up to higher ranks, with Taglish versions in the Taglish pack (for example "Baguhan"). Exact names to be decided.
- **Mascot that grows:** the mascot gets stronger and unlocks outfits as you level up, and the town grows with it (see Style below). When you skip without earning it, it looks sad, but it never dies or resets.
- **Streaks with mercy:** 1 free rest token per week, so one missed day doesn't kill the streak. That avoids streak anxiety.
- **Badges:** first session, first PR, 4-week streak, first mini-workout save, brought a parent (Phase 3), first deload completed (Advanced).

**Phase 3 (family mode) mechanics**
- **Family quest (co-op, not competition):** for example "Family moves 15 times this week". Everyone's sessions count, Grandma's walk counts the same as your leg day. Completing it gives everyone bonus XP.
- **Leaderboard by streak only,** never by weight or kilos, like macro. It can be turned off per group.
- **Weekly recap card** for Stories: "Team [family name] moved 18 times this week".

**Phase split**
- Phase 1: XP, levels, basic mascot growth, mercy streak, 6 badges.
- Phase 3: family quest, streak leaderboard, recap cards.
- Phase 4: mascot outfits and animation (motion.dev), seasonal events (for example a New Year challenge, plus local ones per theme).

**Style: Clucky-inspired, not a Clucky copy.** Borrow the *approach*: a loud, funny mascot with personality, plus a little world that grows when you show up. Do not use a rooster, chicken, farm-feeding game or Clucky's look.

**Universal core, Filipino flavor as an option.** The app works for anyone, anywhere. Filipino content is a language and theme pack, not the whole identity.
- **Mascot (decided):** a carabao, a water buffalo. It reads as "strong and hardworking" to anyone, and Filipinos get the extra meaning. It's cute but buff, and it gets more swole as you level up.
- **Voice:** loud and teasing, like a gym buddy. English by default: "Hey! Leg day. Don't you dare run." / "Tired? Fine, just 5 minutes. You got this." In gentle mode it's softer: "Short walk today?" The Taglish pack gives the same lines in Taglish ("Uy! Leg day ngayon, 'wag kang tatakas.").
- **Growing world:** a small town. Workouts build and decorate it: houses, a court, a shop, a park, a festival. In family mode each member adds their own house, so the family builds the town together.
- **Themes (Phase 4):** the same town in different skins. A Baryo theme (bahay kubo, sari-sari store, jeepney, fiesta) is one of several, chosen by the user.
- **Rewards:** a festival when the family quest is done, and a vehicle unlock at a 30-day streak. In the Baryo theme these are a fiesta and a jeepney.

**Visual style (from Clucky screenshots, used as mood reference only):**
- Light gray background, white rounded cards, near-black feature tiles.
- Flat illustrations with no outlines, small palette, big bold headings and numbers, pill buttons, bottom tab bar.
- Streak row where each done day shows a little mascot face.
- "Skipping is earned" screen with dark mission tiles: wall sit, walk, stretch, chair squats, push-ups, tell your buddy. Tiles that would load a sore joint are dimmed.
- **Our own identity:** deep green `#0F5C45` with soft lime `#A6E07A` as the signature colors (2026-11-25: jungle green, then violet, then lime and forest, then softened to match the user's reference shots), orange `#FF8A3D` for rewards and cream as supporting colors. Never Clucky's rooster or wording.

**UI:** use the `my-design-system` skill. It already covers XP bars, levels, streaks and achievements, with game/RPG and pixel/retro themes.

**Reuse:** the paused Work App Idea also plans XP, levels, streaks and achievements. Keep the XP and level logic in one small, simple module so the work app can copy it later.

## 6. Exercise library
- Start with about 40 exercises, written by us. **Don't copy another app's database or text.**
- Each exercise gets: name (English plus a Tagalog alias if one is common), short instructions in your own words, tags, and the easier and harder variants.
- Media: start with text and simple icons (Feather). Add our own short videos or GIFs later.

## 7. Phases

### Phase 0: Validate (1 week, free)
- Google Form survey, 5–8 questions, in FIT PINOY, GYMRATS PH, r/PHitness and through friends. Ask admins first.
- Questions to answer:
  - Why do you skip or quit?
  - Would "skipping is earned" annoy you or help you?
  - Would you invite a parent?
- Collect contacts for testers (opt-in only).
- **Go/no-go:** at least 50 responses, and "skipping or quitting" is a top-3 pain point.

### Phase 1: Solo MVP as a PWA (3–4 weeks part-time)
No backend, no accounts. Everything stays on the phone.
- Onboarding:
  - Goal and gym days per week.
  - A short safety screener (heart, blood pressure, joint issues, pregnancy). If any answer is yes, show "check with a doctor first" and pick gentle mode.
- Weekly plan: choose days and a simple split (full-body ×3 is the default).
- Daily check-in plus the adapted workout (rules from §5).
- "Skipping is earned" flow with the 5-minute mini-workouts.
- Basic lifting log for young men: sets, reps and weight per exercise, last session's numbers shown, PR badge when you beat them. Keep it fast. No charts in version 1.
- Advanced mode toggle (off by default): adds an optional RPE field per set (1–10, how hard it felt). Low check-in energy plus high RPE last session means lower the weight today.
- Streak screen and a basic mascot (static image plus about 10 lines, in English and Taglish).
- Settings: gentle mode, quiet mode, language (English by default, Taglish pack). Keep all text in one strings file per language so more languages are easy to add later.
- Export and import data as a JSON file, as a backup.
- **Reminders without a server:** export the planned gym days as a `.ics` calendar file with alarms. The phone's own calendar then does the reminding. It's free and works on iPhone.

### Phase 2: Test with real people (2 weeks)
- 10–20 testers from the survey: a mix of young men and women (at least 3 of each). At least 2 should bring a parent who tries gentle mode.
- Measure:
  - Check-ins per week.
  - How often a "skip" became a mini-workout.
  - Who is still using it after week 2 and week 4.
- Do short chats with 5 testers. Fix the biggest annoyance first.

### Phase 3: Family mode (3–4 weeks)
This needs a backend, because data now syncs between phones.
- Create a group, invite with a code or QR, up to about 8 people.
- Shared data **only**:
  - Display name and avatar.
  - "Moved today" yes or no.
  - Streak length.
  - Nudges and hearts.
- Never share pain, check-in details, health answers or weight. Those stay on each phone.
- Nudge both ways: "Did you hit the gym today?" or "Mom, walk later?" (Taglish pack: "Anak, nag-gym ka na ba?")
- Simple screen for gentle-mode members: big buttons and one action per screen.
- Accounts: the lightest option that works (for example a group code plus a device ID, or email magic link later). Decide when we get there.
- Real push notifications are possible now that there is a server. Web push on iPhone needs the app added to the Home Screen and iOS 16.4 or later.

### Phase 4: Polish and growth
- Advanced mode, full version:
  - Progress charts per exercise and estimated 1-rep max.
  - Weekly volume per muscle.
  - Periodization: 4–6 week blocks with a planned deload week. The check-in can trigger an early deload if energy stays low or pain repeats.
- Share cards for Stories (streak milestones). That's free marketing, like macro does it.
- Mascot with more personality and humor, with local flavor in each language pack, the Clucky lesson.
- Native iOS app through xtool only if PWA limits hurt. The free Apple ID likely needs a reinstall about every 7 days.
- Money, only if people want it: stay free, or a low one-time price (under ₱300, about $5, like macro). No subscription.

### Later, only if testers ask
- Voice logging ("bench 80 for 8").
- An AI coach. It costs money per use, so it breaks the $0 rule.

## 8. Tech stack (all free)
| Part | Choice | Note |
|---|---|---|
| Front end | React + Vite | In your stack. Ask before installing. |
| PWA | Hand-written `manifest.json` and a small service worker | Skip a PWA plugin unless it's needed |
| Android app | Same web code wrapped as an Android **APK** you can install directly (sideload), Play Store later. Wrapper: **Capacitor (approved 2026-11-25)**, bundles the app inside the APK so it works offline | Decided 2026-11-25. Capacitor is approved for the APK wrapper only. Needs the Android SDK (Android Studio), not installed yet. Do this after the web version works. |
| Local data | IndexedDB (browser built-in) | The data is small; plain `localStorage` JSON is fine for the first prototype |
| Hosting | Vercel Hobby (free, non-commercial) | `yourapp.vercel.app` |
| UI | `my-design-system` skill, Feather icons, Coolors palette | motion.dev for mascot animation, optional |
| Backend (Phase 3) | Node on Render free tier | Render free services sleep when idle, so the first request is slow |
| Database (Phase 3) | **Not decided.** Nothing in your tools list covers it | Choose then and ask before adding |

Project location: `C:\Users\darnie\dev\web\<app-name>\`, started from `dev-setup\Project Template`.

## 9. Data model (Phase 1, on the phone)
- `profile`: name, goal, gymDaysPerWeek, gentleMode, quietMode, language, screenerFlags
- `plan`: weekdays[], split
- `checkins`: date, energy, painAreas[], note
- `sessions`: date, type (gym, mini, rest), exercises[{id, sets[{reps, weight?, rpe?}]}]
- `exercises`: static file shipped with the app (§6)
- Streak is **calculated** from `sessions`, not stored.
- XP and level are also **calculated** from `checkins` and `sessions` with the XP table above. Only `badges` (id, earnedAt) and `restTokensUsed` (week, count) are stored.

## 10. Safety and privacy rules
- The app gives general guidance, not medical advice. Say so in onboarding and on any pain screen.
- Severe or sharp pain means no workout, ever.
- Health data never leaves the phone. That includes Phase 3, where only "moved today" and the streak sync.
- No ads, no selling data, no trackers.
- Audience is 13+ (teens and adults), not under-13. No 18+ gate; "Under 18" is a safety option (lighter weights, form focus).
- Store path is Google Play's Families policy: keep no data collection, no server, no accounts, no ads. Never add anything that breaks it.
- Body-image safety is a hard rule: no Kara voice (savage included) mentions weight, body, food, or comparison. No calorie restriction or weight-loss pressure anywhere, the fat-loss goal included.

## 11. How we know it works
- **North star:** % of testers still checking in at week 4. Goal: above 40%.
- Skip-to-mini-workout conversion. Goal: at least 30% of skips.
- Family mode: % of users who invite at least 1 family member.

## 12. Risks
| Risk | Plan |
|---|---|
| "Skipping is earned" feels annoying | Allow planned rest and pain rest, use a friendly tone, test in Phase 2 |
| Bad exercise swap leads to injury | Conservative rules, the "see a doctor" rule, gentle defaults |
| iPhone PWA limits (no push before Phase 3) | `.ics` calendar reminders |
| Free tiers change | Keep the app working offline, export data |
| A big app copies the idea | Our edge is the combination: earned skips, body-adapted workouts and family co-op. Language and theme packs (Taglish first) help in local markets |

## 13. Open decisions (need your answer)
1. ~~App name~~ Decided: **Carabuff** (carabao + buff). Still to check: Play Store, web domain, trademark.
2. ~~Language~~ Decided: English by default, Taglish as an optional pack.
3. Run the Phase 0 survey first, or build Phase 1 alongside it?
4. Database for Phase 3. Decide later.
5. ~~Game theme~~ Decided: Clucky-style playful mascot plus a growing town (Baryo as one theme) (§5b). Mascot decided: carabao. Art style decided: playful cartoon in the spirit of Clucky (bold, cute, funny), but our own drawings, colors and characters. Never trace or copy Clucky's art. Exact look to be set from Clucky screenshots used as mood reference only.
6. Level titles: we need the list of names in English, plus their Taglish versions.
