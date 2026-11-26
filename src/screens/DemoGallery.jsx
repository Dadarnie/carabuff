// Dev check: open the app with #demos to see every icon (#icons first) and every exercise at start and end.
import { EXERCISES } from '../data/exercises.js';
import { demoFor } from '../data/demos.js';
import { Figure } from './Demo.jsx';
import { highlights } from '../engine/rig3d.js';
import { Icon, ICON_NAMES } from '../icons.jsx';

export default function DemoGallery() {
  return (
    <main className="gallery">
      <div className="icon-gallery">{ICON_NAMES.map((n) => <span key={n}><Icon name={n} size={40} /><small>{n}</small></span>)}</div>
      {EXERCISES.map((e) => (
        <div key={e.id} className="gallery-item">
          <b>{e.name}</b>
          <div>{demoFor(e.id) ? [0, 1].map((t) => <Figure key={t} demo={demoFor(e.id)} t={t} size={140} hl={highlights(e)} guide />) : 'no demo'}</div>
        </div>
      ))}
    </main>
  );
}
