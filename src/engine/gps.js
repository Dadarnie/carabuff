// GPS cardio tracking maths (Strava-style): distance, moving time, pace, climb and km splits from
// location fixes. Pure functions, so they're tested without a phone.
// A fix: { lat, lng, t (ms), acc (m), alt (m | null) }. A track: { segs: [[fix, ...], ...] } (a pause starts a new segment).

export const GPS_ACTIVITIES = ['walk', 'run', 'bike', 'hike'];
const MAX_SPEED = { walk: 4, run: 8, hike: 4, bike: 25 }; // m/s; faster jumps are GPS glitches

export function metres(a, b) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const newTrack = () => ({ segs: [[]] });
export const pauseTrack = (tr) => (tr.segs.at(-1).length ? { segs: [...tr.segs, []] } : tr);

// Add a fix unless it's inaccurate, a duplicate, or an impossible jump. Returns the same track if dropped.
export function addFix(tr, fix, activity = 'run') {
  if (!fix || fix.acc > 35) return tr;
  const seg = tr.segs.at(-1), last = seg.at(-1);
  if (last) {
    const d = metres(last, fix), dt = (fix.t - last.t) / 1000;
    if (dt <= 0 || d < 3) return tr; // standing still / same spot
    if (d / dt > (MAX_SPEED[activity] || 25)) return tr;
  }
  return { segs: [...tr.segs.slice(0, -1), [...seg, fix]] };
}

export function stats(tr) {
  let m = 0, moving = 0, climb = 0;
  const splits = []; let nextKm = 1000, splitStart = 0, splitM = 0;
  for (const seg of tr.segs) {
    for (let i = 1; i < seg.length; i++) {
      const a = seg[i - 1], b = seg[i], d = metres(a, b), dt = (b.t - a.t) / 1000;
      m += d; splitM += d;
      if (dt <= 60 && d / dt > 0.4) moving += dt; // count only time actually moving
      if (a.alt != null && b.alt != null && b.alt - a.alt > 1) climb += b.alt - a.alt;
      if (m >= nextKm) { splits.push(Math.round(moving - splitStart)); splitStart = moving; nextKm += 1000; splitM = 0; }
    }
  }
  return { km: m / 1000, seconds: Math.round(moving), climb: Math.round(climb), splits };
}

// "5:18" per km from seconds and km.
export function paceText(seconds, km) {
  if (!(km > 0.05)) return '–:––';
  const s = Math.round(seconds / km);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
export const clock = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

// Keep at most n points for saving (route preview and share card): [[lat, lng], ...] per segment.
export function thin(tr, n = 400) {
  const all = tr.segs.reduce((k, s) => k + s.length, 0), step = Math.max(1, Math.ceil(all / n));
  return tr.segs.filter((s) => s.length > 1).map((s) => s.filter((_, i) => i % step === 0 || i === s.length - 1).map((f) => [+f.lat.toFixed(5), +f.lng.toFixed(5)]));
}
