// GPS cardio (Strava-style): live map of the route, distance, time, pace; pause, finish, then a
// shareable card (route + stats) with a transparent or dark background.
// Map tiles: OpenStreetMap (free, no key). Tracking keeps going with the screen off on the APK.
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Btn, TopBar } from '../ui.jsx';
import { newTrack, addFix, pauseTrack, stats, paceText, clock, thin } from '../engine/gps.js';
import { KM_PER_MI } from '../engine/cardio.js';
import { watchLocation, openLocationSettings } from '../location.js';
import { todayISO } from '../plan.js';
import { toast } from '../feedback.js';
import { shareCanvas } from '../shareCard.js';

const VOLT = '#C8FF00';

function useMap(ref) {
  const map = useRef(null), line = useRef(null), dot = useRef(null);
  useEffect(() => {
    const m = L.map(ref.current, { zoomControl: false, attributionControl: true }).setView([14.6, 121], 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    line.current = L.polyline([], { color: VOLT, weight: 6, opacity: 0.95 }).addTo(m);
    dot.current = L.circleMarker([0, 0], { radius: 8, color: '#121418', weight: 3, fillColor: VOLT, fillOpacity: 1 });
    map.current = m;
    return () => m.remove();
  }, [ref]);
  return (tr, follow) => {
    if (!map.current) return;
    const segs = tr.segs.filter((s) => s.length).map((s) => s.map((f) => [f.lat, f.lng]));
    line.current.setLatLngs(segs);
    const last = tr.segs.flat().at(-1);
    if (last) { dot.current.setLatLng([last.lat, last.lng]).addTo(map.current); if (follow) map.current.setView([last.lat, last.lng], Math.max(map.current.getZoom(), 16)); }
  };
}

// Draw the share card on a canvas: route in volt, stats under it. bg: 'clear' | 'dark'.
export function drawCard(canvas, route, s, unit, label, bg) {
  const W = 1080, H = 1350, c = canvas.getContext('2d');
  canvas.width = W; canvas.height = H; c.clearRect(0, 0, W, H);
  if (bg === 'dark') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1C2027'); g.addColorStop(1, '#121418'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const pts = route.flat();
  if (pts.length > 1) {
    const lats = pts.map((p) => p[0]), lngs = pts.map((p) => p[1]);
    const k = Math.cos((Math.min(...lats) + Math.max(...lats)) / 2 * Math.PI / 180);
    const w = (Math.max(...lngs) - Math.min(...lngs)) * k || 1e-6, h = Math.max(...lats) - Math.min(...lats) || 1e-6;
    const box = 640, sc = box / Math.max(w, h), ox = (W - w * sc) / 2, oy = 110 + (box - h * sc) / 2;
    c.strokeStyle = VOLT; c.lineWidth = 14; c.lineCap = c.lineJoin = 'round';
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 12;
    for (const seg of route) { c.beginPath(); seg.forEach(([la, ln], i) => { const x = ox + (ln - Math.min(...lngs)) * k * sc, y = oy + (Math.max(...lats) - la) * sc; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    c.shadowBlur = 0;
  }
  const dist = unit === 'mi' ? s.km / KM_PER_MI : s.km;
  const rows = [['Distance', `${dist.toFixed(2)} ${unit}`], ['Pace', `${paceText(s.seconds, dist)} /${unit}`], ['Time', clock(s.seconds)]];
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8;
  rows.forEach(([k2, v], i) => { const y = 880 + i * 135; c.font = '700 34px Nunito, sans-serif'; c.fillText(k2, W / 2, y); c.font = '900 72px Nunito, sans-serif'; c.fillText(v, W / 2, y + 70); });
  c.font = '900 40px Nunito, sans-serif'; c.fillStyle = VOLT; c.fillText(`CARABUFF · ${label.toUpperCase()}`, W / 2, H - 50);
}

export default function CardioTrack({ activity, label, unit, onBack, onSave }) {
  const mapEl = useRef(null);
  const draw = useMap(mapEl);
  const [tr, setTr] = useState(newTrack);
  const [state, setState] = useState('ready'); // ready → live ⇄ paused → done
  const [elapsed, setElapsed] = useState(0);
  const [bg, setBg] = useState('clear');
  const stop = useRef(null), t0 = useRef(0), base = useRef(0), card = useRef(null);
  const s = stats(tr);
  const shown = unit === 'mi' ? s.km / KM_PER_MI : s.km;

  useEffect(() => { draw(tr, state === 'live'); }, [tr, state]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (state !== 'live') return undefined; const id = setInterval(() => setElapsed(base.current + (Date.now() - t0.current) / 1000), 1000); return () => clearInterval(id); }, [state]);
  useEffect(() => () => stop.current?.(), []);
  useEffect(() => { if (state === 'done' && card.current) drawCard(card.current, thin(tr), { ...s, seconds: Math.round(elapsed) }, unit, label, bg); }, [state, bg]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    t0.current = Date.now(); setState('live');
    stop.current = await watchLocation((f) => setTr((x) => addFix(x, f, activity)), (code) => {
      if (code === 'denied') { toast('Kara needs location to track. Allow it in settings.', 'info', 5000); openLocationSettings(); }
      else toast('No GPS signal yet. Try outside, away from tall buildings.', 'info');
    }, label.toLowerCase());
  };
  const pause = () => { stop.current?.(); stop.current = null; base.current += (Date.now() - t0.current) / 1000; setTr(pauseTrack); setState('paused'); };
  const finish = () => { if (state === 'live') pause(); setState('done'); };
  const save = () => onSave({ date: todayISO(), activity, minutes: Math.max(1, Math.round(elapsed / 60)), km: Math.round(s.km * 1000) / 1000, effort: 'moderate', gps: true, climb: s.climb, splits: s.splits, route: thin(tr) });
  const share = () => shareCanvas(card.current, 'carabuff-' + activity + '.png', 'My ' + label);

  return (
    <main className="screen gps">
      <TopBar onBack={state === 'live' ? undefined : onBack} title={state === 'done' ? 'Share activity' : label + ' with GPS'} />
      <div className={'gps-map' + (state === 'done' ? ' hide' : '')} ref={mapEl} />
      {state === 'done' && <div className={'gps-card ' + bg}><canvas ref={card} /></div>}
      {state === 'done' && <div className="seg gps-bg" role="group" aria-label="Card background">
        {[['clear', 'Transparent'], ['dark', 'Dark']].map(([k, t]) => <button key={k} type="button" aria-pressed={bg === k} className={bg === k ? 'on' : ''} onClick={() => setBg(k)}>{t}</button>)}
      </div>}
      <div className="gps-stats">
        <span><small>Distance</small><b>{shown.toFixed(2)}</b><em>{unit}</em></span>
        <span><small>Time</small><b>{clock(elapsed)}</b></span>
        <span><small>Pace</small><b>{paceText(elapsed, shown)}</b><em>/{unit}</em></span>
      </div>
      {state === 'ready' && <small className="muted center">Works with the screen off.</small>}
      <div className="bottom row-c">
        {state === 'ready' && <Btn onClick={start}>Start</Btn>}
        {state === 'live' && <><Btn kind="soft" onClick={pause}>Pause</Btn><Btn onClick={finish}>Finish</Btn></>}
        {state === 'paused' && <><Btn kind="soft" onClick={start}>Resume</Btn><Btn onClick={finish}>Finish</Btn></>}
        {state === 'done' && <><Btn kind="soft" onClick={share}>Share</Btn><Btn onClick={save}>Save {Math.max(1, Math.round(elapsed / 60))} min</Btn></>}
      </div>
    </main>
  );
}

