# VR Poker

A poker night in a back room, played in a VR headset or on a flat screen: five-card draw against three clay-puppet men (Sal, Vince and Donnie) who talk, bluff and answer back. This repo holds the full-quality game (Plan 1), its capture tools, and its build plan.

- Live address: https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg
- Hosting: static site built into `dist/` via `npm run build` (no Vercel project is connected yet; `vercel.json` is configured to leave `Permissions-Policy` / `xr-spatial-tracking` alone).
- Where the build stands: `kit/PROGRESS.md` (plan in `AGENTS.md`, `kit/00-README.md`, and `kit/`).
- Filming & capture handoff (Plan 2): see `FILMING.md` for full `capture` commands, `window.vrPoker` camera API, playable events, audio mix hooks, and measured `1920x1080` / `3840x2160` frame costs.

## Running, Testing, and Capturing

Install dependencies with `npm ci` (Node `>= 20`).

### Build & Checks
- `npm run build` — validates `config/showcase.json` and builds the static site into `dist/`.
- `npm test` — runs the Vitest suite (`vitest run`).
- `npm run typecheck` — runs `tsc --noEmit`.
- `npm run hostcheck` — clean build plus site budget, relative path, `xr-spatial-tracking`, and audio manifest checks (`--strict` fails on warnings).
- `npm run determinism -- --preset hand.whole` — proves frame-exact and take-exact repeatability (`--full` adds `preview` tier).
- `npm run parts` — checks `parts/PARTS.json` and stand-in flags in `src/`.
- `npm run gate -- --phase N` — runs the automated gate lines for phase `0`, `1`, `2`, or `7`.

### Capture & Audio Mix
- `npm run take -- --preset night.first --seed 1987` — records a zero-draw deterministic take to `out/work/takes/`.
- `npm run still -- --preset night.first --view room.v1 --tier film --format 1920x1080 --frame 0` — renders one film-tier still (`16` samples).
- `npm run seq -- --preset hand.whole --every 6 --tier preview --sheet` — renders a frame sequence (and optional contact sheet).
- `npm run clip -- --preset hand.whole --seconds 8 --tier preview --format preview` — renders an H.264 MP4 clip with deterministic offline mixed AAC audio.
- `npm run mix -- --take out/work/takes/<name>.take.json` — mixes the take's sound event log to WAV at `-18 LUFS` / `-1 dBTP`.
- `npm run night` — simulates a full night on paper with referee checks.
- `npm run sound` — paid ElevenLabs sound pipeline (read the header of `pipeline/sound/sound.mjs` before running).

See `FILMING.md` for all flags, presets, `window.vrPoker` methods, and audio stem rules.

## Review Parameters

Added to the page URL after `?`, joined with `&`. Invalid values are repaired to the nearest valid option with a console warning.

| Parameter | What it does | Example |
| --- | --- | --- |
| `mode` | `live`, `autopilot`, `capture`, `face` (`probe` is a stub) | `?mode=capture` |
| `tier` | Quality tier: `rough` (1 sample), `preview` (4), or `film` (16) | `?tier=film` |
| `seed` | Deterministic RNG seed (`0..4294967295`; live draws one if omitted) | `?seed=1987` |
| `preset` | Named game or Phase 0 starting state (`night.first`, `hand.whole`, `review.hand`, `keys.hand`, ...) | `?preset=hand.whole` |
| `camera` | Fixed camera view: `eyes`, `room.v1`, `room.v2`, `room.v3`, `table.top`, `table.player` | `?camera=room.v1` |
| `view` | Diagnostic shader view: `none`, `standins`, `normals`, `linear` | `?view=normals` |
| `cards` | Stacks the player's first five cards on deal 1 | `?cards=As,Kd,10h,9c,2s` |
| `line` | Plays one row of `script/lines.json` (657 lines) at preset start | `?line=A1.01` |
| `gag` | Phase 6 shop gag trigger (wired once `src/shop/` lands on `main`) | `?gag=<id>` |
| `captions` | `0` turns on-screen captions off for capture | `?captions=0` |
| `stats` | `1` shows frame time and draw/triangle counts under the canvas | `?stats=1` |
| `w`, `h` | Canvas pixel dimensions (`16..8192`) | `?w=1920&h=1080` |
| `xr` | `emulator` loads the IWER Meta Quest 3 test emulator (disabled when `VITE_XR_EMULATOR=off`) | `?xr=emulator` |

## Credits

- Built by Brandon Church with Perplexity Computer, on `three.js` and Meta's Immersive Web SDK (`@iwsdk/core`).
- Voices: Sal, Vince, and Donnie are fictional characters; voices are generated with ElevenLabs and imitate no one.
- Music: the radio plays four finished recordings and Donnie's tape plays a fifth, all by Kevin MacLeod under CC BY 4.0. Full attribution lines are in `CREDITS.md` and on the in-app Credits screen; asset sources and licences are tracked in `ASSETS.md`.

## MEASURED vs UNKNOWN (Headset & Hardware)

- **MEASURED (in cloud software WebGL2 & IWER emulator)**:
  - Deterministic takes, byte-identical cross-machine stills, full-night poker rules & referee, talk/caption timing, offline audio mix (`-18 LUFS`, `-1 dBTP`), and `npm run hostcheck` site budgets (`< 400 MB` total, `< 10 MB` largest file, `< 25 MB` first load).
  - Emulated tracked-hand play in IWER (`2.9.2`, Meta Quest 3 profile) via `npm run emulator:hands`. The emulator is **not** a headset.
  - CPU SwiftShader capture frame costs at `1920x1080` and `3840x2160` (recorded in `FILMING.md`).
- **UNKNOWN (not testable in the cloud sandbox)**:
  - Real Meta Quest 3 browser frame rate, stereo draw cost, comfort, hand-tracking feel, and visual appearance of `headsetgrade.ts` on physical Quest 3 hardware.
  - Hardware GPU desktop frame rates (measure on local hardware with `?stats=1`).
  - Human-ear perception of the audio mix and voice balance (verified by Brandon at review stops).
  - Tracked-hand pinch grab and release feel (`src/hands/sources/tracked.ts` `PINCH_GAP.open` lowered from `0.095 m` to `0.066 m` with `closed: 0.02 m` so the sculpted hand's joints read open/closed cleanly in tests and the emulator): with `handsTuning.grabPinch = 0.7` and `releasePinch = 0.4`, this moves the grab threshold from tips `42.5 mm` apart to `33.8 mm`, and the release threshold from `65.0 mm` to `47.6 mm`. Both pairs remain unverified on a real headset.
