// Notifications. Two parts:
// 1) In-app inbox (the bell): alerts worked out from the current state, plus a small stored history.
// 2) Phone reminders (Android APK) with @capacitor/local-notifications, scheduled on the phone (no server).
//    Re-planned for the next 7 days whenever the app opens or a workout/mission is saved, so a day
//    that's already done never gets a reminder.
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { dayFor, keyForWeekday, todayISO, weekStart, weekdayIndex } from './plan.js';

const native = () => { try { return Capacitor.isNativePlatform(); } catch { return false; } };

// High-importance channel: pops up as a banner, shows on the lock screen and stays in the status bar.
const CH = 'kara';
let chReady;
const channel = () => (chReady ||= LocalNotifications.createChannel({ id: CH, name: 'Kara reminders', description: 'Training days, streaks, family and town', importance: 5, visibility: 1, vibration: true }).catch(() => {}));
const prep = (n) => ({ channelId: CH, smallIcon: 'ic_stat_kara', autoCancel: true, ...n, extra: { go: n.go || 'home' } });

// Tapping a notification opens its screen: cb('checkin' | 'skip' | 'town' | ...).
export function onNotificationTap(cb) {
  if (!native()) return () => {};
  const h = LocalNotifications.addListener('localNotificationActionPerformed', (e) => cb(e.notification?.extra?.go || 'home'));
  return () => { h.then((x) => x.remove()).catch(() => {}); };
}

// Alerts for the bell, newest first: { id, title, body, go (screen), tone }.
export function alerts(db, { st, milestone, backupDue, day, doneToday, now = new Date() }) {
  const out = [];
  if (milestone) out.push({ id: 'ms-' + milestone.id, title: `New badge: ${milestone.name}`, body: milestone.line, go: 'home', tone: 'reward' });
  if (day && !doneToday) {
    out.push({ id: 'train-' + todayISO(now), title: `${day.title} today`, body: 'Check in and Kara sets it up. 3 taps.', go: 'checkin', tone: 'info' });
    if (now.getHours() >= 18 && st.current >= 3 && db.profile?.streakNudge !== false) out.push({ id: 'risk-' + todayISO(now), title: 'Keep your streak', body: `${st.current}-day streak. A 5-minute mission saves it.`, go: 'skip', tone: 'warn' });
  }
  const shots = db.photoLog || []; // F29: a reshoot every 4 weeks
  if (shots.length && Math.round((now - new Date(shots[shots.length - 1].date + 'T12:00')) / 86400000) >= 28) out.push({ id: 'photos-' + shots.length, title: 'Time for progress photos', body: 'Same spot, same light. See how far you’ve come.', go: 'flex', tone: 'info' });
  if (backupDue) out.push({ id: 'backup', title: 'Back up your data', body: 'Everything lives only on this phone.', go: 'settings', tone: 'info' });
  if (db.profile && !db.profile.reminders && !db.seen?.remindAsk) out.push({ id: 'remind-ask', title: 'Turn on reminders?', body: 'Kara can nudge you on training days.', go: 'settings', tone: 'info' });
  for (const h of (db.inbox || []).slice(-15).reverse()) out.push({ ...h, tone: h.tone || 'reward', past: true });
  return out;
}

export const unreadCount = (list, seen = {}) => list.filter((a) => !a.past && !seen['n-' + a.id]).length;

// Ask the phone for permission. Returns true if allowed (always false in the browser).
export async function enableReminders() {
  if (!native()) return false;
  try {
    const p = await LocalNotifications.requestPermissions();
    return p.display === 'granted';
  } catch { return false; }
}

// Plan the next 7 days of phone reminders from the current log.
export async function scheduleReminders(db, now = new Date()) {
  if (!native() || !db.profile?.reminders) return 0;
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    const [hh, mm] = (db.profile.remindTime || '18:00').split(':').map(Number);
    const done = new Set([...(db.sessions || []), ...(db.missions || []), ...(db.cardio || [])].map((s) => s.date));
    const list = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(now); d.setDate(d.getDate() + i);
      const iso = todayISO(d);
      if (done.has(iso) || (db.pauses || []).some((p) => iso >= p.from && iso <= p.to)) continue; // done, or on a break
      const key = keyForWeekday(db.plan, weekdayIndex(d), db.overrides?.[weekStart(d)] || {});
      if (!key) continue;
      const title = dayFor(key, db.sessions)?.title || 'Workout';
      const at = new Date(d); at.setHours(hh, mm, 0, 0);
      if (at > now) list.push({ id: 1000 + i, title: `${title} today 💪`, body: 'Kara is waiting. Check in and start.', schedule: { at, allowWhileIdle: true }, go: 'checkin' });
      const save = new Date(d); save.setHours(20, 30, 0, 0);
      if (db.profile.streakNudge === false) continue;
      if (save > now) list.push({ id: 2000 + i, title: 'Keep your streak', body: 'Not today? A 5-minute mission still counts.', schedule: { at: save, allowWhileIdle: true }, go: 'skip' });
    }
    const job = db.game?.job; // G2: say when a build is done
    if (job && job.endsAt > now.getTime()) list.push({ id: 3000, title: 'Build finished 🔨', body: 'Come see your town.', schedule: { at: new Date(job.endsAt), allowWhileIdle: true }, go: 'town' });
    await channel();
    if (list.length) await LocalNotifications.schedule({ notifications: list.map(prep) });
    return list.length;
  } catch { return 0; }
}

// Show one phone notification right now (APK), or nothing on the web (the caller toasts instead).
export async function notifyNow(id, title, body, go = 'home') {
  if (!native()) return false;
  try { await channel(); await LocalNotifications.schedule({ notifications: [prep({ id, title, body, go })] }); return true; } catch { return false; }
}
