# VR Poker: filming

For the plan that films VR Poker (`kit/01-BRIEF.md`, What Brandon receives, 4). It says how to run `capture` at the film tier, what the camera interface is, every event the game can be told to play, what a frame costs at 1920x1080 and 3840x2160, and what is MEASURED and what is UNKNOWN.

Every claim carries one of three labels. MEASURED: run on commit c0d9bd55 on the machine named in section 5, and seen (a line names its own commit where it was another). STATED: a file of the repo says so and nobody ran it for this paper. UNKNOWN: nobody has measured it.

No final film is drawn by this plan (`kit/09-QA-GAUNTLET.md`). The final resolution is asked in the trailer's plan (`config/showcase.json`, `formats.note`).

## 1. Running `capture` at the film tier

The page has three modes of play: `live`, `autopilot` and `capture` (`src/capture/api.ts`, `modeNames`). In `capture` nothing is drawn until a frame is asked for, the clock is stepped by the program, and the same take, frame, format, tier and camera give the same picture. STATED: `kit/05-ARCHITECTURE.md`, Determinism.

The numbers, from `config/showcase.json` (STATED):

| What | Value |
| --- | --- |
| Ticks of the game a second (`clock.tickHz`) | 60 |
| Drawn frames a second in a film (`clock.captureFps`) | 30 fps, so one frame is 2 ticks |
| The men's pose steps a second (`clock.puppetStepHz`) | 15 |
| Samples a frame, tier `rough` / `preview` / `film` (`tiers`) | 4 / 4 / 16 |
| Default seed (`seed`) | 1987 |
| Named formats (`formats`) | `preview` 1280x720, `seatStill` 2720x1530, `sheetStill` 2400x1792; any `WIDTHxHEIGHT` from 16 to 8192 each way |
| The eyes' upright field of view (`formats.seatFovDegrees`) | 70 degrees |

By address. Build the site (`npm ci`, then `npm run build`), serve `dist/` with any static server, and open:

`?mode=capture&tier=film&w=1920&h=1080&preset=hand.whole&seed=1987&captions=0`

The page then waits. Everything is done through `window.vrPoker` (section 2).

By the repo's tools. Each opens its own built copy of the page in `capture` in a headless browser (`tools/lib/page.mjs`), so nothing needs serving. Flags as the head of each tool gives them (STATED), except where a line says MEASURED:

- `npm run take -- --preset hand.whole --seed 1987`: the game run through once with no drawing; writes `out/work/takes/hand.whole.s1987.take.json`. MEASURED: 6,840 ticks, 112,307,356 characters, 17.0 s with the page load.
- `npm run still -- --preset hand.whole --view eyes --tier film --format 1920x1080 --frame 30 --out FILE.png`: one frame, drawn alone. Flags: `--view`, `--tier`, `--format`, `--preset`, `--seed`, `--frame`, `--diagnostic`, `--out`. It prints the seconds the draw took.
- `npm run seq -- --preset hand.whole --from 0 --to 240 --every 1 --view eyes --tier film --format 1920x1080 --name NAME`: a run of frames as PNG files in `out/work/seq/NAME/`. Also `--take FILE.take.json`, `--count n`, `--sheet`, `--cols n`.
- `npm run clip -- --preset hand.whole --seconds 8 --view eyes --tier film --format 1920x1080 --no-captions --name NAME`: a video drawn frame by frame with its mixed sound, H.264 in MP4 with AAC, in chunks that can be stopped and run again. Also `--take`, `--from FRAME`, `--captions`, `--shipped`, `--chunk N`, `--max-chunks N`, `--fresh`, `--attached`, `--detached`, `--status NAME`.
- `node tools/wholehand.mjs`: the take of Preview 01, "one whole hand with banter and several gags" (kit/08, Phase 7). The preset `hand.whole` alone holds no gag and `gag=` plays one, so this command plays the hand as `hand.whole` does and starts five gags of the shop one after the other through the shop's own `playGag`; it writes `out/work/takes/wholehand.s1987.take.json`, which `npm run clip -- --take FILE` draws. It fails unless the hand ends inside the take, each gag was played whole and the shop raised its event, lines are said and the length is 2 to 4 minutes; on every run it first proves that with no gag it writes the game's own take byte for byte. Also `--seed n`, `--gags a,b,c`, `--gap S`, `--out FILE`. MEASURED on top 88738e93, seed 1987: exit 0 in 26 s, 7,560 ticks = 126 s, 5 gags, 4 things bought, 41 lines said. No frame is drawn by it: nobody has judged the film.
- `node tools/previewcheck.mjs --file <the preview> [--take-record <the record of its take>]`: the preview checked by the kit's words, one line each: "frames equal length times rate; H.264 with AAC; plays on a phone; captions on; the mixed sound of its take" (kit/09), "one whole hand with banter and several gags" (kit/08; several is read as three or more), the preview tier, `formats.preview` and 2 to 4 minutes (kit/07). It reads the file with ffprobe and the records that travel with it (keep, fit, clip) and the record `tools/wholehand.mjs` wrote for the take (beside the file as `<file>.take.record.json`). "plays on a phone" never prints PASS: nobody in the build holds a phone; what a phone's player needs of the file is measured and printed. Exit 0 only when every line passes, so today it exits 1 at best.
- `node tools/fit.mjs --from CLIP.mp4`: a copy of a clip, `CLIP.fit.mp4`, under `repo.maxFileMb` (50 MB, a megabyte a million bytes as `npm run keep` counts it), for a clip that `npm run keep` refuses for its size. The picture is encoded again in two passes at the bit rate that fills the limit; the count of frames, the rate and the size stay and the sound is copied, each read back from the copy, or the command fails and the copy is removed. A clip under the limit is left alone. Also `--max-mb N`, `--out FILE.mp4`. MEASURED: a 2-second preview clip of 1.30 MB to 0.75 MB under a limit of 0.8 MB, 60 frames before and after, exit 0. STATED: a whole hand at the preview format is about 74 MB before it.
- `node tools/unitstills.mjs`: one still of every unit at its fixed test view (kit/07, Judged views), film tier, the size of its approved picture, set beside a copy of that picture; with `--keep` each is kept under `export.files.unitStill`. It prints MADE or NOT MADE for each unit and never PASS: the number is the critics'. `--plan` prints what it would draw; `--unit a,b`, `--preset`, `--frame`, `--nn`, `--out`. The shop is drawn at its own moment, `--preset show.things --frame 4` (every thing of the shop in rows). `--tier rough` or `--tier preview` with `--format WIDTHxHEIGHT` is a TRIAL to see that a view frames what it should: every line and record says so, and `--keep` is refused for it.
- `node tools/reading.mjs`: the reading test's frames (kit/07, R8): stills from the seat at the rough tier through a lens that holds `captions.readingPixelsPerDegree` pixels to a degree in the picture's middle, in `out/work/reading/s<seed>/frames/`, and beside that folder their key, which the reviewer is not given. A fresh reviewer writes what each frame says into a copy of `answers.template.json`; `--answers FILE.json` reads it back against the key: a wrong or missing word is a FAIL, and only a fresh reviewer's answers can PASS. `--machine` has tesseract read the frames: a measure, NOT MEASURED always. `--seed`, `--format WIDTHxHEIGHT`, `--out`.
- `npm run mix -- --take FILE.take.json --out FILE.wav`: the offline mix of a take's sound events alone. Also `--from-tick N`, `--ticks N`, `--no-reverb`, `--no-duck`, `--shipped`.
- `npm run determinism -- --preset hand.whole`: the proof that a take made twice is the same file and a frame drawn alone equals the same frame drawn in a run. MEASURED: with `--preset hand.whole` exit 0 in 64 s, every check passed (section 6).

The four tools above take a preset and a seed, not a line, a gag or cards. A preset exists for every gag and every thing of the shop (section 3), so a gag or a thing bought is filmed with `--preset`. A line or a hand of chosen cards is filmed through the address and `window.vrPoker`, as `tools/lib/filming-check.mjs` does.

## 2. The camera interface

One object on the page, `window.vrPoker` (`src/capture/api.ts`). STATED unless marked.

| Call | What it does |
| --- | --- |
| `await vrPoker.ready` | Resolves when the scene is built. |
| `vrPoker.info()` | Tick rate, format, tier, samples, hashes, versions, preset and seed. `men`: Sal, Vince and Donnie, each `{ drawn, why, set }`: drawn from his built files, or the stand-in his files fell back to and why. `standIns`: the ids a code path of this page flagged. `standInStatus`: what is still a stand-in, from the register's own count (`parts/PARTS.json`, counted by the build) and those flags. `views`: the names `still` takes. |
| `vrPoker.setFormat(w, h)` or `setFormat("preview")` | The picture's size. |
| `await vrPoker.setTier("film")` | The tier. |
| `vrPoker.setCaptions(false)` | Captions off in the picture; the address form is `captions=0`. |
| `vrPoker.setDiagnostic("none")` | A diagnostic view: `none`, `standins`, `normals`, `linear`. |
| `await vrPoker.makeTake({ preset, seed, cards, line, gag })` | Runs a take with no drawing; gives `{ text, sha256, ticks, bytes }`. With nothing given it takes the address's own preset, seed, cards, line and gag. |
| `await vrPoker.loadTake(text)` | Loads a take; gives `{ preset, seed, ticks, frames }`. |
| `await vrPoker.frame(i)` | Draws frame `i` of the loaded take, clean; resolves when it is drawn. Frame `i` is tick `2 * i`. |
| `vrPoker.png()` | The picture on the canvas as a PNG data address. |
| `vrPoker.still(view, i)` | Draws a fixed view at frame `i` and gives the PNG. Views (`src/capture/views.ts`; `vrPoker.info().views` lists them): `eyes`; the room's three, `room.v1`, `room.v2`, `room.v3`; `table.top`, `table.player`, `table.side` (the side table), `table.crate`; from the seat `hands.seat` (the men and both hands), `sal.seat`, `vince.seat`, `donnie.seat`; one man close, `sal.close`, `vince.close`, `donnie.close`; `shop.things` (the eighteen things in rows; use `--preset show.things --frame 4`). |
| `vrPoker.setCamera(place, aim, fieldOfView)` | The free camera. `place` and `aim` are `[x, y, z]` in metres in room space; `fieldOfView` is the upright angle in degrees (left out: 70). `vrPoker.setCamera(null)` gives the camera back to the player's eyes from the take. |
| `vrPoker.events()` | The take's sound events, in tick order (what `npm run mix` reads). |
| `vrPoker.state()` | The game's state as data at the current tick. |

Room space (`src/core/CONTRACT.md`): the origin is on the floor under the centre of the table, y is up, the player sits at +z and looks toward -z; Sal is at -z, Vince at -x (the player's left), Donnie at +x.

A free camera on a line, as the check runs it:

```js
// opened at ?mode=capture&tier=film&w=1920&h=1080&preset=hand.deal&line=E2.02&captions=0
await vrPoker.ready;
const take = await vrPoker.makeTake();
await vrPoker.loadTake(take.text);
vrPoker.setCamera([0.9, 1.35, 1.6], [0, 0.95, -0.6], 35);
await vrPoker.frame(30);
const picture = vrPoker.png();
vrPoker.setCamera(null);
```

MEASURED (`node tools/lib/filming-check.mjs`, exit 0, on baa9cb42 with the changes that became d9651f8e; record `out/work/gate/filming-check.json`): opened at 1280x720 in the rough tier on `preset=hand.deal&line=E2.02`, frame 30 drawn through `setCamera([0.9, 1.35, 1.6], [0, 0.95, -0.6], 35)` is a different picture from the eyes' frame 30; after `setCamera(null)` the eyes' frame 30 comes back byte for byte; and the line E2.02 is among the take's sound events. `vrPoker.events()` gives the events up to the frame last drawn, so draw a frame before reading it.

The camera of the game itself is the head of a seated person; a cinematic camera belongs to the trailer's plan (`kit/04-LOOK.md`). The free camera moves only when `setCamera` is called again: a move is a new call before each frame.

## 3. Every event the game can be told to play

Each is an address parameter (`src/core/address.ts`). A value the game does not have is repaired to the nearest it has, with a note in the console; it never stops the page. The same names work in `vrPoker.makeTake({ ... })`.

MEASURED (`npx tsx tools/lib/gate-plays.ts`, as the Phase 8 gate runs it, exit 0): every address this paper gives, 35 of 35, is read by the page's own reader and started by the game's own start, and stepped by ticks with no browser; among them a line, a gag, a hand of chosen cards, a thing bought and a thing used. That proves each name starts and plays; it does not prove how the piece looks.

A preset: where the night stands when the take begins. 142 names (`src/capture/presets.ts`, `allPresetNames`; the two `phase0.*` names of the old test scene besides).

- The night: `?preset=night.first`, `?preset=night.later`, `?preset=night.later-after-bust`.
- The moments of a hand: `?preset=hand.ante`, `?preset=hand.deal`, `?preset=hand.before-draw`, `?preset=hand.draw`, `?preset=hand.after-draw`, `?preset=hand.showdown`, `?preset=hand.pot`, and one whole hand: `?preset=hand.whole`.
- The review hand and the keys: `?preset=review.hand`, `?preset=keys.offer`, `?preset=keys.hand`.
- The house card: `?preset=shop.card.in-hand`, `?preset=shop.card.held`, `?preset=shop.card.where-it-lies`.

A line: `line=` and the id of any of the 657 rows of `script/lines.json` (Sal 294, Vince 174, Donnie 189). The man says it at the preset's start, with its sound row and its caption.

- `?preset=hand.deal&line=E2.02`
- `?preset=night.later&line=A1.01&captions=0`

A hand of chosen cards: `cards=` and five different cards, rank then suit (`s`, `h`, `d`, `c`). They are the player's first five cards of the first hand dealt.

- `?preset=hand.before-draw&cards=As,Ks,Qs,Js,10s`
- `?preset=night.first&seed=1987&cards=As,Kd,10h,9c,2s`

A gag: `gag=` and one of the 125 names of `src/shop/gags.ts`, one for each event of `script/shop_events.json`. The shop presses the gag's own buttons from the preset's start; the men's answer follows.

A thing bought (21 names). The card and its money: `?gag=buy.card`, `?gag=buy.short`, `?gag=buy.again`. One for each of the eighteen things; each also has a preset of its own, `shop.<thing>`, that begins with the thing bought:

- `?gag=buy.lighter` or `?preset=shop.lighter`, and so for `whiskey_bottle`, `glass`, `beer`, `dice`, `peanuts`, `darts`, `ball`, `quarters`, `camera`, `boombox`, `hairspray`, `flare`, `firecrackers`, `bottle_rocket`, `extinguisher`, `clippers`, `tonic`.
- `?preset=night.later&gag=buy.flare`

A thing used (54 names). Each also has a preset of its own, `gag.<name>`:

- `?gag=use.darts.bull` or `?preset=gag.use.darts.bull`
- The names: `use.lighter.flame.sal`, `use.lighter.flame.vince`, `use.lighter.flame.donnie`, `use.darts.bull`, `use.darts.hit.sal`, `use.darts.hit.vince`, `use.darts.hit.donnie`, `use.ball.catch.donnie`, `use.ball.catch.vince`, `use.ball.head.sal`, `use.ball.hit.sal`, `use.ball.hit.vince`, `use.ball.hit.donnie`, `use.quarters.hit.sal`, `use.quarters.hit.vince`, `use.quarters.hit.donnie`, `use.camera.shot.sal`, `use.camera.shot.vince`, `use.camera.shot.donnie`, `use.boombox.play`, `use.boombox.stop`, `use.hairspray.spray.sal`, `use.hairspray.spray.vince`, `use.hairspray.spray.donnie`, `use.hairspray.fire`, `use.hairspray.fire.sal`, `use.hairspray.fire.vince`, `use.hairspray.fire.donnie`, `use.flare.strike`, `use.firecrackers.string`, `use.firecrackers.single.sal`, `use.firecrackers.single.vince`, `use.firecrackers.single.donnie`, `use.bottle_rocket.launch`, `use.bottle_rocket.spent`, `use.extinguisher.blast.sal`, `use.extinguisher.blast.vince`, `use.extinguisher.blast.donnie`, `use.clippers.mullet.donnie`, `use.clippers.mustache.donnie`, `use.clippers.hair.vince`, `use.clippers.sides.sal`, `use.clippers.bald.sal`, `use.clippers.newhair.sal`, `use.clippers.skin.sal`, `use.clippers.skin.vince`, `use.clippers.skin.donnie`, `use.tonic.grow.sal`, `use.tonic.grow.donnie`, `use.tonic.grow.vince`, `use.tonic.nothing.sal`, `use.tonic.nothing.donnie`, `use.tonic.nothing.vince`, `use.tonic.shuffle`.

What the player's hands do to a man (44 names), each with its preset `gag.<name>`:

- `?gag=hands.slap.sal` or `?preset=gag.hands.slap.sal`
- The names: `hands.slap.<man>`, `hands.fist.<man>`, `hands.pat.<man>`, `hands.drink.<man>`, `hands.hair.<man>`, `hands.peanut.<man>`, `hands.cards.<man>`, `hands.cash.<man>`, `hands.throw.<man>`, `hands.cutter.<man>`, `hands.grab.glass.<man>`, `hands.grab.cards.<man>`, `hands.grab.money.<man>`, each for `sal`, `vince` and `donnie`; and `hands.head.sal`, `hands.jacket.vince`, `hands.grab.cigar.sal`, `hands.grab.toothpick.vince`, `hands.grab.chain.donnie`.

A man's temper (6 names): `temper.sal.2`, `temper.sal.3`, `temper.vince.2`, `temper.vince.3`, `temper.donnie.2`, `temper.donnie.3`, as `?gag=temper.sal.2` or `?preset=gag.temper.sal.2`.

The rest of the review menu: `seed=` (0 to 4294967295), `tier=` (`rough`, `preview`, `film`), `captions=0`, `stats=1`, `view=` (a diagnostic view), `camera=` (a fixed view of section 2), `w=` and `h=`. `README.md` gives one example of each.

## 4. The sound of a filmed piece

`npm run clip` mixes the take's sound events offline to the numbers of `mix` in `config/showcase.json` and lays the mix under the picture; `npm run mix` gives the same mix alone as a WAV. STATED: the heads of `tools/clip.mjs` and `tools/mix.mjs`. How the mix is heard is UNKNOWN: nobody in the build can hear, and Brandon has not heard it (`kit/12-SOUND.md`, section 6).

## 5. What a frame costs

The machine: 4 processors (Intel Xeon, 2.90 GHz), 7.8 GB of memory, no graphics card; headless Chrome for Testing 159.0.8154.6 drawing in software (SwiftShader); node 20.20.2. One frame, frame 30 of `preset=hand.deal&line=E2.02`, the eyes' view, captions off, by `node tools/lib/filming-check.mjs` (exit 0, 536 s for the three steps), on baa9cb42 with the changes that became d9651f8e:

| Size | Tier | Samples | One frame | What was drawn | PNG | Label |
| --- | --- | --- | --- | --- | --- | --- |
| 1920x1080 | film | 16 | 123.9 s | 4,641 draws, 27,437,250 triangles | 3.3 MB | MEASURED |
| 3840x2160 | film | 16 | 367.6 s | 4,641 draws, 27,437,250 triangles | 11.6 MB | MEASURED |
| 1280x720 | rough | 4 | 13.4 s the first frame, 3.9 s the next | 80 draws, 178,952 triangles | 1.6 MB | MEASURED |

Besides the frame, MEASURED in the same run: the page loads in 5.6 to 6.9 s; a take of 480 ticks is made and loaded in 1.1 to 1.3 s.

A film of 60 seconds at 30 pictures a second is 1,800 frames. Reckoned from the one frame above, not run:

| Size | Tier | 1,800 frames on this machine |
| --- | --- | --- |
| 1920x1080 | film | 1,800 x 123.9 s = 223,020 s, about 62 hours |
| 3840x2160 | film | 1,800 x 367.6 s = 661,680 s, about 184 hours (7.7 days) |
| 1280x720 | rough | 1,800 x 3.9 s = 7,020 s, about 2 hours |

What these figures are not:

- Each film figure is the first frame on a fresh page, which also pays the page's first draw (at the rough tier the first frame took 13.4 s and the next 3.9 s). What a later film frame of a run costs was not measured; the reckoning above may be high by that much.
- During the 3840x2160 draw other light work of the same builder ran on the machine.
- Whether a machine with a graphics card is quicker is UNKNOWN until tried: nobody has drawn a film frame on one.
- `npm run clip` draws in chunks and can be stopped and run again (`--max-chunks N`, `--status NAME`), so a long film need not be one sitting.

## 6. MEASURED and UNKNOWN

MEASURED, on commit c0d9bd55 unless the line names another:

- A frame at 1920x1080 and at 3840x2160 in the film tier, and the free camera: section 5 and section 2 (on baa9cb42 with the changes that became d9651f8e).
- Every address of this paper plays, 35 of 35: section 3.
- The take of one whole hand is the same file made twice: `npm run -s determinism -- --preset hand.whole`, exit 0 in 64 s; 6,840 ticks, 112,307,356 characters, sha256 `7e79926e05d2b1522b41cd34c6b2ed3d9206ce7f38c9abf733f39014c0603626` on two fresh loads; frame 33 drawn after frame 20, at the end of a run and twice in a row is the same PNG (rough tier, 640x360). On 0854e852 (the joined top 363cec55), as the Phase 8 gate ran it: 6 of 6 checks the same; 6,840 ticks, 113,141,367 characters, sha256 `5ad15a4e4a18a16376276230ba0b3a6e5b947a1b7e5054443ba0bf70efaaab74` both times.
- A whole scripted night in `capture`, seeds 1987, 1988 and 1989, with the sound's list read as on the page (the joined top 4095b489): 23, 16 and 17 hands; 122,309, 93,660 and 102,964 ticks; 52 cards on every tick; 654, 500 and 551 lines. One line the script lets sound once a night, the cue D2.r04, sounds 2, 4 and 3 times, so the measure exits 1 (`npx tsx tools/lib/gate-night.ts`, as the Phase 8 gate runs it). With no list read (`--timed silent`) every line has its silent length and the nights are others: 113,921, 87,740 and 96,944 ticks.
- The stand-ins, on 0854e852 (the joined top 363cec55): `npm run parts` exit 1, 1,383 of 1,838 parts pass (on the next joined top, 4095b489: 1,397 of 1,838). The record of a still drawn at `preset=night.first` names 3 stand-ins on the page, and in the `standins` view from the seat 376,311 of 921,600 pixels are flagged.

UNKNOWN:

- The game in a real headset: nobody in the build has one, and an emulator is not a headset. Frame rate, comfort, how the hands feel and how the picture looks in a headset are not measured.
- The cost of a frame on a machine with a graphics card: every measure here is software WebGL on a processor.
- How any picture looks to an eye and how any sound is heard: a tool drew and mixed them; nobody judged them for this paper.
- Whether a film of a whole night can be drawn in one piece: the take of one whole hand is 112 MB of text and a night is 13 to 17 times as many ticks; no take of a whole night was made through the page.
- The stand-ins: `npm run parts` says how many parts of the game are built. A frame filmed before it says every part is built shows stand-ins.
