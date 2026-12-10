// F22: squat form tips from pose landmarks (MediaPipe indices, x/y 0..1, y grows down). Pure, tested; the camera screen feeds it.
// Form tips only, not medical advice.
const L = { sh: [11, 12], hip: [23, 24], knee: [25, 26], ank: [27, 28] };
const mid = (p, [a, b]) => ({ x: (p[a].x + p[b].x) / 2, y: (p[a].y + p[b].y) / 2 });

export function angle(a, b, c) { // angle at b, degrees
  const v1 = Math.atan2(a.y - b.y, a.x - b.x), v2 = Math.atan2(c.y - b.y, c.x - b.x);
  let d = Math.abs((v1 - v2) * 180 / Math.PI);
  return d > 180 ? 360 - d : d;
}

export function measure(p) {
  const sh = mid(p, L.sh), hip = mid(p, L.hip), knee = mid(p, L.knee), ank = mid(p, L.ank);
  const kneeW = Math.abs(p[25].x - p[26].x), ankW = Math.abs(p[27].x - p[28].x);
  return {
    knee: angle(hip, knee, ank),
    deep: hip.y >= knee.y - 0.02, // hip crease at or below the knee
    lean: Math.abs(Math.atan2(sh.x - hip.x, hip.y - sh.y) * 180 / Math.PI), // torso from vertical
    cave: ankW > 0.05 && kneeW < ankW * 0.75, // knees narrower than feet (front view)
  };
}

// Rep counter: standing (knee > 160°) → bottom (knee < 110°) → standing = 1 rep. Collects tips per rep.
export function newTracker() { return { phase: 'up', reps: 0, t0: 0, deep: false, lean: 0, cave: false, tips: [], last: null }; }

export function step(s, p, t) {
  const m = measure(p);
  if (s.phase === 'up' && m.knee < 140) Object.assign(s, { phase: 'down', t0: t, deep: false, lean: 0, cave: false });
  if (s.phase === 'down') {
    s.deep ||= m.deep; s.lean = Math.max(s.lean, m.lean); s.cave ||= m.cave;
    if (m.knee < 110) s.bottomAt ??= t;
    if (m.knee > 160 && s.bottomAt != null) {
      const tips = [];
      if (!s.deep) tips.push('Go a little deeper: hips to knee height.');
      if (s.cave) tips.push('Push your knees out over your toes.');
      if (s.lean > 45) tips.push('Keep your chest up.');
      if (s.bottomAt - s.t0 < 1000) tips.push('Slow the way down: about 2 seconds.');
      s.reps += 1; s.last = { tips, downMs: s.bottomAt - s.t0 }; s.tips.push(...tips);
      s.phase = 'up'; s.bottomAt = null;
    }
  }
  return m;
}
