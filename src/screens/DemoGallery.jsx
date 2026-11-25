// Dev check for pose data: open the app with #demos to see every exercise at start, middle and end.
import { EXERCISES } from '../data/exercises.js';
import { demoFor } from '../data/demos.js';
import { Figure } from './Demo.jsx';

export default function DemoGallery() {
  return (
    <main className="gallery">
      {EXERCISES.map((e) => (
        <div key={e.id} className="gallery-item">
          <b>{e.name}</b>
          <div>{demoFor(e.id) ? [0, 0.5, 1].map((t) => <Figure key={t} demo={demoFor(e.id)} t={t} size={96} />) : 'no demo'}</div>
        </div>
      ))}
    </main>
  );
}
