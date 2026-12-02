# HAND-OVER of src/sound (the sound engine's second owner)

Written Dec 2, 2026, from 6:27 AM Mountain Time; last pushed about 6:44. Branch `agent/sound-engine`. Nobody in the build
can hear: nothing here says how anything sounds. Every number is marked MEASURED (I ran it and read
it), STATED (someone else said it, or it follows from a rule or from reading code and was not run) or
UNKNOWN.

The successor is `sound_engine_three`. Its first job is M36 (the room's kind and the feed), its
second the guard's table over the three kept nights. Both are below, each under its own heading.
M36's text, with the manager's correction that wins where they differ, is the file `M36.txt` the
lead sent at 6:26 AM MT (the lead sends the successor the same file). Work from the corrected
numbers of its point 3d and point 5.

## What is pushed

| Commit | What | Where it stands |
|---|---|---|
| 5f81b17, 0bed4ab | Job 1. `levels.ts`, the one rule of levels (M31), and the live player on it | on main (join 23) |
| a151e00 | Job 2. The order of a sound's pieces is by `peakDb` and by nothing else | on main |
| 121f509 | Job 3. tests/livesound.levels.test.ts: the mixer's gain (`mixerGainOf`) against the live player's | on main |
| fb61d43 | Job 4. The radio's four pieces pinned by tests; `firstLoad: false`; music never in the first load | on main |
| 0f3a12f | B65: the radio's gap is the room's, `TUNING.radioGapSeconds` is gone. A skipped row is kept by name | on main |
| e4164e3, 4caf576, 95cf98a | Job 5. Measures on the browser's own graph; `npm run sound:takepeak`; the list's timing of a line handed through; README and the first HAND-OVER | STATED by the lead: in join 24 |
| 5a1e6ce, 44c26b7 | B74. The guard at the master. `turnedDownUnderVoice` in `levels.ts`. `sound:takepeak --no-guard` | STATED by the lead: in join 24 |
| 9a18114, bf75305 | B73 and B81: `room.ts`, the mixer's comb room in the live player. M35: tests/livesound.duck.test.ts | NOT for main as it is. The lead's word (B84): its room does not go to main; the rest (M35's test, the B74 numbers) goes with M36's room, in one join |
| the commit of this file | Job 6. README.md and this file. No code | pushed last |

The lead's word at 6:27 AM MT: no more code changes on this branch by me. None was made after bf75305.

## What is done, by job

1. **The one rule** (`levels.ts`). Voice to `mix.voiceLufs`, held by its own peak (B50). Bed (the
   ten ids of group `beds`, B60) to voice minus `mix.bedsBelowVoiceDb`. Radio to voice minus
   `mix.radioBelowVoiceDb`. Any other sound as loud as its file. A row with a level does not fall
   with distance; a plain sound does (B61).
2. **Ranking** by `peakDb` only (`bookFromManifest`). MEASURED: 71 items with more than one piece,
   0 changed place when `lufs` came onto the list.
3. **M31 test.** MEASURED on a scratch join (5:36 AM): 21 rows of beds, loops and music on the list,
   21 compared, 0 skipped, the widest 0.000 dB apart.
4. **The radio.** Order, gap, static, per-piece level, the speaker chain and the room's send are
   pinned by tests/livesound.radio.test.ts. MEASURED: the first load is 6.30 MB for the button's
   share and 7.00 MB in all; music is not fetched in it. Budget 25.
5. **Three measures**, below.
6. **README.md** and this file.
7. **The list's timing of a voice line** handed through `readManifest` (`Item.timing`,
   `lineTimingFrom`, `sound.lineTiming`). MEASURED on the shipped list: 76 lines, 76 with a timing,
   423 words, 3 with `passed` false.
8. **B74, the guard.** Below.
9. **M35, the level under a voice, compared over time.** Below.
10. **B73 and B81, one room.** Built, measured, and overtaken by M36 twenty minutes later. Below.

## B74: the guard at the master

A WaveShaper between the master and the output: master, then a gain of -`TUNING.guardReachDb`, then
the shaper (curve `guardCurve`, oversample "4x"), then the output. Up to `mix.truePeakMaxDb` a
sample leaves as it came. Over it, it is bent towards `TUNING.guardCeilingDb` and never reaches it.
TUNING: `guardCeilingDb` -0.8, `guardReachDb` 12, `guardPoints` 16385, `guardOversample` "4x".

| What | Number | Mark |
|---|---|---|
| 1 kHz tone at -20 dB, level with the guard over without | 0.000 dB | MEASURED |
| 1 kHz tone at -2 dB, the same | 0.000 dB | MEASURED |
| whole-hand take (hand.whole, seed 1987), list before join 23, old room: true peak with / without | -3.453 / -3.453 dB | MEASURED |
| the same take: level with / without | -27.82 / -27.85 LUFS | MEASURED |
| the same take on join 23's list with the room of bf75305: true peak with / without | -3.336 / -3.336 dB; -29.181 LUFS both; room shut -3.486 dB | MEASURED |
| tones over full scale, true peak with the guard | 0 dB: -0.79; +6 dB: -0.70; +12 dB (997 Hz): -0.58 dB | MEASURED |
| the made-up worst case on join 23's list (three loudest one-shots in one tick, a held line C6.21, five beds, the radio), room of bf75305, worst of 63 start ticks (every third): tick 164 | -0.269 dB without, -0.637 dB with | MEASURED; this is the record's worst case (B83) |
| the same, one-shots in tick 20 | -0.593 dB without, -0.770 dB with | MEASURED |
| samples over full scale without the guard, in all 63 | 0 | MEASURED |
| the delay of the guard | 173 frames at 48000 Hz, 3.6 ms; one tick is 16.67 ms | MEASURED |
| ceiling tried: -0.5, -0.6, -0.7, -0.8 (worst case of the list before join 23, +2.42 dB without) | -0.039, -0.100, -0.169, -0.244 dB with | MEASURED; that list is gone from main, the case is struck (B83) |
| oversample "none", ceiling -0.8, same old case | +0.016 dB with; delay 0 | MEASURED, dropped |
| a compressor as a limiter (threshold -1, knee 0, ratio 20, attack 0) | delay 288 frames, 6.0 ms; worst case -0.023 dB; starts shut and opens over about a second | MEASURED, dropped |
| the guard's overtones, worst case of join 23's list: samples the curve touches | 5 or 6 of 436,800 | MEASURED (the pure curve on the unguarded samples, in plain numbers) |
| what the curve takes off, as energy against the whole render | -62.0 dB (tick 177), -61.8 dB (tick 20) | MEASURED, the same way |
| the same against the 50 ms round the highest sample | -54.9 dB | MEASURED, the same way |
| a 1 kHz tone through the guard in the browser, all that is not 1 kHz against the 1 kHz | -2 dB: -241.8; -1 dB: -126.2; -0.5 dB: -37.6; 0 dB: -28.8; +2.4 dB: -17.0; +6 dB: -11.9 dB | MEASURED |

**A finding, in the record (B83).** MEASURED, made-up case, join 23's list, room of bf75305: one
held line (C6.21), five beds and the radio, no one-shot, reach -0.673 dB at the highest sample (tick
16); with the room shut -0.839 dB. That is over `mix.truePeakMaxDb` with one voice, beds, radio and
room. The guard then changes a few samples of a voice that does not sound alone. The lead's ruling:
the guard stays as built, no trim of the master, no level changed.

## M35: under a voice, the two players

tests/livesound.duck.test.ts. The live side is read off the made-up graph (the ramps on the effects
bus). The mixer's side is `mixerDuckOf({ events, ticks, secondsOf })` of tools/mix.mjs.

| What | Number | Mark |
|---|---|---|
| live player, a line's row in tick 100 (1.6667 s), file 1.5 s: effects bus 0.1 s before, 0.2 s in, 0.2 s after | 0.00, -10.00, 0.00 dB | MEASURED |
| the ramps | down from 1.6667 s over 0.080 s; back from 3.1833 s over 0.080 s | MEASURED |
| on this branch alone (tools/mix.mjs has no `mixerDuckOf`) | the comparison is SKIPPED by name. Not a pass | MEASURED |
| on a scratch merge, never pushed (bf75305 + origin/agent/tools 95684f2, which holds 533de06), 6:26 AM | the comparison runs and passes: before live 0.00 / mixer 0.00 dB; inside -10.00 / -10.00 dB; after 0.00 / 0.00 dB; ramp 0.080 / 0.080 s; depth 10 / 10 dB | MEASURED |
| that scratch merge: `npx tsc --noEmit`, tests/livesound | 0 errors; 129 passed, 0 skipped, 1 todo of 130 in 10 files, 20 s | MEASURED |

"A line sounds" in the live player: from the frame in which its row is begun, to the first frame at
or after the end of its decoded file, or its `stop` row. The rows turned are those of
`turnedDownUnderVoice` (`levels.ts`).

## B73 and B81 as built at bf75305 (overtaken by M36)

`room.ts` holds the mixer's four combs and two all-passes as `roomOf` and `roomImpulse`. The player
hands the impulse to the convolver as one channel, `normalize = false`, send `TUNING.roomSendDb`
after the place, return 1. `TUNING.roomImpulseOverReverb` 2.

| What | Number | Mark |
|---|---|---|
| the mixer's click, tail over dry, in the browser / the mixer's own | -17.87 / -17.87 dB (before B73: -28.64, 10.77 apart) | MEASURED |
| the fall of 60 dB (`fallSeconds`, the energy still to come) | 0.498 s in the browser, 0.493 s the mixer's | MEASURED |
| `roomImpulse` against the mixer's `reverbOf` of one sample | under 1e-6 apart, sample for sample | MEASURED |
| a click at [1, 0, -1]: dry left over right / its tail's | -5.11 / -5.07 dB; tail over dry -17.85 dB | MEASURED |

## M36: where each change goes

For `sound_engine_three`. M36 (file `M36.txt`, the correction wins) asks two things of this folder:
the room's KIND (points a to e, on the function's answer to one sample) and the FEED (the send
taken before the place and before the fall with distance, M35's turn kept on it).

### (a) The graph at bf75305, node by node (STATED: read from `player.ts`, lines given)

One row (lines 271 to 313):
1. `source` (a buffer source; `playbackRate` = the row's rate).
2. `gain`: the row's own gain times the class's level (`liveLevelOf`), with the row's fade.
3. Only on the radio bus: `gain` is made one channel (explicit, speakers), then `highpass`, then
   `lowpass` (the speaker's band).
4. Only if the row has a place (`row.at`): `panner` (HRTF, distance model inverse). THE PLACE AND THE
   FALL WITH DISTANCE ARE BOTH INSIDE THIS ONE NODE. `rolloffFactor` is 0 for a row with a level.
5. Into its bus: `buses.voice`, `buses.effects`, `buses.beds` or `buses.radio`, each a gain of 1.

The fixed part (lines 160 to 207):
6. Every bus runs into `master`.
7. M35'S TURN IS THE GAIN OF `buses.effects` (lines 486 to 490): after the place.
8. THE SEND TO THE ROOM IS TAKEN FROM THE BUS, so after the place, after the fall, after M35's turn:
   `buses.voice`, `buses.effects`, `buses.radio`, each into its own `send` (gain `TUNING.roomSendDb`),
   all three into `room` (the convolver), into `roomReturn` (gain 1), into `master`. Beds: no send.
9. THE GUARD: `master`, then `reachDown` (gain -12 dB), then `shaper`, then the output.
`player.room` hands out `{ sends, back }`; `testing/offline.ts` shuts `back` for a dry render.

### (b) What must move for M36's feed (STATED; not built, not measured)

- In `begin`, keep the node before the panner (`out` as it stands at line 301, just before `if (row.at)`). Connect it
  to a new fixed node, one for each sent bus: `roomIn.voice`, `roomIn.effects`, `roomIn.radio`
  (gains of 1). Rows with no place connect the same way. Beds connect to none.
- Each `roomIn` runs into its `send`, into `room`. Take away the three connections from the buses
  to the sends (line 203).
- M35's turn: where line 490 ramps `buses.effects.gain`, ramp `roomIn.effects.gain` with the same
  call, and reset it with the same call at line 454. Then the turn stays on what the effects send.
- Add the new nodes to each voice's clean-up only as connections: `out.disconnect()` already cuts
  every output of a node in the browser. In the made-up graph check `disconnect()` does the same.
- Nothing stands in the way that I can see. One thing to settle first, see (c): how many channels
  the room is fed.
- A FINDING THAT TOUCHES POINT e, STATED from reading both players, not measured side by side: a
  one-channel sound with NO place leaves the live player at 1 on each side (the browser's own
  up-mix; MEASURED: a -20 dB tone with no place reads -20 dB on the output). The mixer puts a sound
  with no place at 0.7071 on each side (`placeOf(null)`, tools/lib/mixer.mjs). So for a sound with no
  place the dry sound is 3.01 dB higher in the live player, and the same room answer reads 3 dB
  lower against it. Point e is defined on the mixer's click measure (the click before it is placed).
  Meet e in the pure function by that measure, then MEASURE in the browser what a placed and an
  unplaced click read, and tell the lead the numbers. Do not tune the browser's number to -18.

### (c) What the convolver needs for a two-channel answer with normalize false (STATED from the Web Audio rules; UNKNOWN in this build until measured)

- `room.normalize = false` BEFORE `room.buffer` is set (it is so at lines 195 and 196: keep the order).
- A buffer of two channels: `audio.createBuffer(2, n, audio.sampleRate)`, ear one in channel 0, ear
  two in channel 1. `roomImpulse` must then answer two arrays (or be called once an ear).
- The convolver must be fed ONE channel, or the browser plays the left side through ear one and the
  right side through ear two. Set `room.channelCount = 1`, `room.channelCountMode = "explicit"`,
  `room.channelInterpretation = "speakers"`. Two channels in are then made one as their mean (B64
  measured the mean for the radio's gain node). `ConvolverLike` in `audio-types.ts` and
  `FakeConvolver` in `testing/fake-audio.ts` need these three fields; `GainLike` has them already.
- The buffer's rate must be the context's rate, or the browser throws.
- `roomOfRow` of `testing/offline.ts` measures it: tail energy on each side, tail over dry.

### (d) The tests that hold the room today, and what each must become

| Test | Holds today | Under M36 |
|---|---|---|
| tests/livesound.player.test.ts, "sends the voices, the table and the radio to one room..." | buses reach the convolver; one channel; normalize false; the buffer is `roomImpulse(...)`; sends at `roomSendDb`, return 1 | the node before the panner reaches the convolver, the buses do not; two channels; the convolver fed one channel; normalize false; beds still dry; a ramp on `roomIn.effects` beside each ramp on `buses.effects` |
| tests/livesound.radio.test.ts, line 148 | the radio's bus has an output that is the send into the convolver | the radio's send hangs off `roomIn.radio`, not off the bus: the search for it must change |
| tests/livesound.levels.test.ts, "gives the mixer's test click the same tail..." | the click folded with the impulse, against the mixer's, within 1.5 dB; fall within 20 per cent | stays in kind. The level becomes point e: -18.0 dB, 0.5 either way, by `roomTailOverDryDb`, from `mix.roomTailBelowDryDb` and `mix.roomTailToleranceDb` (B84: read them by those names and say so in a note until the lead has them on main) |
| the same file, "is the mixer's own network, sample for sample" | `roomImpulse` equals `reverbOf` | VOID. Becomes the function's own test of points a to d (start within 12 ms; density; two ears; the fall by octave band with the corrected ranges) |
| the same file, "is pure: ... the delays follow the rate" | pure; `roomDelayAt` | pure stays (the same bytes on every run and machine; fixed seeds or the build's seeded streams, never Math.random). The delays go |
| the same file, the `it.todo` for B81 | waits on the mixer's tail on left and right apart | DELETE: B81 is reversed, the mixer does not build it |
| tests/livesound.browser.test.ts, "gives the room's tail against the dry sound..." | tail over dry within 1.5 dB of the mixer's; fall within 20 per cent | the level against point e (mind the 3 dB of (b)); the fall by band if the test can afford it |
| the same file, "B81: the tail of a click placed off the middle keeps the click's place" | tail's left over right equals the dry click's | VOID. Becomes: the tail's two sides within 0.5 dB of each other wherever the click is, and the tail of a far click as strong as a near one's (the feed is before the fall) |
| tests/livesound.duck.test.ts | the ramps on `buses.effects` | add: the same ramps on `roomIn.effects` |

### (e) Minutes for a fresh owner (my estimate: STATED, not measured)

- The feed alone (b), with (c)'s three fields and the tests of (d) that follow from it: 40 to 50
  minutes. Inside M36's bound of one hour, with little to spare. If the made-up graph's `disconnect`
  or the radio test's search costs more, say so to the lead at once.
- The room's kind (a to e in `room.ts`, with its own test): 60 to 90 minutes more. The manager's
  trial (noise in eight octave bands, one seed an ear) is described in M36 point 5 with the
  corrected speeds; the band filters and the measure of 3d are the long part.
- The mixer must import the new function too (the tools' owner).

## The guard's table over the three kept nights (the successor's second job, B83)

The lead's words: "over each of the three kept nights, rendered through the live graph, count the
samples the guard changes, the deepest change in dB, and the rows sounding at each (voice, bed,
radio, one-shot), as one table. That table goes to the Phase 5 gate and to Brandon at Review stop 2
in one sentence."

How, with what is here: `renderTake` of `testing/offline.ts` (called by `testing/takepeak.mjs`)
renders a take through the player and keeps the samples (`chunk`) and what sounded at each tick
(`soundingAt`, only the peak's is handed out today as `soundingAtPeak`). Render with `--no-guard`,
then in plain numbers: a sample is changed when it is over `10 ** (mix.truePeakMaxDb / 20)`; the
change is `guardOut(v) / v` in dB; the tick is `floor(frame / 800)`. Which three takes are "the
three kept nights": ask the lead; UNKNOWN to me. MEASURED so far on hand.whole, seed 1987: true peak
-3.336 dB, so 0 samples changed there.

## The measures of job 5 (5:49 AM, before join 23's list and before B73)

| What | Number | Mark |
|---|---|---|
| B64: the same 1000 Hz tone in both channels of a music piece, out of the radio's bus | -39.123 dB | MEASURED |
| the tone in a one-channel piece; in the left channel alone | -39.123 dB; -45.143 dB | MEASURED |
| so one channel is made as | the mean of the two | MEASURED |
| the radio's band at 1000 Hz, over the row's own gain | +0.89 dB (the lead: change nothing) | MEASURED |
| true peak of the live mix over hand.whole, seed 1987, 6840 ticks | -3.45 dB then; -3.336 dB now (see B74's table) | MEASURED |
| rows of the take silent in that render | 41 line ids not on the list; 24 rows from before the take's start too late to start | MEASURED |
| the peak once every line of the take ships | | UNKNOWN |
| the one row skipped in the live night at 3:45 AM | said by the engine's first owner | STATED |
| which row it was, and why | | UNKNOWN |
| three runs of the live page looking for it (pressed late; pressed at once; pressed at once with files held 1.5 s) | 0 skipped in all three | MEASURED |
| the page's own bytes when the button shows | 7.13 to 7.15 MB | MEASURED |
| the page's own bytes at network quiet, nothing pressed | 12.50 MB in 307 responses (sound 7.01) | MEASURED |

## What is not done, and what differs

- **M36 is not begun.** No line of it is built. See above.
- **The guard's table over the three nights is not made.**
- **One test of mine hangs in some runs: tests/livesound.browser.test.ts, "B81: the tail of a click
  placed off the middle..."** MEASURED: in `npx vitest run tests/livesound` it passed at 6:17, at
  6:19 and in the whole run of 6:21 to 6:26; it timed out at 60 s in two runs in a row at 6:30 and
  6:32 (127 passed, 1 failed, 1 skipped, 1 todo; 79 s instead of 24); it passed again at 6:34 (128 passed, 20 s); it timed out again in the whole run of 6:35 to 6:40. After main 73aabd2 (join 24) was merged it timed out at 6:41 and passed at 6:43 (129 passed, 0 skipped, 1 todo, 19 s: main now has `mixerDuckOf`, so M35's comparison runs). That is 4 hangs in 9 runs of the full set; run alone
  (`npx vitest run tests/livesound.browser`) it passed at 6:31 in 19 s (7 of 7). Between the passing
  and the failing runs only .md files changed (this file, README.md, the kit's addendum 010 from
  main). The machine was idle. The cause is UNKNOWN. It is the only test that renders a PLACED sound
  (the browser's HRTF panner) offline, and it does so while other test files run beside it: that it
  is the panner's own loading is a guess. I did not change it: the lead's word was no more code,
  and M36 makes this test void. For the successor: the test that takes its place must not hang.
  First try the same render with `panningModel` "equalpower" in a scratch copy, to see if the hang
  goes with HRTF; the live game's panner would hang the same way only if the cause is in the
  browser, which is worth knowing.
- **The skipped row is not found.** The stats line names the first eight skipped rows. `src/main.ts`
  does not wait for `sound.buttonReady()` before "Sit down" (the engine owner's): a one-shot whose
  file is still on its way on its tick is skipped. That this was the cause is a guess.
- **A sound with no place is 3.01 dB higher in the live player than in the mixer.** STATED from
  reading the two (see M36 (b)); not measured side by side; told to the lead in the hand-over.
- **The tape's 8 dB** (`TUNING.tapeAboveRadioDb`) is in the live player only. The lead: it goes into
  `levels.ts` in Phase 6.
- **Two radio orders.** The room's queue is the game's. `radioAt` here is for the made-up test night
  and the fetch ahead (B65).
- **The offline measure of a take loads every file first.** The peak of a late-loading night is not
  measured.
- **My 6:10 and 6:24 messages carried times a few minutes ahead of the clock.** The lead corrected
  them. The times in this file were read from `TZ=America/Boise date`.

## The commands, and how long each took here

| Command | Took | Result when last run (on bf75305 with main 4c09c36 merged) |
|---|---|---|
| `npx tsc --noEmit` | 1 to 20 s | 0 errors |
| `npx vitest run tests/livesound` | 20 to 24 s when all pass; 79 s when the B81 test hangs | four runs: 128 passed, 1 skipped (M35, no `mixerDuckOf` on this branch), 1 todo (B81) of 130 in 10 files. The run of 6:34: the same 128 passed. THE RUNS OF 6:30 AND 6:32: 127 passed, 1 FAILED (the B81 test timed out at 60 s, see "what is not done"), 1 skipped, 1 todo |
| `npm run -s determinism -- --preset hand.whole` | 37 s | every check passed |
| `npx vitest run` (the whole, alone) | 5 min 20 s (6:20:59 to 6:26:19 AM MT, nothing else running); 4 min 58 s (6:35:20 to 6:40:18) | FIRST RUN, on bf75305: 1181 tests in 97 files: 1169 passed, 0 failed, 11 skipped, 1 todo. SECOND RUN, on 688675c (the same code, only .md files differ): 1168 passed, 1 FAILED, 11 skipped, 1 todo; the one failure is the B81 browser test, timed out at 60 s. The whole vitest is therefore NOT green on the pushed tip |
| `npm run take -- --preset hand.whole` | 10 s | the take in out/work/takes/ |
| `npm run -s sound:takepeak` (add `--no-guard`, `--no-room`, `--base DIR`) | 10 s | true peak -3.34 dB, under by 2.34 dB |
| `npx vitest run tests/livesound.browser` | about 21 s | 7 of 7; prints B64, the room, B81 and the guard's numbers |
| `npx vitest run tests/livesound.duck` | 2 s | 4 passed, 1 skipped here; 5 passed with the tools' tip merged |

Before every push: `git fetch`, merge `origin/main` (never rebase, never force), then the first
three rows. `git status --short references/approved` must print nothing before a commit. Every
commit message ends with `Co-authored-by: Perplexity <noreply@perplexity.ai>`, once.

Scratch files of mine, git-ignored, on my machine only (they do not travel): drivers in
out/work/offline/ (the guard's measures, the search of start ticks). What they did is written in
the tests: tests/livesound.browser.test.ts makes the same renders.

## Next steps for a fresh owner, in order

1. Read `M36.txt` (the correction wins), then "M36: where each change goes" above. Push nothing
   before this file's commit is on the branch.
2. The feed, (b) and (c), with the tests of (d). Tell the lead before more than an hour is spent.
3. The room's kind, points a to e, in `room.ts` with its own test. The level's two keys are
   `mix.roomTailBelowDryDb` (18.0) and `mix.roomTailToleranceDb` (0.5).
4. MEASURE in the browser a placed and an unplaced click against the new room, and tell the lead
   both numbers and the 3.01 dB of (b).
5. The guard's table over the three kept nights. Ask the lead which three takes.
6. When tools' `mixerDuckOf` is on main: the M35 comparison stops skipping by itself. Expect 0
   skipped in tests/livesound.
7. Phase 6, the tape: move the 8 dB from `liveLevelOf` (player.ts) into `levels.ts`, and add the
   tape's row to the M31 test.
8. Never: a call to ElevenLabs or any paid service; a change under `public/audio/`, `audio/`,
   `tools/`, `pipeline/`, `config/`, `kit/`, `src/core/`, `src/main.ts`; a kit or config number
   relaxed; Math.random or a clock in what decides what plays.
