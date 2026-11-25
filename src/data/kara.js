// F8 Kara: a mood and a line for every key moment. Gentle mode locks the voice to gentle.
// Moods: determined, cheering, resting, sad (Kara never dies or resets).

export const MOOD_FOR = {
  gymDay: 'determined', lowEnergy: 'determined', early: 'determined',
  finished: 'cheering', pr: 'cheering', streakSaved: 'cheering', done: 'cheering', milestone: 'cheering',
  restDay: 'resting', skip: 'sad',
};

export const LINES = {
  gymDay: {
    gentle: ['A little movement today. I’ll be right here.', 'Ready when you are. We go slow and steady.'],
    normal: ['Let’s go. Check in and I’ll set up today.', 'Gym day! Warm up with me first.', 'Today we get one step stronger.'],
    savage: ['The weights miss you. Don’t make me come get you.', 'Your couch called. I hung up. Let’s go.'],
  },
  early: {
    gentle: ['Every bit of movement builds the habit.', 'You’re doing so well. One more day together.'],
    normal: ['Every session now is building the habit. Let’s add one more.', 'Early days are the hard ones. You’ve got this.'],
    savage: ['Habits are built now. Don’t you dare quit on me.', 'Day one or day fifty, you show up. Let’s go.'],
  },
  lowEnergy: {
    gentle: ['Low energy is okay. We’ll keep it light.'],
    normal: ['Tired? Fewer sets today. Showing up still counts.'],
    savage: ['Tired is fine. Quitting isn’t. Lighter, not zero.'],
  },
  restDay: {
    gentle: ['Rest day. Enjoy it, you earned it.'],
    normal: ['Rest day. It still counts.', 'Muscles grow on rest days. Put your feet up.'],
    savage: ['Rest day. Don’t get used to it.'],
  },
  skip: {
    gentle: ['That’s okay. We go again tomorrow.'],
    normal: ['Skipped. I’ll miss you. Tomorrow, okay?'],
    savage: ['Wow. Okay. Tomorrow you’re mine.'],
  },
  streakSaved: {
    gentle: ['Streak kept. Little steps count.'],
    normal: ['Mission done. Streak saved!'],
    savage: ['Five minutes and the streak lives. Not bad.'],
  },
  finished: {
    gentle: ['Lovely work today. Rest well.'],
    normal: ['You showed up. That’s the whole game.', 'Done! That’s how streaks are built.'],
    savage: ['Look at you, actually showing up.'],
  },
  done: {
    gentle: ['All done for today. Well done.'],
    normal: ['Done for today. That’s how streaks are built.'],
    savage: ['Done. Now go eat some protein.'],
  },
  pr: {
    gentle: ['A new best! So proud of you.'],
    normal: ['New PR! Stronger than last time.'],
    savage: ['New PR. Okay, I’m a little impressed.'],
  },
};

const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

// Same line all day (seeded by date), different across days.
export function karaSay(moment, { voice = 'normal', gentleMode = false, date = '' } = {}) {
  const v = gentleMode ? 'gentle' : voice;
  const set = LINES[moment] || LINES.gymDay;
  return { mood: MOOD_FOR[moment] || 'determined', line: pick(set[v] || set.normal, hash(moment + date)) };
}

// Home stats, calculated from the log. Strength grows with sessions, Mood with consistency (last 14 days).
export function karaStats(sessionsCount, days) {
  const strength = 1 + Math.floor(sessionsCount / 3);
  const recent = days.filter((d) => d.status !== 'today').slice(-14);
  const good = recent.filter((d) => ['train', 'mission', 'rest', 'token'].includes(d.status)).length;
  const mood = recent.length ? Math.round((good / recent.length) * 100) : 100;
  return { strength, mood };
}
