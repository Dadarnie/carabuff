// F5 finish: the peak (Peak-End Rule). Always ends on a win.
import { Btn, Kara } from '../ui.jsx';

export default function Finish({ summary, onDone }) {
  return (
    <main className="screen center-col">
      <span className="eyebrow">{summary.title} done</span>
      <h1 className="huge">You showed up.</h1>
      <Kara size={180} label="Kara cheering" />
      <div className="grid3 stats">
        <div><small>Time</small><b>{summary.minutes} min</b></div>
        <div><small>Sets</small><b>{summary.sets}</b></div>
        <div className={summary.prs ? 'reward' : ''}><small>New PRs</small><b>{summary.prs}</b></div>
      </div>
      <p className="sub">{summary.weekDone} of {summary.weekPlanned} workouts this week.</p>
      <div className="bottom"><Btn onClick={onDone}>Done</Btn></div>
    </main>
  );
}
