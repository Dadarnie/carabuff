# Carabuff

A gym app for ages 13+ that makes skipping harder than going, adapts each workout to how your body feels, and lets you bring your family. Kara the carabao is your gym buddy.

- **The app:** Unity 6 Android, in `game/`. Everything stays on the phone: no account, no analytics, no server.
- **Reference:** the React + Vite PWA in `src/` is frozen and kept as the golden tester.
- **Currency:** Iron (earned by training, builds your gym) and Coins (quests, awards).

## Build

```
npm install
npm test                 # web rules engine, 128 tests
npm run dev              # PWA at http://localhost:5173
```

Unity: open `game/` in Unity 6.6, or run the batch build in `game/Assets/Editor/BuildApk.cs`. The APK lands in `game/Builds/carabuff.apk`.

## Docs

- `HANDOFF.md`: start here
- `core-features.md`: v1 spec and the decision log
- `parity-audit.md`: what the Unity app still lacks compared with the PWA
- `ux-principles.md`: UX rules for every screen

General guidance only, not medical advice. Sharp pain means no workout.
