// Home, layer 1 (rule zero): today's workout, the streak, Kara, one main button. "Skip?" is a small link.
import { Btn, Kara, Check } from '../ui.jsx';
import { WEEKDAYS, minutes, weekdayIndex } from '../plan.js';

const LINES = {
  gentle: { train: 'A little movement today. I’ll be right here.', rest: 'Rest day. Enjoy it, you earned it.', done: 'Lovely work today.', skipped: 'That’s okay. We go again tomorrow.' },
  normal: { train: 'Let’s go. Check in and I’ll set up today.', rest: 'Rest day. It still counts.', done: 'Done for today. That’s how streaks are built.', skipped: 'Skipped. I’ll miss you. Tomorrow, okay?' },
  savage: { train: 'The weights miss you. Don’t make me come get you.', rest: 'Rest day. Don’t get used to it.', done: 'Look at you, actually showing up.', skipped: 'Wow. Okay. Tomorrow you’re mine.' },
};
// F18: extra-encouraging lines in the first 90 days.
const EARLY = { train: 'Every session now is building the habit. Let’s add one more.', rest: 'Rest is part of the plan. You’re doing great.' };

export default function Home({ db, day, doneToday, todayStatus, st, milestone, onStart, onSkip, onMilestoneSeen }) {
  const now = new Date();
  const hour = now.getHours();
  const voice = db.profile.gentleMode ? 'gentle' : db.profile.voice;
  const state = doneToday ? 'done' : todayStatus === 'token' || todayStatus === 'missed' ? 'skipped' : day ? 'train' : 'rest';
  const early = st.best < 90;
  const line = milestone ? milestone.line : early && EARLY[state] && voice !== 'savage' ? EARLY[state] : LINES[voice][state];
  const byDate = Object.fromEntries(st.days.map((d) => [d.date, d.status]));
  const weekDates = st.week;
  const today = weekdayIndex(now);

  return (
    <main className="screen with-tabs">
      <div className="row-sb">
        <div>
          <span className="label">{now.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}</h1>
        </div>
        <div className={'streak' + (st.current ? '' : ' cold')} aria-label={`${st.current} day streak`}>
          <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M9 1 C13 6 17 9 17 14 C17 18.5 13.5 21 9 21 C4.5 21 1 18.5 1 14 C1 11 3 8.5 5 7 C5 10 6.5 11.5 8 12 C7 8 8 4 9 1Z" fill="currentColor" /></svg>
          <b>{st.current}</b>
        </div>
      </div>

      <div className={'card row-c ' + (milestone ? 'celebrate' : 'white')}>
        <Kara size={86} mood={state === 'skipped' ? 'sad' : 'happy'} />
        <div className="grow">
          <b>{milestone ? `Badge: ${milestone.name}` : early ? `Day ${Math.max(1, st.current)} of 90` : 'Kara'}</b>
          <p className="kara-line">{line}</p>
          {milestone && <button type="button" className="link" onClick={onMilestoneSeen}>Thanks, Kara</button>}
        </div>
      </div>

      <section className="card hero">
        <span className="eyebrow light">Today</span>
        {state === 'train' && <>
          <b className="big">{day.title}</b>
          <span className="on-green">{day.items.length} exercises · about {minutes(day)} min</span>
        </>}
        {state === 'rest' && <b className="big">Rest day</b>}
        {state === 'done' && <b className="big">Done <Check /></b>}
        {state === 'skipped' && <b className="big">Skipped</b>}
        <div className="week-strip" aria-label="This week">
          {WEEKDAYS.map((d, i) => {
            const s = byDate[weekDates[i]] || 'future';
            return (
              <span key={d} className={(i === today ? 'today ' : '') + 's-' + s}>
                <small>{d[0]}</small>
                <i>{['train', 'mission'].includes(s) ? <Kara size={22} label="" /> : s === 'token' ? <small>T</small> : null}</i>
              </span>
            );
          })}
        </div>
        {!st.tokenLeft && <span className="on-green small">This week’s rest token is used.</span>}
      </section>

      <div className="bottom">
        {state === 'train' && <>
          <Btn onClick={onStart}>Check in and start {day.title.toLowerCase()}</Btn>
          <button type="button" className="link center-text" onClick={onSkip}>Skip?</button>
        </>}
        {state === 'rest' && <Btn kind="soft" onClick={onStart}>Check in anyway</Btn>}
        {state === 'skipped' && <Btn kind="soft" onClick={onStart}>Changed my mind, let’s train</Btn>}
      </div>
    </main>
  );
}
