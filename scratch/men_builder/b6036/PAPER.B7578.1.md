# PAPER.B7578.1 — every line that reads the words switch, by file, zero starts; and C53

Clock read 2:20 AM MT, Sunday December 13, by men_builder, taken from the clock before this file was written. Checkout scratch/men_builder-b7162-top at de06a74e, tree clean.
Every claim is labelled READ (by file, not run), MEASURED (I ran it and saw it), STATED (a document or someone says so) or UNKNOWN / NOT READ.
Headset: UNKNOWN by name; the emulator is not a headset.

## Misses first

- C53 (owed by B7578 (1)): PAPER.B7570.1.md's header says "Written 1:33 AM MT". That time was not taken from the clock; the clock read 1:31:18 AM MT at the push. The pushed file is not rewritten.
- Kept beside its reading, by B7578 (2): the read of public/models/table/table.rough.glb in PAPER.B7570.1 (ii) was made by a script of my own with no forecast pushed first. It counts as a miss and is kept as a reading by file.
- No script read was made for this paper: every read here is a search or a print of lines by file (rg, sed, awk), no forecast owed, no repo process, pgrep 0. Nothing was written outside this paper.
- Guard 1: B7578 (6) names "the floor of B6933, no start under 1,640 MB". By my paper the floor is B6707 and B6714 (stop at 1,600 MB, nothing starts under 1,640) with B7205 (root AND memory); B6933 is the ruling on a read by script with no forecast. My paper stands.
- Guard 2: B7578's miss (b) names "your eight pictures of 1:09 AM". By my paper I made six stills (four on B7551, mailed 1:08 AM; two on B7556, mailed 1:21 AM), each with smaller copies beside it. A count of eight is not in my paper; if it counts copies, I cannot bear it out from my paper: UNKNOWN.
- Root 1,718 MB free and memory 6,922 MB available at 2:17 AM MT. No start.

## What the switch is

Two things carry it, and they are not the same thing:
- the address word `captions` (0 or 1), read once when the page opens;
- the flag `world.ui.captionsOn` (src/core/world.ts l.656), which every later line reads. Beside it runs the capture's own copy, the variable `captions` of src/capture/api.ts l.187, which goes into each drawn frame as `frame.captions`.

## Every line, and what it can move

Classes: CLOCK (a count of the game's clock), LOT (a draw of the lot), POSE (a man's pose), WORDS (the laying or drawing of the words alone), UNKNOWN.

Lines that SET the switch:
- config/showcase.json l.684 `"on": true` and l.691 `"captureSwitch": "captions=0"`: the default and the word's name. src/core/required-keys.json l.210 only requires the key.
- src/core/address.ts l.170 `captions: yesNo("captions", d.captions)` (yesNo l.111 to 117: 0, false, off, no are off). Sets the value only.
- src/main.ts l.79 (default `config.captions.on`) and l.148 (`captions: address.captions` into the capture). Carries the value only.
- src/capture/api.ts l.251 and l.302: the value goes into `startNight`. src/capture/worldtake.ts l.121, in the engine's `before` (src/core/engine.ts l.74): `world.ui.captionsOn = o.captions`. Writes world.ui only.
- src/core/world.ts l.1063: a new world starts with `captionsOn: c.captions.on`.
- src/ui/system.ts l.795 to 798: the ui's init keeps the flag it finds ("it is kept") and empties the list.
- src/capture/api.ts l.740 to 745 `setCaptions(on)`: sets the capture's variable and `night.engine.world.ui.captionsOn`, then marks the idle frame dirty. Writes world.ui only.
- src/capture/worldtake.ts l.271: a made take's record carries `captions: engine.world.ui.captionsOn`. So a take made with the words off differs from one made with them on in that one field at least. Whether that field enters a take's name or sum: UNKNOWN.

Lines that READ the switch:
- src/ui/system.ts l.1063 `if (u.captionsOn && world.talk.speaking.length)`: lays the captions of the tick. READ: inside l.1063 to 1477 the writes found by search are to the ui's own cache (l.1114 to 1119, l.1187, l.1188, l.1235, l.1248, l.1433, l.1440 to 1442, l.1473), to a pose memo made on the spot (l.1128, l.1129) and to `u.captions` (l.1477). No emit, no write to another slice of the world and no draw of the lot was found there; the file has no line that draws from the lot (its only use of the seed is passing it to `manPose`, l.480, l.485). Class: WORDS, with the two UNKNOWNs below.
- src/ui/system.ts l.1482: pre-places coming lines, one slice a tick. Writes the ui's cache (l.1492 and after). Class: WORDS.
- src/ui/system.ts l.1714 `captionsForView`: returns the list re-placed for a camera; called from src/capture/api.ts l.363, l.364 on a COPY of the world ("without mutating world.ui.captions", l.361). Class: WORDS.
- src/ui/system.ts l.899: the warm-up before tick 0 sets `captionsOn: true` on a made-up copy of the world, whatever the switch says. So the warm-up is the same with the words on or off. Class: WORDS.
- src/ui/words3d.ts l.432 `if (frame.captions && u.captionsOn)`: draws the plates; l.430, l.431 hide them first every frame. Class: WORDS (drawing).
- src/capture/api.ts l.327, l.368, l.411, l.676: the capture's variable goes into the frame and the info. Class: WORDS (drawing).
- src/capture/pagewords.ts l.40: the page's own text of what is said reads `world.ui.captions`. Class: WORDS.
- src/ui/words3d.harness.ts l.103: a harness, sets the flag. Not the night.

Who else reads world.ui at all (READ by search of src outside src/ui and src/capture): only src/hands, and only `watchUp`, `helpOpen` and `screen` (src/hands/watch-seat.ts l.90, src/hands/sources/mouse.ts l.46, src/hands/system.ts l.771, l.773, l.838). No line of src/game, src/talk, src/scenes, src/world or src/faces reads `captions` or `captionsOn` by that search. STATED src/core/world.ts l.1146: "the ui writes only world.ui, in its own system". STATED kit/11-TALK.md l.171: in capture the words "can be switched off by the address (captions=0), so the trailer plan can film the room clean".

## Answer

- CLOCK: no line found that can move it. The switch gates work inside the ui's own step; the count of ticks is not the ui's. READ, not run.
- LOT: no line found. src/ui/system.ts draws nothing from the lot. READ, not run.
- POSE: no line found that writes a man. With the words ON the ui CALLS `manPose` more often (src/ui/system.ts l.618, on a copy of the world, l.612, with its tick moved, l.617), and `manPose` is `poseOf(world.men[man], world.tick, world.seed, …)` on a read-only world (src/scenes/sal/puppet/api.ts l.30). UNKNOWN 1: src/scenes/sal/puppet/pose.ts keeps two memos at file level (l.249 `trackCache`, l.266 `keyCache`); whether the order they fill in can change a later pose was NOT READ. By their names they hold keys, not poses.
- UNKNOWN 2: l.1063 to 1477 of src/ui/system.ts was searched for writes, not read line by line. A write my search's words did not match would be missed.
- UNKNOWN 3: `uiCacheOf(world)` is the ui's own; whether a part of it is read by a file outside src/ui was not searched by name.
- So by file the switch touches the laying and drawing of the words alone, with the three UNKNOWNs. It is NOT proved: no pair of nights, one with the words on and one off, was stepped and compared (not granted, not asked). The test of record tests/ui.system.test.ts l.132 to 142 says only that no caption shows with the switch off and that init keeps it; it does not compare the rest of the world.
- Two ways the word can be given, with different reach. `captions=0` in the address sets the flag before tick 0 for the whole night. `setCaptions(false)` at the still's tick leaves every tick before it as it was stepped with the words on, and changes only what is laid and drawn from there; by the lines above it writes world.ui alone.

## Where the word is used today (READ by search, counts are lines matching captions=0 or setCaptions)

- tools/clip.mjs l.592, l.594 (`setCaptions`), scripts/render-portraits.mjs l.58, 15 files under tests (17 lines), 24 files under pipeline (65 lines), 14 files under kit (15 lines), README.md l.49, FILMING.md l.166. None was opened beyond its matching line.

## NOT DONE by name

Any start; a script read; a still without the words panel; a pair of nights compared; any of M1, M2, T1, T2, T3 typed; any fetch; any line under src; the line at onmove.ts 161, 162; a file of the table's written; a test of record; a build; film; the stills pushed; a word to another builder, a reader or the clerk; any start on c1b279ea, 9bb19190 or c3d3f898 and the weak place of PAPER.B7519.1 (6)(b); the clock's two numbers behind waitTicks; whose line sets the push's first tick; how many rolls a man has at a tick; the pads' own side seen; Vince's thumb and the piles under the panel; Donnie's left hand's place in numbers; which ruling asked for Donnie's split by z; seeds 2 and 3; a headset; A4 to A8; any forecast for the 855; the held payments' rows.

## Standing

- Nothing named, offered, laid or joined. Nothing called MET; a read on scratch calls nothing MET.
- de06a74e is closed and scratch, with 186b70d5 and every other scratch hash. c1b279ea, 9bb19190 and c3d3f898 are the first table's scratch and are called nothing by me. 47016648 stays the named hash.
- Vince's two rows of tests/men.pacestep.test.ts stay red by name until a lay. No title re-worded, no count pinned again. T5, T7 and the rail on the held payments stay NOT MET by name. The words of tests/men.test.ts 418 stay.
- No bar, pin, limit, tick, seed or test of record changed. No clip, body file, line under src or file of the table's changed by me. No rebase, no fetch. Nothing sent to another builder, the joiner, a reader or the clerk.
- FOUND, NOT MENDED: (a) as B7551 (5) words it; (b); (c) with nine cells; and the finding of B7537 (4) as B7547 (4) words it, with its limits and B7556 (2). None of M1, M2, T1, T2, T3 is chosen or typed. The one line at onmove.ts 161, 162 is NOT TYPED.
- An eye that leans and film stay NOT READ. Vince's lean back after his raise, the drawn look of the ride, and the landing's sound stay NOT READ by name.
- The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.
- C53 is in this paper; the next correction is C54.
- I start nothing more without your word.
