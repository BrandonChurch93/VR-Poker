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
| `manifest.ts` | The shape of `public/audio/manifest.json` and how it is read |
| `radio.ts` | The radio's seeded order, as a function of the seed and the tick |
| `places.ts` | Where a named source is: the room's own places are read from src/scenes/room; `setPlaces` hands in others (a mouth) |
| `book.ts` | sound/sounds.json by id |
| `tuning.ts` | Every number the config does not hold yet, and `SOUND_IS_SHIPPED` |
| `audio-types.ts`, `testing/` | The few parts of the browser's audio the game uses, and a made-up one for tests |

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
- Which level a row belongs to: `busOf(row)` (voice, effects, beds, radio). The levels themselves
  are config `mix`; what the config does not hold is in `tuning.ts`.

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

## What is kept decoded

A decoded sound is many times the size of its file. Music is fetched a piece at a time, a little
before the radio comes to it, and let go when it has ended. Decoded lines are kept inside
`TUNING.decodedLinesMb`: past that a line is kept as it came (`fileState` "fetched") and decoded when
the talk comes to it (`world.talk.coming`, or the row itself); a played line is let go first. A line
that is not decoded when its row comes is held and starts at the place in its file the night has
come to. `lineReady` is true for a fetched line; `isLineLoaded` is true only for a decoded one.

