// F29: flex poses and progress photos. Each pose shows the rig figure, the camera view and 3 tips.
// "Take photo" opens the camera with a 5-second timer (or the phone's camera picker if live camera isn't allowed).
// Photos stay on this phone. Kara suggests a reshoot every 4 weeks; first vs latest sit side by side.
import { Icon } from '../icons.jsx';
import { useEffect, useRef, useState } from 'react';
import { Btn, TopBar } from '../ui.jsx';
import { fx, toast } from '../feedback.js';
import { Figure } from './Demo.jsx';
import { FLEX_POSES, RESHOOT_DAYS } from '../data/flex.js';
import { savePhoto, loadPhoto, toJpeg } from '../photos.js';
import { todayISO } from '../plan.js';

const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export default function FlexPoses({ db, onBack, onShot }) {
  const [more, setMore] = useState(false);
  const [cam, setCam] = useState(null); // pose being shot
  const log = db.photoLog || [];
  const last = log.length ? log[log.length - 1].date : null;
  const since = last ? days(last, todayISO()) : null;
  const poses = FLEX_POSES.filter((p) => p.core || more);

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Flex poses" />
      <div className="card tint tight">
        <b>{last ? (since >= RESHOOT_DAYS ? 'Time for new photos!' : `Next photos in ${RESHOOT_DAYS - since} days`) : 'Your first progress photos'}</b>
        <small>Kara: same spot, same light, same time of day. That way the change you see is real. Photos stay on this phone.</small>
      </div>
      {poses.map((p) => {
        const shots = log.filter((l) => l.pose === p.id);
        const first = shots[0], latest = shots[shots.length - 1];
        return (
          <section key={p.id} className="card white tight flex-card">
            <div className="row-sb"><b>{p.name}</b><span className="chip">{p.view} view</span></div>
            <div className="row-c">
              <div className="flex-fig"><Figure demo={p.pose} t={0} size={110} /></div>
              <ol className="how grow">{p.tips.map((t) => <li key={t}>{t}</li>)}</ol>
            </div>
            {first && <div className="compare">
              <figure><img src={loadPhoto(first.id) || ''} alt={`${p.name}, ${first.date}`} /><figcaption>{first.date}</figcaption></figure>
              {latest !== first && <figure><img src={loadPhoto(latest.id) || ''} alt={`${p.name}, ${latest.date}`} /><figcaption>{latest.date}</figcaption></figure>}
            </div>}
            <Btn kind="soft" onClick={() => setCam(p)}><Icon name="camera" size={20} /> Take photo (5 s timer)</Btn>
          </section>
        );
      })}
      {!more && <button type="button" className="link" onClick={() => setMore(true)}>+ 3 more poses</button>}
      {cam && <Camera pose={cam} onClose={() => setCam(null)} onPhoto={(dataUrl) => {
        const id = 'p' + Date.now().toString(36);
        if (!savePhoto(id, dataUrl)) { toast('Phone storage is full. Delete some old photos first.', 'warn'); return; }
        onShot({ id, pose: cam.id, date: todayISO() }); setCam(null); fx('success'); toast('Saved on this phone.', 'success');
      }} />}
    </main>
  );
}

// Live camera with a 5-second countdown; falls back to the phone's camera picker.
function Camera({ pose, onClose, onPhoto }) {
  const video = useRef(null);
  const picker = useRef(null);
  const [count, setCount] = useState(null);
  const [live, setLive] = useState(true);
  useEffect(() => {
    let stream;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then((s) => { stream = s; if (video.current) { video.current.srcObject = s; video.current.play?.(); } })
      .catch(() => setLive(false));
    if (!navigator.mediaDevices?.getUserMedia) setLive(false);
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, []);
  useEffect(() => {
    if (count == null) return undefined;
    if (count === 0) {
      const v = video.current;
      if (v?.videoWidth) onPhoto(toJpeg(v, v.videoWidth, v.videoHeight));
      return undefined;
    }
    fx('tap');
    const t = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(t);
  }, [count]); // eslint-disable-line react-hooks/exhaustive-deps
  const fromFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => onPhoto(toJpeg(img, img.naturalWidth, img.naturalHeight));
    img.src = URL.createObjectURL(f);
  };
  return (
    <div className="camera" role="dialog" aria-modal="true" aria-label={`Photo: ${pose.name}`}>
      {live ? <video ref={video} playsInline muted className="cam-video" /> : <div className="cam-video cam-off">Live camera isn’t available here. Use your phone’s camera instead.</div>}
      {count > 0 && <b className="cam-count" aria-live="assertive">{count}</b>}
      <div className="cam-bar">
        <b>{pose.name} · {pose.view} view</b>
        <div className="row2">
          <Btn kind="soft" onClick={onClose}>Cancel</Btn>
          {live ? <Btn kind="lime" blocked={count != null ? 'Hold the pose…' : null} onClick={() => setCount(5)}>Start 5 s timer</Btn>
            : <Btn kind="lime" onClick={() => picker.current?.click()}>Open camera</Btn>}
        </div>
      </div>
      <input ref={picker} type="file" accept="image/*" capture="user" hidden onChange={fromFile} />
    </div>
  );
}
