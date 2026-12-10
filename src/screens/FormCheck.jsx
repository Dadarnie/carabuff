// F22: squat form checker. Pose detection runs on the phone (MediaPipe); the video never leaves it.
// Model and runtime ship inside the app; nothing goes online.
import { useEffect, useRef, useState } from 'react';
import { Btn, TopBar } from '../ui.jsx';
import { newTracker, step } from '../engine/formcheck.js';

const WASM = '/mediapipe/wasm'; // bundled (scripts/copy-mediapipe.mjs), works offline
const MODEL = '/mediapipe/pose_landmarker_lite.task'; // bundled in public/, no internet needed

export default function FormCheck({ onBack }) {
  const video = useRef(null);
  const [state, setState] = useState('idle'); // idle | loading | live | error
  const [err, setErr] = useState('');
  const [view, setView] = useState({ reps: 0, last: null, knee: 0 });
  const stop = useRef(() => {});

  useEffect(() => () => stop.current(), []);

  const start = async () => {
    setState('loading'); setErr('');
    try {
      const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
      const files = await FilesetResolver.forVisionTasks(WASM);
      const pose = await PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' }, runningMode: 'VIDEO', numPoses: 1 });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      const v = video.current; v.srcObject = stream; await v.play();
      const tr = newTracker(); let raf = 0, lastT = -1;
      const loop = () => {
        const t = performance.now();
        if (v.readyState >= 2 && t !== lastT) {
          lastT = t;
          const p = pose.detectForVideo(v, t).landmarks?.[0];
          if (p) { const m = step(tr, p, t); setView({ reps: tr.reps, last: tr.last, knee: Math.round(m.knee) }); }
        }
        raf = requestAnimationFrame(loop);
      };
      loop();
      stop.current = () => { cancelAnimationFrame(raf); stream.getTracks().forEach((x) => x.stop()); pose.close(); };
      setState('live');
    } catch (e) {
      setErr(e?.name === 'NotAllowedError' ? 'Camera permission was not given.' : 'Could not start the form checker on this phone.');
      setState('error');
    }
  };

  return (
    <main className="screen">
      <TopBar onBack={() => { stop.current(); onBack(); }} title="Form tips: squat" />
      <small className="muted">Prop your phone so your whole body shows. Video stays on your phone.</small>
      <video ref={video} playsInline muted style={{ width: '100%', borderRadius: 16, transform: 'scaleX(-1)', display: state === 'live' ? 'block' : 'none' }} />
      {state !== 'live' && <Btn blocked={state === 'loading' ? 'Loading…' : null} onClick={start}>{state === 'loading' ? 'Loading…' : 'Start camera'}</Btn>}
      {err && <small className="err" role="alert">{err}</small>}
      {state === 'live' && <div className="card white tight" aria-live="polite">
        <b style={{ fontSize: 28 }}>{view.reps} reps</b>
        <small className="muted">Knee angle {view.knee}°</small>
        {view.last && (view.last.tips.length ? view.last.tips.map((t) => <p key={t}>{t}</p>) : <p>Nice rep: good depth and control.</p>)}
      </div>}
    </main>
  );
}
