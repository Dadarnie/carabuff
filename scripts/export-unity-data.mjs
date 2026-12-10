// Copies the app's data (exercise library, missions, ladders, splits, flex poses) into the Unity game as JSON,
// so both share one source of truth while the app is migrated. Run: node scripts/export-unity-data.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { EXERCISES } from '../src/data/exercises.js';
import { MISSIONS } from '../src/data/missions.js';
import { LADDERS } from '../src/data/ladders.js';
import { GENTLE_DAY, DAYS, SPLITS } from '../src/data/splits.js';
import { FLEX_POSES } from '../src/data/flex.js';

const out = new URL('../game/Assets/Resources/Data/', import.meta.url);
mkdirSync(out, { recursive: true });
const files = { exercises: { items: EXERCISES }, missions: { items: MISSIONS }, ladders: { items: LADDERS }, splits: { gentleDay: GENTLE_DAY, days: DAYS, splits: SPLITS }, flex: { items: FLEX_POSES } };
for (const [name, data] of Object.entries(files)) {
  writeFileSync(new URL(name + '.json', out), JSON.stringify(data, null, 1));
  console.log(name, JSON.stringify(data).length, 'bytes');
}
