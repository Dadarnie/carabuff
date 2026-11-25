// F5 finish: the peak (Peak-End Rule). Always ends on a win.
import { Btn, Kara } from '../ui.jsx';

export default function Finish({ summary, onDone }) {
  return (
    <main className="screen center-col">
      <span className="eyebrow">{summary.title} done{summary.mission ? ", streak kept" : ""}</span>
      <h1 className="huge">You showed up.</h1>
      <Kara size={180} label="Kara cheering" />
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
      <div className="bottom"><Btn onClick={onDone}>Done</Btn></div>
    </main>
  );
}
