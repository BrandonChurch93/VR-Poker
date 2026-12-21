# VR Poker: filming

For the plan that films VR Poker (`kit/01-BRIEF.md`, What Brandon receives, 4). It says how to run `capture` at the film tier, what the camera interface is, every event the game can be told to play, what a frame costs at 1920x1080 and 3840x2160, and what is MEASURED and what is UNKNOWN.

MEASURED means a recorded result for the revision named, not a promise about the current game. The original benchmark is from December 15, 2026 (c0d9bd55 unless otherwise noted). STATED describes the code or configuration. UNKNOWN means the test has not established the result.

No final film is drawn by this plan (`kit/09-QA-GAUNTLET.md`). The final resolution is asked in the trailer's plan (`config/showcase.json`, `formats.note`).

## 1. Running `capture` at the film tier

Use the full recording build (`npm run build`) and open its own local page. The smaller player-only build (`npm run build:play`) offers only the rough tier and omits the actor and grip studies. Opening the shared game proves neither film capture nor replay. In `capture` the program steps the clock and requests individual frames. Replay with the same take, frame, format, tier and camera to reproduce a picture (STATED: `src/capture/api.ts` and `kit/05-ARCHITECTURE.md`, Determinism).

The numbers, from `config/showcase.json` (STATED):

| What | Value |
| --- | --- |
| Ticks of the game a second (`clock.tickHz`) | 60 |
| Drawn frames a second in a film (`clock.captureFps`) | 30 fps, so one frame is 2 ticks |
| The men's pose steps a second (`clock.puppetStepHz`) | 15 |
| Sampling, `rough` / `preview` / `film` (`tiers`) | One pass with 4x MSAA / 4 samples / 16 samples |
| Default seed (`seed`) | 1987 |
| Named formats (`formats`) | `preview` 1280x720, `seatStill` 2720x1530, `sheetStill` 2400x1792; any `WIDTHxHEIGHT` from 16 to 8192 each way |
| The eyes' upright field of view (`formats.seatFovDegrees`) | 70 degrees |

Use Node 20.19 or later in the 20.x line, or Node 22.12 or later. You need a WebGL2 browser and the full Tripo assets. The build and local tools use Chrome or Chromium (`VRPOKER_BROWSER` selects the executable); clips also need FFmpeg and ffprobe. No headset is needed.

The full clone includes the cast in `public/assets/men/`: a head and a body for each of Sal, Vince and Donnie, each in rough and film versions (12 GLB files). Use those files, not trial exports. The [Tripo technical record](https://github.com/BrandonChurch93/VR-Poker/blob/4e3f70bef42423a8c6f0386d831ed5b135acb978/deliver/looks/B15048/technical-record.md) identifies the head files.

MEASURED December 20, 2026: source revisions X (`39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb`) and Y (`002c1c618a2938d7a835dbedce59ed511c4816b4`) had the same cast directory (Git tree `6e058b53f86ef6042cb16dca6e057697a6d1b2fc`). This comparison covers the source assets, not the files included in a player package. Record the exact revision used for each take.

Build from a full Git clone. The build automatically prepares and verifies an independent picture copy under `out/work/` using local Git objects. Leave `VRPOKER_REFERENCE_COPY` unset unless you already have a verified copy for this commit under `out/` or `deliver/` (see **Run** in `README.md`). A missing or damaged copy stops the build. Serve only the prebuilt `dist/` contents.

By address. Run `npm ci`, then `npm run build`. Serve `dist/` locally, for example with `npx --no-install vite preview --host 127.0.0.1`, and append this query to the local root:

`?mode=capture&tier=film&w=1920&h=1080&preset=hand.whole&seed=1987&captions=0`

Wait for `window.vrPoker.ready` (section 2). Check `vrPoker.info()`: expect `mode: "capture"`, `tier: "film"`, `sceneTier: "film"`, 16 samples and the requested dimensions. Check each entry in `men` for `drawn: "built"` and `set: "film"`. If the tier is still rough, check which build you served before recording. An unsupported `setTier` request keeps the old tier.

The rendering tools run a local copy in a headless browser. Recording inputs with `phase7take.mjs`, checking the result with `previewcheck.mjs` and mixing a saved take do not require a running site. The following commands are STATED unless marked MEASURED.

- `npm run take -- --preset hand.whole --seed 1987`: run the game once without drawing. The default file is `out/work/takes/hand.whole.s1987.take.json`. Use `--out` with a fresh name to keep an earlier take. This preset and the scripted Preview 01 below are different recordings.
- `npm run still -- --preset hand.whole --view eyes --tier film --format 1920x1080 --frame 30 --out FILE.png`: one frame, drawn alone. Flags: `--view`, `--tier`, `--format`, `--preset`, `--seed`, `--frame`, `--diagnostic`, `--out`. It prints the seconds the draw took.
- `npm run seq -- --preset hand.whole --from 0 --to 240 --every 1 --view eyes --tier film --format 1920x1080 --name NAME`: a run of frames as PNG files in `out/work/seq/NAME/`. Also `--take FILE.take.json`, `--count n`, `--sheet`, `--cols n`.
- `npm run clip -- --preset hand.whole --seconds 8 --view eyes --tier film --format 1920x1080 --no-captions --shipped --name NAME`: a video drawn frame by frame with its mixed sound, H.264 in MP4 with AAC, in chunks that can be stopped and run again. Also `--take`, `--from FRAME`, `--captions`, `--chunk N`, `--max-chunks N`, `--fresh`, `--attached`, `--detached`, `--status NAME`.
- For Preview 01 use `--call-through --ranks`. The player looks at the rankings and raises the watch, flicks the lighter, eats a peanut, then orders the extinguisher. The dealer takes payment and delivers it. The player sprays Sal and sets it down **before paying the first ante**. With seed 1987 the player then checks, trades a card, calls and shows the hand. The take continues into the next ante. Scripted wrist and finger inputs drive the play, not autoplay or named gag commands.

  Record and draw from the same clean commit, with the same Git abbreviation. Keep the take and its sibling `.record.json` together. Use the shipped sound files. Leave off `--seconds` so the clip includes the end of the take. Keep `--attached` so the check waits for the MP4 to finish.

  ```bash
  export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.abbrev GIT_CONFIG_VALUE_0=12
  T=out/work/takes/preview01.wholehand.take.json
  node tools/phase7take.mjs --call-through --ranks --seed 1987 --out "$T" &&
    npm run clip -- --take "$T" --view eyes --tier preview --format preview --captions --shipped --attached --name preview01.wholehand &&
    node tools/previewcheck.mjs --file out/work/clips/preview01.wholehand.mp4 --take-record "$T.record.json"
  ```

  To rehearse without saving the take, replace `--out "$T"` with `--no-write` and run only the take command. Check for zero refused or skipped inputs and zero autoplay ticks. The take without either opening switch plays the poker moves on autoplay and buys after showdown. `--ranks` requires `--call-through`. The older `tools/wholehand.mjs` triggers gags by name. These are diagnostic alternatives, not the delivery route.

- Read each line of the preview check. It inspects the frames, rate, format, duration, H.264 picture, AAC sound, captions, mix, completed hand and gags against the records. A phone-compatible file does not prove playback on a physical phone. Report that line as unmeasured until somebody tries it, even if every file check passes. Preserve the command's exit status and record any other failures separately.
- `node tools/fit.mjs --from CLIP.mp4`: a copy of a clip, `CLIP.fit.mp4`, under `repo.maxFileMb` (50 MB, a megabyte a million bytes as `npm run keep` counts it), for a clip that `npm run keep` refuses for its size. The picture is encoded again in two passes at the bit rate that fills the limit; the count of frames, the rate and the size stay and the sound is copied, each read back from the copy, or the command fails and the copy is removed. A clip under the limit is left alone. Also `--max-mb N`, `--out FILE.mp4`. MEASURED: a 2-second preview clip of 1.30 MB to 0.75 MB under a limit of 0.8 MB, 60 frames before and after, exit 0. STATED: a whole hand at the preview format is about 74 MB before it.
- `node tools/unitstills.mjs`: one still of every unit at its fixed test view (kit/07, Judged views), film tier, the size of its approved picture, set beside a copy of that picture; with `--keep` each is kept under `export.files.unitStill`. It prints MADE or NOT MADE for each unit and never PASS: the number is the critics'. `--plan` prints what it would draw; `--unit a,b`, `--preset`, `--frame`, `--nn`, `--out`. The shop is drawn at its own moment, `--preset show.things --frame 4` (every thing of the shop in rows). `--tier rough` or `--tier preview` with `--format WIDTHxHEIGHT` is a TRIAL to see that a view frames what it should: every line and record says so, and `--keep` is refused for it.
- `node tools/reading.mjs`: the reading test's frames (kit/07, R8): stills from the seat at the rough tier through a lens that holds `captions.readingPixelsPerDegree` pixels to a degree in the picture's middle, in `out/work/reading/s<seed>/frames/`, and beside that folder their key, which the reviewer is not given. A fresh reviewer writes what each frame says into a copy of `answers.template.json`; `--answers FILE.json` reads it back against the key: a wrong or missing word is a FAIL, and only a fresh reviewer's answers can PASS. `--machine` has tesseract read the frames: a measure, NOT MEASURED always. `--seed`, `--format WIDTHxHEIGHT`, `--out`.
- `npm run mix -- --take FILE.take.json --shipped --out FILE.wav`: the offline mix of a take's sound events alone. Also `--from-tick N`, `--ticks N`, `--no-reverb`, `--no-duck`.
- `npm run determinism -- --preset hand.whole`: compare the full text of two takes by hash, then check whether replay order changes a sampled frame. Save the existing `out/work/determinism/determinism.json` before running it again. See section 6 for the measured result.

Choose a game `--preset` explicitly for `take`, `still`, `seq` and `clip`. Without one, the default scene is `phase0.throw`, except that `still` defaults to `hand.before-draw` for actor and grip studies and prepares the selected study automatically. Both `seq` and `clip` accept `--take FILE` instead of a preset and seed. For a line or chosen cards, use the address and `window.vrPoker`, then save `take.text` unchanged as a `.take.json` file.

### Keeping the whole-hand preview

Use a fresh working name for each recording. Preserve the take, the original MP4 and each file's `.record.json` sibling, even if you fit a smaller copy. Never replace an earlier preview or its records. The gate checks the last tracked preview by filename. Use the next free number (1–99) for `--nn` and the matching two digits in the name below. Keep it in `out/`: Git ignores `out/work/` and `deliver/`.

After checking the working copy above, continue in the same shell. This example assumes Preview 01 is free:

```bash
T=out/work/takes/preview01.wholehand.take.json
M=out/work/clips/preview01.wholehand.mp4
K="out/VR Poker - Preview 01 - One Whole Hand - 1280x720.mp4"
wc -c "$M"
```

The limit is 50,000,000 bytes **per tracked file**. Only if the movie exceeds it, run the following with an unused fit filename. Check the fitted copy against the same take. If the fit fails, stop; do not rename or edit the records.

```bash
node tools/fit.mjs --from "$M" &&
  M=out/work/clips/preview01.wholehand.fit.mp4 &&
  node tools/previewcheck.mjs --file "$M" --take-record "$T.record.json"
```

Read the individual lines. The checker exits 1 even when the only outstanding line is `NOT MEASURED` for phone playback. Report that result as printed, not as a pass. If any file check fails or evidence is missing, stop. Otherwise run the dry check and compare its destination with `$K`:

```bash
npm run keep -- --from "$M" --to out --key previewWholeHand --nn 1 --take-record "$T.record.json" --dry
```

If the name and evidence match, keep the movie. The movie record is `$K.record.json`. The take receipt is a byte-for-byte copy at `$K.take.record.json`. Check both in place without overriding the checker's default paths:

```bash
npm run keep -- --from "$M" --to out --key previewWholeHand --nn 1 --take-record "$T.record.json" &&
  cmp "$T.record.json" "$K.take.record.json" &&
  wc -c "$K" "$K.record.json" "$K.take.record.json" &&
  node tools/previewcheck.mjs --file "$K"
```

Check each byte count, not the total. Report the check's exit status and any unmeasured phone playback separately. `keep` copies files but does not track them. Once authorized, stage the movie and both records together, not the working files.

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
| `await vrPoker.makeTake({ preset, seed, cards, line, gag })` | Runs a take without drawing and returns `{ text, sha256, ticks, bytes }`. Defaults come from the address. Despite its name, `bytes` is JavaScript `text.length`, not a file size. Use `wc -c` on the saved file for UTF-8 bytes. |
| `await vrPoker.loadTake(text)` | Loads a take; gives `{ preset, seed, ticks, frames }`. |
| `await vrPoker.frame(i)` | Draws the loaded take and returns `{ index, tick }`. Zero-based frame `i` is tick `2 * i` relative to the start. Check the returned index: out-of-range requests are clamped. |
| `vrPoker.png()` | The picture on the canvas as a PNG data address. |
| `await vrPoker.prepareStudy("sal.sheet")` | On the full build in capture mode with a game preset, prepare the named study before calling `vrPoker.still("sal.sheet")`. Prepare it again after changing tiers. Actor and grip study names are in `src/capture/studies/names.json`. |
| `vrPoker.still(view, i)` | Draws a fixed view at frame `i` and gives the PNG. Views (`src/capture/views.ts`; `vrPoker.info().views` lists them): `eyes`; the room's three, `room.v1`, `room.v2`, `room.v3`; `table.top`, `table.player`, `table.side` (the side table), `table.crate`; from the seat `hands.seat` (the men and both hands), `sal.seat`, `vince.seat`, `donnie.seat`; one man close, `sal.close`, `vince.close`, `donnie.close`; `shop.things` (the eighteen things in rows; use `--preset show.things --frame 4`). |
| `vrPoker.setCamera(place, aim, fieldOfView)` | The free camera. `place` and `aim` are `[x, y, z]` in metres in room space; `fieldOfView` is the upright angle in degrees (left out: 70). `vrPoker.setCamera(null)` gives the camera back to the player's eyes from the take. |
| `vrPoker.events()` | Sound events through the selected game frame. The full log is `JSON.parse(take.text).sound`; subtract the take’s `startTick` from event ticks for the shot timeline. |
| `vrPoker.state()` | The game's state as data at the current tick. |

Room space (`src/core/CONTRACT.md`): the origin is on the floor under the centre of the table, y is up, the player sits at +z and looks toward -z; Sal is at -z, Vince at -x (the player's left), Donnie at +x.

### Recording a look

Move the player's head, not the free camera. `vrPoker.hands(rows)` replaces the input for the running game. It does not rewind the scene or supply the next take. For a recording, pass the rows as `script` to `makeTake` with autoplay off. Each `ScriptRow` gives a tick from the preset's start (60 per second) and a head position `p` and quaternion `q`. A pose holds until another row changes it.

On the capture page, look level for half a second, then down at the felt. Save `look.text` unchanged for the shot. Compare the two head rotations on replay: frame 5 shows the level pose, frame 20 the downward tilt.

```js
await vrPoker.ready;
const rows = [
  { tick: 0, head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } },
  { tick: 30, head: { p: [0, 1.2, 0.9], q: [-0.258819, 0, 0, 0.965926] } }
];
const look = await vrPoker.makeTake({
  preset: "night.later", seed: 1987, ticks: 60, script: rows, autoplay: false
});
await vrPoker.loadTake(look.text);
for (const i of [5, 20]) {
  await vrPoker.frame(i);
  console.log(i, vrPoker.state().hands.head.q);
}
```

When authoring a take in TypeScript, the higher-level `scriptedHands` source in `src/hands/sources/scripted.ts` can make that round trip instead. These are `ScriptStep` objects for the source's `add` method, not rows to pass to the page:

```ts
hands.add([
  { do: "gaze", yawDegrees: 0, pitchDegrees: 30, seconds: 6 },
  { do: "recline", seconds: 2 },
]);
```

The first step looks up toward Sal. Angles start from the sightline to the felt, with positive yaw to the right (up to 60 degrees either way) and positive pitch up (up to 30 degrees either way). The second step keeps the current bearing and sits back. Both ease home. Seconds count only the hold. Optional `backM` defaults to zero for a look and 0.45 m for a recline. For backward travel, rest both empty hands first and leave room behind the head. Check `hands.skipped` after the run. The game decides whether anyone answers; see `tests/hands.qa5-scripted-gaze.test.ts` for the seed, start tick and replies.

To film a drink, pick the glass up first. For example, on `night.later`, seed 1987, start at tick 268 with the left hand at rest:

```ts
hands.add([
  { do: "take", hand: "right", thing: "glass.You" },
  { do: "wait", seconds: 1 },
  { do: "sip", hand: "right", tipDegrees: 48, seconds: 0 },
  { do: "wait", seconds: 1.5 },
  { do: "toast", hand: "right", at: [0, 0.16], seconds: 1 },
]);
```

Seconds are the hold at full tilt or height. A sip tips the vessel at the mouth, then lowers it. The angle needed to drink depends on the fill; the glass stops at 55 degrees. A toast keeps the glass upright over a point on the table (x and z in metres). Try `[-0.335, 0.09]` for Vince instead of the middle. Leave the other hand resting for the lean. Neither step orders a line or a drink from the game. Check `hands.skipped` for an unsettled grip or a point out of reach. See `tests/hands.qa5-scripted-whiskey.test.ts` for separate takes.

To film the house card, give the free index a target on the visible face. This take opens the card on the felt, reads the lighter price and backs out without spending:

```ts
hands.add([
  { do: "tap_card", hand: "right", target: "open" },
  { do: "tap_card", hand: "right", target: { item: "lighter" } },
  { do: "tap_card", hand: "right", target: "back" },
]);
```

Use `{ category: id }` for a tab, or `"buy"` instead of `"back"` to press the printed price. When holding the card, tap with the other hand. Wait for the actual delivery before reaching for its id. With the new lighter secure in the right hand, `hands.add([{ do: "squeeze", hand: "right", seconds: 0.25 }])` flexes and releases the index while keeping the grip. Seconds are time fully down. These steps move fingers, not the shop ledger. Check `hands.skipped` for impossible targets and the order record for what was actually sold. See `tests/hands.scripted-card.test.ts` for a cancellation, a purchase and an ante.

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

Section 5 gives the December 20 repeat of this check, including the two picture hashes. The free camera overrides fixed views. Call `setCamera` before each frame for a move, and `vrPoker.setCamera(null)` before a named `still`. With no override, `frame(i)` draws the seated eyes. Do not scrub with `step()`: it unloads the take.

## 3. Every event the game can be told to play

These short queries identify events. For recording, keep `mode=capture` and the film settings from section 1, replacing repeated keys. Always include a game preset: without one, capture opens the test scene. Check console notes and the loaded preset and seed. The address reader can correct, default or omit a value. Start with a clean query when switching shots: omitted `makeTake` options can inherit the address’s cards, line or gag.

Run `npx tsx tools/lib/gate-plays.ts --file FILMING.md` after changing an example. It reads each distinct address, starts the game and steps it with the shipped audio timings. It checks lines and sound events, chosen cards, purchases and uses. It does not open a browser, draw a picture or prove that a player can perform every action.

A preset chooses where the night starts. MEASURED December 17, 2026, at eb9c2a448: `gamePresets` has 143 entries. `allPresetNames()` also includes two old test scenes (`phase0.*`), for 145 names in all.

- The night: `?preset=night.first`, `?preset=night.later`, `?preset=night.later-after-bust`.
- The moments of a hand: `?preset=hand.ante`, `?preset=hand.deal`, `?preset=hand.before-draw`, `?preset=hand.draw`, `?preset=hand.after-draw`, `?preset=hand.showdown`, `?preset=hand.pot`, and one whole hand: `?preset=hand.whole`.
- The review hand and the keys: `?preset=review.hand`, `?preset=keys.offer`, `?preset=keys.hand`. In capture the review uses seed 27 even if another is supplied, with scripted decks, moves and dialogue for hand two. Omit `cards` to keep those decks. The keys presets default to seed 3.
- The house card: `?preset=shop.card.in-hand`, `?preset=shop.card.held`, `?preset=shop.card.where-it-lies`. These presets supply their own hands and head. Only button presses from an added `script` are read. For a take with your own head or hand poses, use `night.later` with autoplay off instead.
- All eighteen shop items in rows: `?preset=show.things`. To frame the whole collection use the `shop.things` camera at frame 4.

A line: `line=` requests an ID from `script/lines.json` at the preset’s start (Sal 294, Vince 174, Donnie 189). The 657 rows include 598 lines, 12 cues and 47 sounds. Do not assume every ID produces a spoken caption.

- `?preset=hand.deal&line=E2.02`
- `?preset=night.later&line=A1.01&captions=0`

A hand of chosen cards: `cards=` and five different cards, rank then suit (`s`, `h`, `d`, `c`). This stacks the first deal of **each hand**, not just hand one. It does not restack a tied keys redeal. The page API takes an array of five objects such as `{ rank: 14, suit: "s" }`, not a comma-separated string.

- `?preset=hand.before-draw&cards=As,Ks,Qs,Js,10s`
- `?preset=night.first&seed=1987&cards=As,Kd,10h,9c,2s`

For a shot of the mixed hand, use `hand.before-draw`. The address check plays the ante automatically for chosen cards; a normal `night.first` capture can end before the deal.

A gag: `gag=` selects one of 125 events in `src/shop/gags.ts`. Use the matching preset for the whole sequence. A gag override changes the presses, not the preset’s duration; a short take can cut off the response. To set a custom length, pass `ticks` to `makeTake` (60 per second). Named presses do not demonstrate physical grip or contact.

A thing bought (21 names). The three special presets are `gag.buy.card` (pick up the card), `gag.buy.short` (try a fifth boombox) and `gag.buy.again` (order a second lighter), corresponding to `?gag=buy.card`, `?gag=buy.short` and `?gag=buy.again`. Each of the eighteen items has a `shop.<thing>` preset that stages the purchase rather than starting with the item in hand:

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

STATED: The page is silent in `capture`. It reads the sound list for timing without opening an audio context. Both `clip` and `mix` mix the take's events offline using `mix` in `config/showcase.json`. An offline mix cannot establish that a live browser played each sound on time or that a listener could understand the voices.

Use `--shipped` on both commands to restrict inputs to the encodings listed for the page. If neither encoding is present, the event is skipped, never replaced by a source cut or a `--sounds` override. Omit `--shipped` only for source diagnostics. For the preview's audio alone, run `npm run mix -- --take "$T" --shipped --out out/work/preview01.wav`.

Inspect the original output's record before calling the mix complete. A successful `mix` exit can still leave sounds out. The preview check tests for exclusively shipped inputs only when the record says they were requested.

| Output | Where to read the fields below | Evidence of plays |
| --- | --- | --- |
| `clip` MP4 | The `sound` object in `NAME.mp4.record.json` | `played` is a number greater than zero. |
| `mix` WAV | The root of `FILE.wav.record.json` | `played` is a nonempty array. |

1. Check that `mixedFrom` is `"the shipped files"`. This records the request, not the inputs actually found.
2. Check that `used` is a nonempty object and every entry has `road: "shipped"`. The only key in `roads` must be `shipped`, and its numeric value must equal the number of keys in `used`. This counts distinct inputs, not plays: a repeated sound can use one input many times.
3. Require an empty `skipped` array and `stats.silent` equal to `false`. If any rows were skipped, read their `why` fields. Check `notes` separately for events left out for other reasons.

## 5. What a frame costs

### December 20, 2026: one frame from the seat

MEASURED in software on clean commit `00b604d7f55381726b8322f3f995ce98c4a7d0b9`: frame 30 took **126.1 seconds at 1920x1080** and **355.1 seconds at 3840x2160**. Each film measurement was the first draw on a fresh page. Later frames, variation between runs and GPU performance at these two sizes are UNKNOWN. Before scheduling a render, measure again on the target machine and revision.

`node tools/lib/filming-check.mjs` built a fresh local copy and ran the three sizes in sequence. It exited 0 in 531.2 seconds wall time (530.6 seconds in the record). Each page used `hand.deal`, seed 1987, captions off. All three takes had the same SHA-256, 480 ticks and 241 frames. Line `E2.02` was in the sound events through frame 30 at every size. That checks the event, not audibility.

| Size | Tier | Samples | Seat draw and PNG export | PNG bytes | Draw calls | Triangles |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 1920x1080 | film | 16 | 126.091 s | 3,368,142 | 4,645 | 27,397,114 |
| 3840x2160 | film | 16 | 355.056 s | 11,698,582 | 4,645 | 27,397,114 |
| 1280x720 | rough | 4x MSAA, one pass | 15.894 s | 1,641,153 | 84 | 179,144 |

The machine was `space-sandbox`, Intel Xeon at 2.90 GHz, 4 cores, 7.8 GB memory, Linux 6.1.155, Node 20.20.2. Chrome for Testing 159.0.8154.6 used ANGLE, Vulkan 1.3.0, SwiftShader Device (Subzero), in software.

At 1280x720 only, `setCamera([0.9, 1.35, 1.6], [0, 0.95, -0.6], 35)` drew a different frame 30 in 3.734 seconds (1,583,932 bytes). After `setCamera(null)`, drawing frame 30 again returned the seat PNG byte for byte. The tool compares SHA-256 hashes (`freeDiffers` and `eyesComeBack` both true) and does not save a third picture or report a separate return time.

- Seat and return SHA-256: `6b8d3455432f7dd69fd0fc87ace21bf147bc594e698c51d50640d11767ea7d61`.
- Free camera SHA-256: `72e6ca30622c0841f7b4b24763850c1f74cfb05645de505bfc3244c943a397a9`.

Local records only, not published: `out/work/gate/filming-check.json` (4,696 bytes, SHA-256 `419ea672ed4532d2f6b9c86e733d42c3038f43885abe4d8da6aab24fb27841c0`) and the PNGs beside it, `filming-check.<width>x<height>.eyes.png` and `filming-check.1280x720.free.png`. These paths are relative to the measurement checkout. The JSON includes the take and film PNG hashes.

Preserve the previous records and pictures first. Run `node tools/lib/filming-check.mjs` without `--no-4k`. In `out/work/gate/filming-check.json`, check `pass`, `fourK` and three completed steps. Record the machine, commit, browser, renderer, samples and each film row’s `eyes.drawSeconds`. The timing includes drawing, PNG export, transfer and decoding the base64, not page load or take creation. The camera round trip is tested only at rough tier.

### December 20, 2026: separate GPU capture at 1280x720

Historical measurement on O (`51cc0f740`) only. The [Tesla T4 capture record](https://github.com/BrandonChurch93/VR-Poker/blob/9889206e4bfe9afade15f7faaef97d51b4dfcce0/deliver/looks/B15212/README.md) covers 17 offline frames at 1280x720. For the 12 film-tier frames of `hand.deal` numbered 24 through 35, the median synchronized draw took 204.60 ms (range 169.90 to 655.60 ms). Readback and JPEG export were timed separately. Do not compare this draw time directly with the software PNG totals above or use it as a live frame rate.

### December 15, 2026: historical benchmark and projections

The following figures are from Journal, Status 536 and B8044. The original December 15 local JSON was not available for this audit.

The machine: 4 processors (Intel Xeon, 2.90 GHz), 7.8 GB of memory, no graphics card; headless Chrome for Testing 159.0.8154.6 drawing in software (SwiftShader); node 20.20.2. One frame, frame 30 of `preset=hand.deal&line=E2.02`, the eyes' view, captions off, by `node tools/lib/filming-check.mjs` (exit 0, 536 s for the three steps), on baa9cb42 with the changes that became d9651f8e:

| Size | Tier | Samples | One frame | What was drawn | PNG | Label |
| --- | --- | --- | --- | --- | --- | --- |
| 1920x1080 | film | 16 | 123.9 s | 4,641 draws, 27,437,250 triangles | 3.3 MB | MEASURED |
| 3840x2160 | film | 16 | 367.6 s | 4,641 draws, 27,437,250 triangles | 11.6 MB | MEASURED |
| 1280x720 | rough | 4 | 13.4 s the first frame, 3.9 s the next | 80 draws, 178,952 triangles | 1.6 MB | MEASURED |

Besides the frame, MEASURED in the same run: the page loads in 5.6 to 6.9 s; a take of 480 ticks is made and loaded in 1.1 to 1.3 s.

A film of 60 seconds at 30 pictures a second is 1,800 frames. These December 15 projections used the December 15 timings above. No such film was run:

| Size | Tier | 1,800 frames on this machine |
| --- | --- | --- |
| 1920x1080 | film | 1,800 x 123.9 s = 223,020 s, about 62 hours |
| 3840x2160 | film | 1,800 x 367.6 s = 661,680 s, about 184 hours (7.7 days) |
| 1280x720 | rough | 1,800 x 3.9 s = 7,020 s, about 2 hours |

What these figures are not:

- Each film figure is the first frame on a fresh page, which also pays the page's first draw (at the rough tier the first frame took 13.4 s and the next 3.9 s). What a later film frame of a run costs was not measured; the reckoning above may be high by that much.
- During the 3840x2160 draw other light work of the same builder ran on the machine.
- These software measurements do not establish graphics-card timing.
- `npm run clip` draws in chunks and can be stopped and run again (`--max-chunks N`, `--status NAME`), so a long film need not be one sitting.

## 6. MEASURED and UNKNOWN

Historical results MEASURED December 20, 2026, on `015aba992e7f` (tree `fc2a4bed1eda`, `src` `b217c1160284`). These checks do not establish replay, timing or event playback on X or Y. The replay and frame check use seed 1987. Individual grip checks and guide examples use their own settings.

- **Whole-hand replay:** `npm run determinism -- --preset hand.whole` passed all six checks in 76 seconds. Two fresh page loads produced 6,840 ticks and 104,506,190 characters each, both SHA-256 `40d4d42d893daabc7d76e52cabee130e0546a05e8712ce1bdccbf512f40465bc`. The tool read both takes in full, in chunks. Compare takes from the same revision and settings, not a newer recording against this hash.
- **Frame check:** At 640x360 on the rough tier, frame 33 had identical PNG bytes on a fresh load, after frame 20, at the end of frames 30 to 33 and on a second consecutive draw. Frames 20 and 33 differed. This checks a sample, not every frame or the film tier.
- **Controls and events:** `npm run hands` passed all 17 grip checks. `npx --no-install tsx tools/lib/gate-plays.ts --file FILMING.md` played all 36 distinct guide addresses with the shipped timing list. These are engine checks, not a headset visit.
- **Parts:** `npm run parts` exited 1. Of 1,838 entries, 1,815 passed. The 23 remaining sound stand-ins are `sound.tape.load` and 22 F1 voices. On a sparse checkout include the tracked `pipeline/sound/reports/f1-rows-nights.tsv`; without it 12 additional performance entries fail for a missing file.

### Earlier runs

MEASURED December 18, 2026, on `05133cef0e9c` (tree `374d41577d5c`, `src` `9c5d04960024`): all 36 guide addresses played in 26,647 ticks, and all 125 targeted night and keys tests passed. With shipped audio timings, `gate-night.ts` passed seeds 1987, 1988 and 1989 in both `capture` and `autopilot`. The player left after 23, 16 and 17 hands respectively. Each mode ran 317,864 ticks with 52 distinct cards on every tick, no stuck turns and no prohibited line repeats. Separate replays balanced all four seats, the pot and net house receipts against the opening $800 plus recorded top-ups on every tick. `npm run parts` failed: 1,815 of 1,838 passed; `sound.tape.load` and 22 F1 voice entries were still marked `stand-in`. Earlier results below are historical. No headset was tested.

MEASURED December 17, 2026, on the game at eb9c2a448: all 36 distinct addresses in this guide played, including the shop collection. The check stepped 26,647 ticks with the shipped audio timings. This was a game-engine check, not a browser or headset test.

Historical measurements from December 15, 2026, on c0d9bd55 unless the line names another:

- A frame at 1920x1080 and at 3840x2160 in the film tier, and the free camera: section 5 and section 2 (on baa9cb42 with the changes that became d9651f8e).
- The take of one whole hand is the same file made twice: `npm run -s determinism -- --preset hand.whole`, exit 0 in 64 s; 6,840 ticks, 112,307,356 characters, sha256 `7e79926e05d2b1522b41cd34c6b2ed3d9206ce7f38c9abf733f39014c0603626` on two fresh loads; frame 33 drawn after frame 20, at the end of a run and twice in a row is the same PNG (rough tier, 640x360). On 0854e852 (the joined top 363cec55), as the Phase 8 gate ran it: 6 of 6 checks the same; 6,840 ticks, 113,141,367 characters, sha256 `5ad15a4e4a18a16376276230ba0b3a6e5b947a1b7e5054443ba0bf70efaaab74` both times.
- A whole scripted night in `capture`, seeds 1987, 1988 and 1989, with the sound's list read as on the page (the joined top 4095b489): 23, 16 and 17 hands; 122,309, 93,660 and 102,964 ticks; 52 cards on every tick; 654, 500 and 551 lines. One line the script lets sound once a night, the cue D2.r04, sounds 2, 4 and 3 times, so the measure exits 1 (`npx tsx tools/lib/gate-night.ts`, as the Phase 8 gate runs it). With no list read (`--timed silent`) every line has its silent length and the nights are others: 113,921, 87,740 and 96,944 ticks.
- The stand-ins, on 0854e852 (the joined top 363cec55): `npm run parts` exit 1, 1,383 of 1,838 parts pass (on the next joined top, 4095b489: 1,397 of 1,838). The record of a still drawn at `preset=night.first` names 3 stand-ins on the page, and in the `standins` view from the seat 376,311 of 921,600 pixels are flagged.

UNKNOWN:

- Real-headset frame rate, comfort, hand feel and picture quality. An emulator cannot establish these.
- GPU frame costs at 1920x1080 and 3840x2160. The T4 sample in section 5 covers 1280x720 only.
- How any picture looks to an eye and how any sound is heard: a tool drew and mixed them; nobody judged them for this paper.
- Whether a whole night fits in one browser take. A successful night in the engine does not establish that the page can store, transfer and replay that much text. For a long take, follow `tools/lib/takepieces.mjs`: keep the text in the page, read it in chunks and check the full length and hash before drawing.
- Which stand-ins affect a given shot: check `npm run parts` for the build, then inspect `vrPoker.info()` and the `standins` view for that frame. An incomplete sound register does not by itself mean a visible part is missing.
