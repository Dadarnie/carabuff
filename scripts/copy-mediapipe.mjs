// F22: ship MediaPipe's pose runtime inside the app so the form checker needs no internet. Runs before dev and build.
import { cpSync, mkdirSync } from 'node:fs';
const from = 'node_modules/@mediapipe/tasks-vision/wasm/', to = 'public/mediapipe/wasm/';
mkdirSync(to, { recursive: true });
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) cpSync(from + f, to + f);
