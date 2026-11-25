// F10 calendar reminders (.ics) and F12 backup (JSON). Pure functions; the screens do the download.
import { WEEKDAYS, dayFor, minutes } from './plan.js';

const BYDAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c);

// One weekly repeating event per training weekday, with an alarm 1 hour before.
// startDate: the Monday of this week (YYYY-MM-DD). time: 'HH:MM'. Floating local time, so it works in any time zone.
export function buildICS(plan, startDate, time = '18:00', now = new Date()) {
  const [hh, mm] = time.split(':').map(Number);
  const stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Carabuff//Plan//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  plan.week.forEach((key, i) => {
    if (!key) return;
    const day = dayFor(key);
    const d = new Date(startDate + 'T12:00');
    d.setDate(d.getDate() + i);
    const date = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm + minutes(day));
    lines.push(
      'BEGIN:VEVENT',
      `UID:carabuff-${BYDAY[i].toLowerCase()}-${key}@carabuff.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${date}T${pad(hh)}${pad(mm)}00`,
      `DTEND:${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}T${pad(end.getHours())}${pad(end.getMinutes())}00`,
      `RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[i]}`,
      `SUMMARY:${esc('Carabuff: ' + day.title)}`,
      `DESCRIPTION:${esc(`${WEEKDAYS[i]}: ${day.items.length} exercises, about ${minutes(day)} min. Kara is waiting.`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT1H', `DESCRIPTION:${esc(day.title + ' in 1 hour')}`, 'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export const BACKUP_VERSION = 1;

export function exportBackup(db, now = new Date()) {
  const { active, ...rest } = db; // an unfinished session is not worth restoring
  return JSON.stringify({ app: 'carabuff', version: BACKUP_VERSION, exportedAt: now.toISOString(), data: rest }, null, 1);
}

// Returns the data to restore, or throws a readable error. Never half-applies.
export function parseBackup(text) {
  let j;
  try { j = JSON.parse(text); } catch { throw new Error('This file is not a Carabuff backup.'); }
  if (j?.app !== 'carabuff' || !j.data) throw new Error('This file is not a Carabuff backup.');
  if (j.version > BACKUP_VERSION) throw new Error('This backup is from a newer Carabuff. Update the app first.');
  const d = j.data;
  for (const k of ['checkins', 'sessions']) if (d[k] && !Array.isArray(d[k])) throw new Error('The backup file is damaged.');
  if (!d.profile || !d.plan?.week) throw new Error('The backup file is damaged.');
  return d;
}

// Days since the last backup (or since sign-up). The reminder shows at 14+.
export function daysSinceBackup(db, now = new Date()) {
  const from = db.lastBackup || db.profile?.createdAt;
  return from ? Math.floor((now - new Date(from)) / 86400000) : 0;
}
