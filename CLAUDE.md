# Carabuff

A gym app that makes skipping harder than going, adapts each workout to how your body feels, and lets you bring your family. Building v1: every v1 feature is built (F1–F15, F18, F20, F23–F29), plus game mode G1–G4, 2D and 3D demos, the 3D gym and Kara, and the PWA manifest. Next: UI polish, then real-phone testing. Later phases: F16, F17, F19, F21, F22 and G5.

## Stack
- Framework / runtime: React 19 + Vite 8, plain JavaScript (no TypeScript). Planned: React + Vite PWA, data in IndexedDB on the phone, later wrapped as an Android APK with the PWA kept (see `gym-app-plan.md` §8).
- Package manager: npm.

## Commands
- Install: `npm install`
- Dev: `npm run dev` (http://localhost:5173, also on your Wi-Fi for phone testing)
- Test: `npm test` (Node built-in test runner, no test library)
- Build: `npm run build` (outputs `dist/`)
- Android APK: set `JAVA_HOME` to `C:\Users\darnie\Android\jdk-21` first, then `npm run apk`. Output: `android/app/build/outputs/apk/debug/app-debug.apk`. The SDK is in `C:\Users\darnie\Android\Sdk` (set in `android/local.properties`, which is not committed).

## Setup (once per project)
- [x] Graphify: in Claude Code run `/graphify .` to build `graphify-out/`. Built 2026-11-24 (71 nodes, 12 communities).
- [x] Graphify: run `graphify claude install` in the repo so Claude checks the graph automatically. Done 2026-11-24.
- [ ] Optional: `graphify hook install` adds git hooks for the graph. Ask the owner first.
- RTK, UI UX Pro Max, claude-mem, superpowers, caveman and ponytail are global; no per-project setup.

## Layout
- `src/engine/` — F4 rules engine (`adapt.js`), rules coach (`coach.js`), ladder progress (`ladder.js`), session helpers (`session.js`) and streak, rings and milestones (`streak.js`), with tests
- `src/data/` — exercise library, missions, ladders and splits (`library.test.js` checks the data)
- `src/App.jsx` — screen router and session start/finish; `src/screens/` — one file per screen; `src/ui.jsx` — Kara and shared bits
- `src/plan.js` — onboarding answers → weekly plan, today's workout (`plan.test.js`); `src/store.js` — on-phone storage; `src/io.js` — calendar file and backup (`io.test.js`)
- `HANDOFF.md` — one-page summary for any AI assistant; start here
- `gym-app-plan.md` — the plan: users, core loop, phases, stack, risks
- `core-features.md` — version 1 feature spec and decisions
- `gym-app-research.md` — research notes and sources
- `ux-principles.md` — the 30 Laws of UX as Carabuff rules; check screens against it
- Design canvas: https://claude.ai/artifact/PoWRqSmVdevXkLTYrQQbdx

## Rules
- Ask before adding dependencies.
- Keep changes small and say what changed.
- Don't guess commands or file contents. If unsure, say so.
- Keep answers concise.
- Read `core-features.md` at the start. Log non-obvious decisions in its "Open decisions" list.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Blender work (Kara and other 3D assets)
Act as senior Blender technical artist. Pipeline: references and scene first, then modeling, sculpting, materials, look-dev (lights, AgX, camera), rigging, animation, render, QA, delivery (organized files, backups, exports).
- Inspect before modifying. Fix with targeted changes; never rebuild what can be fixed.
- Use the installed Blender skills (`~/.claude/skills`, e.g. `blender-core`, `blender-asset-qa`).
- Verify every important change with a render or scene inspection; never report done unverified.
- Back up a `.blend` before overwriting it.
