// "Find anything": one search for every place in the app and every exercise. Type a word ("cardio", "kg",
// "break", "shop", "bench") and tap a result to go straight there. Exercises open their demo.
import { useState } from 'react';
import { Sheet } from '../ui.jsx';
import { EXERCISES, BY_ID } from '../data/exercises.js';
import Demo from './Demo.jsx';
import ExerciseExtras from './ExerciseExtras.jsx';
import { Icon, IconTile } from '../icons.jsx';

// [icon name, title, where it is, screen, extra search words]
const PLACES = [
  ['check', 'Check in & train', 'Home', 'checkin', 'workout start today check-in mood energy pain sore'],
  ['run', 'Log cardio', 'Plan › Training tools', 'cardio', 'walk run bike swim row jump rope hike sports distance pace'],
  ['splits', 'My splits', 'Plan › Training tools', 'splits', 'split builder edit plan program routine days rotation template custom exercise'],
  ['family', 'Plan for family', 'Plan › Training tools', 'forSomeone', 'mom dad parent friend someone share gentle'],
  ['calendar', 'This week’s plan', 'Plan tab', 'plan', 'week schedule rest day switch calendar reminders'],
  ['skip', 'Can’t today? 5-minute mission', 'Home', 'skip', 'skip mission busy streak save'],
  ['town', 'Buff Town', 'Town tab', 'town', 'game build buildings sweat coins gym hq'],
  ['quests', 'Daily quests & weekly chest', 'Town tab', 'town', 'quest chest reward coins'],
  ['shop', 'Protein shop', 'Town tab', 'town', 'shop outfit shirt headband decor buy coins'],
  ['edit', 'Edit town', 'Town tab', 'town', 'move buildings decorations place'],
  ['rings', 'Activity rings & streaks', 'Activity tab', 'activity', 'rings move train streak history progress'],
  ['badge', 'Badges', 'Activity tab', 'activity', 'badge milestone trophy'],
  ['star', 'Ranks: friends leaderboard', 'Town › Ranks', 'leaders', 'leaderboard rank friends compete race league score points'],
  ['camera', 'Flex poses & progress photos', 'Activity tab', 'flex', 'photo camera pose progress body'],
  ['bell', 'Notifications', 'Bell on Home', 'inbox', 'inbox alerts news'],
  ['gear', 'Settings', 'Gear on Home', 'settings', 'options preferences'],
  ['units', 'Units: kg / lb, km / mi, plates', 'Settings', 'settings', 'kg lb pounds kilos miles km plates units'],
  ['clock', 'Workout reminders', 'Settings', 'settings', 'reminder notification time alarm'],
  ['break', 'Take a break', 'Settings › Rest', 'settings', 'pause break vacation sick holiday freeze streak'],
  ['backup', 'Backup & restore', 'Settings › Your data', 'settings', 'backup export import restore data'],
  ['import', 'Import a plan from family', 'Settings › Your data', 'settings', 'import file plan friend'],
  ['person', 'Avatar (man / woman)', 'Settings', 'settings', 'avatar character body'],
  ['voice', 'Kara’s voice & modes', 'Settings', 'settings', 'voice gentle savage quiet advanced mode sound vibration speech'],
];

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ' ');

export default function FindAnything({ onClose, onGo }) {
  const [q, setQ] = useState('');
  const [demo, setDemo] = useState(null);
  const words = norm(q).split(/\s+/).filter(Boolean);
  const hit = (text) => words.every((w) => norm(text).includes(w));
  const places = words.length ? PLACES.filter(([, t, where, , extra]) => hit(`${t} ${where} ${extra}`)) : PLACES.slice(0, 6);
  const moves = words.length ? EXERCISES.filter((e) => hit(`${e.name} ${e.muscle} ${e.equipment} ${e.place.join(' ')}`)).slice(0, 8) : [];

  if (demo) return (
    <Sheet title={BY_ID[demo].name} onClose={() => setDemo(null)}>
      <Demo id={demo} />
      <ol className="how">{BY_ID[demo].how.map((h) => <li key={h}>{h}</li>)}</ol>
      <ExerciseExtras id={demo} onPick={(nid) => setDemo(nid)} />
    </Sheet>
  );
  return (
    <Sheet title="Find anything" onClose={onClose}>
      <input className="field big-field" type="search" placeholder="Try “cardio”, “kg”, “break”, “bench”…" aria-label="Search the app" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      {!words.length && <span className="label">Popular</span>}
      <div className="stack tight find-list">
        {places.map(([icon, title, where, screen]) => (
          <button key={title} type="button" className="find-row" onClick={() => onGo(screen)}>
            <IconTile name={icon} size={22} /><span className="grow"><b>{title}</b><small>{where}</small></span><span aria-hidden="true">›</span>
          </button>
        ))}
        {moves.length > 0 && <span className="label">Exercises · tap to see how</span>}
        {moves.map((e) => (
          <button key={e.id} type="button" className="find-row" onClick={() => setDemo(e.id)}>
            <IconTile name="dumbbell" size={22} /><span className="grow"><b>{e.name}</b><small>{e.muscle} · {e.place.includes('home') ? 'home or gym' : 'gym'}</small></span><span aria-hidden="true">›</span>
          </button>
        ))}
        {words.length > 0 && !places.length && !moves.length && <small className="muted">Nothing found for “{q}”. Try a simpler word.</small>}
      </div>
    </Sheet>
  );
}
