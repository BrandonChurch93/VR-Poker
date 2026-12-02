# 05 · Architecture

What every phase relies on. Inner workings are the builder's choice; a better structure is allowed if it keeps these names and rules, and is logged.

Project: VR Poker. Kind: game.

## Stack

- TypeScript, Vite, and Meta's Immersive Web SDK (`@iwsdk/core`) with the three.js build it ships with (`three` is an alias of `super-three`). The SDK gives the headset session, tracked hands and controllers, grabbing, physics, and a headset emulator with a Quest 3 profile. A test runner of the builder's choice.
- Starting versions: `@iwsdk/core` 1.1.0 with `three` as `npm:super-three@0.185.0`, the pair the Metal Cabin test ran. MEASURED Dec 1, 2026, on the npm registry: 1.1.0 is the newest release and depends on exactly that three.js build. Phase 0 pins every version with a lockfile and moves up only for a fix this build needs, logged.
- A headless browser driver on the workspace's own pinned browser. `npm ci` never downloads one. If the workspace has none, Phase 0 installs one into a git-ignored folder and records its version (`kit/14-FACES.md`, section 8).
- `ffmpeg` and `ffprobe` for every video and every sound measurement.
- Sound formats: paid voice and sound calls ask for `elevenlabs.soundFormats` (`kit/12-SOUND.md`, section 4). The format the game loads is chosen in Phase 0 by measurement. A loop is proven on the file that ships, not on the source.
- Build-time tools live under `pipeline/`: headless Blender, installed by the build in Phase 0 (`kit/14-FACES.md`, section 8) and run by script (every model, skeleton, action, face shape and light bake), Python for the line performances and the sound, and whichever starting head and mouth route `kit/14-FACES.md` picks. None of them ships.
- Ruled out: a second renderer or game engine, a page framework, any network call at run time other than the site's own files, analytics, and anything that reads a wall clock on the way to a pixel or a decision.
- One render path in every mode and on every machine: WebGL2 through the SDK's three.js. The cloud draws it in software.

## Folders

One owner per folder, so agents can work at once. From the blockout on, the build team and the quality team own separate folders; a change across the line goes in `kit/REQUESTS.md` and the lead passes it on. See kit/shared/quality-bar.md, Two teams.

```
config/showcase.json     every number, id, name and path the kit sets
config/look.json         the look's numbers                                   (quality team)
script/  sound/          the lines, the moments, the sound list: the planner's data
src/core/                renderer, tiers, sampler, seeded random, tick clock  (build team)
src/world/               shared look: materials, light groups, smoke, grade   (quality team)
src/faces/               the face player: shapes, eyes, blinks, stepping      (quality team)
src/scenes/<unit>/       one folder per unit: loading, staging, actions, timing (build team)
src/game/                rules, money, how each man plays, the night          (build team)
src/talk/                the talk engine, triggers, caption timing            (build team)
src/hands/               tracked, mouse and scripted hands; grips; reading the moves (build team)
src/shop/                the house card and the eighteen things               (build team)
src/sound/               live placing and mixing; the event log               (build team)
src/ui/                  the page; lettering of captions, watch card, house card (build team)
src/capture/             the frame interface, presets and takes               (build team)
src/copy.ts              every word on the page
pipeline/blender/<unit>/ scripts: shape, skeleton, actions, export            (build team)
pipeline/blender/look/   scripts: materials, light bake, hair, eyes, the head and its face shapes (quality team)
pipeline/faces/          line performances made from the sound                (build team)
pipeline/sound/          paid calls, cutting, measuring, the ledger           (build team)
public/                  what ships: models, light maps, faces, audio
audio/                   music sources, kept sound sources, records, LEDGER.csv
parts/PARTS.json         the parts register
tools/                   helper commands
references/              approved/ (never rewritten), working/, drafts/, cache/ (ignored by git)
deliver/                 files for Brandon; large videos ignored by git
out/                     kept stills, clips and nights; out/work/ ignored by git
kit/shared/              house rules and shared files, copied in at Phase 0
```

- Sal is the look sample. Until "Look lock" is written, the quality team also owns `pipeline/blender/sal/`; then it passes to the build team, logged.
- Vince and Donnie are built by the build team in their own folders with the quality team's tools in `pipeline/blender/look/`.
- `script/` and `sound/` change only by an addendum in `kit/addenda/`. The build never edits a man's words.
- One agent per unit folder at a time. The split may be changed if one owner per folder is kept and the change is logged.

## The config

- `config/showcase.json` holds every number, id, name and path, validated at startup. No other file repeats its values. `config/look.json` holds the look's numbers and nothing else.
- Startup fails loudly on a missing key; a reference to a unit, key, voice, sound id or line id that does not exist; a missing approved picture; a clock that breaks the rule in `clock.note`; a `formats.preview.fps` that is not equal to `clock.captureFps`; a `budgets.site.largestFileMb` that is not equal to `repo.hostedFileMaxMb`; a `talk.gapSeconds` that disagrees with `script/lines.json`; a grip named in `hands.coreGrips` with no authored grip once the thing it holds is `built` in `parts/PARTS.json` (`kit/03-METHOD.md`, The hands); or a thing in `shop.items` with no price.
- `quality.aim` 9, `quality.minimum` 7 [HOUSE-RULES 3]. `quality.hours` and who picked it and when: `quality.pickedOn` [HOUSE-RULES 3].
- The config name, README heading, package name, page title and every exported file prefix are the project name. See kit/shared/HOUSE-RULES.md, Project names.
- Keys the builder may tune, each change logged with the reason: everything a config note calls a starting number (`seat`, `clock.puppetStepHz` and `faces.stepHz` inside the clock rule, `captions`, `hands.checks`, `hands.motion`, `faces.checks`, `faces.live`, `faces.budgets`, `budgets.rough`, `talk` gaps, `talk.chances.vinceSilent` and `talk.chances.sometimes`, `mix`, `elevenlabs.checks`, the looseness and bluff of each man in `game.men`, `game.menStartMoney` and `game.menTopUp`), each until the point its own note names, and `game.men` with the two money keys beside it until the freeze of Phase 7 (`kit/08-BUILD-ORDER.md`). `elevenlabs.checks` holds the numbers of the machine checks on a sound or voice file, the planner's starting numbers. One of them is changed only when a check is shown to misread a file: the file's record says what was measured and why the check was wrong, the change is logged with that reason, and every kept file is checked again with the new number. Any other key changes only on Brandon's word, or the manager's quoting him (`AGENTS.md`, The manager).
- Never tuned by the build: `quality`, `elevenlabs.cap`, `elevenlabs.voiceModel`, `elevenlabs.voices`, `music`, `review`, the player's money and the rules in `game`, `shop.items` and their prices, `keys`, `settled`.

## The state

- The picture is a function of the game's state and the tick. The state is: the night and the hand; the phase of the hand and whose turn it is; every card and where it is; every seat's money and the pot; each man's mood, temper and tells; what the talk engine has said; what has been bought and the condition of each thing; the condition of the room (the lamp, spills, soot, what is on the floor); the radio's piece and place; and the player's seat.
- The state changes only at a tick, from the seed and the inputs of that tick: the poses of the head and both hands, and what the hands hold. Tracked hands, controllers, mouse hands and scripted hands all become the same inputs.
- It enters by a preset and a seed. `src/capture/presets.ts` names the presets: the first night, a later night, every phase of a hand, the keys hand, and one per gag and per bought thing. An address may name a preset, a seed, cards to deal and a line or gag to play (Modes, below). A bad value is repaired to the nearest good one with a console note; it never fails a visitor.
- Kept between visits, in the browser's own storage on that device: what `kit/11-TALK.md`, section 5, lists, with a version number. Missing or broken storage is a first night. In `capture` storage is not read.
- Load order: `kit/02-SUBJECT.md`, Performance and audio in the app. In `capture`, everything a take needs is loaded before a frame is drawn.

## Determinism

A drawn frame is a pure function of its take, its frame index, the format, the tier and the committed inputs. This is what makes frame-exact recording possible.

- No `Math.random`, `Date.now` or `performance.now` in anything that reaches a pixel or a decision. One seeded generator, with a named stream per system so that adding a call in one system does not shift another.
- Where the seed comes from. In `live` and `autopilot` it is drawn once when "Sit down" is pressed, from the browser's own random source, kept for the night and shown by `info()`. That one draw is the only outside randomness in the game. A seed named in the address is used instead. In `capture` the seed comes from the take. `seed` in the config is the seed of a test or a take that names none.
- The tick clock: the game steps `clock.tickHz` times a second, with `clock.physicsSubsteps` physics steps a tick, always the same length. In `live` the ticks follow real time in whole ticks. A slow frame runs several, at most `clock.maxCatchUpTicks` for one drawn frame, so a slow machine runs slow and never skips or spirals. In a test the test steps the ticks itself (Tests, below). In `capture` time is the frame index over `clock.captureFps`. The stepping rule for the men is in `clock.note`.
- A take: a capture is a preset, a seed and a list of inputs. It is first run through once without drawing, and what every drawn thing needs at every tick is written down, with every sound event and every disturbance of the smoke: a hand, the fan, a thrown thing (`out/work/takes/`, never committed). Smoke is a function of the tick, the seed and the disturbances recorded in the take. Frames are then drawn from the take, alone and in any order, on any machine. Frame B after frame A equals B on a fresh load; `npm run determinism` proves it.
- Phase 0 measures two things across two machines and logs both: the hash of the same take, made here and made again by a helper on its own machine, and the PSNR of the same still. The take hash is compared between two machines the same way at the phase gates (`kit/08-BUILD-ORDER.md`). If takes differ, a take is made on one machine and handed to the others. Two machines share a clip only above `work.sharePsnrDb`.
- A frame averages the samples of its tier (`tiers`) over pixel and shutter, accumulated in linear light, with the grade once after. The stepped puppets get no blur (`kit/03-METHOD.md`).
- Sound never changes a pixel. A sound's length may time an action only through the baked data of `kit/14-FACES.md`, which is a committed input.

## Placeholders

- `parts/PARTS.json` lists every part with its unit, state (`stand-in`, `built`, `fallback`) and file hash. Nothing is removed from it.
- A stand-in flags itself in code and in a `standins` view. The parts check passes only when the state is not `stand-in`, the hash changed since it was one, and no flagged pixel or code path remains. A relabel never passes. Placeholder scoring: see kit/shared/quality-bar.md, rule 35.

## The frame interface

One object on `window`, with at least:

- `ready`; `info()` (tick rate, format, tier, hashes, versions, stand-ins, the preset and seed).
- `setFormat`, `setTier`, `setDiagnostic`, `setCaptions`.
- `loadTake(take)` and `frame(index)`, which draws one clean frame of the take and resolves when it is drawn.
- `still(view)`, for the fixed views of `kit/07-QUALITY-BAR.md`, Judged views.
- `setCamera(place, aim, fieldOfView)`: the free camera of `capture` that `kit/01-BRIEF.md` promises the trailer. With none set, the camera is the player's eyes from the take. `FILMING.md` documents it.
- `step(ticks)`: for tests. The clock stops following real time and is stepped that many ticks (Tests, below).
- `state()`: the game's state as plain data at the current tick, for tests.
- `events()`: the take's sound events, for `npm run mix`.
- `hands(script)`: runs a list of scripted hand moves, each at its tick number, for tests and takes.

## Modes

Set by `?mode=`:

- `live`: what a visitor uses, and what the live address opens. A headset session from "Sit down" in a headset; mouse hands at a desktop.
- `autopilot`: a scripted player plays a night in real time, to be watched. Never used for recording. In a test its clock is stepped like any other (Tests, below).
- `capture`: draws only when asked; used by every helper command and every preview.
- `probe`: measures frame time on the visitor's own graphics card or headset and ends in text Brandon can copy into the chat.
- `face`: the face viewer of `kit/14-FACES.md`, section 9.

Mouse hands, for a desktop: the mouse aims a hand at what it points to, a press grabs with the thing's authored grip, moving carries it over the table, the wheel lifts and tilts, and a release puts down or throws. Keys switch hands, knock, and bring the watch up. Dragging on empty space looks around from the seat. Every move in `kit/02-SUBJECT.md` and every use in `kit/13-SHOP.md` can be done this way, through the same grab and use code as a headset. The exact keys are the builder's, listed in How to play.

The review menu is a set of address parameters, never shown on the page: `tier`, `seed`, `preset`, `cards`, `line`, `gag`, `captions` (`captions.captureSwitch`), `stats` and `view` (a diagnostic view; the list is `kit/04-LOOK.md`, section 9). `README.md` lists them with one example each.

## The helper commands

Scripts in `tools/`, run through npm. The names are fixed because the phases call them; the builder builds them (see `kit/08-BUILD-ORDER.md`).

| Command | What it gives |
| --- | --- |
| `build`, `caps`, `budget` | The static site; graphics limits; seconds per frame and time estimates per tier |
| `clock`, `look`, `status` | The quality clock; a low-tier look and the look log (below); status screenshots and the newest preview |
| `still`, `crops`, `compare`, `sheet`, `seq` | A frame; full-size crops; a frame beside its approved picture; contact sheets; frame runs |
| `measure`, `pack`, `gate`, `determinism` | Measures; reviewer packs; a phase's pass or fail lines; repeatability proof |
| `night` | A whole simulated night in words (`kit/11-TALK.md`, section 9) |
| `take`, `clip` | A take from a preset, a seed and a hand script; a video drawn from a take with its mixed sound |
| `faces` | The line performances (`kit/14-FACES.md`, section 5) |
| `sound`, `mix` | The planned paid calls with the ledger and the checks of `kit/12-SOUND.md`; the offline mix of a take |
| `hands`, `parts` | The every-tick hand checks (`kit/03-METHOD.md`); the parts check |
| `keep`, `hostcheck` | Copy outputs to tracked folders; clean-build size and headset-permission check |
| `test`, run as `npm test` | The tests of this file (Tests, below), by the test runner |

- The Phase 0 helper commands, as a set: `gate`, `build`, `budget`, `still`, `sheet`, `status`, `determinism`. `clock`, `look` and `caps` are built before them (`kit/08-BUILD-ORDER.md`, Phase 0).
- A look is a low-tier still that an agent draws to see what it is tuning. It is never a judged view. `npm run look -- --part <id>` draws one and adds a row to the look log, `out/work/looks.csv`: the time, the agent, the part, the unit, the round, the commit, the tier and the file. Past `work.tuningLooksPerPartPerRound` looks of one part in one round it draws nothing and says so: the part goes to that round's review as it stands (`kit/03-METHOD.md`). How an agent's newest looks reach its branch (`AGENTS.md`, Waits) is the build's choice, logged once.
- Three commands take a flag. `npm run clock -- --start` marks the start of a task, so the time in which no task was running is not counted (kit/shared/quality-bar.md, rule 7). `npm run gate -- --phase <N>` gives the pass or fail lines of phase N. `npm run night -- --seed <n>` plays the night of seed n.
- Outputs go to `out/work/`; only `keep` and `status` write to tracked folders. Each output carries a record (code hashes, format, tier, machine) and is reused only while it matches.
- A command that can outrun one step (`work.stepMinutes`) works in resumable chunks, detached, with a log.
- Every capture checks free disk (`work.freeDiskGb`) and deletes frames once their chunk is encoded.
- `sound` never makes a call that is not in the ledger's plan, never passes `elevenlabs.cap`, and stops at the stop row of `elevenlabs.order`.

### The quality clock

`npm run clock`, the first command built, keeps `kit/CLOCK.json` by kit/shared/quality-bar.md, rules 6 to 10 and 24 to 25. It logs build time per phase as a measurement only: build work has no hour cap [HOUSE-RULES 3]. A tick after a restart adds no time. The script decides nothing.

### Status pictures

`npm run status` gathers the newest screenshots (`work.statusScreenshots`), the live address, the newest finished preview, and the status lines. It never waits for a capture. Delivery: kit/shared/status.md and kit/shared/HOUSE-RULES.md, rules 4 to 6.

## Previews and clips

No final render is part of this plan (`kit/01-BRIEF.md`, Not in this project). What is recorded here is previews, judged clips and the review pieces.

- Recording is frame-exact: each frame drawn alone in `capture` from a take, never screen-recorded. Before and after, check frame count equals length times rate.
- Cloud machines record in software [PERPLEXITY-FACTS]. Never lighten a scene to fit a capture; lower the tier or the size of a preview instead, and say which. A judged still or clip keeps the tier and size that `kit/07-QUALITY-BAR.md`, Judged views, gives it.
- Formats: `formats`. Previews and status clips at `formats.preview`. The size of a judged still is read from the file of the approved picture it sits beside; with no picture beside it, `formats.seatStill`. Which tier a judged still or clip is made at: `kit/07-QUALITY-BAR.md`, Judged views. H.264 in MP4 with AAC sound, playable on a phone.
- The camera of every preview is the player's eyes at the seat (`seat`, `formats.seatFovDegrees`), with a little natural head movement from the take, unless a judged view says otherwise.
- A preview with talking carries the captions and the mixed sound of its take. The review pieces of `kit/11-TALK.md`, section 8, and the samplers of `kit/12-SOUND.md`, section 9, are videos made the same way.
- File names: `export`, and kit/shared/HOUSE-RULES.md, rules 11 to 15.

## Hosting and the live address

Two places host this, for two purposes (`host`).

- While the build runs: a site published from the build chat, so Brandon can open it from the thread. Use `slug` for the address and `name` for the site's name. Publish it so that it opens signed out, and check that in a fresh browser after every publish, keeping a still. A sign-in wall, or a bare `auth_required`, means it is not public [PERPLEXITY-FACTS]; fix the publishing yourself.
- Afterwards: Brandon's own hosting. The repo must deploy there as it stands.

For both:

- `npm run build` on a clean clone with only the repo's packages makes the whole static site in `dist/`: relative paths, no server code, no outside calls, no Blender and no Python.
- `vercel.json` names the build command and the output folder. `.vercelignore` lists what must not ship, each folder rule starting with a slash. Deploy check: kit/shared/HOUSE-RULES.md, Repos. MEASURED Dec 1, 2026: no Vercel project is connected to this repo, so there is no Vercel status to read yet; log that and go on.
- Limits: `budgets.site`. No shipped file is over `repo.hostedFileMaxMb`: split light maps, models and long audio to fit. `npm run hostcheck` measures all of it on a clean build.
- A headset can start the game only from a page that is allowed the browser feature named in `host.xrCheck`, over HTTPS. Phase 0 measures this at the live address, as a visitor would open it: whether the game is the top page or sits inside a frame, and whether the feature is allowed there. If it is not, find the address that serves the site as its own page, or publish it a second way, and give that address in every status as the one to open in a headset. If no route allows it, tell the manager in one line and carry on: the desktop game and every capture are not affected.
- Browsers: current Chrome and Edge at a desktop, and the Meta Quest browser. Firefox and Safari at a desktop get the game with mouse hands if WebGL2 runs it; if a second engine can be driven in the workspace, load the page in it and keep a still; if not, log that it was not tested.
- There is no review page in this plan (the manager's call, Dec 1, 2026): everything Brandon reviews is attached to a delivered message or is at the live address. The public review page belongs to the trailer's plan.

## Tests

Tests never wait on wall time (the planner's call, Dec 1, 2026). In the workspace every test steps the tick clock itself, gives its inputs by tick number, and runs at `tier=rough` unless it is a picture test. Nothing in a test sleeps or waits for a real second: a wait of the game (a nudge, a hold, a stare) is reached by stepping its ticks. This holds in `live`, in `autopilot` and in the headset emulator as much as in `capture`. Live play steps at most `clock.maxCatchUpTicks` ticks for one drawn frame, so a slow machine runs slow and never skips or spirals. A test that takes long because the workspace draws slowly is not a fault.

- Config failure cases, each of the startup failures above.
- Seeded random: same seed and stream, same values.
- The rules, the money and the talk: `kit/08-BUILD-ORDER.md`, Phase 1 gate; `kit/11-TALK.md`, section 9.
- The tick clock: the same inputs give the same state at tick N whether the ticks ran one at a time or in groups; the stepping rule holds.
- Takes: a take made twice is the same file; a frame drawn alone equals the same frame drawn in a run.
- Loose things: `kit/03-METHOD.md`, The table and loose things.
- Hands: `kit/03-METHOD.md`, The hands, at every tick.
- Faces: `kit/14-FACES.md`, section 9.
- Sound files: `kit/12-SOUND.md`, section 6.
- Storage: a saved memory round-trips; a broken one reads as a first night.
- The page: keyboard-only run, no WebGL, phone width.
