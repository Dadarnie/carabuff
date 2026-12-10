// F16 family mode + F19 co-op board + G5 visit towns. Needs the family's own free Supabase project (supabase/schema.sql).
import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { lazy, Suspense } from 'react';
const Town3D = lazy(() => import('./Town3D.jsx'));
import { Btn, TopBar } from '../ui.jsx';
import { toast, fx } from '../feedback.js';
import { client, createFamily, joinFamily, leaveFamily, pushMe, load, cheer } from '../family.js';
import { quest, coopBoard, cleanCode, FACES } from '../engine/family.js';

export default function Family({ db, me, setProfile, onMove, onBack }) {
  const p = db.profile;
  const gentle = !!p.gentleMode;
  const [url, setUrl] = useState(p.sbUrl || '');
  const [key, setKey] = useState(p.sbKey || '');
  const [sb, setSb] = useState(null);
  const [data, setData] = useState(undefined); // undefined = loading, null = no family
  const [myId, setMyId] = useState(null);
  const [err, setErr] = useState('');
  const [code, setCode] = useState('');
  const [famName, setFamName] = useState('');
  const [visit, setVisit] = useState(null);
  const [qr, setQr] = useState('');
  const [no3d, setNo3d] = useState(false);
  const [scanning, setScanning] = useState(false);
  const cam = useRef(null);

  // Scan a family QR with the phone's built-in barcode reader (Chrome on Android has it). Others type the code.
  const scan = async () => {
    if (!('BarcodeDetector' in window)) { setErr('This phone can’t scan here. Type the code instead.'); return; }
    setScanning(true);
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const v = cam.current; v.srcObject = stream; await v.play();
      const det = new window.BarcodeDetector({ formats: ['qr_code'] });
      for (let i = 0; i < 300 && !v.paused; i++) {
        const [hit] = await det.detect(v);
        const c = hit && cleanCode(hit.rawValue.split(':').pop());
        if (c?.length === 6) { setCode(c); break; }
        await new Promise((r) => setTimeout(r, 200));
      }
    } catch { setErr('Could not open the camera.'); }
    stream?.getTracks().forEach((t) => t.stop());
    setScanning(false);
  };

  const today = me.date;
  const mine = { name: me.name || 'Me', gentle, streak: me.streak, level: me.level, week: me.week, points: me.points, moves: me.days, town: me.town };

  const refresh = useCallback(async (s) => {
    try {
      const d = await load(s);
      if (d) setMyId(await pushMe(s, mine));
      setData(d); setErr('');
    } catch (e) { setErr(e.message); setData(null); }
  }, [JSON.stringify(mine)]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!p.sbUrl || !p.sbKey) return;
    client(p.sbUrl, p.sbKey).then((s) => { setSb(s); return refresh(s); }).catch((e) => { setErr(e.message); setData(null); });
  }, [p.sbUrl, p.sbKey, refresh]);

  const act = async (fn, ok) => { try { setErr(''); await fn(); if (ok) toast(ok, 'success'); fx('success'); await refresh(sb); } catch (e) { setErr(e.message); } };

  if (!p.sbUrl || !p.sbKey) return (
    <main className="screen">
      <TopBar onBack={onBack} title="Family" />
      <div className="card white tight">
        <b>Connect your family server</b>
        <details className="muted small-details"><summary>How to set up</summary>One person makes a free Supabase project, runs supabase/schema.sql in its SQL Editor and turns on anonymous sign-ins. Paste the Project URL and anon key (Settings → API). Only weekly stats, a face check-in and your town are shared.</details>
        <input className="field" placeholder="https://xxxx.supabase.co" aria-label="Supabase project URL" value={url} onChange={(e) => setUrl(e.target.value.trim())} />
        <input className="field" placeholder="anon public key" aria-label="Supabase anon key" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value.trim())} />
        <Btn blocked={/^https:\/\/.+/.test(url) && key.length > 20 ? null : 'Paste the URL and key'} onClick={() => setProfile({ sbUrl: url, sbKey: key })}>Connect</Btn>
      </div>
    </main>
  );

  const disconnect = <Btn kind="soft" onClick={() => setProfile({ sbUrl: '', sbKey: '' })}>Disconnect server</Btn>;

  if (data === undefined) return <main className="screen"><TopBar onBack={onBack} title="Family" /><p>Loading…</p>{err && <small className="err">{err}</small>}</main>;

  if (!data) return (
    <main className="screen">
      <TopBar onBack={onBack} title="Family" />
      {err && <small className="err" role="alert">{err}</small>}
      <div className="card white tight">
        <b>Join a family</b>
        <input className="field" placeholder="6-letter code" aria-label="Family code" value={code} onChange={(e) => setCode(cleanCode(e.target.value))} />
        <Btn kind="soft" onClick={scan}>{scanning ? 'Scanning…' : 'Scan family QR'}</Btn>
        <video ref={cam} playsInline muted style={{ width: '100%', borderRadius: 12, display: scanning ? 'block' : 'none' }} />
        <Btn blocked={code.length === 6 ? null : 'Type the 6-letter code'} onClick={() => act(() => joinFamily(sb, code, mine), 'You joined the family!')}>Join</Btn>
      </div>
      <div className="card white tight">
        <b>Or start one</b>
        <input className="field" placeholder="Family name" aria-label="Family name" value={famName} onChange={(e) => setFamName(e.target.value)} />
        <Btn blocked={famName.trim() ? null : 'Name your family'} onClick={() => act(() => createFamily(sb, famName.trim(), mine), 'Family made. Share the code!')}>Create family</Btn>
      </div>
      {disconnect}
    </main>
  );

  const { fam, members, cheers } = data;
  const q = quest(members, me.week, fam.quest_goal);
  const board = coopBoard(members, me.week);
  const nameOf = (id) => members.find((m) => m.id === id)?.name || 'Someone';
  const toMe = cheers.filter((c) => c.to_id === myId).slice(0, 5);
  const share = async () => {
    const text = `Join our Carabuff family "${fam.name}" with code ${fam.code}`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('Invite copied.', 'success'); } } catch { /* cancelled */ }
  };
  const myFace = members.find((m) => m.id === myId);
  const Row = ({ m, rank }) => (
    <div className="row-c" style={{ gap: 8, padding: '6px 0' }}>
      {rank && <b style={{ width: 24 }}>{rank}</b>}
      <span className="grow"><b>{m.name}{m.id === myId ? ' (you)' : ''}</b> {m.face_date === today && m.face}<small className="muted"> {gentle || m.gentle ? `${m.moves} moves this week` : `${m.streak}-day streak · ${m.moves} days this week`}</small></span>
      {m.id !== myId && <>
        <button type="button" className="tool" aria-label={`Send a heart to ${m.name}`} onClick={() => act(() => cheer(sb, fam.code, m.id, 'heart'), `Heart sent to ${m.name}`)}>❤️</button>
        <button type="button" className="tool" aria-label={`Nudge ${m.name}`} onClick={() => act(() => cheer(sb, fam.code, m.id, 'nudge'), `Nudged ${m.name}`)}>👋</button>
      </>}
      <button type="button" className="tool" aria-label={`Visit ${m.name}'s town`} onClick={() => setVisit(m)}>🏠</button>
    </div>
  );

  return (
    <main className="screen">
      <TopBar onBack={onBack} title={fam.name} />
      {err && <small className="err" role="alert">{err}</small>}

      {gentle && <div className="card white tight">
        <b>Today’s movement</b>
        <Btn onClick={onMove}>I moved today</Btn>
        <small className="muted">How do you feel today?</small>
        <div className="row-c" style={{ gap: 8, fontSize: 32 }}>
          {FACES.map((f) => <button key={f} type="button" className="tool" aria-pressed={myFace?.face === f && myFace?.face_date === today} aria-label={`Feeling ${f}`} onClick={() => act(() => pushMe(sb, { ...mine, face: f, face_date: today }), 'Thanks for checking in!')}>{f}</button>)}
        </div>
      </div>}

      <div className="card white tight">
        <b>Family quest: {q.done} / {q.goal} moves this week</b>
        <div style={{ height: 14, borderRadius: 7, background: '#0002' }}><div style={{ width: q.pct + '%', height: '100%', borderRadius: 7, background: 'var(--accent, #4a8)' }} /></div>
        <small className="muted">Team effort, not a race.</small>
        <label className="row-c" style={{ gap: 8 }}><small>Weekly goal</small>
          <input className="field" type="number" min="1" max="100" style={{ width: 80 }} aria-label="Family quest weekly goal" defaultValue={fam.quest_goal}
            onBlur={(e) => { const g = Math.min(100, Math.max(1, Math.round(+e.target.value || fam.quest_goal))); if (g !== fam.quest_goal) act(async () => { const { error } = await sb.from('families').update({ quest_goal: g }).eq('code', fam.code); if (error) throw new Error(error.message); }, `Goal set to ${g} moves`); }} />
        </label>
      </div>

      {toMe.length > 0 && <div className="card white tight">
        <b>For you</b>
        {toMe.map((c) => <small key={c.id}>{c.kind === 'heart' ? '❤️' : '👋'} {nameOf(c.from_id)} {c.kind === 'heart' ? 'sent you a heart' : 'nudged you to move'}</small>)}
      </div>}

      <div className="card white tight">
        <b>{gentle ? 'Our family' : 'Co-op board: showing up'}</b>
        {(gentle ? [...board.ranked, ...board.gentle] : board.ranked).map((m, i) => <Row key={m.id} m={m} rank={gentle ? null : i + 1} />)}
        {!gentle && board.gentle.length > 0 && <><small className="muted">Moving gently (not ranked)</small>{board.gentle.map((m) => <Row key={m.id} m={m} />)}</>}
      </div>

      {visit && <div className="card white tight">
        <b>{visit.name}’s town</b>
        <small className="muted">Level {visit.level}</small>
        {visit.town?.list && !no3d
          ? <Suspense fallback={<p>Loading town…</p>}><Town3D town={visit.town} sizes={visit.town.sizes || {}} avatar={visit.town.avatar} place={visit.town.place} decor={visit.town.decor} outfit={visit.town.outfit || {}} onPick={() => {}} onFail={() => setNo3d(true)} /></Suspense>
          : <p>{visit.town?.buildings?.length ? visit.town.buildings.join(' · ') : 'Nothing built yet.'}</p>}
        <Btn kind="soft" onClick={() => setVisit(null)}>Close</Btn>
      </div>}

      <div className="card white tight">
        <b>Family town</b>
        <p>{members.map((m) => `🏠 ${m.name} (Lv ${m.level})`).join('   ')}</p>
      </div>

      <div className="card white tight">
        <b>Invite code: <span style={{ letterSpacing: 4 }}>{fam.code}</span></b>
        <Btn onClick={share}>Share invite</Btn>
        {qr ? <img src={qr} alt={`QR code for family code ${fam.code}`} style={{ width: 220, alignSelf: 'center' }} />
          : <Btn kind="soft" onClick={() => QRCode.toDataURL('carabuff-family:' + fam.code, { width: 440, margin: 1 }).then(setQr)}>Show QR code</Btn>}
      </div>
      <Btn kind="soft" onClick={() => act(() => leaveFamily(sb), 'You left the family.')}>Leave family</Btn>
      {disconnect}
    </main>
  );
}
