# VR Poker

A poker night in a back room, played in a headset or on a flat screen: five-card draw against three men who talk, bluff and answer back. This repo is the build and its plan.

- Live address: https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg
- What is there now (Dec 1, 2026): the Phase 0 test page. Stand-in shapes and test heads, not the game.
- Who can open it: only Brandon, signed in. Making it public waits for his own yes (`kit/PROGRESS.md`, Decision B6).
- No Vercel project is connected to this repo. The page is hosted on Perplexity from `dist/` (`npm run build`).

## The plan

`AGENTS.md`, then `kit/00-README.md`, then the kit in its order. Where the build stands: `kit/PROGRESS.md`.

## Review parameters

Added to the live address after a `?`, joined with `&`. They are never shown on the page.

| Parameter | What it does | Example | Read by the page today |
| --- | --- | --- | --- |
| `tier` | How much drawing work a frame gets: `rough`, `preview` or `film` | `?tier=preview` | yes |
| `seed` | The number every chance in the night is drawn from; the same seed gives the same night | `?seed=1987` | yes |
| `preset` | A named starting state | `?preset=phase0.throw` | yes |
| `view` | A diagnostic view: `none`, `standins`, `normals`, `linear` | `?view=normals` | yes |
| `captions` | `0` turns the spoken words on screen off for a capture | `?captions=0` | yes |
| `cards` | Deals the hands named instead of drawing them | arrives with the game (Phase 2) | no |
| `line` | Says one line of the script by its id | arrives with the game (Phase 2) | no |
| `gag` | Sets off one gag by its id | arrives with the game (Phase 2) | no |
| `stats` | Shows the frame time and the counts | arrives with the game (Phase 2) | no |

Two more that the tools use: `mode=capture` (frames are drawn one at a time for a recording) and `camera=room.v1` (a fixed test view; the default is the player's eyes).

## Commands

`npm ci`, then: `npm run build` (the site in `dist/`), `npm test`, `npm run typecheck`, `npm run gate -- --phase N`, `npm run still`, `npm run take`, `npm run sheet`, `npm run night` (one night on paper), `npm run sound` (the paid sound calls; read the head of `pipeline/sound/sound.mjs` first).

## Headset status (MEASURED vs UNKNOWN)

Nothing in this repo has been run on a real VR headset yet (all WebXR checks run in the Quest 3 emulator, which is not a headset).

UNKNOWN on a real headset:
- Tracked-hand pinch grab and release feel (`src/hands/sources/tracked.ts` `PINCH_GAP.open` lowered from `0.095 m` to `0.066 m` with `closed: 0.02 m` so the sculpted hand's joints read open/closed cleanly in tests and the emulator): with `handsTuning.grabPinch = 0.7` and `releasePinch = 0.4`, this moves the grab threshold from tips `42.5 mm` apart to `33.8 mm`, and the release threshold from `65.0 mm` to `47.6 mm`. Both pairs remain unverified on a real headset.

