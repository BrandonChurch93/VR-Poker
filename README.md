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
