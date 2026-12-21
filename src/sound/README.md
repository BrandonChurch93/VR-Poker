# src/sound

The sound of the game (kit/12-SOUND.md, section 8; kit/addenda/005, road A). Nobody in the build can
hear: nothing here says how anything sounds, only what is written, loaded, connected and started.

**Owner note — BK (`9ac49975`).** The playback and mix rules below describe this source revision,
not a hosted listening check. Keep the dated measurements and rulings as historical records.
In particular, the B2359 notes in [PLAYED.md](PLAYED.md#what-the-lead-ruled-to-be-written-in-this-file)
predate Vince's shipped [C1.03 recording](../../public/audio/manifest.json) (“Pace yourself.”).
The [opening decode wait](../ui/page/button-decode.ts) now shares one 2-second limit across pending
lines per check. It skips decoded lines and, when duration lookup is available, IDs without a listed
duration. This is not a timeout for the whole [lobby or seating process](../ui/page/seat-ready.ts).

## The files

| File | What it holds |
|---|---|
| `index.ts` | What the rest of the build imports: `sound` (the page's own), `system`, `sounding`, `quiet`, `resound`, `radioAt`, `setPlaces`, `createSound` |
| `system.ts` | The system of the slot "sound": the rows that follow from the world alone (beds, fan, radio, lines, the game's happenings) |
| `log.ts` | `sounding(world, ctx, { id, speed or force, source or at })`: the one way a thing says it made a sound |
| `deal.ts` | The cards dealt (M49): reads the table's `dealt` rows on every tick and sounds one piece of `cards.deal` a card, where it rests, timed to its landing |
| `PLAYED.md` | The manager's table M49: for each of the 89 sounds of the game's own, what plays it today (file and line) or the unit and phase that will (the lead's ruling, with its number). Made by `npm run sound:played`, never by hand; `-- --check` writes nothing and says whether the file is what the tool writes now. Its counts (rows played today, rows planned, by unit and by phase) are in the file and on the tool's own lines. The count of files read is on the tool's line only (B225) |
| `plan.json` | The plan for the sounds nothing plays today (B206, B215, B234): the thing, the unit of the seven (or, where the thing is "the man", `units`: the men's units), the phase. The lead ruled all 69 entries (B234): each is marked RULED with `ruling` (the decision's number) and, where he gave some, his own words in `lead`; an entry marked PROPOSED or UNKNOWN is a fault since then, and the tool writes nothing while there is one. Read, checked and printed by `npm run sound:played`, which also reads the kit's own table of parts (kit/03-METHOD.md) and says for each entry where its `holds` words stand: in that table first, in config/showcase.json second |
| `DEALT.md`, `dealt/` | The counts of the cards dealt and their sounds, one line a take, then each take's table. Made by `npm run sound:dealtable -- --preset P --seed N --keep` from the records in `dealt/`, never by hand. Each line names the tree it was run on |
| `loader.ts` | The start of addendum 005, the order of kit/02, "is this line loaded", a missing file logged once |
| `player.ts` | Live playing on the browser's audio. Never made in a capture |
| `limiter.ts` | The limiter in front of the fixed curve (M41): `limiterCore`, one pure function, and `limiterSource`, the same function as the text the sound's thread loads |
| `levels.ts` | The one rule of levels (M31): the gain of a row from its class, the list's `lufs` and `peakDb`, and config `mix`. Pure. The mixer reads it too |
| `room.ts` | The one room of both players (M36): its two ears as one pure function, `roomEars`, with `roomClick`, `roomTailOverDryDb` and `roomFold`. The mixer reads it too |
| `manifest.ts` | The shape of `public/audio/manifest.json` and how it is read: pieces, `firstLoad`, a line's `timing` |
| `radio.ts` | The radio's order for this folder's tests and its fetch ahead. The game's order is the room's queue (B65) |
| `places.ts` | Where a named source is: the room's own places are read from src/scenes/room; `setPlaces` hands in others (a mouth) |
| `book.ts` | sound/sounds.json by id |
| `testing/dealmark.mjs` | `npm run sound:dealmark` (`-- --check`, `-- --json`): the loudest sample of each cut of `cards.deal` and of each shipped file of both sets, in seconds and ticks, against `TUNING.dealMarkSeconds` (RULE A; M52, step 1). About 1 s |
| `testing/drawdiff.mjs` | `npm run sound:drawdiff -- --before A.take.json --after B.take.json` (`--json`): the plays whose drawn piece, tick or level differs between two takes of one night, sound by sound (M52: the count named to the manager with a join that moves a draw). Held by tests/livesound.drawdiff.test.ts. 1 to 7 s |
| `ranked.json`, `testing/ranked.mjs` | `npm run sound:ranked` (`-- --check`): the order of every shipped sound's pieces from soft to hard, by the list's `peakDb`, written by the tool from public/audio/manifest.json and held to it by tests/livesound.ranked.test.ts (the manager's call M52, step 1). `plannedBook` of `book.ts` reads the orders and is the one book of the page and of the takes, from tick 0; nothing swaps the book after the page's fetch (`useBook` is for tests). The same file holds `spans` (the manager's call M69, kit/addenda/014): where each piece of every shipped sound that is not a loop sounds inside its own file, [start, end, seconds], copied from the list's own record (`record.sfx`, `sounding`); `soundingSpanOf(id, piece = 0)` of `book.ts` gives them out (`street.siren_pass`: 0.73 to 10.19 s of 12 s today), so no length of a sound is written by hand. Run the tool again whenever the shipped list changes |
| `peanut.ts` | `peanutOnHead` (the manager's call M60, the lead's ruling B267): a peanut on a man's head. Bare scalp: the row `peanut.head`. A head with hair: the row `peanut.leather` at the point of the hit, its piece drawn by that row's own stream, its level `mix.peanutOnHairDb` (-6 dB, a starting number) under a plain `peanut.leather` row of the same force (`underDb` of `sounding`). No row is added (tests/livesound.peanut.test.ts) |
| `peanutman.ts` | The caller of `peanutOnHead` (Dec 15, 2026; passed back by the shop's builder): `stepPeanutsOnMen` reads the table's own "hit" rows of `world.things.happened` for a peanut on a man, the man's drawn head (`world.men.<man>.headDrawn`) and the shop's row of his hair (`world.shop.hair`). On the head: `peanutOnHead`. On Vince's or Donnie's jacket: `peanut.leather` at the place and speed of the hit. On Sal's body: `peanut.land`, unless the shop's own row of this tick stands. One sound per row for 0.15 s (tests/sound.peanutman.test.ts) |
| `things.ts` | A loose thing sounds where it lands (`THING_SOUNDS`, read from the table's rows of `world.things.happened`; `stepThings`), fingers in the peanut bowl, and the lighter (`stepLighter`, off the shop's row `world.shop.lighterLit`): `lighter.strike` on the tick the flame comes up; the loop `lighter.flame` under the key `lighter.flame` while the flame is up and a hand holds that lighter, ended by a stop row; `lighter.close` on the tick the row turns false unless the extinguisher is blasting. `lighter.open` and `lighter.miss` are not played (the file's head says why). tests/sound.things.test.ts, tests/sound.lighter.test.ts |
| `tuning.ts` | Every number the config does not hold yet, and `SOUND_IS_SHIPPED` |
| `audio-types.ts`, `testing/` | The few parts of the browser's audio the game uses, and a made-up one for tests |
| `testing/offline.ts` | A page of measures for the headless browser: the real player on the browser's own graph, rendered offline. Never part of the site |
| `testing/takepeak.mjs` | `npm run sound:takepeak`: a take through the player's own graph. With the page's guard it is held to the page's two limits (M41, M67): true peak at or under `TUNING.pageTruePeakMaxDb` (the kit's -1.0 dB since the lead's B8041 (2)(b), Dec 15, 2026; -0.1 dB before), and no sample over `mix.truePeakMaxDb` (-1.0 dB) by more than a hair (`TUNING.pageSampleHairDb`, B199). With `--guard curve` or `--no-guard` it is a measure against `mix.truePeakMaxDb`. With `--stand-up` it calls `player.standUp()` on the take's last tick (`endedAt`), ending the take as the page ends it |
| `testing/peakplaces.mjs`, `testing/peaks.mjs` | `npm run sound:peakplaces -- --take FILE [--tree DIR] [--parts] [--second] [--rate N]`: every place where the page's true peak stands over `mix.truePeakMaxDb`, with the tick and the rows that sound there; the loudness with the gate and with no gate; `--parts` each part alone |
| `testing/nightguard.mjs` | `npm run sound:nightguard`: the guard's table over a whole night, the guard off; `--limiter` and `--page`: the same take through the limiter and through the page's guard (M41, proof (iii)); `--stand-up`: calls `player.standUp()` on the night's last tick (`endedAt`) so the night ends as the page ends it (records get `.standup` in the name) |
| `testing/fadesall.mjs` | `node src/sound/testing/fadesall.mjs [--tree DIR] [--label NAME]`: measures all five `ramp()` callers of `player.ts` at 1 ms steps on the real player in Chromium's `OfflineAudioContext` (stopped key, cut line, table's turn under a voice, row setting level and rate + one pass of `street.siren_pass`, master at Sit down; Call 193, M104 point 3) |
| `testing/listread.ts` | `readTheList()`: THE ONE FUNCTION OF THE BUILD that reads the sound's list in Node as the page reads it before a night in a capture (the manager's M100). `silentLengths()` for a night that reads none. See "How a night's lines are timed" below |
| `testing/mouthguard.mjs` | `npm run sound:mouthguard`: one line alone at one mouth through the live player: the limiter's gain over A6.34 (M41, proof (ii)), the head turned and leaned (point 6), and the pair of clips of point 7 |
| `testing/guardtone.mjs` | `npm run sound:guardtone`: what the fixed curve, the limiter and the two together add to a steady tone driven over the threshold (M41, proof (i)) |
| `testing/liveplaced.mjs` | `npm run sound:liveplaced`: how long the first placed sound after the press is silent, in a live context |
| `HAND-OVER.md` | What is done, what is not, every number with MEASURED, STATED or UNKNOWN |

## The log, for whoever reads it (`npm run mix`, the live player)

`world.sound.events` is the one truth, the same rows in live play and in a capture. A row is
`{ tick, action, id, kind, at, source, gain, take, rate, loop, key, offsetTicks, fadeTicks }`
(src/core/world.ts).

- `play`: the file of `id` starts on `tick`. `take` is the piece: play piece `take mod (pieces the
  list ships for the id)`. `gain` is the straight level of this event (0 to 1), before the levels of
  `mix`. `at` is the place in room metres, null for a sound that is everywhere (bed.room_tone).
  `offsetTicks` is how far into the file it starts. `fadeTicks` is its fade in.
- A row with a `key` names one playing sound. A later `play` with the same key ends the earlier one
  as it starts. A `stop` with the key fades it out over `fadeTicks` and ends it. A `set` with the key
  moves its gain, rate and place over `fadeTicks`.
- A row without a key is a one-shot: it plays to the end of its file.
- A line (`kind: "line"`, key `line:<speaker>`) has no `stop` when it runs to its end. It has one
  when it is cut off or talked over, on the tick of the cut. Its length is the measured length in
  the list, never read from the audio.
- Music (`kind: "music"`) of the radio is one piece at a time. Its row is the room's (key
  `radio.music`) where the room writes it, and this folder's (key `radio`) where it does not; either
  way `offsetTicks` is how far into the file the radio is. `bed.radio_static` (key
  `bed.radio_static`) sounds only in the gap between two pieces, never under a piece (the manager's
  call M57): a `play` row with a fade on the tick the piece ends, a `stop` row with a fade that ends
  on the tick the next piece starts.
- A `source` of `thing:<id>`, `hand:left` or `hand:right` moves: `at` is where it was on the row's
  tick, and the live player follows it after that (`placeOf`). The player's head is not in the log:
  a mix that places sounds reads the head from the world of each tick.
- Which level a row belongs to: `levelClassOf(row)` (voice, bed, radio, sound) and its gain
  `liveLevelOf(row, piece, mix)`, both from `levels.ts`. `busOf(row)` (voice, effects, beds, radio)
  only says which bus carries it; a bus sets no level.

## The one rule of levels (`levels.ts`, the manager's call M31)

| Class | Which rows | The gain |
|---|---|---|
| voice | `kind: "line"` | to `mix.voiceLufs`, held under it by the piece's own peak so the peak stays at or under `mix.truePeakMaxDb` (B50) |
| bed | the rows of group `beds` of sound/sounds.json, ten ids (B60) | to `mix.voiceLufs - mix.bedsBelowVoiceDb` |
| radio | `kind: "music"` | to `mix.voiceLufs - mix.radioBelowVoiceDb`; the boombox tape targets `TUNING.tapeAboveRadioDb` (8 dB) above that in both the live player and the default offline mix |
| sound | every other row, the eight other loops among them | as loud as its file |

- The numbers of a piece are the list's: `lufs` (the mixer's `levelLufs` of the shipped file; a
  two-channel file as the mean of its two channels, B64) and `peakDb`. A piece with no `lufs` plays
  at its file's level and is counted (`noLevel`, "played with no listed level" in the stats line).
- A row of a class with a level keeps it at any distance; only a plain sound falls with distance
  (B61). A row with no listed loudness falls as before.
- The mixer (`tools/mix.mjs`, `mixerGainOf`) reads `levels.ts` through tsx.
  tests/livesound.levels.test.ts fails when the two differ on a row by more than 1.5 dB.
- Both the live player and the [offline mixer](../../tools/mix.mjs) lower ordinary effects during
  speech. The mixer's `--no-duck` switch disables that reduction. See [Under a voice](#under-a-voice-the-managers-call-m35).

## The radio

- The game's order is the room's queue (`stepRadio` of src/scenes/room/room.ts, B65).
  `system.ts` follows `world.room.radio`. `radioAt` of `radio.ts` is only for this folder's made-up
  night and for the fetch `TUNING.musicAheadSeconds` ahead; its gap is the low end of the room's
  span (`radioGapSeconds()`), never a number of its own.
- THE NIGHT'S FIRST PIECE STARTS PART WAY IN, AT THE ROOM'S OWN PLACE AND NOTHING MORE (the manager's
  call 191, M101, Dec 2, 2026). The room sets `world.room.radio.since` to the tick the piece's first
  sample sounded, or would have: before tick 0 for the night's first. The row's `offsetTicks` is
  `tick - since`. Until that day `system.ts` added the queue's `offsetTicks` to it a second time: the
  first piece started at twice its place in every night, and past its file's end in some (MEASURED,
  the engine's own night, the list read: seed 2 the room's place 2,019 ticks and the row's 4,038;
  seed 3 1,390 and 2,780; seed 1987 5,243 and 10,486 into a file of 10,125 ticks, so the player
  started nothing and counted the row late; seeds 1 to 200: twice in 200, past the end in 38). After
  the mend the row's place is the room's in those 201 seeds. `tests/livesound.radiofirst.test.ts`
  holds it on the engine's own night. A tool that says what the room would say sets `since` as the
  room does (`tick - offsetTicks`), never the tick the row starts.
- A row the player counts late is named, not only counted: `stats().lateRows` keeps the first
  `TUNING.skippedKept` with why ("past the file's end", "came too late"). `npm run sound:nightguard`
  prints each late and each not-loaded row.
- A piece plays through one small speaker: one channel (the mean of the file's two, by the browser's
  "speakers" rule), then a high-pass and a low-pass at `TUNING.radioBandHz`, from the radio's place.
- `bed.radio_static` does not sound while a piece plays (the manager's call M57, kit/addenda/012,
  section 3.3). It sounds only in the gap between two pieces (`timing.radio.gapSeconds` of the room):
  up as the piece ends, gone on the tick the next piece starts (`world.room.radioQueue.nextAt`), both
  fades config `mix.radioStaticFadeSeconds` (0.3 s). None before the night's first piece, none when no
  next piece is due, none while music that is not the radio's plays (Donnie's tape). Its level is its
  trim of config `mix.trimDb` (-6 dB). `TUNING.radioStaticAfterSeconds` is gone: nothing holds the
  static on after the last piece. `tape.hiss` is not changed.
- THE TRIMS (the manager's calls M57 and M58): config `mix.trimDb` holds decibels by a sound's id
  (`bed.room_tone` -6, `bed.fan_motor` -3, `bed.neon` -3, `bed.street` -3, `bed.radio_static` -6,
  `fan.tick` -3). `trimDbOf` and `trimGainOf` of `levels.ts` read it. `system.ts` (the beds, the
  static, the neon's level by the lamp) and `sounding` of `log.ts` (the fan's tick, and any id the
  config names) write the trim into the row's `gain`. The page's player and the offline mixer both
  play a row at its gain, so both play the same number with no line of their own
  (tests/livesound.trim.test.ts). The neon still rises with the lamp off, from its trimmed level.
- Music is never in the first load: the list marks it `firstLoad: false`, and the loader starts no
  such item while any of the button's share is still to come.

## What the piece and the level follow

`sounding` turns a speed into a force (`TUNING.speedAtFullForce`), or takes the force given. The
level moves evenly in decibels from `TUNING.softestGain` at force 0 to 1 at force 1, with a seeded
spread of `TUNING.levelSpreadDb` (stream `sound.level.<id>`). The piece is drawn near the force's
place among the pieces ranked soft to hard (stream `sound.piece.<id>`), and never the piece that id
played last. The rank of a shipped sound is by the shipped list's `peakDb` and by nothing
else, read from `ranked.json` by `plannedBook` (M52, step 1): the same on the page and in a take,
from tick 0. A sound that does not ship yet keeps the planner's count in the order of the cut. A
piece's `lufs` sets its level and never its rank.

## The cards dealt (the manager's call M49; decisions B170 and B174)

Every card dealt, at the deal and at the draw, sounds once, at the place where it comes to rest
(`deal.ts`). The table writes one row a card into `world.things.happened` (`what: "dealt"`, with
`at`, `seat`, `slot`, `leaveTick`, `restTick`, `draw`). The row lives one tick. The sound system
steps on every tick, after the things (`SYSTEM_ORDER`), and calls `takeDealt` on each step, so the
row is read on the tick it is written. A row left in the list for a second tick is still one card.

- The force: by the length of the card's flight (the manager's call M52, step 2). The map is the
  config's group `mix.dealForce`, four starting numbers: `shortForce` (0.45) for a flight of
  `shortFlightSeconds` (0.5 s) or under, `longForce` (0.55) for one of `longFlightSeconds` (0.7 s)
  or over, even between (`forceOfFlight`). With the group absent, or one that cannot be read, every
  card has plain force (`TUNING.plainForce`, 0.5), to the digit as before step 2; a test holds that.
  The force sets the level. It aims the draw too, and these numbers move no draw: the aim is
  `round(force x 4)` and stays 2 from force 0.375 up to 0.625 (STATED by the arithmetic; the count
  of changed pieces is MEASURED by `sound:drawdiff`). The row's `speed` is 0 and is never read as a
  force. `npm run sound:dealtable` logs the map's ends and the force of each flight in `DEALT.md`.
- The piece: drawn by `pieceOfForce` at the card's force from the stream `sound.piece.cards.deal`, as any
  sound of today. "Never the one before" is
  the piece of the card that RESTS before this one. The log is in the order the pieces start, and
  two cards can change places there, because the marks of the pieces differ.
- The start: the rest tick less the piece's mark in whole ticks. THE MARK is the piece's loudest
  sample, MEASURED once on the cut itself (RULE A, at the head of `deal.ts`; `TUNING.dealMarkSeconds`;
  `npm run sound:dealmark`, `-- --check`), and a test holds each shipped set's own loudest sample
  within one tick of it (the last sample within 20 dB of the top is beside it and used by nothing). A tick is 16.7 ms, so the mark is within 8.3 ms of the
  rest. What an ear takes as the card's stop is UNKNOWN.
- The fit: a piece that would start before the card leaves the hand is not in the draw. Where no
  piece is shut out, the draw is today's own: the same stream, one read, the same piece.
- No piece left (every piece of the draw shut out, or the only one that fits played last): the card
  takes today's draw with nothing shut out and starts on its leaving tick; its mark then falls
  after the rest. Such cards are counted (`dealCounts(world).noneLeft`).
- The tail: a piece rings on after the rest. Nothing cuts it.
- The deal as a whole has no sound of its own: `soundOfHappening` gives none for `deal_started` or
  `deal_done`. One sound a card.
- KNOWN LIMIT: a planned card waits for its start tick in a list kept by the log
  (as the lines' ends are), not in the world. A world that is copied or read back in the middle of
  a deal loses the cards then in the air: they make no sound. Nothing else breaks.
- UNKNOWN: whether the player's hand can catch a card before it rests. The row is then written and
  no `landed` follows; the sound still plays at the planned tick.

The proof is a table by a tool: `npm run sound:dealtable -- --preset hand.whole --seed 2` (about
40 s). It runs the game in node, reads the `dealt` rows on every tick and the rows of `cards.deal`
from the log, and writes `out/work/sound/dealtable.<preset>.s<seed>.md`: every card with its seat,
slot, leaving tick, rest tick, piece, start tick, the mark's distance from the rest in ms and the
place it sounds, and the counts. It exits 1 when the cards and the sounds are not equal in number.

## How a night's lines are timed: the list read, or silent lengths (the manager's call M100)

The page reads the sound's list before a night (`src/main.ts`, `start`: `sound.prepareList()`, then
the word times), in live play and in a capture alike. So each line that has a voice file lasts its
file's length: 76 of 657 lines on Dec 2, 2026 (MEASURED). A night made in Node by `startNight` with
no list read gives every line its silent length. It is another night: seeds 2, 3 and 1987 end in
ticks 68,407 / 97,198 / 115,189 with the list read and in 67,059 / 96,524 / 113,921 with silent
lengths (street off, MEASURED on main 8f7245d7).

- THE RULE (the manager, Dec 2, 2026, 7:36 PM MT): "Every number of a night or a take, to me or to
  Brandon, says how its lines were timed: the list read, or silent lengths." What is said of the
  page is measured with the list read.
- THE ONE FUNCTION: `readTheList()` of `testing/listread.ts`. It reads `public/audio/manifest.json`
  from disk through `sound.prepareList()` (a stand-in in `globalThis.fetch` for that one address,
  put back as it was found), then hands the word times to the captions as `loadWordTimes` of
  `src/main.ts` does. It throws when the list is not read or times no line. Its answer carries
  `said`, one line to print. It cannot be undone in a process: the page's `sound` keeps its list.
  A night with silent lengths is made in a process that never called it; `silentLengths()` gives
  that night's line to print and throws if the list is read after all.
- THE TOOLS: every tool of this folder that makes its own night or take in Node reads the list by
  default and takes `--silent-lengths` for Node's old night. Its first printed line and its record
  say which. The records and the kept takes of the two ways have different names (`.silent` in the
  name for silent lengths).
- A take made by `npm run take` is made in the page: the list read.
- `tests/livesound.listread.test.ts` holds the function and the two nights of seed 2.
- MEASURED on seed 2 (Dec 2, 2026, 7:53 PM MT): with the list read, handing the word times to the
  captions or not moves no tick and no sound row (the same bytes of `world.sound.events`).

### Every tool of this folder: what it runs, and how its lines are timed today

Read by the ninth owner on Dec 2, 2026, in each tool's code. "The take's" means: the tool makes no
take, it reads one, and its first line says how that take's lines were timed (`testing/taketimed.mjs`:
a take of `npm run sound:nightguard` says it itself; a take of `npm run take` is the page's, the list
read, STATED).

| tool | what it runs | how its lines are timed today | committed numbers made that way |
|---|---|---|---|
| `nightguard.mjs` | makes a night in Node (`startNight`, night.first), or reads a take (`--take`); `--stand-up` ends it via `player.standUp()` on the last tick | the list read by default since c31e50e6; `--silent-lengths` for Node's old night; a take read: the take's; first line also states which ending (`no standUp` or `standUp on tick N`) | every night row in the tables of HAND-OVER.md and of this file before Call 191 was made BEFORE c31e50e6: silent lengths. Each such table has a line at its head. |
| `dealtable.mjs` | makes a take in Node (`startNight`, a preset) | the list read by default since Dec 2, 2026, 8:20 PM MT; `--silent-lengths` | `DEALT.md` and `dealt/*.json`: made again with the list read (before: silent lengths, tree cb4ce944). The sixth owner's table of the cards in HAND-OVER.md: silent lengths. |
| `takepeak.mjs` | reads a take, renders it (`--stand-up` calls `player.standUp()` on `endedAt`) | the take's | the rows review.hand seed 27 and hand.whole seed 1987 of this file's table and of the hand-overs: takes of `npm run take`, the list read (STATED) |
| `peakplaces.mjs` | reads a take, renders it | the take's | the seventh owner's table of places: the review hand a take of `npm run take` (the list read, STATED), the night of seed 2 a take of `sound:nightguard -- --take-only` of that day (silent lengths) |
| `nightend.mjs` | reads a kept night or a take and renders its last seconds twice: as the tools render it (nobody stands up) and as the page ends it (`player.standUp()` on the last tick, through `standUpAtTick` of `renderTake`) | the take's | the ninth owner's measure of the stand-up in HAND-OVER.md: seed 2 with the street on, a take of `sound:nightguard -- --keep-take` on the side branch (the list read); review.hand seed 27, a take of `npm run take` (the list read, STATED) |
| `fadeshape.mjs` | makes up a take of two rows (one sound played under a key, then the row that stops that key) and renders it twice, with the stop row and without it: step by step, the first against the second is what the fade did | no line of a man is in it: nothing is timed by the list or by silent lengths | the ninth owner's measure of one stopped key's fade in HAND-OVER.md: `radio.last_kiss_goodnight` stopped after 1 s, 10 s and 60 s, fade 3 ticks |
| `fadesall.mjs` | renders all five `ramp()` callers of `player.ts` at 1 ms steps on the real player (stopped key unplaced and placed, cut line steady tone and voice `A5.16`, table's turn under a voice down and up, `action: "set"` level and rate + one pass of `street.siren_pass`, master at Sit down first and second) | no night and no line timed by the list or by silent lengths (made-up ticks; `A5.16` plays from its file and is cut at 1.0 s) | the tenth owner's Call 193 before/after table in HAND-OVER.md (tree 3e75656c vs 20a8bdc3) |
| `drawdiff.mjs` | reads two takes, renders nothing | each take's | the eighth owner's tables of rows that differ: review.hand seed 27 the list read (STATED), the nights silent lengths |
| `mouthguard.mjs` | one line alone at a mouth, a made-up take of one row | neither: the one line plays its whole file, no night and no take of the game | M41's proofs (ii), points 6 and 7 |
| `guardtone.mjs` | a steady tone through the guard | neither | M41's proof (i) |
| `liveplaced.mjs` | one placed sound in a live context | neither | the times of the first placed sound |
| `offline.ts` | the page of measures: renders the take or the row it is handed | neither by itself | none |
| `peaks.mjs`, `room-measures.ts` | pure measures of samples | neither | none |
| `night.ts`, `fake-audio.ts` | made-up nights and a made-up audio for the tests | neither: a line lasts the ticks the test gives it | the tests' own numbers |
| `listcheck.mjs`, `played.mjs`, `ranked.mjs`, `dealmark.mjs` | read the list, the code or the files; no night | neither | `PLAYED.md`, `ranked.json`, the marks of `tuning.ts` |
| `listread.ts`, `taketimed.mjs` | the one function that reads the list in Node; the reader of a take's word | they are the rule | none |

Tests that make a night in Node with `startNight` and read no list (silent lengths): `tests/livesound.dealhand.test.ts`
(hand.whole, seed 2) and `tests/livesound.radiofirst.test.ts` (the first two ticks of a night, and 9,000
ticks of seed 1987, where it holds only the radio's rows' places). `tests/livesound.listread.test.ts`
makes both nights of seed 2.

WHAT MOVED IN `DEALT.md` WHEN THE TAKES WERE MADE AGAIN WITH THE LIST READ (MEASURED, Dec 2, 2026):
no count. hand.whole seed 2: 27 cards, 27 sounds, same piece as the one before 0 by rest and 5 by
the log, worst mark to rest 4.4 ms, values -3.4 (7), +3.8 (8), +4.4 (12), piece longer than the
flight 14, tail still running 4, shut-outs 0, no piece left 0: all as before. review.hand seed 27:
27, 27, 0 and 4, 4.4 ms, -3.4 (8), +3.8 (8), +4.4 (11), 12, 3, 0, 0: all as before. What moved is the
ticks of the cards and nothing else in a row: hand.whole seed 2: the 20 dealt cards stand on the same
ticks, the 7 drawn cards 46 ticks later (cards_swapped 5917, 6724, 6862 became 5963, 6770, 6908);
review.hand seed 27: the 20 dealt cards 8 ticks later, the 7 drawn cards 44 ticks later.

## The start (addendum 005)

`sound.prepare()` decodes the first set's probe; if that fails, the second set's, and loads the
second set; if both fail the answer is "cannot-decode". `sound.mustFail(start)` is true for that,
and for a site with no list or no probe once `SOUND_IS_SHIPPED` is true. When it is true:
`sound.sitDown()` answers false and does nothing, and `system.init` throws `NoSoundError` in every
mode but capture. `sound.statsLine()` names the set that was loaded, or why none was.

## Beside the room

The room (src/scenes/room) may write some rows itself: the fan's tick, the neon's level on a pull of
the chain, the radio's piece. Each is in the log once whoever writes it: where the tick already holds
the room's row, `system.ts` adds none; where the room writes none, `system.ts` writes it on the same
tick from the same place (tests/livesound.engine.test.ts, "beside the real room"). The beds and the
static of the radio's gap are always this folder's. A row the room writes itself (only a build with
no sound system asks it to) holds no trim of `mix.trimDb`.

## The room (the manager's call M36, addendum 010; decisions B73, B84)

One room for the live player and the mixer: `room.ts`, one pure function. `roomEars(seconds, rate)`
gives the room's answer to one sample of 1 as two arrays, one for each ear. The mixer imports the
same function through tsx. Nothing in it is random, and it imports nothing.

- The kind: noise in eight octave bands, 125 Hz to 16 kHz. Each band dies at its own speed, the
  highs first (`ROOM_SHAPE`). Each ear has its own fixed seed, so the two ears are unlike.
- The level: ONE gain inside the function. The answer to the test click (1000 Hz, 5 ms, -6 dB)
  stands `mix.roomTailBelowDryDb` (18 dB) under the click's own samples, within
  `mix.roomTailToleranceDb`. No send sets a level: every gain on the way is 1.
- The live player hands the two ears to the browser's convolver with the browser's own scaling off
  (`normalize = false`).
- The feed is taken BEFORE the place (B81 is reversed). A sound runs to the room after its own gain
  and its speaker's band, before its panner. So the tail is the same wherever the sound is.
- The voices, the plain sounds and the radio are sent. The beds stay dry.
- Under a voice (M35) the feed of the table's sounds goes down with them and comes back.

Held by tests, in plain numbers:

- tests/livesound.room.test.ts: M36's five points (a starts at once, b dense, c two unlike ears,
  d the highs die first, e the level), a check of each check, and the samples' hash at 48,000 and
  44,100 samples a second.
- tests/livesound.roomfeed.test.ts: the send's level and the feed before the place on the live
  player. Two tests there compare with the mixer's `mixerRoomOf`. They are SKIPPED BY NAME until
  tools/mix.mjs exports it. A skip is not a pass.
- MEASURED on the browser's graph, 2 December 2026: the click's tail -18.00 dB against the click;
  the tail's left -6.15 dB and right -6.29 dB at every place tried.

What the room sounds like is UNKNOWN. Nobody in the build can hear.

## The guard at the master (decision B74; the manager's call M41, point 4)

The guard is two things in a row: THE LIMITER, then THE FIXED CURVE. The graph is
master -> limiter -> curve -> output. The limiter is below. First the curve, which is as it was.

Between the limiter and the output stands one fixed curve (a WaveShaper). Up to
`mix.truePeakMaxDb` a sample leaves as it came. Over it, the sample is bent towards
`TUNING.guardCeilingDb` and never reaches it. So a sum of many sounds cannot clip in the browser.
The curve is `guardOut` and `guardCurve` of `player.ts`. It reads samples brought down by
`TUNING.guardReachDb`, so a sum up to that far over full scale is still bent. `guardOversample`
"4x" makes the browser run the curve between samples too; its filters delay the whole mix by 173
frames at 48000 Hz (3.6 ms, MEASURED). `createPlayer({ guard: false })` leaves the whole guard out,
`guard: "curve"` leaves the limiter out, `guard: "limiter"` leaves the curve out: all three are for
measures only. The page has both.

THE LIMITER (`limiter.ts`, M41 point 4). B74's sentence "the guard never works on a voice that sounds
alone" is WITHDRAWN: A6.34 alone at Vince's mouth is over `mix.truePeakMaxDb` (MEASURED, below). In
its stead: WHEN THE GUARD WORKS IT DOES NOT BEND THE WAVE. The limiter turns the whole sum down for a
moment, by one gain for both ears, so the fixed curve behind it is left with nothing to bend.

- How it is built. For every frame it asks what gain would hold the louder of the two ears at
  `mix.truePeakMaxDb`. It looks `TUNING.limiterLookSeconds` ahead (5 ms): the sound is delayed by
  that long, and the gain starts down that long before the loud sample leaves. The way down is a
  smooth slope of that same length (the lowest of the frames ahead, then two running means), so the
  attack is as long as the look-ahead. The way back up has the time constant
  `TUNING.limiterReleaseSeconds` (100 ms) and aims a hair over 1 (`limiterLandOver`), so it lands on
  exactly 1 and stays there. The last step is a plain hold at the threshold, for the last bit of a
  float: no sample leaves over `mix.truePeakMaxDb`.
- ITS CEILING (the lead's B8041 (2)(b), Dec 15, 2026): the limiter holds by sample, and what lies
  between samples stands higher, so it holds `TUNING.limiterUnderDb` (0.35 dB) UNDER
  `mix.truePeakMaxDb`: at -1.35 dB (`limiterCeilingDb` of `tuning.ts`). Wherever this section says
  the limiter holds at, or leaves alone under, `mix.truePeakMaxDb`, read that ceiling since then.
  MEASURED on the review hand of seed 27 through the page (`npm run sound:takepeak`): true peak
  -0.770 dB before, -1.054 dB after; the page 0.089 LUFS quieter over that take. The fixed curve
  still starts at `mix.truePeakMaxDb`; where the limiter cannot load, the curve alone is as it was.
- One gain for both ears: the two ears are turned by the same number in every frame, so a sound
  does not move to one side while it is held.
- Under `mix.truePeakMaxDb` nothing changes. MEASURED on the browser's graph: a 1 kHz tone at -20 dB
  and one at -1.01 dB, 0 samples of 192,000 differ from the same render without the limiter, 240
  frames later (tests/livesound.browser.test.ts).
- It runs as a small program on the sound's thread (an AudioWorklet), made from the same function
  the tests run in node. MEASURED: the browser's samples are those of `limiterCore` in node, bit for
  bit (57,600 frames of a tone 6 dB over that starts and stops).
- THE DELAY, MEASURED on a click on the browser's graph: the limiter 240 frames (5.000 ms), the
  fixed curve 173 frames (3.604 ms), the page's guard 413 frames at 48000 Hz (8.604 ms). One tick is
  16.67 ms, so it is inside one tick. A mouth leads its sound by 62 ms (B63); the delay is taken in
  by that lead. Nothing was moved for it.
- WHERE IT CANNOT LOAD (a browser with no `audioWorklet`, or a program that does not load or that
  fails on the sound's thread): the graph is master -> curve -> output, as before M41, and
  `sound.statsLine()` says `limiter NOT on (why): the fixed curve alone`. Where it is in, the line
  says `limiter on, the fixed curve behind it`. `player.stats()` gives `limiter` ("on", "loading",
  "late", "off") and `limiterWhy`. These words are in the stats line only. Nothing is said on the page.
- It is joined only while the master is shut. If it loads after "Sit down" (state "late") it is not
  put in under a sound, because its delay would be a step in that sound; it is put in at the next
  "Sit down". It loads when the page loads, so this is only a press in the first moments.
- The guard's count (M37) reads the master itself: BEFORE the limiter, as M41 point 5 asks. It
  counts what comes over `mix.truePeakMaxDb`, as before.
- PROOF (i), MEASURED (`npm run sound:guardtone`, and held by tests/livesound.browser.test.ts): tones
  driven 3.4 dB over `mix.truePeakMaxDb`. All harmonics together, against the tone: the fixed curve
  alone 110 Hz -17.0 dB, 1 kHz -17.0 dB; the limiter alone 110 Hz -138.2 dB, 1 kHz -149.1 dB; the
  page's guard 110 Hz -137.3 dB, 1 kHz -136.3 dB. All that is not the tone (harmonics or not): the
  limiter alone 110 Hz -102.9 dB, 1 kHz nothing; the page's guard 110 Hz -102.9 dB, 1 kHz -126.7 dB.
  The need was at or under -37.0 dB.
- PROOF (ii), MEASURED (`npm run sound:mouthguard`; out/work/sound/mouthguard/proof2.md, .json,
  .path.csv, .plot.svg, .plot.png): A6.34 alone at Vince's mouth, the head at the seat facing Sal,
  the room on. Highest sample into the limiter +2.36 dB, out of it -1.0000 dB. One stretch: the gain
  is under 1 for 424.8 ms, 177 samples over -1.0 dB in it. Deepest -3.362 dB. Back at exactly 1,
  282.8 ms after the last sample over; within 1 dB of 1, 134 ms after the deepest; within 0.1 dB,
  305 ms after it. Largest step between two samples 1.395e-3 (0.0132 dB). While the voice's own
  peaks come (about every 5 to 20 ms) the gain comes up between them and goes down again, by 0.37 dB
  at the most in this line. Whether that can be heard is UNKNOWN.
- PROOF (iii), MEASURED (`npm run sound:nightguard -- --seeds 2,3,1987 --page`, and the same with
  `--take` for the two takes; the records are out/work/sound/nightguard.*.json). Each take is
  rendered once more with the limiter alone, and that ONE render keeps both what goes into the
  limiter and what leaves it (see "Two renders" below for why). "Where it does not work" is every
  frame whose gain is exactly 1.

  | take | samples over -1.0 dB before / after the limiter | highest sample before / after, dB | frames it works in, of all | stretches, with no voice | deepest, dB | longest time back, ms | largest step, dB | frames that differ where it does not work | frames that differ from `limiter.ts` |
  |---|---|---|---|---|---|---|---|---|---|
  | night.first seed 2 | 1072 / 0 | +2.670 / -1.0000 | 271,944 of 53,825,600 | 23, 0 | -3.670 | 311.2 | 0.0147 | 0 | 0 |
  | night.first seed 3 | 1120 / 0 | +2.377 / -1.0000 | 309,566 of 77,312,800 | 27, 0 | -3.377 | 300.3 | 0.0159 | 0 | 0 |
  | night.first seed 1987 | 1422 / 0 | +2.492 / -1.0000 | 322,131 of 91,708,800 | 25, 0 | -3.492 | 307.7 | 0.0165 | 0 | 0 |
  | review.hand seed 27 | 774 / 0 | +1.866 / -1.0000 | 204,893 of 7,728,000 | 14, 0 | -2.866 | 312.7 | 0.0139 | 0 | 0 |
  | hand.whole seed 1987 | 0 / 0 | -3.439 / -3.4394 | 0 of 5,520,000 | 0, 0 | 0 | 0 | 0 | 0 | 0 |

  A voice sounds in every stretch. No deepest change is over 5 dB.
- THE SAME ON THE TREE WITH JOIN 28 IN IT (main 3b25ed4c merged, 9:10 to 9:35 AM MT), MEASURED.
  The table above was made before that merge. Proofs (i) and (ii) give the same numbers. Proof
  (iii) there:

  | take | samples over -1.0 dB before / after the limiter | highest sample before, dB | stretches, with no voice | deepest, dB | longest time back, ms | largest step, dB | frames that differ where it does not work | the count (M37): holds, samples, time, deepest |
  |---|---|---|---|---|---|---|---|---|
  | night.first seed 2 | 1071 / 0 | +2.666 | 23, 0 | -3.666 | 310.7 | 0.0147 | 0 | 27, 1044, 722 ms, -3.466 dB |
  | night.first seed 3 | 1118 / 0 | +2.342 | 27, 0 | -3.342 | 300.0 | 0.0162 | 0 | 29, 1070, 881 ms, -3.142 dB |
  | night.first seed 1987 | 1418 / 0 | +2.488 | 25, 0 | -3.488 | 308.1 | 0.0168 | 0 | 29, 1396, 971 ms, -3.288 dB |
  | review.hand seed 27 | 778 / 0 | +1.857 | 14, 0 | -2.857 | 312.2 | 0.0139 | 0 | 19, 748, 509 ms, -2.657 dB |
  | hand.whole seed 1987 | 0 / 0 | -3.462 | 0, 0 | 0 | 0 | 0 | 0 | 0 |

  A few samples (1 to 7 per take) are over -1.0 dB behind the curve, by 0.0000015 dB at the most,
  0.9 dB under the page's -0.1 dB. That count is printed and recorded only, is held by no test, and
  moves from run to run, because two renders of one take differ by up to 0.00000012 in most frames
  (cause UNKNOWN). Two readings of the same nights, seeds 2, 3 and 1987: this owner's on 7f21f1f8:
  6, 4, 4, and 1 for the review hand; the lead's on 1a4ac866: 3, 4, 7, the review hand not counted
  by the lead yet. The
  review hand's loudness there: no guard -20.81 LUFS; the fixed curve alone -20.82 LUFS, true peak
  -0.62 dB; the limiter and the curve -21.08 LUFS, true peak -0.87 dB. The small moves against the
  table above came with join 28. STATED, not measured apart: its list plays `bed.room_tone` 3.2 dB
  lower (M42).
- BEHIND THE FIXED CURVE, MEASURED (the same takes with the page's guard, `--page`): the curve's own
  4x filters move a sample by a hair. review.hand: 3 samples over -1.0 dB, the highest at
  -0.9999985 dB. night.first seed 2: 1 sample, -0.9999974 dB. Seed 3: 3 samples, -0.9999997 dB.
  Seed 1987: 6 samples, -0.9999980 dB. That is over by 0.000003 dB at the most, and 0.9 dB under
  the page's own limit of -0.1 dB, which they never meet. After the limiter itself: none. True peak (between samples) of review.hand with the
  page's guard: -0.87 dB (`npm run sound:takepeak`); with the fixed curve alone it was -0.63 dB.
- TWO RENDERS OF ONE TAKE ARE NOT THE SAME SAMPLES in the build's headless browser. MEASURED, with
  no guard at all: 51% to 72% of the frames differ, over five takes, by 1.19e-7 at the most (one step of a 32-bit
  float; -138.5 dB of full scale). It was so before the limiter. The cause is UNKNOWN. So no measure
  here sets two renders of a take against each other bit for bit: `renderTake(..., { tap: true })`
  keeps the master's own sound on two more channels of the same render. The limiter itself gives
  the same samples for the same input, bit for bit, in node and in the browser. A lone tone with no
  place and no room did come out the same in two renders every time it was tried (12 of 12): two
  tests of tests/livesound.browser.test.ts rest on that ("M41: under mix.truePeakMaxDb nothing
  changes" and "M41: the limiter on the browser's graph gives the samples of src/sound/limiter.ts").
- THE PAGE'S LOUDNESS OVER review.hand, seed 27 (`npm run sound:takepeak -- --take
  out/work/takes/review.hand.s27.take.json [--guard curve|--no-guard]`), MEASURED: no guard
  -20.94 LUFS; the fixed curve alone -20.96 LUFS; the limiter and the curve -21.24 LUFS.
- WHAT THE LIMITER TAKES FROM A LOUD LINE, MEASURED: it turns the whole loud stretch down, where the
  curve only bends the tops. A6.34 alone at Vince's mouth (3.37 s): no guard -15.39 LUFS; the fixed
  curve alone -15.63 LUFS (0.24 under); the limiter and the curve -17.52 LUFS (2.13 under). Whether
  either can be heard is UNKNOWN. The three clips at one loudness are in
  out/work/sound/mouthguard/ (point 7).
- POINT 6 (M41), MEASURED, no level moved (`npm run sound:mouthguard`;
  out/work/sound/mouthguard/point6.md and .json). Read first: the engine does not bound a headset
  player's head at all (src/core/headset.ts, `readHeadsetFrame` and `intoRoom`: no clamp), and with
  the mouse or a script the head never leaves [0, 1.2, 0.9] (src/hands/sources/mouse.ts, line 117).
  Neither the config nor the kit says how far a seated head leans. The leans tried are 0, 0.15,
  0.30, 0.45 and 0.60 m towards the mouth, level; 0.30 m is this folder's own stand-in and 0.60 m is
  `seat.reachM`, the hand's reach, as the outer bound (decision B128). THE LEAN CHANGES NOTHING: a
  voice keeps its level wherever the head is (`fallsWithDistance` of levels.ts; the panner's
  `rolloffFactor` is 0 for a voice), so every lean gives the same samples' height as no lean. Only
  the turn moves it. The room on:

  | line, mouth | head | highest sample, left / right, dB | deepest change by the limiter, dB | by the fixed curve alone (M37's count), dB |
  |---|---|---|---|---|
  | A6.34, Vince | at the seat, facing Sal | +2.36 / -2.75 | -3.36 | -3.16 |
  | A6.34, Vince | Vince square to the left ear (turned 45 degrees right), any lean to 0.60 m | +2.65 / -2.92 | -3.65 | -3.45 |
  | A6.34, Vince | the worst turn of 24, every 15 degrees: 30 degrees right | +2.79 | -3.79 | -3.59 |
  | A5.16, Donnie | at the seat, facing Sal | -0.94 / +1.53 | -2.53 | -2.33 |
  | A5.16, Donnie | Donnie square to the right ear (turned 45 degrees left), any lean to 0.60 m | -1.71 / +1.48 | -2.48 | -2.28 |
  | A5.16, Donnie | the worst turn of 24: 120 degrees right | +2.13 | -3.13 | -2.93 |

  The room off: A6.34 at the seat +2.26 / -2.97 dB, square +2.57 / -3.16 dB; A5.16 at the seat
  -1.14 / +1.72 dB, square -2.03 / +1.65 dB. The owner before measured A6.34 at +1.61 / -2.88 dB with
  the room off; why this render gives +2.26 / -2.97 dB is UNKNOWN. Ruled out: the list's numbers of
  A6.34 and A5.16 (the same at cd749c6 and now), the voice files' bytes (no file under
  public/audio/*/voice moved), src/sound/places.ts and the seat's numbers in the config (not
  moved), the head (both [0, 1.2, 0.9] facing -z), and a turn of the head (no turn of the 24 gives
  +1.61 / -2.88). Not ruled out: how the older number was measured; its command is not written
  down.
- Under about 100 Hz the gain follows the wave itself more and adds more: a steady 55 Hz tone 3.4 dB
  over, harmonics together -54.1 dB; 40 Hz, -45.6 dB (MEASURED in node). That is the price of a
  5 ms look-ahead. Whether it can be heard is UNKNOWN.

WHOSE LIMIT IS WHOSE (the manager's call M41, point 3). `mix.truePeakMaxDb` (-1.0 dB) is the rule
for a take and for a finished video (the mixer's hold), and it is the level over which the guard
starts to work. The page's own limit is the guard's: true peak at or under -0.1 dB (B74). So a true
peak of -0.63 dB on the page with the guard on is no fault, and nothing is relaxed.

THE MASTER'S NUMBER (M41, point 2): the master opens to `mix.pageMasterDb`, 0 dB today. It is the
one number by which everything the page plays can be tried lower at Review stop 2. The guard's count
reads after it.

The guard counts its own work (M37): `player.stats()` gives `guardHolds`, `guardHeldSeconds`,
`guardDeepestDb`, `guardUnseenSeconds` and `guardWatched`. The count is read off the graph before the
guard, in every tick. A test holds it equal to a count made by hand on the samples.

WHAT "NOT SEEN" COVERS (`guardUnseenSeconds`; written Dec 5, 2026). The frames between two readings
that neither reached: more than `TUNING.guardWatchFrames` (4096 frames, 85 ms) came between them. A
reading is taken at every drawn frame while the player runs and, since Dec 5, once more when
`player.stats()` is asked, so the stats speak for every frame up to the moment they are asked for.
While the player does not run (before "Sit down", after `standUp()`) nothing is read and nothing is
added. Before Dec 5 the stats took no reading of their own: sound after the last drawn frame was in
neither number.

THE LAST SECOND OF A RENDER OF THE TOOLS (found and mended Dec 5, 2026, MEASURED). `renderTake` of
`testing/offline.ts` renders `tailSeconds` (1 s) on after the take's last tick, and no tick comes
there. The count read no frame of that second and said "0.000 s not seen". The case that showed it:
the held line D1.r01 (1.26 s, a take of 136 ticks = 108,800 frames, a render of 156,800), `glass.tip`,
`ball.wall` and `beer.crate` piece 1 started in tick 20: three frames over `mix.truePeakMaxDb` at
frames 153,710 to 153,712 (the highest sample -0.7295 dB), in that second. The player's count: 1
hold, 0.02 ms, deepest -0.006 dB. By hand over the whole render: 2 holds, 0.08 ms, deepest -0.122 dB.
The samples before the guard were the same in the two renders to one step of a 32-bit float
(5.96e-8 at the most), with the same four frames over the line in both. With the stats' own reading
alone the player said 2 holds and 0.915 s not seen. Now `renderTake` asks for the stats at every
tick's time of the tail and once when the render is whole: 2 holds, 0.08 ms, -0.122 dB, 0 s not
seen, the hand's numbers. Nothing that sounds is changed by it. NOT RUN AGAIN: `nightguard.mjs`,
`takepeak.mjs` and `peakplaces.mjs` print this count; every count of theirs in this file and in
HAND-OVER.md was made before, without the take's last second. Whether a number of theirs moves is
UNKNOWN.

THE GUARD'S TABLE OVER A NIGHT (decision B83). `npm run sound:nightguard -- --seeds 2,3,1987` runs a
night in node with the made-up player, sends its sound rows through the live player on the browser's
graph with the guard OFF, and counts every frame with a sample over `mix.truePeakMaxDb`. A whole
night fits one render. `--take FILE` reads one take of `npm run take` instead. The records go to
out/work/sound/.

MEASURED, 2 December 2026, the room on, the guard off:

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| take | ticks | highest sample, left / right | samples over -1.0 dB | holds | time over | deepest change |
|---|---|---|---|---|---|---|
| night.first seed 2 | 67222 | +2.60 / +1.61 dB | 1040 | 27 | 737 ms | -3.40 dB |
| night.first seed 3 | 96581 | +2.35 / +1.61 dB | 1061 | 29 | 833 ms | -3.15 dB |
| night.first seed 1987 | 114576 | +2.49 / +1.72 dB | 1399 | 29 | 980 ms | -3.29 dB |
| review.hand seed 27 | 9600 | +1.94 / +1.30 dB | 732 | 19 | 509 ms | -2.74 dB |
| hand.whole seed 1987 | 6840 | -3.63 / -3.44 dB | 0 | 0 | 0 | none |

- THE SAME TAKES MEASURED AGAIN at 8:25 to 8:45 AM MT for M41 (the records of out/work/sound/) give
  numbers a little off this table: seed 2 +2.67 dB, 1045 samples, 736 ms, -3.47 dB; seed 3 +2.38 dB,
  1071 samples, 881 ms, -3.18 dB; seed 1987 the same as here but 971 ms; review.hand +1.87 dB, 745
  samples, -2.67 dB. The holds are the same 27, 29, 29 and 19. WHY, MEASURED at 8:58 AM MT: one
  take (review.hand seed 27) through `sound:nightguard --take` on the tree of cd749c6, where this
  table was written, gives the table's numbers (+1.941 dB, 732 samples, -2.741 dB); on the tree of
  0751a6e it gives today's (+1.866 dB, 745 samples, -2.666 dB). So the move is in what
  `agent/sound-m39` holds and cd749c6 does not: M39's level rule (d96f0a7) and the list with
  `lufsAfterBand`. It is not the limiter's commits. UNKNOWN: which of the two, and by how much each.
- THE COUNT IS NOT ZERO IN PLAIN PLAY. It was sent to the lead at 7:34 AM MT (M37). No level was
  moved. The ruling is the lead's and the manager's.
- A voice sounds in every hold. 58 of the 85 holds of the three nights have no one-shot.
- THE CAUSE, MEASURED: the voice rule (B50) holds a line's own peak under -1.0 dB before the line is
  placed. The place lifts the ear nearer to a man at the side. A6.34 (Vince; its own peak after the
  gain -1.5 dB) played alone at Vince's mouth, the room off: left +1.61 dB, right -2.88 dB.
  A5.16 alone at Donnie's mouth: right +1.48 dB.
- WITH THE GUARD ON (`npm run sound:takepeak`, review.hand seed 27): true peak -0.63 dB. That is
  over `mix.truePeakMaxDb` by 0.37 dB and under the page's own limit of -0.1 dB (M41, above).
- WHAT THE FIXED CURVE ADDS TO A STEADY TONE, MEASURED (`npm run sound:guardtone`, 8:05 AM MT): a
  tone with its peak at +2.4 dB (3.4 dB over `mix.truePeakMaxDb`), no place, no room, the guard on.
  110 Hz: third harmonic -17.3 dB against the tone, fifth -32.9, seventh -33.6, ninth -43.7, all
  harmonics together -17.0 dB; highest sample -0.80 dB. 1000 Hz: third -17.2 dB, fifth -32.9,
  seventh -33.6, ninth -43.7, all together -17.0 dB; highest sample -0.79 dB. The even ones are
  under -160 dB. With the guard off every harmonic is under -150 dB. This is the number M41's
  limiter has to beat by 20 dB (its proof (i)).
- M41 (7:49 AM MT): zero is no longer expected in plain play. The count is kept as it is. No voice
  is turned down for its place (B50 stands). A limiter goes in front of the curve: it is built
  (above).
- Lines not on the list are silent in these renders (148, 172 and 212 ids in the three nights).

## Under a voice (the manager's call M35)

While a line sounds, ordinary effects drop by `mix.voiceOverRestMinDb` (10 dB) over
`TUNING.duckSeconds` (80 ms), then return the same way. The extinguisher tail (`ext.end`) drops
another 8 dB. These are gain changes, not a guaranteed voice-to-background level.
"A line sounds": from the frame in which its
row is begun, to the first frame at or after the end of its decoded file, or its `stop` row. Which
rows are turned is one rule for both players: `turnedDownUnderVoice` of `levels.ts` (a plain sound;
not a bed, not the radio, not `bed.radio_static`, not `tape.hiss`).

## What is kept decoded

A decoded sound is many times the size of its file. Music is fetched a piece at a time, a little
before the radio comes to it, and let go when it has ended. Decoded lines are kept inside
`TUNING.decodedLinesMb`: past that a line is kept as it came (`fileState` "fetched") and decoded when
the talk comes to it (`world.talk.coming`, or the row itself); a played line is let go first. A line
held for decoding starts at its own first sample if still eligible, not partway through the words.
`loader.lineReady` is true for a fetched line; `sound.lineReady` combines `loader.lineReady`
with any registered face-file gate and is read once by the talk at a row's start (stamping `notLoaded`
on `world.talk.started`, which `src/sound/system.ts` marks `silent: true` on the play row so the
player passes it over via `skip(row)` without re-asking); `isLineLoaded` is true only for a decoded
voice file.

## A row that could not play

An eligible unkeyed one-shot can wait for an on-demand decode. If its wait exceeds
`TUNING.lateSeconds` (0.25 seconds of game time), the [player](player.ts) counts it as late
instead of playing it. Skipped rows and late rows have separate records, each limited to
`TUNING.skippedKept`. Held loops and music seek to the current point in the night, unlike speech.

## The list's timing of a line

`readManifest` keeps a line's `timing` as the list carries it: `{ passed, state, by, sound: { from,
to } | null, firstWordAfterSound, words: [{ w, start, end }] }`, seconds from the top of the file.
Read it with `lineTimingFrom(manifest)(lineId)` or `sound.lineTiming(lineId)`. Nothing is worked
out here and `passed` is handed on as it is.

## The table of head shapes (decision B81's hang; the cover)

A placed sound runs through a panner of the head's kind (`panningModel = "HRTF"`). The browser loads
its table of head shapes the first time such a panner is made.

- THE COVER: `createPlayer` makes one such panner when the sound is prepared at load and keeps it
  (`tableAtLoad`, on by default; `tableFirst`). It is joined to nothing. So the table is asked for
  before "Sit down", not at the first placed sound. tests/livesound.places.test.ts holds that.
- MEASURED in the build's headless Chromium, 2 December 2026 (`npm run sound:liveplaced`): the first
  placed sound after the press was silent for 0.0 ms in 13 of 13 runs before the cover, and in 6 of 6
  runs in each of four cases (with and without the panner at load; alone and beside six busy loops).
  So in this browser the cover changed no measured number. It stands by the manager's word.
- UNKNOWN: the headset's browser, Safari, Firefox. None was run. UNKNOWN: the game's whole page;
  only the sound's own page of `src/sound/testing/` was measured.
- THE HANG OF B81'S TEST: an offline render that is started while the table still loads may never
  end. MEASURED: 2 of 12 renders hung beside six busy loops; 0 of 19 after `loadPlaces` had proved
  one placed render first. Every measure and test here calls `soundOffline.loadPlaces` first.
  Five whole `npx vitest run` in a row on one unchanged tree then passed with no hang (99 files
  passed, 1 skipped; 1216 tests passed, 10 skipped; 314 to 337 s; one browser started each time).

## The page's column, place by place (the manager's call M40)

M40: the mixer follows the page. The page's level at the ears from each fixed place is measured in
tests/livesound.browser.test.ts ("M40 (b)") and held within 0.05 dB.

How measured: the head at rest in the seat, at [0, 1.2, 0.9], facing the table. Dry (the room's
return shut). A 1000 Hz tone of 1 s with a level-rule gain of 0 dB. Each ear's mean level less the
tone's own; "both" is the two ears' energies together.

| place | the sound used | left | right | both |
|---|---|---|---|---|
| Sal's mouth | a line | -1.46 | -1.46 | +1.55 |
| Donnie's mouth | a line | -6.04 | +0.50 | +1.37 |
| Vince's mouth | a line | +0.50 | -6.04 | +1.37 |
| the radio's shelf | a song through its band | -0.08 | -4.08 | +1.37 |
| the tape (at the radio's shelf) | tape.donnie through its band, its 8 dB taken off | -0.88 | -4.88 | +0.58 |
| the fan | bed.fan_motor | -3.67 | -11.31 | -2.98 |
| the neon | bed.neon | -7.11 | -2.53 | -1.23 |
| the street | bed.street | -1.53 | -1.53 | +1.48 |
| the middle of the felt | a plain sound | -0.58 | -0.58 | +2.43 |

- A sound with no place leaves at its own level on each side: 0.00 / 0.00 / +3.01 dB (B90).
- The tape has no fixed place: it plays where the thing "boombox" is, and none is in a world yet.
- One tone at 1000 Hz. A real file's level at the ears over its whole spectrum is UNKNOWN here.

## Measures on the browser's own graph

Nobody in the build can hear. What the made-up graph of the tests cannot tell is measured on the
real one, rendered offline (OfflineAudioContext) in the build's headless browser:

- tests/livesound.browser.test.ts: how two channels become one before the radio's band; the room
  (M36 e: the click's tail against the click; M36 4: the feed before the place and before the fall
  with distance); B90 (a sound with no place); M40 (b) (the page's column); the guard (tones under
  and over the threshold, the made-up worst case from the list with the guard's own count, its delay).
- tests/livesound.levels.test.ts: the two players on one level (M31), in plain
  numbers. tests/livesound.duck.test.ts: the level of a plain sound under a line over time (M35).
- `npm run take -- --preset hand.whole`, then `npm run -s sound:takepeak`: the true peak of a take
  through the player's own graph against `mix.truePeakMaxDb`. `--base DIR` reads another tree's list
  and files; `--no-room` shuts the room; `--no-guard` leaves the guard out. The record goes to
  out/work/sound/.
- `npm run sound:nightguard -- [--seeds 1987,2,3] [--take FILE.take.json] [--no-room]`: the guard's
  table (above). About 2 to 6 minutes a night. `--limiter` renders the take once more through the
  limiter alone (proof (iii)); `--page` does that and once more through the page's guard. With
  `--page` a night takes 4 to 6 minutes; the three nights together took 13.9 minutes.
- `npm run sound:mouthguard`: about 20 seconds. Proof (ii), point 6 and the clips of point 7, to
  out/work/sound/mouthguard/.
- `npm run sound:guardtone`: about 17 seconds. Proof (i).
- `npm run sound:takepeak -- --guard curve`: the take through the fixed curve alone, as
  agent/sound-m39 has it. With no `--guard` the page's guard of this branch is on.
- `npm run sound:liveplaced -- --runs N [--loops N] [--no-table] [--load-to-press MS]`: in a live
  audio context, how long the first placed sound after the press is silent.

The numbers measured so far are in HAND-OVER.md.

## Levelled as heard (M39, addendum 011)

A piece that plays through a band is levelled by its loudness after that band. The list
(`public/audio/manifest.json`) carries that number as `lufsAfterBand`, next to `lufs`.

- `bandOf(row)` (`player.ts`) says which band a row plays through, or null. The four songs and
  `bed.radio_static` play through `TUNING.radioBandHz` (300 to 3400 Hz). `tape.donnie` plays through
  `TUNING.tapeBandHz` (90 to 9000 Hz). The graph and the level read this one answer.
- `gainDbOf(cls, piece, mix, through)` (`levels.ts`) reads `lufsAfterBand` when `through` names a band.
  A piece with `lufs` and no `lufsAfterBand` is an error that names the row and the band: a
  `SoundListError` with `code: "no-lufs-after-band"`, `row` (the id) and `band` ([low, high] in Hz). A piece with
  no loudness at all is the row with no level, as before (M31).
- The check at load: `checkBands(manifest, mix)` (`player.ts`) runs in `sound.prepare()` once the list
  is read. It throws that error before a night starts; `prepare()` rejects and the error goes to the
  log. The same error is thrown when such a row is started, should a list change after load.
- A plain sound is set by no loudness. A band changes nothing for it (`tape.hiss`).
- MEASURED from the list on 2 December 2026 (`tests/livesound.levels.test.ts`): the four songs after
  the band and the gain all stand at -37.00 LUFS, 0.00 dB apart. By the rule before M39 they stood
  6.76 dB apart. The mixer's `mixerGainOf` gives the same gain to each song, the tape and the static,
  within 0.01 dB, once the tape's one meant difference (`TUNING.tapeAboveRadioDb`) is taken off.
- These are numbers of the list and of arithmetic. Nobody in the build can hear.

## Fades (Call 193, M104 point 3)

`ramp(p, to, seconds, now)` in `player.ts` anchors the parameter at `now` with `p.setValueAtTime(p.value, now)` before `p.linearRampToValueAtTime(to, now + seconds)` (commit `c66436f6`). Before that mend, `cancelAndHoldAtTime(now)` alone added no event when no later event stood on the parameter, so Web Audio drew the ramp from the parameter's LAST earlier event (at the sound's or night's start) to `now + seconds` instead of from `now` to `now + seconds` — dropping a fade almost to its target in the first millisecond.

- `tests/livesound.fadestart.test.ts` holds the anchor (`setValueAtTime` at `now` before `linearRampToValueAtTime` at `now + seconds`) on the fake audio graph across all callers.
- MEASURED on the real player in Chromium's `OfflineAudioContext` at 1 ms steps (`node src/sound/testing/fadesall.mjs`, tree `3e75656c` before vs `20a8bdc3` after; no night, made-up ticks, no line timed from the list or silent lengths):
  - Stopped key (50 ms = 3 ticks, steady 1000 Hz tone, 10 s in): unplaced `50/50` steps within 1 dB (max err `0.168 dB`, vs `0/50` and `46.24 dB` before); placed at RADIO (`HRTF`) `45/50` within 1 dB (max err `0.433 dB` on ms 0..44; last 5 ms zero because `source.stop(now + 0.05)` ends the source before the panner's `5.81 ms` HRTF delay clears).
  - Cut line (`TUNING.lineCutFadeSeconds = 0.06 s`, written by `system.ts` as `cutFade = 4` ticks = `66.667 ms`): steady 1000 Hz tone `67/67` within 1 dB (max err `0.345 dB`, vs `0/67` and `43.93 dB` before); real voice `A5.16` cut at 1.0 s `65/67` within 1 dB (ms 65 `+1.139 dB`, ms 66 `-3.491 dB` from speech envelope variation in the final 1 ms bins).
  - Table's turn under a voice (`turnTable`, `duckSeconds = 0.08 s` = 80 ms, `-10 dB`): duck down `80/80` within 1 dB (max err `0.0000 dB`, vs `5/80` and `9.82 dB` before); duck up `80/80` within 1 dB (max err `0.0000 dB`, vs `14/80` and `9.40 dB` before).
  - Row setting level and rate (`action: "set"`, `fadeTicks: 18` = 300 ms, 10 s in): level (`1 -> 0.25`) `300/300` within 1 dB (max err `0.0000 dB`, vs `13/300` and `11.30 dB` before); rate (`1 -> 2`) `300/300` within 1% (max err `8.44 Hz` = `0.778%`, vs `0/300` and `969.36 Hz` before). One real pass of `street.siren_pass` (120 rows, `fadeTicks: 0` on every `set` row): `0.0000 dB` max diff across all 12,000 1-ms steps before vs after.
  - Master at Sit down (`player.resume()`, `bedFadeSeconds = 0.5 s` = 500 ms): first Sit down at `t = 0` `500/500` within 1 dB (max err `0.168 dB`, unchanged); second Sit down at `t = 5.0 s` after `standUp` at `t = 2.0 s` `500/500` within 1 dB (max err `0.168 dB`, vs `62/500` and `57.39 dB` before).
- Ending a night as the page ends it: `nightguard.mjs` and `takepeak.mjs` accept `--stand-up`, which calls `player.standUp()` on `endedAt` (`standUpAtTick` of `renderTake`). The first printed line and the JSON record state which ending was used. On `agent/sound-limiter` (seeds 2, 3, 1987, `--page`, THE LIST READ), every guard and limiter count with `--stand-up` is identical to the standard run; only `started` drops by 1–2 rows that fall in the 2-second tail after `endedAt`.
