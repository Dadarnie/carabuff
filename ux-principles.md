# Carabuff: UX Principles (Laws of UX)

Every screen follows these. Each law is turned into a concrete Carabuff rule. Source list: Laws of UX (lawsofux.com), the 30 laws.
Use it as a review checklist: before a screen ships, check it against the rules it touches.

## Rule zero: simple by default, powerful on request
Carabuff has many features. A new user should feel like it has three: **check in, train, keep the streak.**

**1. Kara decides, the user can change it.** Every choice has a smart default already picked: split, sets, rest, units (from the phone's region), mission. The user only *confirms*. Changing it is always possible, but it's never required.

**2. Two layers on every screen.**
- **Layer 1 (always visible):** one main thing and one main button. On Home that's today's workout and "Check in and start". On Session it's the current set and ✓. On Check-in it's mood, energy and sore spots.
- **Layer 2 (one tap away, behind "⋯", "More" or "Customize"):** add/remove set, swap, notes, RPE, optional check-in tiles, other splits, units, custom exercises.

**3. Features unlock over time, not on day 1:**

| When | What appears |
|---|---|
| Day 1 | Check-in, today's workout, streak, Kara. Nothing else on Home. |
| After 1st workout | Finish screen, XP bar |
| Day 3 | "Skip?" explained the first time it's needed; Activity rings |
| Week 2 | The town, Skills (if calisthenics is chosen) |
| Week 3+ | Split builder, the "Customize" options, family invite |
| Any time | Advanced mode (Settings), for people who want all of it right away |

Each new thing is introduced once, with one line from Kara, when it first becomes useful. No tours or tutorials.

**4. Budgets per screen:**
- 1 primary button.
- At most 5 choices visible at once.
- At most 3 cards above the fold.
- Text under 12 words per line of copy.
- Numbers only where they help the next action.

**5. Onboarding is 5 steps max:** goal → days per week → where you train → safety check → meet Kara. Everything else (units, split, style details) uses defaults and can be changed later.

## The 8 that matter most for Carabuff
1. **Fitts's Law:** the main action is a big button (at least 56 px tall) in the thumb zone at the bottom. Tap targets are at least 44 px.
2. **Hick's Law + Choice Overload:** always show **one recommended option first**, such as Kara's suggested split, the default mission or the default style. Hide the rest behind "More options".
3. **Doherty Threshold:** every tap answers in under 400 ms. Logging a set is instant (local IndexedDB, no network). Use optimistic UI.
4. **Peak-End Rule:** the finish screen is the peak ("You showed up.", cheering Kara, PRs, XP). End every session and mission on a win, never on a list of misses.
5. **Goal-Gradient Effect:** show how close the goal is: rings, "390 / 500 XP", "Day 23 of 90", "1 more session to unlock Archer".
6. **Zeigarnik Effect:** unfinished things pull people back, like open rings or a ladder step one session from unlocking. Use it gently and never as guilt.
7. **Cognitive Load + Miller's Law:** check-in is 3 core taps. A session screen shows **one exercise at a time**. Advanced data (RPE, charts) stays hidden in Advanced mode. Keep at most about 5–7 items in any choice list.
8. **Jakob's Law + Mental Model:** work like apps people know. Bottom tab bar, set rows like a gym logbook (weight × reps, ✓), swipe to delete, pull to refresh. Users should never need to learn a new pattern to log a set.

## All 30, mapped
| # | Law | Carabuff rule |
|---|---|---|
| 1 | Aesthetic-Usability Effect | Polished flat style (Kara, rounded cards, one palette). Beauty buys patience, but never hides a usability bug. |
| 2 | Choice Overload | One recommended default per decision. The other options are behind "More". The split picker highlights Kara's pick. |
| 3 | Chunking | Group by meaning: warm-up, working sets, cool-down. Group settings into Modes, Units, Data. Use 3-step instructions. |
| 4 | Cognitive Bias | No dark patterns. Loss aversion (streaks) only with mercy: rest tokens, gray instead of red, planned rest counts. |
| 5 | Cognitive Load | Progressive disclosure: basic first, Advanced mode hidden. Never ask for data the app can calculate. |
| 6 | Doherty Threshold | Under 400 ms per interaction. Animations of 150–300 ms. Loading uses skeletons, never blank screens. |
| 7 | Fitts's Law | Big primary button at the bottom. Targets ≥ 44 px. Set ✓ buttons 48 px. +/− buttons sit next to the number they change. |
| 8 | Flow | The session screen stays minimal: one exercise, the rest timer, next up. The screen stays awake. No pop-ups mid-workout. |
| 9 | Goal-Gradient Effect | Progress always visible: rings, XP bar, 90-day counter, ladder unlock count. |
| 10 | Hick's Law | Few choices per screen. The mission list shows the 2–3 best fits first. Onboarding is one question per step. |
| 11 | Jakob's Law | Standard patterns: tab bar, logbook rows, iOS/Android-style switches, standard back button top-left. |
| 12 | Law of Common Region | Related things share one card: the energy tile, the ramp-up sets block, the family quest card. |
| 13 | Law of Proximity | A label sits close to its value. Weight − value + sit together. Space between groups is bigger than space inside them. |
| 14 | Law of Prägnanz | Simple shapes: flat icons, a simple figure rig, clear rings. No busy textures. |
| 15 | Law of Similarity | Same look means same meaning: green = go/primary, gold = streak/attention, dark tiles = choices. Never reuse a style for a different meaning. |
| 16 | Law of Uniform Connectedness | Ladder steps are joined by a line or dots. The week strip and its dots are connected. The flow progress bar shows connected steps. |
| 17 | Mental Model | The plan works like a weekly calendar. The log works like a paper logbook. Kara is a gym buddy, not a doctor. |
| 18 | Miller's Law | At most about 7 items in a row or list without grouping. Show only the last session's numbers, not full history, during a set. |
| 19 | Occam's Razor | The simplest way that works: plain rules over AI, a 2D rig before 3D, one screen per job. Cut anything that doesn't serve the hook. |
| 20 | Paradox of the Active User | No tutorials or manuals. People learn by doing. Kara gives one-line hints in context, the first time only. |
| 21 | Pareto Principle | 80% of use is check-in → log sets → finish. Polish those first. Settings can be plain. |
| 22 | Parkinson's Law | Timeboxed: 5-minute missions, a 5-minute warm-up, rest timers. Sessions show an estimated length. |
| 23 | Peak-End Rule | Celebrate the peak (PR, unlock) and end on a high (finish screen). Never end with a "you missed" message. |
| 24 | Postel's Law | Accept messy input: "80", "80kg", "176 lb", a comma or a dot. Output is always clean and consistent. |
| 25 | Selective Attention | Today's task is the most prominent thing on Home. Nothing else competes with the main button. |
| 26 | Serial Position Effect | Most important tabs first and last: Home first, Activity last, check-in in the middle as the big + button. |
| 27 | Tesler's Law | The complexity lives in the app, not the user: the rules engine, unit conversion and plate math do the hard work. |
| 28 | Von Restorff Effect | Only one bright green primary button per screen. PR badges and unlocks are the only gold highlights. |
| 29 | Working Memory | Show what the user needs to remember: last time's weight and reps, the next exercise, the current set number. |
| 30 | Zeigarnik Effect | Show unfinished progress (open ring, "1 more session") to invite a return. Never shame. |

## Fixes for the current canvas (to do)
- **Session:** keep only one exercise visible, and move "Next" to a small bar (Flow, Miller). It already mostly does this.
- **Done:** split picker (F2/F25): highlight Kara's recommended split, and put the other 6 behind "More splits" (Hick, Choice Overload).
- **Style picker:** pre-select the suggested style and keep it to 4 tiles. This is already OK.
- **Skip screen:** sort missions so the 2–3 best fits are on top (Hick).
- **Done:** check-in v2: the optional tiles (sleep, stress, water) should look secondary or collapse under "More", so the 3 core taps stand out (Cognitive Load, Selective Attention).

## Color rules (soft lime and deep green, 2026-11-25)
| Role | Color | Rule |
|---|---|---|
| **Main / brand** | Deep green `#0F5C45` (text on it `#D9F5B8`), soft lime `#A6E07A`, pale lime tint `#E3F6CF` | Main buttons are deep green with pale lime text. Soft lime for Kara's headband, tags and secondary fills. Never neon lime: keep it soft. One deep green primary button per screen. |
| **Reward** | Orange `#FF8A3D` | Only for wins: streaks, PRs, unlocks, the finish screen. Never decoration. |
| **Done** | Green `#2BC48A` | Small ✓ marks only. |
| **Area colors** | Blue `#2F5BEA` cardio · Coral `#FF6B4A` family | One meaning each (Law of Similarity). |
| **Base** | Pale green-white `#F3FAEA`, white cards, ink tiles `#1B1B1B` | 60-30-10: about 60% calm base, 30% cards and tiles, 10% accent. |

- **Never red for a miss.** Missed days fade to gray. Red is only for real danger, like sharp pain or a safety warning.
- **Contrast:** text needs at least 4.5:1, and higher in gentle mode. Pale lime on deep green is about 6.5:1.
- **Never rely on color alone.** Always add an icon or label (✓, flame, lock). About 1 in 12 men are color-blind.
- **Warm for motivation, cool for calm.** Orange and coral go on streak and reward moments. Green and blue go on planning and settings. This is design practice, not strong research.
- **Dark mode later:** a "midnight" theme as an option, not the default, because it's harder for older eyes.

## Apple UI design tips as Carabuff checks
Source: https://developer.apple.com/design/tips/ (read 2026-11-26). Checked on every main screen at 375 × 812 with a small audit script (target size, text size, contrast, sideways scroll).

| Tip | Carabuff rule | Status 2026-11-26 |
|---|---|---|
| **Fit the screen** | No zooming or sideways scrolling; respect safe areas | Pass on Home, Plan, Check-in, Town, Activity, Settings, Inbox |
| **Touch controls** | Use controls made for fingers: big buttons, drag and pinch in the town | Pass |
| **Hit targets** | Every tappable thing is at least 44 × 44 | Pass (none under 44) |
| **Text size** | No text under 11 px | Fixed: the town's "Next:" hint was 10 px, now 12 px |
| **Contrast** | Text at least 4.5:1 (3:1 for big bold text) | Fixed: locked badges (3.2:1) and blocked buttons (3.6:1) darkened to about 5.5:1 |
| **Spacing** | Text never overlaps; keep line height | Pass (visual check) |
| **High resolution** | Art is SVG or 3D in code, so it's sharp on every screen | Pass. Keep any future PNG art at 2× and 3× |
| **No distortion** | Images keep their aspect ratio | Pass. The 3D town resizes the camera, not the picture |
| **Organization** | Controls sit next to what they change | Pass. Example: the Build button is inside the building's card |
| **Alignment** | Align text, images and buttons to show what belongs together | Pass. Cards and tiles share one grid |

Re-run the audit after big UI changes. Outlined game titles (white text with a dark outline) are skipped by the contrast check, because the outline gives the contrast.
