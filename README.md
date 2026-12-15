# VR Poker

A night of five-card draw in a back room, against three clay men, Sal, Vince and Donnie, who talk, bluff and answer back. Played in a desktop browser with mouse hands, or in a headset. Built by Brandon Church with Perplexity Computer.

- Live address: https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg
- Where the build stands: `kit/PROGRESS.md`. The plan: `AGENTS.md` and `kit/`.
- For the plan that films it: `FILMING.md`.

Every claim below is MEASURED (run on commit c0d9bd55 and seen), STATED (a file of the repo says so) or UNKNOWN (nobody has measured it).

## Run

Node 20 or later.

```bash
npm ci
npx vite          # the page, served from the source; open the address it prints
```

The page opens on the first view and waits for "Sit down". The mouse hands play in a desktop browser; a headset is asked for from the same press where the browser has one.

## Build

```bash
npm run build     # the whole static site into dist/, relative paths, no server code
npm run hostcheck # a clean build against budgets.site, the headset permission, the sound that ships
```

`dist/` is served by any static server. The live address is that folder, uploaded.

## Check

```bash
npm run typecheck
npm test                              # every test of the repo; hours on a machine that draws in software
npm run parts                         # the register of parts: what is built and what is a stand-in
npm run gate -- --phase 7             # the gate of a phase, 0 to 8: one line a check
npm run gate -- --phase 7 --no-tests  # the same without the whole test run, which then prints NOT MEASURED
```

A gate line is PASS, FAIL or NOT MEASURED. NOT MEASURED counts as not passed: nothing a tool did not measure is printed as passed.

## Capture

Each tool opens its own built copy of the page in `capture`, where nothing is drawn until a frame is asked for and the same take and frame give the same picture.

```bash
npm run take  -- --preset hand.whole --seed 1987
npm run still -- --preset night.first --view room.v1 --tier film --format 1920x1080 --frame 0
npm run seq   -- --preset hand.whole --every 6 --tier preview --sheet
npm run clip  -- --preset hand.whole --seconds 8 --tier preview --format preview
npm run mix   -- --take out/work/takes/hand.whole.s1987.take.json
node tools/wholehand.mjs              # the take of Preview 01: one whole hand with banter and five gags of the shop
node tools/previewcheck.mjs --file F   # the preview by kit/09's words: frames, H.264 with AAC, captions, the mix of its take, the gags; a phone is NOT MEASURED
npm run compare -- --frame FRAME.png --key V1
npm run determinism -- --preset hand.whole
npm run signedout                     # opens the live address with no account, as a visitor would
node tools/visitor.mjs --seed 1987    # a visit of a build of this commit: Sit down, one hand by mouse hands, the help, leaving
node tools/nightsheet.mjs --seed 1987 # sheets of frames from one whole scripted night, a frame a minute of the game's time
node tools/fit.mjs --from CLIP.mp4    # a copy of a clip under repo.maxFileMb (50 MB): the picture encoded again, every frame and the sound kept
node tools/unitstills.mjs            # one still of every unit at its fixed test view, beside its approved picture; MADE or NOT MADE, never PASS
node tools/reading.mjs               # the reading test's frames from the seat at the rough tier, 25 pixels to a degree, and their key; --answers FILE.json reads a reviewer's answers back
npx tsx tools/lib/caption-night.ts --seeds 1987,1988,1989   # every caption of a whole night against the view, the men's faces and the player's cards
npx tsx tools/lib/gate-night.ts --seeds 1987,1988,1989      # the whole night by the scripted player: its end, the cards, the lines (the sound's list read, as on the page)
node tools/lib/qa-rows.mjs --gate GATE8.txt --nightsheet FILE --captions FILE,FILE --reading DIR   # the 22 rows of kit/09 "The product" from a printed Phase 8 gate, their tests and those records
npm run emulator:hands                # one hand played in the headset emulator (an emulator, not a headset)
node tools/emulator/hands-play.mjs --input controller   # the same hands again with emulated controllers
```

Every flag, the camera interface and every event the game can be told to play: `FILMING.md`.

## The review parameters

Added to the address after `?`, joined by `&`. They are never shown on the page. A value the game does not have is repaired to the nearest it has, with a note in the console (`src/core/address.ts`).

| Parameter | What it does | One example |
| --- | --- | --- |
| `tier` | The quality tier: `rough`, `preview` or `film` | `?tier=film` |
| `seed` | The seed of the night, 0 to 4294967295; with none, live play draws one at "Sit down" | `?seed=1987` |
| `preset` | Where the night stands at the start: `night.first`, `hand.whole`, `review.hand`, `keys.hand`, `shop.flare`, `gag.use.darts.bull` and the rest (`FILMING.md`, section 3) | `?preset=hand.whole` |
| `cards` | The player's first five cards of the first hand dealt | `?cards=As,Kd,10h,9c,2s` |
| `line` | One row of `script/lines.json`, said at the start | `?line=A1.01` |
| `gag` | One gag of the buy menu, played from the start (`src/shop/gags.ts`) | `?gag=buy.flare` |
| `captions` | `0` hides the captions, `1` shows them (`captions.captureSwitch`) | `?captions=0` |
| `stats` | `1` shows what a frame costs under the picture | `?stats=1` |
| `view` | A diagnostic view: `none`, `standins`, `normals`, `linear` | `?view=standins` |

Besides the kit's nine, the page reads `mode` (`?mode=capture`, also `live` and `autopilot`), `camera` (a fixed view, `?camera=room.v1`), `w` and `h` (the picture's size, `?w=1920&h=1080`) and, in a test build only, `xr` (`?xr=emulator`).

## Credits

- Music: the radio plays four finished recordings and Donnie's tape a fifth, all by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0. The five lines are in `CREDITS.md` and on the game's Credits page.
- Voices: Sal, Vince and Donnie are made-up men. Their voices and the game's sounds were made with ElevenLabs; the ledger of credits is `audio/LEDGER.csv`.
- Models, textures, fonts and code that ship with the game, each with its licence and address: `ASSETS.md`.
- Built on three.js and Meta's Immersive Web SDK (`@iwsdk/core`); the headset emulator of the tests is Meta's Immersive Web Emulation Runtime (`iwer`). Versions: `package.json`.

## What is MEASURED and what is UNKNOWN

MEASURED on the joined top 88738e93 with this branch's tools (commit 631a3903c, a clean tree, unless a line names another commit), in a headless browser that draws in software, on a 4-processor machine with no graphics card. A line that names an older commit was not run again on this one:

- `npx tsc --noEmit`: exit 0. `npm run build`: exit 0.
- `node tools/hostcheck.mjs --strict`: 14 of 14 lines pass. The site is 3,915 files, 282.98 MB (the budget is 400 MB); the largest file is 9.99 MB (the limit is 10 MB); the first load is 4 files, 4.83 MB, and the "Sit down" button is in the page 0.9 s after the load began, served from this machine itself.
- `npm run parts`: exit 1. 1,472 of 1,838 parts pass; 366 are neither built nor fallback; 27 stand-in calls are left in `src`, every one read and in the register. In the `standins` view from the seat 376,311 of 921,600 pixels are flagged (40.83 in a hundred), and the page names 1 stand-in in a night drawn from the seat (`table.thing.banded-stack`).
- `npx tsx tools/lib/gate-night.ts --seeds 1987,1988,1989`, the whole scripted night as the gate runs it, in `capture` and in `autopilot`: FAIL in both. Seeds 1987 and 1988 end after 23 and 16 hands (122,309 and 93,660 ticks), with 52 cards on every tick and no stuck turn, but the cue D2.r04, a line the script lets sound once a night, sounds again in both (1 of 654 lines against the script in the first night, 3 of 500 in the second); the gate's line is cut short before what it says of seed 1989 (`tools/lib/gate-runs/88738e93/phase8.txt`). On the top 4095b489 the three nights ended after 23, 16 and 17 hands (122,309, 93,660 and 102,964 ticks) with the same fault in each. Where it comes from: `src/scenes/sal/puppet/system.ts:40` (STATED by reading the code; not mended here).
- `npm run -s determinism -- --preset hand.whole`: exit 0. The take of one whole hand (6,840 ticks) is the same file on two fresh loads, and a frame drawn alone equals the same frame drawn in a run.
- `npm run emulator:hands`: exit 0. 6 of 6 hands were played to their end by emulated tracked hands in the headset emulator. An emulator is not a headset.
- `node tools/emulator/hands-play.mjs --input controller`: exit 0 on 217e68fec (the joined top 88738e93 with this branch's tools). The same 6 hands played to their end again with emulated controllers, read by the page's own controller reader; each ends on the tick it ends on with tracked hands, but seed 8 (4,408 against 4,409): `tools/emulator/records/emulator_controllers.json`. An emulator is not a headset.
- `node tools/visitor.mjs --seed 1987`, as the gates of Phases 7 and 8 run it: exit 0. "Sit down" by a real click, one whole hand by mouse hands (ante, check, keep all five, call, show; ticks 10 to 9,851; 800 dollars before and after), the help opened on the watch, the table left; no move key, no page error. A build served from this machine: not the live address.
- The every-tick hand check of the 17 core grips, as gate 8 runs it: 7 PASS, 6 FAIL, 4 NOT MEASURED. The six that fail are held in a generic grip, not in their own (single card, banded stack, car keys, ranking card, house card, cigar).
- `npm run gate -- --phase N`, each once (7 and 8 with `--no-tests`): every one exit 1. Phase 3: 14 of 21 lines not passed (8 FAIL, 6 NOT MEASURED). Phase 4: 25 of 42 (13 FAIL, 12 NOT MEASURED). Phase 5: 6 of 26 (5 FAIL, 1 NOT MEASURED). Phase 6: 5 of 14 (4 FAIL, 1 NOT MEASURED). Phase 7: 26 of 43 (19 FAIL, 7 NOT MEASURED). Phase 8: "Phase 8 gate: FAIL, 33 of 52 lines not passed: 24 FAIL, 9 NOT MEASURED." The whole outputs and the five worst lines of each: `tools/lib/gate-runs/88738e93/`.
- Review stop 3: no preview of a whole hand and no unit still is kept in the repo, so nothing is delivered to measure; "Final scores" and "QA results" in `kit/PROGRESS.md` hold nothing.
- `npm run signedout`: exit 2 from this machine. The host's bot check answered its headless browser with HTTP 403, so what a visitor is served at the live address is NOT MEASURED here.
- `npm test`, the whole run: not run for this paper (hours on this machine).

MEASURED on an older joined top, and not run again on 88738e93:

- One film frame costs 123.9 s at 1920x1080 and 367.6 s at 3840x2160 on this machine (`FILMING.md`, section 5; measured on baa9cb42 with the changes that became d9651f8e).
- `node tools/nightsheet.mjs --seed 1987`, on the joined top 363cec55: exit 0. 34 frames of one whole night (ticks 0 to 122,400, 23 hands) on three sheets, with the help open on the raised watch in one and the house card open in one; 0 page errors. What the sheets show is read by eye, and nobody has scored them: `tools/lib/gate-runs/363cec55/nightsheet/`.
- `node tools/lib/qa-rows.mjs` on the joined top 11c25ea0 (at b2c268cd, with gate 8, the night sheet, the caption records and the reading frames of that commit): exit 1, 0 PASS, 2 FAIL, 20 NOT MEASURED of 22. The two FAIL rows: 10 (the whole night: a once line sounds twice) and 13 (a caption over the player's thrown-away cards on seed 1989): `tools/lib/gate-runs/11c25ea0/qa-rows.md`. Gate 8 there: exit 1, 33 of 52 lines not passed (24 FAIL, 9 NOT MEASURED).
- `node tools/reading.mjs`: exit 0 in 99 s on the joined top cb27236b. 4 frames from the seat at the rough tier, 1440x1080 through a lens of 41.31 degrees, which is `captions.readingPixelsPerDegree` (25) pixels to a degree in the picture's middle: the help card on the watch, the name of the hand under the player's cards, one caption, the house card in the left hand. Nobody fresh has read them, so the reading test is NOT MEASURED. `--machine` (tesseract, a measure and never a PASS): exit 1, every word of the help card (40), the hand's name (2) and the caption (3) read right, 7 of 14 of the house card's tabs and prices: `tools/lib/gate-runs/cb27236b/reading/` (the key lies there too: a reviewer is given the four pictures only).
- `node tools/unitstills.mjs`: on the joined top cb27236b the room and the table are MADE (`--unit room,table`: exit 0; the room's still 386 s and the table's 239 s at the film tier, 2720x1530, each beside a copy of its approved picture: `tools/lib/gate-runs/cb27236b/unitstills/`); `sal`, `hands`, `vince`, `donnie` and `shop` are NOT MADE: the page has no view named `sal.seat`, `hands.seat`, `vince.seat`, `donnie.seat` or `shop.things`. Nothing is kept under `export.files.unitStill` yet: the top is not frozen, and the number of each is the critics'.
- `npx tsx tools/lib/caption-night.ts --seeds 1987,1988,1989`: exit 1, on the joined top 4095b489. The nights are the page's own: the sound's list is read first, so a line lasts its voice file's length (`--timed silent` gives the old night, where every line has its silent length; it is another night, with other ticks). On every tick of three whole nights each caption is inside the view and off the round of each man's head; every line said (654, 500 and 551) had a drawn caption, on at most 1 tick after its first word starts in the voice file and off with the line. But on the third night a caption lay over three cards the player had thrown away, lying by Sal, for 59 ticks (from tick 7,325, line E2.04): the game still counts them as his cards. With silent lengths the same fault is on the second night for 357 ticks. With `--off` (the capture switch): exit 0, no caption in the world. No browser is used. The records and one frame of the fault: `tools/lib/gate-runs/4095b489/captions/`.

UNKNOWN on a real headset, all of it. Nobody in the build has a headset, and an emulator is not a headset:

- whether the game starts, and at what frame rate, in a headset's browser;
- comfort, the scale of the room and the height of the seat;
- how tracked hands grab, hold and let go, and whether a pinch is read as the player means it;
- how the picture and its colour look through the lenses;
- how the sound is heard, in a headset or out of one: nobody in the build can hear, and Brandon has not heard it.

Also UNKNOWN: the frame rate on a desktop machine with a graphics card (open the page with `?stats=1` to read it).
