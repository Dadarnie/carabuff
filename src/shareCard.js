// Share cards (Strava-style overlays): drawn on a canvas, transparent or dark, then shared or saved.
const VOLT = '#C8FF00';

// Lifting session card: title, big stats, top exercises, PR badges.
// w = { title, date, minutes, volume, sets, prs, unit, lifts: [{ name, best, pr }] }
export function drawWorkoutCard(canvas, w, bg = 'clear') {
  const W = 1080, H = 1350, c = canvas.getContext('2d');
  canvas.width = W; canvas.height = H; c.clearRect(0, 0, W, H);
  if (bg === 'dark') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1C2027'); g.addColorStop(1, '#121418'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10;
  c.fillStyle = VOLT; c.font = '900 40px Nunito, sans-serif'; c.fillText(w.date, W / 2, 150);
  c.fillStyle = '#fff'; c.font = '900 86px Nunito, sans-serif'; c.fillText(w.title, W / 2, 245, W - 120);
  const stats = [['Time', `${w.minutes} min`], ['Volume', `${w.volume.toLocaleString()} ${w.unit}`], ['Sets', String(w.sets)]];
  stats.forEach(([k, v], i) => { const x = W / 2 + (i - 1) * 330; c.font = '700 34px Nunito, sans-serif'; c.fillStyle = '#E6E9EE'; c.fillText(k, x, 380); c.font = '900 64px Nunito, sans-serif'; c.fillStyle = '#fff'; c.fillText(v, x, 455); });
  c.textAlign = 'left';
  w.lifts.slice(0, 6).forEach((l, i) => {
    const y = 600 + i * 100;
    c.font = '800 44px Nunito, sans-serif'; c.fillStyle = '#fff'; c.fillText(l.name, 120, y, 600);
    c.textAlign = 'right'; c.font = '900 44px Nunito, sans-serif'; c.fillStyle = l.pr ? VOLT : '#fff'; c.fillText((l.pr ? '★ PR  ' : '') + l.best, W - 120, y); c.textAlign = 'left';
  });
  c.textAlign = 'center';
  if (w.prs) { c.fillStyle = VOLT; c.font = '900 46px Nunito, sans-serif'; c.fillText(`${w.prs} new PR${w.prs > 1 ? 's' : ''}`, W / 2, H - 150); }
  c.font = '900 40px Nunito, sans-serif'; c.fillStyle = VOLT; c.fillText('CARABUFF', W / 2, H - 60);
}

// Share the canvas as a PNG (phone share sheet when available), else save it.
export async function shareCanvas(canvas, name, title) {
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title }); return; } catch { /* cancelled */ } }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click();
}
