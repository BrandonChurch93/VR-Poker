# src/sound

The sound of the game (kit/12-SOUND.md, section 8; kit/addenda/005, road A). Nobody in the build can
hear: nothing here says how anything sounds, only what is written, loaded, connected and started.

## The files

| File | What it holds |
|---|---|
| `index.ts` | What the rest of the build imports: `sound` (the page's own), `system`, `sounding`, `quiet`, `resound`, `radioAt`, `setPlaces`, `createSound` |
| `system.ts` | The system of the slot "sound": the rows that follow from the world alone (beds, fan, radio, lines, the game's happenings) |
| `log.ts` | `sounding(world, ctx, { id, speed or force, source or at })`: the one way a thing says it made a sound |
| `loader.ts` | The start of addendum 005, the order of kit/02, "is this line loaded", a missing file logged once |
| `player.ts` | Live playing on the browser's audio. Never made in a capture |
| `limiter.ts` | The limiter in front of the fixed curve (M41): `limiterCore`, one pure function, and `limiterSource`, the same function as the text the sound's thread loads |
| `levels.ts` | The one rule of levels (M31): the gain of a row from its class, the list's `lufs` and `peakDb`, and config `mix`. Pure. The mixer reads it too |
| `room.ts` | The one room of both players (M36): its two ears as one pure function, `roomEars`, with `roomClick`, `roomTailOverDryDb` and `roomFold`. The mixer reads it too |
| `manifest.ts` | The shape of `public/audio/manifest.json` and how it is read: pieces, `firstLoad`, a line's `timing` |
| `radio.ts` | The radio's order for this folder's tests and its fetch ahead. The game's order is the room's queue (B65) |
| `places.ts` | Where a named source is: the room's own places are read from src/scenes/room; `setPlaces` hands in others (a mouth) |
| `book.ts` | sound/sounds.json by id |
| `tuning.ts` | Every number the config does not hold yet, and `SOUND_IS_SHIPPED` |
| `audio-types.ts`, `testing/` | The few parts of the browser's audio the game uses, and a made-up one for tests |
| `testing/offline.ts` | A page of measures for the headless browser: the real player on the browser's own graph, rendered offline. Never part of the site |
| `testing/takepeak.mjs` | `npm run sound:takepeak`: a take through the player's own graph, its true peak against `mix.truePeakMaxDb` |
| `testing/nightguard.mjs` | `npm run sound:nightguard`: the guard's table over a whole night, the guard off; `--limiter` and `--page`: the same take through the limiter and through the page's guard (M41, proof (iii)) |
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
  `bed.radio_static`) runs under it and through the gaps.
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
| radio | `kind: "music"` | to `mix.voiceLufs - mix.radioBelowVoiceDb`; the tape in the boombox `TUNING.tapeAboveRadioDb` over that, in the live player only (see HAND-OVER.md) |
| sound | every other row, the eight other loops among them | as loud as its file |

- The numbers of a piece are the list's: `lufs` (the mixer's `levelLufs` of the shipped file; a
  two-channel file as the mean of its two channels, B64) and `peakDb`. A piece with no `lufs` plays
  at its file's level and is counted (`noLevel`, "played with no listed level" in the stats line).
- A row of a class with a level keeps it at any distance; only a plain sound falls with distance
  (B61). A row with no listed loudness falls as before.
- The mixer (`tools/mix.mjs`, `mixerGainOf`) reads `levels.ts` through tsx.
  tests/livesound.levels.test.ts fails when the two differ on a row by more than 1.5 dB.
- The live player ducks the table's sounds `mix.voiceOverRestMinDb` under a voice; the mixer does
  not. That is a known difference (HAND-OVER.md).

## The radio

- The game's order is the room's queue (`stepRadio` of src/scenes/room/room.ts, B65).
  `system.ts` follows `world.room.radio`. `radioAt` of `radio.ts` is only for this folder's made-up
  night and for the fetch `TUNING.musicAheadSeconds` ahead; its gap is the low end of the room's
  span (`radioGapSeconds()`), never a number of its own.
- A piece plays through one small speaker: one channel (the mean of the file's two, by the browser's
  "speakers" rule), then a high-pass and a low-pass at `TUNING.radioBandHz`, from the radio's place.
- `bed.radio_static` runs under the music and through the gaps.
- Music is never in the first load: the list marks it `firstLoad: false`, and the loader starts no
  such item while any of the button's share is still to come.

## What the piece and the level follow

`sounding` turns a speed into a force (`TUNING.speedAtFullForce`), or takes the force given. The
level moves evenly in decibels from `TUNING.softestGain` at force 0 to 1 at force 1, with a seeded
spread of `TUNING.levelSpreadDb` (stream `sound.level.<id>`). The piece is drawn near the force's
place among the pieces ranked soft to hard (stream `sound.piece.<id>`), and never the piece that id
played last. The rank is the list's order until the shipped list gives every piece a measured
`peakDb`; then it is by `peakDb` and by nothing else (`bookFromManifest`, `useBook`). A piece's `lufs`
sets its level and never its rank.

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
static under the radio are always this folder's.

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

THE GUARD'S TABLE OVER A NIGHT (decision B83). `npm run sound:nightguard -- --seeds 2,3,1987` runs a
night in node with the made-up player, sends its sound rows through the live player on the browser's
graph with the guard OFF, and counts every frame with a sample over `mix.truePeakMaxDb`. A whole
night fits one render. `--take FILE` reads one take of `npm run take` instead. The records go to
out/work/sound/.

MEASURED, 2 December 2026, the room on, the guard off:

| take | ticks | highest sample, left / right | samples over -1.0 dB | holds | time over | deepest change |
|---|---|---|---|---|---|---|
| night.first seed 2 | 67222 | +2.60 / +1.61 dB | 1040 | 27 | 737 ms | -3.40 dB |
| night.first seed 3 | 96581 | +2.35 / +1.61 dB | 1061 | 29 | 833 ms | -3.15 dB |
| night.first seed 1987 | 114576 | +2.49 / +1.72 dB | 1399 | 29 | 980 ms | -3.29 dB |
| review.hand seed 27 | 9600 | +1.94 / +1.30 dB | 732 | 19 | 509 ms | -2.74 dB |
| hand.whole seed 1987 | 6840 | -3.63 / -3.44 dB | 0 | 0 | 0 | none |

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

While a line sounds, the effects bus goes down by `mix.voiceOverRestMinDb` over
`TUNING.duckSeconds`, and comes back the same way. "A line sounds": from the frame in which its
row is begun, to the first frame at or after the end of its decoded file, or its `stop` row. Which
rows are turned is one rule for both players: `turnedDownUnderVoice` of `levels.ts` (a plain sound;
not a bed, not the radio, not `bed.radio_static`, not `tape.hiss`).

## What is kept decoded

A decoded sound is many times the size of its file. Music is fetched a piece at a time, a little
before the radio comes to it, and let go when it has ended. Decoded lines are kept inside
`TUNING.decodedLinesMb`: past that a line is kept as it came (`fileState` "fetched") and decoded when
the talk comes to it (`world.talk.coming`, or the row itself); a played line is let go first. A line
that is not decoded when its row comes is held and starts at the place in its file the night has
come to. `lineReady` is true for a fetched line; `isLineLoaded` is true only for a decoded one.

## A row that could not play

A one-shot whose file is not loaded on its tick is skipped and counted. The player keeps the first
`TUNING.skippedKept` of them (id, piece, tick, the state of the file) and the stats line names them.
A loop, a line or a piece of music waits for its file and starts at the place the night has come to.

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
  table (above). About 2 to 6 minutes a night.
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
