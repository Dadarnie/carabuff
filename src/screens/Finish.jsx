// F5 finish: the peak (Peak-End Rule). Always ends on a win.
import { Icon } from '../icons.jsx';
import { useEffect, useRef, useState } from 'react';
import { Btn, Kara, KaraHead, Sheet } from '../ui.jsx';
import { drawWorkoutCard, shareCanvas } from '../shareCard.js';

// Strava-style overlay for a lifting session: transparent (to put on a photo) or dark.
function ShareWorkout({ summary, onClose }) {
  const ref = useRef(null);
  const [bg, setBg] = useState('clear');
  const date = new Date(summary.date + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  useEffect(() => { drawWorkoutCard(ref.current, { ...summary, date }, bg); }, [bg]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Sheet title="Share workout" onClose={onClose}>
      <div className={'gps-card ' + bg}><canvas ref={ref} /></div>
      <div className="seg gps-bg" role="group" aria-label="Card background">
        {[['clear', 'Transparent'], ['dark', 'Dark']].map(([k, t]) => <button key={k} type="button" aria-pressed={bg === k} className={bg === k ? 'on' : ''} onClick={() => setBg(k)}>{t}</button>)}
      </div>
      <Btn onClick={() => shareCanvas(ref.current, 'carabuff-workout.png', summary.title)}>Share</Btn>
    </Sheet>
  );
}

export default function Finish({ summary, onDone }) {
  const [share, setShare] = useState(false);
  return (
    <main className="screen center-col">
      <span className="eyebrow">{summary.title} done{summary.mission ? ", streak kept" : ""}</span>
      <h1 className="huge game-title">You showed up.</h1>
      <div className={summary.levelUp ? 'pop' : ''}><KaraHead size={180} mood="cheering" label="Kara cheering" /></div>
      {summary.levelUp && <p className="levelup" role="status">Level up! Level {summary.level.level} · {summary.level.title}. Kara got buffer.</p>}
      {summary.mission ? (
        <div className="grid3 stats">
          <div><small>Mission</small><b>{summary.minutes} min</b></div>
          <div className="reward"><small>Streak</small><b>{summary.streak} {summary.streak === 1 ? "day" : "days"}</b></div>
          <div><small>Skip</small><b>Earned</b></div>
        </div>
      ) : <>
        <div className="grid3 stats">
          <div><small>Time</small><b>{summary.minutes} min</b></div>
          <div><small>Sets</small><b>{summary.sets}</b></div>
          <div className={summary.prs ? 'reward' : ''}><small>New PRs</small><b>{summary.prs}</b></div>
        </div>
        <p className="streak-line">{summary.streak}-day streak</p>
        <p className="sub">{summary.weekDone} of {summary.weekPlanned} workouts this week.</p>
      </>}
      {summary.level && <div className="card white xp-card">
        <div className="row-sb"><b>+{summary.xpGain} XP{summary.sweatGain > 0 && <> · +{summary.sweatGain} <Icon name="sweat" size={18} /> Sweat</>}</b><small className="muted">Level {summary.level.level} · {summary.level.into} / {summary.level.need} XP</small></div>
        <span className="xp-bar"><i style={{ width: `${Math.round((summary.level.into / summary.level.need) * 100)}%` }} /></span>
        {summary.rushed && <small className="coach pop-in"><Icon name="hammer" size={18} /> Build finished! {summary.rushed.name}{summary.rushed.to > 1 ? ` is now level ${summary.rushed.to}` : ' is ready in your town'}.</small>}
        {summary.newBuildings > 0 ? <small className="coach">New building unlocked!</small>
          : summary.nextBuilding && <small className="muted">{summary.level.toNext} XP to unlock the {summary.nextBuilding.name.toLowerCase()}</small>}
      </div>}
      {share && <ShareWorkout summary={summary} onClose={() => setShare(false)} />}
      <div className="bottom row2">{summary.lifts && <Btn kind="soft" onClick={() => setShare(true)}>Share</Btn>}<Btn onClick={onDone}>Done</Btn></div>
    </main>
  );
}
