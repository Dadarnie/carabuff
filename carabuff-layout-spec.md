# Carabuff: what it is, every feature, every screen layout

Updated 2026-12-10. This is a summary for people. For the detailed rules, read `core-features.md`, which is the source of truth. The why is in `gym-app-plan.md`.

---

## 1. What Carabuff is

A gym app built around three ideas:

1. **Skipping is harder than going.** You can't skip for free. You earn a skip with a 5-minute mission, by telling a buddy why, or by taking a real rest day.
2. **Every workout fits how your body feels today.** Before training you do a 3-tap check-in: mood, energy, sore spots. Plain rules (no AI) then change the workout. A sore joint gets a safe swap, and low energy means about 30% less volume.
3. **You can bring your family.** You can make a gentle plan for a parent, see each other's streaks, and earn ranks for showing up.

**Mascot:** Kara, a buff carabao (water buffalo) with a lime headband. She reacts to what you do in a gentle, normal or savage voice.

**Game layer:** your training builds Kara's gym. Workouts earn Iron and coins. You spend them to place equipment, level up, finish quests and buy outfits.

**Users:**
- Main target: young men aged 18–30.
- Also served: women and nervous beginners (quiet mode), and older adults (gentle mode).
- Family members join through plans made for them.
- First test market is the Philippines. The app is in English, with an optional Taglish pack.

**Hard rules:**
- $0 budget. No accounts, no server, and all data stays on the phone.
- General guidance only, not medical advice. Sharp pain means no workout. Users are 13+ (teens and adults); not for under-13. No 18+ gate.
- Families-safe (Google Play Families policy): no data collection, no accounts, no ads or ad SDKs.
- Body-image safety: no Kara voice mentions weight, body, food, or comparison; no calorie restriction or weight-loss pressure anywhere.
- Streak, XP and rings are calculated from the log, never stored.

**Two builds:**
| Build | Tech | Status |
|---|---|---|
| Web app (PWA) | React 19 + Vite, data in IndexedDB, Android APK via Capacitor | Every v1 feature built |
| Game app | Unity 6.6 (UI Toolkit + 3D gym), Android ARM64 | Migration M0–M9 done, plus every screen ported. Visual polish in progress |

---

## 2. Look and feel (theme)

**Style:** a dark app with lime accents and a playful mobile-game feel.
- Chunky 3D buttons with gradients and a thick bottom edge.
- 3D-rendered icons with drop shadows.
- A cartoon-shaded 3D gym behind the home screen.

| Token | Value | Used for |
|---|---|---|
| Volt (lime) | `#C8FF00` (button gradient `#E6FF6A` → `#9ED400`, edge `#5F7F00`) | Main buttons, active tab, highlights, streak dots |
| Base | `#121418` | Page background |
| Card | `#1C2027` (gradient `#262B35` → `#16191F`) | Cards, panels |
| Steel | `#252A33` | Secondary buttons, chips |
| Ink | `#F2F4F7` | Main text |
| Muted | `#B9C1CC` | Secondary text |
| Reward (orange) | `#FF7A1A` / streak pill `#F2622E` | Rewards, streak, badges only |
| Navy | `#141B3A` | Outlines on game text and icons |

**Fonts:**
- **Lilita One:** HUD numbers, widget counts, tab labels.
- **Nunito Black (900):** headings and body text.

**Icons:** 3D renders (dumbbell, calendar, clipboard, stopwatch, hammer, flame, coin, bell, search, gear, city, target, plus, trophy and more), each with a soft drop shadow.

**Shapes:** pills (radius half the height), 24 px card corners, and a 4–8 px darker bottom edge on anything you can press.

---

## 3. Navigation

**Bottom tab bar** (floating tiles; the icons stick out above each tile):

| Tab | Icon | Opens |
|---|---|---|
| HOME | dumbbell (lime tile when active) | Home (gym) |
| PLAN | calendar | Your week |
| CHECK IN | big round lime (+) button, raised above the bar | Check-in, then today's workout |
| GYM | squat rack | Gym build mode (place equipment) |
| ACTIVITY | target | Progress, Activity tab |

**Rules:**
- Every screen has a back button (`<`, top-left) or is a tab.
- Settings is behind the gear on Home.
- Customizing is never required.

---

## 4. Every screen and its layout (top to bottom)

### 4.1 Onboarding (first launch, 5 steps)
1. **Goal:** big choice tiles (build muscle, get strong, lose fat, stay healthy).
2. **Days per week:** 2–6 pills.
3. **How you train:** Gym, Home basics (bands and a chair), or Calisthenics.
4. **Safety check:** yes/no questions (heart, chest pain, dizziness, joint surgery, pregnancy). A "yes" gives gentle mode and a see-a-doctor note.
5. **Meet Kara:** Kara, a voice picker (gentle, normal, savage), then "Let's go" → your weekly plan.

### 4.2 Home (the gym)
- **Background:** a 3D isometric gym in cartoon style, with a wood floor, cream walls, windows, a lime stripe, plants, dumbbell racks and outdoor trees. Kara stands in the gym, and the equipment you placed shows up.
- **Row 1 (HUD):**
  - Left: a lime level badge, then an XP bar ("0/200").
  - Right: Iron and coin counters.
- **Row 2:**
  - Left: a date and greeting card ("Wed, Dec 9 / Evening!").
  - Right: orange streak pill 🔥, round Search, Bell (with an unread badge) and Settings buttons.
- **Row 3 (widgets):** Week (sessions done this week, e.g. 0/4), Build (hammer with an Iron cost), Quests (e.g. 2/3), Cardio "Log".
- **Kara bubble:** her line for the moment. Tap it for a new one.
- **Today card:**
  - "Day N of 90" in lime, plus a minutes chip.
  - A big title (workout name, "Rest day", "Done for today ✓", "On a break" or "Skipped today").
  - A one-line description, then a week strip of 7 dots: filled = trained, orange = rest token, white ring = today.
  - **Main button:**
    - Training day: lime **Check in & start**.
    - Rest day: dark **Train anyway**.
    - Break: "I'm back".
    - Done: "See your progress".
  - **Links:** "Can't today? · Need a break?"
- **Tab bar.**

### 4.3 Check-in (3 taps)
- Mood: 5 faces.
- Energy: low / ok / high.
- Sore spots: a body map with pills (shoulder, elbow, wrist, lower back, knee, …). Each one gets a level: a little sore, or sharp pain, which means no workout.
- **Start** → warm-up.

### 4.4 Warm-up
- General warm-up moves with a timer.
- Ramp-up sets worked out automatically from the first lift's working weight.
- Skip / Done.

### 4.5 Workout session
- **Header:** workout name, progress (exercise 2 of 6), elapsed time.
- **Exercise card:** name, target sets × reps × weight, and "why this number" from the coach. If the exercise was swapped for a sore joint, a swap note says so.
- **Set logger:** − / + for weight and reps, a "Log set" button and a PR toggle.
- **Rest timer** between sets.
- **Buttons:** "▶ Watch how" (exercise demo), Swap exercise, Skip exercise, and Finish.
- **Gear tip** when it fits (straps, belt, wraps, sleeves).

### 4.6 Exercise demo
- A 3D Kara does the movement. Drag to rotate, and use the scrub slider to step through it.
- Key cues and the common mistake are shown underneath.

### 4.7 Workout finished
- A reward reveal: XP gained, Iron and coins earned, any PRs, a badge if unlocked.
- Kara's reaction and the streak.
- Done → Home.

### 4.8 Skip? (earned skip)
- "Can't today?", followed by honest reasons: tired, sore, busy, sick, mental-health day.
- **Recommended 5-minute missions** that fit what's sore (stretch, walk, mobility) → mission screen with timer and steps. Doing one keeps the streak.
- **Or:** use a rest token (1 free per week), or "Tell a buddy why".

### 4.9 Mission
- Name, dose, a big countdown timer, numbered steps, and Done.

### 4.10 Take a break
- Pick a date range (sick, travel, injury). The streak freezes until you're back.

### 4.11 Plan: Your week
- The split name (e.g. "Upper / lower, 4 days").
- **7 day rows:** weekday chip, day name, minutes, first exercises. Today is outlined in lime, and rest days show "Rest day".
- **Training tools pills:** My splits, Coach, Plan for family.
- **Bottom button:** start today's workout, or on a rest day "Rest day. Train anyway?".

### 4.12 My splits and split builder
- **List:** saved splits plus templates (full body, upper/lower, anterior/posterior, PPL, Arnold, bro, …), each with Use or Edit.
- **Split builder:**
  - Days in a fixed week or a rotation, weekday pickers.
  - Exercises per day with sets, reps and load type.
  - Add an exercise (search the library), or create your own exercise.
  - A volume bar per muscle (10–20 sets a week is the target).
- **Split check:** suggestions only, never blocks (too much volume, missing muscle, back-to-back hard days). Then Save.
- **Switch preview:** before switching splits, see what changes.

### 4.13 Coach (Kara's built-in rules coach)
- Weekly review: progressions with reasons, deload advice, the sets-per-muscle check.
- "Apply" changes, with **Undo**.
- **Later:** an AI coach that uses your own API key.

### 4.14 Plan for someone (family)
- Pick who it's for (e.g. a parent) with gentle defaults.
- Edit it in the split builder.
- Share it by file or QR. The other person opens **Import plan**, which runs the safety screener first.

### 4.15 Activity / Progress
- **Tabs:** Stats · Lifts · Awards · Activity.
- **Activity:** three rings (Move, Train, Check-in), streak cards, and a calendar of trained, rest, skipped and token days.
- **Stats / Lifts:** sessions, volume, PRs and a chart for each lift, plus estimated 1RM.
- **Awards:** badges by group, with progress shown on locked ones.
- **First 90 days journey:** milestones at days 7, 30, 60 and 90.

### 4.16 Cardio
- **Log cardio:** type (walk, run, ride, swim), minutes, distance, how hard it felt.
- **Track:** live GPS for walks and runs (distance, pace, time).
- Counts toward the WHO goal of 150 minutes a week and the Move ring.

### 4.17 Quests
- Three daily quests with progress bars and coin rewards, a Claim button, and a "done" list.

### 4.18 Find anything (search)
- A search field ("Try 'cardio', 'kg', 'break', 'bench'…").
- Popular shortcuts.
- Results jump to any screen, setting or exercise.

### 4.19 Exercise detail
- Summary, your history and best sets, how-to cues, the gear it needs, and alternatives.

### 4.20 Inbox (bell)
- Kara's notes, milestones, plans from family and reminders. Read and unread.

### 4.21 Family
- **Your card:** name, avatar and streak.
- **Family members:** their streaks, and gentle nudges.
- **Buttons:** invite, Ranks, Plan for someone.
- In v1 the live family features are "coming soon". The full version is Phase 3.

### 4.22 Ranks (leaderboard)
- Points for **showing up** (sessions, check-ins, cardio), not for weight lifted.
- Add friends by share code (CB1…). Weekly board.

### 4.23 Shop
- **Kara's outfits**, with a coin balance chip.
- Shirt, shorts and headband colours as pills with price. Owned items show ✓.
- Coins come from check-ins, honest rest, quests and awards.

### 4.24 Avatar
- A 2D figure of you whose muscles grow with the training you've logged for each body part.

### 4.25 Flex poses and progress photos
- A pose guide (same pose and same light each time), the camera, and a photo timeline to compare.

### 4.26 Form check (camera)
- Pose tracking on the phone (BlazePose lite). Shows rep count and form cues for supported lifts. No video leaves the phone.

### 4.27 Settings
- **You:** name, units (kg / lb), equipment.
- **Modes:** Gentle (gentle moves, longer rests), Quiet (machines instead of free weights), Advanced (RPE).
- **Reminders:** workout reminders on/off, time (07:00 / 12:00 / 18:00 / 20:00), and "Add plan to my calendar" (.ics file).
- **Backup:** Save a backup (a file that also works with the web app), Restore from a copied backup.
- **More:** Flex poses, Take a break, Import a plan from family, Avatar, Kara's voice.

### 4.28 Gym build mode (GYM tab or hammer widget)
- Tap a free spot to place equipment (e.g. a squat rack for 50 Iron). It has a build timer, and items level up.
- Your gym grows as you train.

---

## 5. Feature list (v1 and later)

| # | Feature | Priority | Where |
|---|---|---|---|
| F1 | Onboarding + safety screener | Must | Onboarding |
| F2 | Weekly plan | Must | Plan |
| F3 | Daily body check-in | Must | Check-in |
| F4 | Adaptive workout engine (plain rules) | Must | Session |
| F5 | Workout session + lifting log | Must | Session, Finish |
| F6 | Skipping is earned | Must | Skip, Mission |
| F7 | Streak with 1 rest token a week | Must | Home, Activity |
| F8 | Kara reactions (gentle, normal, savage) | Must | Home, everywhere |
| F9 | Exercise library (~40 + custom) | Must | Session, Exercise detail |
| F10 | Calendar reminders (.ics) | Must | Settings |
| F11 | Modes: gentle, quiet, advanced | Must / Should | Settings |
| F12 | Backup export/import | Must | Settings |
| F13 | XP, levels, badges | Should | HUD, Finish, Awards |
| F14 | Gym that grows (game layer) | Should | Home, build mode |
| F15 | Activity rings + streak cards | Must | Activity |
| F18 | First 90 days journey | Must | Home, Activity |
| F20 | Gear tips | Should | Session |
| F23 | Training styles: Gym, Home basics, Calisthenics | Must | Onboarding, Plan |
| F24 | 3D demo figure | Should | Exercise demo |
| F25 | Custom splits, flexible sets, load types, kg/lb | Must | Split builder |
| F26 | Cardio + walking log, GPS | Must | Cardio |
| F27 | Split checker (suggests, never blocks) | Must | Split check |
| F28 | Plan for someone, share by file/QR | Should | Plan for someone, Import |
| F29 | Flex poses + progress photos | Should | Flex poses |
| G1–G4 | Game mode: currencies, quests, shop/outfits, build | Built | Home, Quests, Shop |
| F16 | Live family mode | Later (Phase 3) | Family |
| F19 | Leaderboards by showing up | Started (share codes) | Ranks |
| F21 | AI coach with your own key | Later | Coach |
| F22 | Form checker | Started (on-device) | Form check |
| F17 | Charts, estimated 1RM, periodization | Later (Phase 4) | Stats |

---

## 6. Daily loop (how a day flows)

Home → **Check in** (3 taps) → workout adapts → Warm-up → Session (with demos) → Finished (XP, Iron, coins, PRs) → Home (gym grows, streak +1).

**Can't train?** Skip? → 5-minute mission, rest token, or tell a buddy → the streak is saved honestly.

---

## 7. Still to do

- **Unity visuals:** real stylized 3D models to replace the simple shapes (the target is a cozy cartoon isometric look), Kara's outfits shown in 3D, the front desk sitting behind the today card, and stray dark shapes near Kara.
- **Not ported to Unity yet:** the AI coach with your own key, creating custom exercises, the split safety checker, decor placement.
- **Testing:** on a real phone.
- **Later phases:** live family mode (F16), full leaderboards (F19), advanced analytics (F17).
