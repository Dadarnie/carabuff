// "Life" layer: tiny synthesized sounds (Web Audio, no files), haptics and toasts.
// Sounds and vibration can be turned off in Settings. Nothing here throws: a phone without audio just stays quiet.

const prefs = { sound: true, haptics: true };
export const setFeedbackPrefs = (p) => Object.assign(prefs, p);

let ctx = null;
const audio = () => {
  try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch { return null; }
};

// One short tone: frequency (Hz), start offset and length (s), volume, wave type.
function tone(f, at = 0, len = 0.08, vol = 0.12, type = 'sine') {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + len + 0.02);
}

const SOUNDS = {
  tap: () => tone(880, 0, 0.04, 0.05, 'triangle'),
  done: () => { tone(660, 0, 0.07, 0.1); tone(990, 0.06, 0.1, 0.1); },
  success: () => { tone(523, 0, 0.1, 0.11); tone(659, 0.09, 0.1, 0.11); tone(784, 0.18, 0.18, 0.11); },
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, 0.12, 'triangle')),
  error: () => { tone(220, 0, 0.12, 0.08, 'square'); tone(180, 0.1, 0.14, 0.06, 'square'); },
  timer: () => { tone(880, 0, 0.12, 0.12); tone(880, 0.2, 0.12, 0.12); tone(1175, 0.4, 0.25, 0.12); },
  pop: () => tone(1320, 0, 0.05, 0.06, 'sine'),
};
const BUZZ = { tap: 8, done: 20, success: [20, 40, 30], level: [30, 50, 30, 50, 60], error: [40, 30, 40], timer: [80, 60, 80], pop: 10 };

export function fx(kind = 'tap') {
  if (prefs.sound) SOUNDS[kind]?.();
  if (prefs.haptics && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(BUZZ[kind] ?? 10); } catch { /* no vibration */ }
}

// Toasts: a small global queue. <Toaster/> (ui.jsx) shows them.
const listeners = new Set();
let nextId = 1;
export function toast(text, kind = 'info', ms = 2600) {
  const t = { id: nextId++, text, kind };
  listeners.forEach((l) => l({ add: t }));
  setTimeout(() => listeners.forEach((l) => l({ remove: t.id })), ms);
  if (kind === 'warn') fx('error');
  else if (kind === 'success') fx('success');
}
export const onToast = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

// Big "tap to continue" reward screens (level up, build finished). <Revealer/> (ui.jsx) shows them one at a time.
const revealers = new Set();
export const reveal = (r) => revealers.forEach((l) => l(r));
export const onReveal = (fn) => { revealers.add(fn); return () => revealers.delete(fn); };

// Kara reads important warnings aloud (Web Speech, built into browsers; no package). Android's in-app WebView usually
// has no speech, so this quietly does nothing there and the toast + vibration still show. Off in Settings.
export function speak(text) {
  if (prefs.speech === false || typeof window === 'undefined' || !window.speechSynthesis) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.03; u.pitch = 1.1;
    window.speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}
