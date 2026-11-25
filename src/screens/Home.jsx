// Home, layer 1 only (rule zero): today's workout, the week, Kara, one main button.
import { Btn, Kara, Check } from '../ui.jsx';
import { WEEKDAYS, minutes, weekdayIndex } from '../plan.js';

const LINES = {
  gentle: { train: 'A little movement today. I’ll be right here.', rest: 'Rest day. Enjoy it, you earned it.', done: 'Lovely work today.' },
  normal: { train: 'Let’s go. Check in and I’ll set up today.', rest: 'Rest day. It still counts.', done: 'Done for today. That’s how streaks are built.' },
  savage: { train: 'The weights miss you. Don’t make me come get you.', rest: 'Rest day. Don’t get used to it.', done: 'Look at you, actually showing up.' },
};

export default function Home({ db, day, plannedDays, doneDays, doneToday, onStart }) {
  const now = new Date();
  const today = weekdayIndex(now);
  const hour = now.getHours();
  const voice = db.profile.gentleMode ? 'gentle' : db.profile.voice;
  const state = doneToday ? 'done' : day ? 'train' : 'rest';
  const doneCount = doneDays.size; // extra workouts on rest days count too
  return (
    <main className="screen with-tabs">
      <div>
        <span className="label">{now.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}</h1>
      </div>

      <div className="card white row-c">
        <Kara size={86} mood="happy" />
        <div className="grow"><b>Kara</b><p className="kara-line">{LINES[voice][state]}</p></div>
      </div>

      <section className="card hero">
        <span className="eyebrow light">{state === 'rest' ? 'Today' : day?.title || 'Today'}</span>
        {state === 'train' && <>
          <b className="big">{day.title}</b>
          <span className="on-green">{day.items.length} exercises · about {minutes(day)} min</span>
        </>}
        {state === 'rest' && <b className="big">Rest day</b>}
        {state === 'done' && <b className="big">Workout done <Check /></b>}
        <div className="week-strip" aria-label={`${doneCount} of ${plannedDays.size} workouts done this week`}>
          {WEEKDAYS.map((d, i) => (
            <span key={d} className={(i === today ? 'today ' : '') + (doneDays.has(i) ? 'done' : plannedDays.has(i) ? 'planned' : 'rest')}>
              <small>{d[0]}</small><i>{doneDays.has(i) ? <Check size={12} /> : null}</i>
            </span>
          ))}
        </div>
        <span className="on-green small">{doneCount} of {plannedDays.size} this week</span>
      </section>

      <div className="bottom">
        {state === 'train' && <Btn onClick={onStart}>Check in and start {day.title.toLowerCase()}</Btn>}
        {state === 'rest' && <Btn kind="soft" onClick={onStart}>Check in anyway</Btn>}
      </div>
    </main>
  );
}
