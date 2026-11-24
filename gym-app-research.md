# Gym App Research Notes (2026-11-22)

Target: gym-goers who are not the usual young-male lifter: women and older adults (50+), Philippines first.

## 1. Women: barriers are social, not knowledge
- PLOS ONE 2025 (Cowley & Schneider, 279 women): barriers are body image, gym attire, the gym layout, and interactions with others, including harassment and feeling "never enough". Sample was mostly white, so verify with Filipino women.
  https://uwe.ac.uk/news/gym-research
  https://www.news-medical.net/news/20250131/Women-face-multiple-barriers-while-exercising-in-gyms.aspx
- 2024 college study: more intimidation means fewer gym visits. Fear of judgment, not the exercise itself.
  https://digitalcommons.wku.edu/ijesab/vol16/iss3/190
- App use: women churn sooner. Mean retention was 109 days vs 135 for men (Mammoth Hunters, 2,771 users, 2026).
  https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12828317/
  https://mhealth.amegroups.org/article/view/144969/html

**For the app:** a plan for intimidated users (machines and quiet zones first) and fast logging. Women are a churn risk the current apps underserve.

## 2. Menstrual cycle: weak evidence, so keep it optional
- Niering 2024 meta-analysis: small effects favor the late follicular phase. Few studies per subgroup.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC10818650
- Blagrove 2020 meta-analysis: no need to adjust strength training by cycle phase.
  https://dx.doi.org/10.1016/j.jsams.2020.04.022
- Colenso-Semple 2023 umbrella review: too early to say the cycle matters. Methods in the studies are weak.
  https://pubmed.ncbi.nlm.nih.gov/37033884/

**For the app:** do not prescribe workouts by cycle phase. Let users log how they feel (energy, symptoms) and adapt to that. It's honest and works for everyone.

## 3. Older adults: fear and misinformation
- Burton 2017 systematic review: participation is low. Promote the benefits older people value (independence, staying out of hospital) and correct misperceptions such as "lifting is dangerous at my age".
  https://espace.curtin.edu.au/handle/20.500.11937/41409
- 2025 review (student thesis, lower quality): adherence improves with user-friendly tech, supervision, and family or social support.
  https://bibliotecadigital.ipb.pt/bitstreams/f94b1123-9356-4863-807e-52261bbea0e9/download
- 2026 Frontiers review: programs lasting more than 12 weeks with high adherence give better outcomes.
  https://www.frontiersin.org/journals/medicine/articles/10.3389/fmed.2025.1732129/full
- WHO: older adults need balance and strength work on at least 3 days a week.

**For the app:** simple UI and big text, a family or buddy link (a grandchild can see Lola's streak), and pain-based exercise swaps.

## 4. Why people quit apps
- Fitbod (389,481 users): median dropout at 19 weeks. Lower dropout with more experience, more equipment variety, and more resistance training.
  https://mhealth.jmir.org/2026/1/e72201
- Free users stay 81 days, subscribers 154 (Mammoth Hunters).

**For the app:** the first 19 weeks are the danger zone. Beginners and women are the riskiest groups. Social support is the strongest lever we found.

## 5. Philippines market size
- DOST-FNRI via Philippine Star (Jun 2026): 45.7% of adults inactive, 50.3% of seniors. WHO target is about 35%.
  https://www.philstar.com/campus/2026/06/21/2536680/3-4-filipino-teens-dont-get-proper-exercise
- An Inquirer article reports "93.4%" inactivity. That number looks wrong, so check the WHO Global Health Observatory before citing it.
  https://newsinfo.inquirer.net/1683304/in-first-ever-report-on-physical-inactivity-who-warns-of-diseases-costs/amp

## Gaps (no data found yet)
- Filipino women and seniors specifically: gym barriers. Run our own survey in FIT PINOY or GYMRATS PH.
- ~~Fear of injury and joint pain in older lifters~~: covered in §7 below.

---

# Update 2026-11-24: evidence for each core feature
Searched for the newest studies. "Strength" says how solid the support is.

## 6. "Skipping is earned" (commitment devices) — F6
- **Stockholm gym experiment (1,629 members):** hard commitment contracts raised gym visits 21%, soft ones 8%, compared with control.
  https://www.researchgate.net/publication/320656637_Nudges_in_Exercise_Commitment_Contracts_A_Randomized_Trial
- **Dutch cluster RCT (163 overweight adults, 6 gyms):** commitment lotteries improved gym-goal attainment at 13 and 26 weeks. Effects held moderately at 52 weeks. No meaningful weight loss.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC6361262/
  https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6061083/
- **Strength: medium.** The trials are real, but they're from 2017–2018 and use money or lotteries, not effort. No 2024–2026 trial was found. Our "effort instead of money" version is untested, so measure it in Phase 2.

## 7. Adaptive workouts, safe for sore joints — F3, F4, gentle mode
- **Knee osteoarthritis:** guidelines treat strength training as a core treatment. Use low to moderate intensity to limit pain.
  - **2026 network meta-analysis (46 RCTs, 3,463 people):** moderate intensity (about 43–47% 1RM) worked best for pain and function.
    https://link.springer.com/article/10.1186/s12891-025-09341-0
  - **2026 dose-response review (JOSPT):** very light to moderate intensity reduced pain most. Evidence certainty is low.
    https://www.jospt.org/doi/10.2519/jospt.2026.13477
  - **Patient guidance (UpToDate):** get clearance from a doctor, start light, progress slowly.
    https://www.uptodate.com/contents/patient-guidelines-for-weight-resistance-training-in-osteoarthritis
- **Autoregulation (adjusting load to readiness):** a meta-analysis of 15 studies found autoregulated load gives about the same 1RM strength gains as fixed plans. Not worse, not clearly better.
  https://pubmed.ncbi.nlm.nih.gov/35038063/
- **Scoping review:** studies using subjective readiness scores, like our check-in, never validated them.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC11042849/
- **Strength:**
  - Strong for "keep training sore joints, but lighter".
  - Medium for "adapting to a check-in". It's safe and doesn't cost results, but our 3-tap check-in itself is unvalidated. Position it as safety and comfort, not as "better gains".

## 8. Gamification and streaks — F7, F13
- **mHealth gamification meta-analysis (cardiovascular patients, 5 studies):** small short-term boost to physical activity (Hedges g = 0.32). It may last past the intervention.
  https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11806271/
- **Mazeas 2022, the most-cited gamification meta-analysis:** small to moderate effect. Exact figures weren't verified against the journal. A commentary warns the results may not carry over to older adults.
  https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9115653/
- **Not citable:** claims like "streaks boost engagement 60%" only appear on app-vendor blogs.
- **Strength: medium.** Gamification helps a little, and no streak-only study was found. That supports keeping the game light, plus gentle mode for older users.

## 9. Habit timing (rest tokens, the first 3 months) — F7
- **Singh 2024 systematic review (20 studies, 2,601 people):** forming a habit took a median of 59–66 days, with a range of 4–335.
  https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11641623/
- **Lally 2010:** the median for exercise habits was about 91 days, longer than eating or drinking habits. A secondary source says one missed day didn't hurt habit formation. That isn't verified against the original.
- **Strength:**
  - Medium-strong for "the first ~3 months matter most". It fits the Fitbod finding of a 19-week dropout.
  - Plausible, but unverified, that a rest token doesn't hurt the habit.
- **Product idea:** a "first 90 days" journey with extra support.

## 10. Family mode — F16
- **2025 meta-analysis (10 RCTs, 1,557 parent-child pairs):** family programs raised **children's** activity but **not parents'**.
  https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12303943/
- **2025 qualitative synthesis:** parents stuck with programs that were supportive, non-judgmental, culturally tailored and flexible. Boredom made them drop out.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC12220237/
- **Strength: weak for our exact case.** No study tests young adults bringing in their parents, which is our design. Social support helps in general (see §4), but family mode is a hypothesis to test in Phase 3. Keep it flexible and judgment-free.

## 11. Philippines fitness market (latest found)
- **Rakuten Insight survey (Aug 2020):** 73% had no gym membership. Among 25–34-year-olds, 26% were members.
  https://www.statista.com/statistics/1185551/philippines-people-having-a-gym-or-fitness-studio-membership/
- **Pru Life UK report (about 2023, sample size not disclosed):** 75% of Filipinos said they use apps to track health or fitness. Step trackers, women's health apps and calorie counters were the most popular.
  https://www.onenews.ph/articles/finance-fitness-apps-enabled-pinoys-to-be-more-mindful-of-health-wealth-study
- **Strength: weak and dated.** No 2025–2026 survey was found. Our own Phase 0 survey is the way to get current Filipino data.

## Summary: what the evidence backs
| Feature | Support |
|---|---|
| Sore-joint swaps and gentle mode | Strong |
| Social support keeps people going | Strong (general) |
| First ~3 months focus | Medium-strong |
| Skipping is earned | Medium (older money-based trials) |
| Check-in adapts the workout | Medium (safe, not proven better) |
| Gamification and streaks | Medium (small effect) |
| Family mode raises parents' activity | Weak, needs our own test |
| Current Filipino market data | Weak, needs our survey |
