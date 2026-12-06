# HAND-OVER of src/sound (the sound engine's eleventh owner, sound_engine_eleven)

Written Dec 5, 2026, 12:58 AM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`). One job
of one hour for the lead (B514, B519), started 12:44 AM MT from `origin/main` `7c1be21a`, on the
branch `agent/sound-guardcount`. Nobody in the build can hear: nothing here says how anything
sounds. Every number is marked MEASURED, STATED or UNKNOWN. `references/approved/` was never opened
or touched. No paid call, no key, no sound bought. No file under `public/audio/` or `audio/` is
changed by these commits. This part stands on top; the tenth owner's hand-over and the earlier
owners' follow whole below.

## What is pushed

`origin/agent/sound-guardcount`, over `origin/main` `7c1be21a`. Not on `main`: only the lead writes `main`.

| Commit | What |
|---|---|
| `ea48a5a4` | The player: `player.stats()` takes a reading of the guard's count when it is asked for (`src/sound/player.ts`), with its own test in `tests/livesound.player.test.ts` |
| `12bfaaaa` | The tool: `renderTake` (`src/sound/testing/offline.ts`) reads the count through the render's last second; the worst case of `tests/livesound.browser.test.ts` is one function that prints its case; a test that names D1.r01; `README.md` |
| `f1aa8aef` | Two more tests: the list's second and third line by peak over loudness as the held line |
| `c83b4d3f` | This `HAND-OVER.md`, first writing |
| Tip (`git log -1 origin/agent/sound-guardcount`) | A fault of my own mended (a comment of `player.ts` back to one line, see below), and this `HAND-OVER.md` |

## The fault (STATED by the sound files' owner, 12:34 AM MT Dec 5; then MEASURED by me)

The test "B74 (b): the three loudest one-shots of the list in one tick over a held line, the five
beds and the radio" picks its held line from `public/audio/manifest.json`: the line with the highest
peak over loudness. On `main` that is C6.21 (2.54 s, -26.7 LUFS, peak -1.6 dB: 25.1 dB). On
`origin/agent/pipeline-sound` `0f5f2cce` C6.21 is a shorter file (2.08 s, -17.9 LUFS: 16.3 dB,
STATED), so the held line is D1.r01 (1.26 s, -26.3 LUFS, peak -3.4 dB: 22.9 dB), and the test fails:
"expected 1 to be 2".

MEASURED, 12:46 AM MT, the manifest and the 28 C6.21 files of `0f5f2cce` checked out onto `7c1be21a`
and not committed (the lead's way): the player's stats 1 hold, 0.02 ms, deepest -0.006 dB, 0.000 s
not seen; by hand 2 holds, 0.08 ms, deepest -0.122 dB.

## The cause (ALL MEASURED)

- The samples before the guard ARE the same in the render without the guard and in the render with
  it (its own tap, `renderTake(..., { tap: true })`): 114,442 and 120,876 of 156,800 frames differ in
  two tries, by 5.96e-8 at the most (half a step of a 32-bit float near 1; the README's known
  difference of two renders). The same four frames are over `mix.truePeakMaxDb` (-1.0 dB) in both:
  frame 12,196 (tick 15.24, -0.9470 dB) and frames 153,710 to 153,712 (tick 192.14; -0.9627,
  -0.7295, -0.8728 dB).
- The take of D1.r01 lasts 136 ticks = 108,800 frames. `renderTake` renders one second more
  (`tailSeconds`), to frame 156,800, and no tick comes in that second. `glass.tip` piece 0 (4 s) and
  `beer.crate` piece 1 (3 s), started in tick 20, sound on in it.
- The player's count was read at every tick and nowhere else. It read frames 0 to 108,799 and was
  right for them: 1 hold. The hand count ran over all 156,800 and was right for them: 2 holds.
  `guardCounter` is right. What was wrong: the player's stats spoke for a second nobody had read,
  and said "0.000 s not seen".
- With main's C6.21 the take lasts 213 ticks (frame 170,400; the last tick's reading at 170,496), so
  frames 153,710 to 153,712 lay inside the ticks. The test passed by the take's length.

## What I changed

1. `player.stats()` takes a reading first, while the player runs (`ea48a5a4`). The stats then speak
   for every frame up to the moment they are asked for: counted, or added to `guardUnseenSeconds`
   where the look-back (`TUNING.guardWatchFrames`, 4096 frames) no longer holds it. A frame is still
   counted once. Nothing that sounds is changed. Its test (the made-up graph): one second with no
   drawn frame and three samples over the threshold in the newest look-back. MEASURED: before
   "expected +0 to be 1"; after, 1 hold and 1 s less 4096 frames told as not seen;
   `tests/livesound.player.test.ts` 43 passed.
2. `renderTake` asks for the player's stats at every tick's time of the tail and once when the render
   is whole (`12bfaaaa`). It plays no row and moves nothing. Why this way and not the take's ticks
   carried past the end: `sync` in the tail would let the player act there (rows that wait, sounds
   let go), and that could move the numbers of every night ever rendered; a reading moves none.
3. The test (`12bfaaaa`, `f1aa8aef`). The case is one function, `guardWorstCase(held)`. The hand
   count runs over the WHOLE render, as before. The three expectations on the count
   (`guardHolds`, `guardHeldSeconds`, `guardDeepestDb`) stand word for word. No timeout is
   lengthened: each test has the 180 s the one test had. Each prints its case. Four tests:
   the list's first, second and third line by peak over loudness, and D1.r01 by name.

MEASURED on main's list, D1.r01 at tick 20:

| Tree | The player's stats | By hand, whole render | The test |
|---|---|---|---|
| before both (`7c1be21a` and the new test) | 1 hold, 0.02 ms, -0.006 dB, 0.000 s not seen | 2 holds, 0.08 ms, -0.122 dB | fails: "expected 1 to be 2" |
| `ea48a5a4` alone | 2 holds, 0.08 ms, -0.122 dB, 0.915 s not seen | the same | fails: "expected 0.9146666666666666 to be +0" (so does the test over C6.21 on this commit alone) |
| `12bfaaaa` | 2 holds, 0.08 ms, -0.122 dB, 0.000 s not seen | 2 holds, 0.08 ms, -0.122 dB | passes |

MEASURED, every case of the four tests, the player's count and the hand's the same in each, 0.000 s
not seen in each (the three one-shots are `glass.tip` piece 0, -0.9 dB; `ball.wall` piece 0, -1 dB;
`beer.crate` piece 1, -1 dB; 5 beds; `radio.last_kiss_goodnight`):

| Held line (s, LUFS, peak dB: peak over loudness) | On which list, as number | Tick | Holds, ms, deepest dB | True peak without the guard, with it, dB | Frames with a plain sample over -1.0 dB behind the guard; the highest, dB |
|---|---|---|---|---|---|
| C6.21 of main (2.54, -26.7, -1.6: 25.1) | main 1 | 20 | 2, 0.10, -0.122 | -0.727, -0.953 | 0; -1.0000020 |
| C6.21 of main | main 1 | 177 | 1, 0.04, -0.074 | -0.750, -0.953 | 0; -1.0017478 |
| D1.r01 (1.26, -26.3, -3.4: 22.9) | main 2, sound branch 1 | 20 | 2, 0.08, -0.122 | -0.727, -0.997 | 0; -1.0000009 |
| D1.81 (2.29, -26.7, -5.5: 21.2) | main 3, sound branch 2 | 20 | 2, 0.17, -0.159 | -0.675, -0.994 | 0; -1.0000009 |
| D2.06 (4.99, -21.4, -1.2: 20.2) | sound branch 3 (main 4) | 20 | 1, 0.06, -0.327 | -0.474, -0.987 | 0; -1.0001078 |
| D2.06 | sound branch 3 (main 4) | 177 | 2, 0.13, -0.327 | -0.474, -0.987 | 0; -1.0000020 |

The last column was MEASURED once, on main's list, with a scratch test that is not committed. Tick
177 is tried only where the take is longer than 207 ticks.

## Told to the lead, on the lead's open list (B519, point 3): no level and no limit changed

The true peak WITH the guard stands a hair over `mix.truePeakMaxDb` (-1.0 dB) in every case above:
-0.953 to -0.997 dB, 0.003 to 0.047 dB over, and 0.85 dB or more under the page's own limit of
-0.1 dB, which the tests hold. No plain sample is over -1.0 dB behind the guard in the six takes.
By the README this is the known kind (review.hand with the page's guard: -0.87 dB, STATED there).

## A fault of my own (found 1:17 AM MT, told to the lead at once)

`ea48a5a4` made a comment in `src/sound/player.ts` five lines longer. `PLAYED.md` names
`src/sound/player.ts:145` for `bed.radio_static`; the line moved to 150, and
`tests/livesound.played.test.ts` ("B206, the plan ...") failed: 15 of 16 on `c83b4d3f`, 16 of 16 on
`origin/main` (MEASURED). The mend is in the tip: the comment is one line, line 145 stands where
main has it, `PLAYED.md` is not touched. MEASURED after it: `tests/livesound.played.test.ts` 16 of
16, `tests/livesound.player.test.ts` 43 of 43. For the next owner: a line added above line 145 of
`player.ts` (or above any line `PLAYED.md` names) needs `npm run sound:played` or it fails that test.

## What I did not do

- The whole `npm test` was run on `c83b4d3f`, not on the tip: the tip differs from it by that one
  comment and by this file. On the tip only the sound's own test files were run again. The numbers
  are in my message to the lead.
- THE NIGHT THROUGH `nightguard.mjs`, BEFORE AND AFTER THESE COMMITS (asked by the lead at 12:58 AM
  MT): NOT RUN, no minutes were left. OPEN, WITH NO OWNER; the lead has it on the list. What to
  run: `npm run sound:nightguard -- --seeds 2 --page` on `7c1be21a` and on this tip, and set the
  line "The count (M37, read before the limiter)" of the two beside each other. What may move is
  that count alone, by what sounds over `mix.truePeakMaxDb` in the night's last second: UNKNOWN.

- `nightguard.mjs`, `takepeak.mjs` and `peakplaces.mjs` print the player's count. Through
  `renderTake` they now read a take's last second too. No night and no take was run again. Whether
  a count in the tables of README.md or of the hand-overs below moves is UNKNOWN.
- `standUpAtTick`: after `standUp()` the player does not run and reads nothing, so the tail of such
  a render is still in no count and in no "not seen". Left as it is; on the page the master is shut
  there.
- The hand count is made on the render without the guard and the player's on the render with it.
  The two differ by 5.96e-8 at the most, so a sample that close to -1.0 dB could be over the line in
  one and under it in the other. Not met in any case tried. Not mended.
- Tick 177 was found by the search of Dec 2 over the C6.21 of that day. No new search was made for
  any other held line.
- Nothing outside `src/sound/` and `tests/livesound*.ts` is changed.

---

# HAND-OVER of src/sound (the sound engine's tenth owner, sound_engine_ten)

Written Dec 2, 2026, 10:30 PM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
I started at 9:34 PM MT from `20a8bdc3` (the ninth owner's last commit on `agent/sound-limiter`) and
`1503a7ad` (on `agent/sound-street`), later merging `origin/main` `a8fecb8b` (Status 51: Join 33
live) into `agent/sound-limiter` and merging `agent/sound-limiter` into `agent/sound-street`. Nobody
in the build can hear: nothing here says how anything sounds. Every number is marked MEASURED,
STATED, or UNKNOWN. Every number of a night or a take states how its lines were timed (`the list
read` or `silent lengths`, M100). `references/approved/` was never opened or touched. This part
stands on top; the ninth owner's hand-over and earlier owners' hand-overs follow whole below.

## What is pushed

Two branches. Neither is on `main`: only the lead writes `main`. `agent/sound-street` is NEVER
merged into `agent/sound-limiter`.

`origin/agent/sound-limiter` (the branch for Call 193, street off):

| Commit | What |
|---|---|
| `9dd14b46` | Call 193 fade measurement tool (`src/sound/testing/fadesall.mjs`) and `--stand-up` flag on `nightguard.mjs` and `takepeak.mjs` (ends a night via `player.standUp()` on `endedAt`, prints ending on first line, writes `.standup` suffix) |
| `84886c76` | Merge of `origin/main` `a8fecb8b` (Status 51: Join 33 live, r40 collar notes) |
| `16c78ca6` | `src/sound/README.md`: Call 193 `ramp()` mend and measurements, `fadesall.mjs`, `--stand-up` on `nightguard.mjs` and `takepeak.mjs` |
| Tip (`git log -1 origin/agent/sound-limiter`) | This `HAND-OVER.md` update |

`origin/agent/sound-street` (the side branch, street on; `agent/sound-limiter` merged in):

| Commit | What |
|---|---|
| `6729ebb4` | Merge of `agent/sound-limiter` `9dd14b46` into `agent/sound-street` `1503a7ad` (street-on guard seeds 2, 3, 1987 measured on this tree) |
| Tip (`git log -1 origin/agent/sound-street`) | Merge of `agent/sound-limiter` tip (`16c78ca6` + this `HAND-OVER.md`) into `agent/sound-street` |

## Job 1 — Call 193 fade measurements, before (`3e75656c`) vs after (`c66436f6` / `20a8bdc3`) (ALL MEASURED)

Tool: `node src/sound/testing/fadesall.mjs --tree DIR --label NAME` (1 ms steps, 48 kHz
`OfflineAudioContext`, room off, guard off; no night, made-up ticks — no line timed from the list or
silent lengths; voice `A5.16` plays from its file and is cut at 1.0 s). Each straight line is
counted from exact `startFrame` (first frame differing > 1e-7). Records on disk (not committed):
`out/work/sound/fadesall.before_3e75656c.json` and `out/work/sound/fadesall.after_20a8bdc3.json`.

| Fade (`ramp()` caller) | Before (`3e75656c`): within 1 dB (or 1%), max err | After (`20a8bdc3`): within 1 dB (or 1%), max err | Steps > 1 dB (or > 1%) after & exact cause |
|---|---|---|---|
| Stopped key (50 ms = 3 ticks, 1000 Hz sine, 10 s in, unplaced) | 0/50, 46.2405 dB (ms 0: -46.151 vs -0.087 dB) | 50/50, 0.1678 dB (ms 0..47: 0.000 dB; ms 49: -38.919 vs -38.751 dB) | 0 steps > 1 dB. Tiny 0.168 dB at ms 49 is solely the 1-frame (0.021 ms) `startOffset` because sample 0 of the ramp has gain 1.0. |
| Stopped key (50 ms = 3 ticks, 1000 Hz sine, 10 s in, placed at RADIO HRTF) | 0/50, 45.9962 dB (ms 0: -2.778 dB; ms 10: -48.037 dB) | 45/50 (ms 0..44 max err 0.4328 dB; ms 45..49 zero) | 5 steps > 1 dB (ms 45..49 all-zero, `firstZero=45`, `startOffset=5.8125 ms` = 279 frames). Cause (MEASURED): HRTF panner adds 5.81 ms latency while `source.stop(now + 0.05)` stops the source at 50.0 ms (`frame 482400`), so HRTF output zeros at `frame 482439` (45 ms after `startFrame`). Proves `ramp()` is exact to 0.000 dB and `fadeshape.mjs` >1 dB steps on music were music + HRTF + whole-ms alignment. |
| Cut line (`TUNING.lineCutFadeSeconds = 0.06 s` -> `cutFade = 4` ticks = 66.667 ms, 1000 Hz sine, 10 s in, unplaced) | 0/67, 43.9335 dB (ms 0: -43.645 vs -0.065 dB) | 67/67, 0.3454 dB (ms 0..64: 0.000 dB; ms 66: -46.879 vs -46.533 dB) | 0 steps > 1 dB (0.345 dB at ms 66 from 1-frame 0.021 ms `startOffset`). |
| Cut line (`cutFade = 4` ticks = 66.667 ms, real voice `A5.16` cut at 1.0 s, unplaced) | 0/67, 27.2177 dB (ms 0: -24.120 vs -0.065 dB) | 65/67 (ms 65: -33.742 vs -34.881 dB, +1.139 dB; ms 66: -50.024 vs -46.533 dB, -3.491 dB) | 2 steps > 1 dB (ms 65, 66). Cause (MEASURED): speech envelope variation inside the final 1 ms bins where the linear ramp drops ~12 dB/ms (steady tone is 67/67 within 0.35 dB). |
| Table's turn under a voice (`turnTable`, `duckSeconds = 0.08 s` = 80 ms, -10 dB, 1000 Hz sine): duck down (10.0 s) | 5/80 (75 > 1 dB), 9.8160 dB (ms 0: -9.853 vs -0.037 dB) | 80/80, 0.0000 dB | 0 steps > 1 dB. |
| Table's turn under a voice (`turnTable`, 80 ms, -10 -> 0 dB): duck up (11.0 s) | 14/80 (66 > 1 dB), 9.3977 dB (ms 0: -0.485 vs -9.883 dB) | 80/80, 0.0000 dB | 0 steps > 1 dB. |
| Row setting level (`action: "set"`, `gain: 1 -> 0.25`, `fadeTicks: 18` = 300 ms, 10 s in) | 13/300 (287 > 1 dB), 11.3039 dB (ms 0: -11.315 vs -0.011 dB) | 300/300, 0.0000 dB | 0 steps > 1 dB. |
| Row setting rate (`action: "set"`, `rate: 1 -> 2` = 1000 -> 2000 Hz, `fadeTicks: 18` = 300 ms, 10 s in) | 0/300 within 1%, 969.36 Hz (96.774%; ms 0: 1971.02 vs 1001.67 Hz) | 300/300 within 1%, 8.44 Hz (0.778%) | 0 steps > 1% (quantized by Web Audio's 128-frame = 2.667 ms k-rate quantum). |
| One pass of `street.siren_pass` (120 rows: 1 play + 119 `set` rows every 6 ticks, `fadeTicks: 0`, `gain: 1`, `rate: 1`, `[-9,1,5]` to `[7,1,5]`) | peakRmsDb -35.1562 dB | peakRmsDb -35.1562 dB; 0.0000 dB max diff across all 12,000 1-ms steps, 0 steps > 0.01 dB | 0 diff: `street.ts` writes `fadeTicks: 0`, taking `ramp()`'s `else p.setValueAtTime(to, now)` branch. |
| Master at Sit down (`player.resume()`, `bedFadeSeconds = 0.5 s` = 500 ms, 1000 Hz sine): first Sit down (`t = 0`) | 500/500, 0.1678 dB | 500/500, 0.1678 dB | 0 steps > 1 dB (last event was already at `t = 0`). |
| Master at Sit down (`player.resume()`, 500 ms): second Sit down (`t = 5.0 s`, after `standUp` at `t = 2.0 s`) | 62/500 (438 > 1 dB), 57.3926 dB (ms 0: -1.358 vs -58.751 dB) | 500/500, 0.1678 dB | 0 steps > 1 dB (0.168 dB at ms 0 from 1-frame 0.021 ms `startOffset`). |

## Jobs 2 & 3 — Guard's three nights on mended `agent/sound-limiter` (street off, `--page`, THE LIST READ, ALL MEASURED)

Compared beside Call 191 (`4f9fd1af` / `c3611e68`). First run: standard ending (`ending: no standUp`,
`20a8bdc3`). Second run: `--stand-up` (`ending: standUp on tick <endedAt> (as the page ends it)`,
`9dd14b46`). Lines timed with THE LIST READ (76 of 657 lines timed from `public/audio/manifest.json`)
in all six runs.

| Seed (street off, THE LIST READ) | Ending | Last tick | Holds | Samples changed | Held ms | Deepest change dB | Holds w/ no voice | Limiter stretches (no voice) | Deepest limiter dB | Over -1 dB before / after | Max over -1 dB after page guard (<= 0.00001 dB?) | Rows / started | Late / not loaded |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 (Call 191 `4f9fd1af`, STATED from nine) | no standUp | 68,407 | 21 | 918 | 711 | -3.050 | 0 | 17 (0) | -3.250 | 956 / 0 | held | 1,892 / 1,581 | 0 / 0 |
| 2 (mended `20a8bdc3`, MEASURED) | no standUp | 68,407 | 21 | 918 | 711 | -3.050 | 0 | 17 (0) | -3.250 | 956 / 0 | 1.45e-6 dB (held) | 1,892 / 1,581 | 0 / 0 |
| 2 (`--stand-up`, `9dd14b46`, MEASURED) | standUp on tick 68407 | 68,407 | 21 | 918 | 711 | -3.050 | 0 | 17 (0) | -3.250 | 956 / 0 | 2.91e-7 dB (held) | 1,892 / 1,580 (-1) | 0 / 0 |
| 3 (Call 191 `4f9fd1af`, STATED from nine) | no standUp | 97,198 | 24 | 944 | 656 | -2.723 | 0 | 20 (0) | -2.923 | 1,001 / 0 | held | 2,709 / 2,278 | 0 / 0 |
| 3 (mended `20a8bdc3`, MEASURED) | no standUp | 97,198 | 24 | 944 | 656 | -2.723 | 0 | 20 (0) | -2.923 | 1,001 / 0 | 1.45e-6 dB (held) | 2,709 / 2,278 | 0 / 0 |
| 3 (`--stand-up`, `9dd14b46`, MEASURED) | standUp on tick 97198 | 97,198 | 24 | 944 | 656 | -2.723 | 0 | 20 (0) | -2.923 | 1,001 / 0 | 2.91e-7 dB (held) | 2,709 / 2,276 (-2) | 0 / 0 |
| 1987 (Call 191 `4f9fd1af`, STATED from nine) | no standUp | 115,189 | 25 | 1,207 | 934 | -2.696 | 0 | 22 (0) | -2.896 | 1,244 / 0 | held | 3,275 / 2,729 | 0 / 0 |
| 1987 (mended `20a8bdc3`, MEASURED) | no standUp | 115,189 | 25 | 1,207 | 934 | -2.696 | 0 | 22 (0) | -2.896 | 1,244 / 0 | 2.91e-7 dB (held) | 3,275 / 2,729 | 0 / 0 |
| 1987 (`--stand-up`, `9dd14b46`, MEASURED) | standUp on tick 115189 | 115,189 | 25 | 1,207 | 934 | -2.696 | 0 | 22 (0) | -2.896 | 1,244 / 0 | 1.45e-6 dB (held) | 3,275 / 2,727 (-2) | 0 / 0 |

Result (MEASURED): ZERO numbers moved between Call 191 (`4f9fd1af`) and mended `agent/sound-limiter`
(`20a8bdc3`). With `--stand-up`, every guard and limiter number is identical; only `started` drops by
1–2 rows that fall in the 2-second tail after `endedAt`. Zero late rows and zero not-loaded rows in
all six runs.

## Job 4 — Mended `agent/sound-street` (street on, `--page`, THE LIST READ, ALL MEASURED)

Measured on `agent/sound-street` `6729ebb4` (after merging `agent/sound-limiter` `9dd14b46` into
`1503a7ad`). `npx tsc --noEmit`: exit 0. `npx vitest run tests/livesound`: 27 files, 318 passed,
0 failed (67.44 s). `sound:played -- --check` (88 rows, 22 played today, 66 planned RULED, 0 UNKNOWN,
202 files read), `sound:ranked -- --check`, `sound:dealmark -- --check`: all exit 0.

| Seed (street on, THE LIST READ, `no standUp`) | Last tick | Holds | Samples changed | Held ms | Deepest change dB | Holds w/ no voice | Limiter stretches (no voice) | Deepest limiter dB | Over -1 dB before / after | Max over -1 dB after page guard (<= 0.00001 dB?) | Rows / started | Late / not loaded |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 (mended `6729ebb4`, MEASURED) | 68,427 | 22 | 922 | 749 | -2.690 | 0 | 18 (0) | -2.890 | 960 / 0 | 2.91e-7 dB (held) | 2,454 / 1,588 | 0 / 0 |
| 3 (mended `6729ebb4`, MEASURED) | 97,825 | 21 | 918 | 725 | -2.641 | 0 | 18 (0) | -2.841 | 950 / 0 | 2.91e-7 dB (held) | 3,603 / 2,293 | 0 / 0 |
| 1987 (mended `6729ebb4`, MEASURED) | 115,189 | 25 | 1,207 | 934 | -2.696 | 0 | 22 (0) | -2.896 | 1,244 / 0 | 1.45e-6 dB (held) | 4,159 / 2,740 | 0 / 0 |

Result (MEASURED): Every guard and limiter count matches `sound_engine_nine`'s street-on table
(`14af2d3c`, THE LIST READ) to every digit. Zero late rows, zero not-loaded rows, zero holds with no
voice, 0 samples over -1 dB after the limiter, and max sample over -1 dB after the page's guard
`<= 1.45e-6 dB` (`<= 0.00001 dB`, held).

## Job 5 — Clean whole `npx vitest run` on `agent/sound-limiter` tip (`16c78ca6`, ALONE, MEASURED)

- `npx tsc --noEmit`: exit 0.
- `sound:played -- --check` (88 rows, 19 played today, 69 planned RULED, 0 UNKNOWN, 194 files read),
  `sound:ranked -- --check`, `sound:dealmark -- --check`: all exit 0.
- `npx vitest run` (alone, no other vitest or browser running, `891.36 s` = 14.9 min):
  - **Test Files**: `176 passed | 3 skipped (179)`, `0 failed`.
  - **Tests**: `1,863 passed | 38 skipped (1,901)`, `0 failed`.
  - **3 skipped files (1 skipped test each, all due to no built Blender/Sal GLB assets on this machine)**:
    - `tests/scene.sal.played.test.ts` (1 skipped: no `out/work/sal/sal-body.film.glb`)
    - `tests/scene.sal.loading.test.ts` (1 skipped: no built files of Sal)
    - `tests/scene.sal.places.test.ts` (1 skipped: no built files of Sal)
  - **5 partially skipped files (35 skipped tests total, all due to no built Blender/Sal/ICT-FaceKit/dictionary assets on this machine)**:
    - `tests/faces.body.sal.test.ts` (8 skipped: film + rough Sal body GLBs)
    - `tests/faces.head.test.ts` (8 skipped: film + rough Sal head GLBs)
    - `tests/scene.sal.joined.test.ts` (13 skipped: film + rough Sal body/head GLBs)
    - `tests/pipeline-faces.test.ts` (2 skipped: pinned dictionary + Sal head)
    - `tests/look.winding.test.ts` (4 skipped: film + rough Sal head GLBs)

---

# HAND-OVER of src/sound (the sound engine's ninth owner, sound_engine_nine)

Written Dec 2, 2026, 9:00 PM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
I started at 7:50 PM MT from e6168aac (the eighth owner's last commit on the branch), with main
8f7245d7 merged first. Nobody in the build can hear: nothing here says how anything sounds. Every
number is marked MEASURED (I ran it and read it), STATED (someone else said it, or it follows from
reading code and was not run) or UNKNOWN. EVERY NUMBER OF A NIGHT OR A TAKE SAYS HOW ITS LINES WERE
TIMED: THE LIST READ, OR SILENT LENGTHS (the manager's call M100). This part is new and stands on
top. The eighth owner's hand-over follows it whole under its own title, then the seventh's and the
sixth's; where they differ, the upper part is the newer. `HANDOVER.md` beside this file is a
one-line pointer to this file; leave it.

## What is pushed

Two branches. Neither is on `main`: only the lead writes `main`.

`origin/agent/sound-limiter` (the branch that is joined). Read `git log -1 origin/agent/sound-limiter`
for the last hash (this file's commit).

| Commit | What |
|---|---|
| 6a18b01a | Merge of `origin/main` 8f7245d7 |
| c31e50e6 | THE LIST READ IN NODE (M100): `testing/listread.ts` (`readTheList()`, `silentLengths()`); `sound:nightguard` reads the list by default and takes `--silent-lengths`; `tests/livesound.listread.test.ts`. PUSHED at 7:58 PM MT |
| c3611e68 | CALL 191 (M101), THE RADIO'S FIRST ROW: `system.ts`, `const into = Math.max(0, tick - world.room.radio.since);`. Before, the first row started at twice the room's place in the piece. `player.ts` keeps the late rows by name (`stats().lateRows`); `nightguard.mjs` names every row late or not loaded and holds "no sample over the line by more than 0.00001 dB" (`page.overHeld`); `tests/livesound.radiofirst.test.ts` (4 tests, 201 seeds) |
| 4f9fd1af | `tools/radiosampler.mjs` line 107 and `tests/tools.radiosampler.test.ts` lines 87, 88, 92: the room's `since` said as the room says it (the lead's leave of 8:14 PM MT for these two files and nothing more). PUSHED at 8:16 PM MT. JOIN 33 IS THESE COMMITS, in this order, and nothing of the street |
| 2d27c745 | JOB 3 (M100): `sound:dealtable` reads the list by default and takes `--silent-lengths`; new `testing/taketimed.mjs`; `takepeak.mjs`, `peakplaces.mjs`, `drawdiff.mjs` print first how the take they read was timed and write it in their records |
| f1e57da3 | README.md: "Every tool of this folder: what it runs, and how its lines are timed today" (one table). One line at the head of each table that is not made again: 1 in README.md, 14 in this file (in the older owners' parts below; no number of them is changed) |
| 24797439 | `DEALT.md` and `dealt/*.json` made again on f1e57da3 with the list read. PUSHED at 8:23 PM MT |
| 10e73aba | `testing/nightend.mjs` and `standUpAtTick` in `testing/offline.ts` (the tool of the stand-up's measure; nothing that plays), one row in README.md. Committed AFTER the whole run |
| after the hand-over mail | `testing/fadeshape.mjs` (one stopped key's fade, measured; a tool, nothing that plays), one row in README.md, the part "After the hand-over mail" below |
| 3e75656c, c66436f6 | Merge of `origin/main` f2ad87be (kit texts); CALL 193: `ramp()` mended in `player.ts`, `tests/livesound.fadestart.test.ts` (the part "Call 193" below) |
| the last one | This file |

`origin/agent/sound-street` (THE SIDE BRANCH: never merged into `agent/sound-limiter`, never joined).
It starts from `origin/agent/core-street` e5a7c725 (50d82484 merged in before the push) and has `agent/sound-limiter` merged in.

| Commit | What |
|---|---|
| da05446f | Merge of `agent/sound-limiter` 24797439 into `origin/agent/core-street` e5a7c725 |
| 2382e100 | The three rows of the street leave `plan.json` (69 entries to 66); `npm run sound:played` wrote PLAYED.md (played 19 to 22, planned 69 to 66); two tests mended to what is true with the street on (below) |
| 14af2d3c | Two tools that read and change nothing: `testing/nightend.mjs` (a night's last seconds rendered two ways; a new option `standUpAtTick` of `renderTake` in `testing/offline.ts`) and `testing/sirencount.mjs` (the sirens of many nights) |
| c4af0d0c | Merge of `origin/agent/core-street` 50d82484 (it adds only `src/core/HANDOVER.md`). PUSHED at 8:41 PM MT |
| f81d86eb | Merge of `agent/sound-limiter` 559b2383 (the tool of the stand-up's measure on the joined branch, and this file as it stood then). MEASURED on it: tsc 0; `npx vitest run tests/livesound` 26 files, 314 passed; the three `--check` exit 0. PUSHED at 9:01 PM MT. It is the side branch's tip; this row was written after it, so the side branch's copy of this file lacks it |

## Call 191: the radio's first row (all MEASURED, the list read, street off)

The room's place in the piece on the first tick, and the first row's place, before the mend: seed 2
2,019 and 4,038 ticks; seed 3 1,390 and 2,780; seed 1987 5,243 and 10,486. After: equal, each seed.
The three nights' guard before and after (`npm run sound:nightguard -- --seeds N --page`):

| seed, the list read, street off | holds | samples | ms | deepest change dB | over -1 dB before the limiter, after | stretches, with no voice | the limiter's deepest dB | rows, started | late rows |
|---|---|---|---|---|---|---|---|---|---|
| 2, before (c31e50e6) | 19 | 908 | 674 | -3.050 | 947, 0 | 16, 0 | -3.250 | 1,892, 1,581 | 0 |
| 2, after (c3611e68) | 21 | 918 | 711 | -3.050 | 956, 0 | 17, 0 | -3.250 | 1,892, 1,581 | 0 |
| 3, before | 24 | 946 | 656 | -2.723 | 1,007, 0 | 20, 0 | -2.923 | 2,709, 2,278 | 0 |
| 3, after | 24 | 944 | 656 | -2.723 | 1,001, 0 | 20, 0 | -2.923 | 2,709, 2,278 | 0 |
| 1987, before (the lead's record) | 25 | 1,207 | 934 | -2.696 | 1,244, 0 | 22, 0 | -2.896 | 3,275, 2,728 | 1 |
| 1987, after | 25 | 1,207 | 934 | -2.696 | 1,244, 0 | 22, 0 | -2.896 | 3,275, 2,729 | 0 |

The nights end in ticks 68,407 / 97,198 / 115,189 before and after. No sample over the line by
more than 0.00001 dB in any of them. Takes of the page (`npm run take`, the list read) moved by one
row each (`sound[4].offsetTicks`): review.hand seed 27, hand.whole seed 1987.

## Job 3: every tool says how its lines were timed

The table is in README.md. `DEALT.md` made again with the list read: no count moved; only ticks of
cards (hand.whole seed 2: the 7 drawn cards 46 ticks later; review.hand seed 27: the 20 dealt cards
8 ticks later, the 7 drawn cards 44 ticks later). The old records (silent lengths, tree cb4ce944)
are in git at 89ef5797.

`tests/livesound.deal.test.ts`, one line mended: it held `| made.up, seed 2 | abc1234 | 26 | 26 |`;
it holds `| made.up, seed 2 | the list read (76 of 657 lines timed from the list) | abc1234 | 26 | 26 |`
and a line for a record with no word in it (silent lengths). The check `| 26 | 25 | NO |` is kept.

## Job 4: the street's side branch (all MEASURED on `agent/sound-street`, tree 14af2d3c, street on)

THE MENDED TESTS, side branch only. `tests/livesound.played.test.ts` held 69 entries, 68 by B234,
ten entries with the lead's words, and the three of the street as the room's in Phase 4; it holds
66, 65 by B234, seven, and for each of the three no entry, the cell "plays today" and a line of
`src/scenes/room/street.ts`. `tests/livesound.listread.test.ts` held seed 2 ending in tick 68,407
with 1,892 rows (the list read) and 67,059 with 1,869 (silent lengths); it holds 68,427 with 2,454
and 67,079 with 2,431. On `agent/sound-limiter` neither test is touched.

(a) The three nights' guard with the street on, `npm run sound:nightguard -- --seeds N --page --keep-take`,
and the same with `--silent-lengths`. Each cell: THE LIST READ / SILENT LENGTHS.

| street on | seed 2 | seed 3 | seed 1987 |
|---|---|---|---|
| last tick | 68,427 / 67,079 | 97,825 / 96,875 | 115,189 / 113,921 |
| rows | 2,454 / 2,431 | 3,603 / 3,590 | 4,159 / 4,142 |
| started | 1,588 / 1,569 | 2,293 / 2,281 | 2,740 / 2,724 |
| holds | 22 / 24 | 21 / 21 | 25 / 25 |
| samples | 922 / 910 | 918 / 901 | 1,207 / 1,197 |
| ms | 749 / 757 | 725 / 652 | 934 / 984 |
| deepest change, dB | -2.690 / -2.800 | -2.641 / -2.722 | -2.696 / -2.833 |
| holds with no voice | 0 / 0 | 0 / 0 | 0 / 0 |
| over -1 dB before the limiter, after | 960, 0 / 961, 0 | 950, 0 / 933, 0 | 1,244, 0 / 1,238, 0 |
| stretches, with no voice | 18, 0 / 20, 0 | 18, 0 / 18, 0 | 22, 0 / 21, 0 |
| the limiter's deepest, dB | -2.890 / -3.000 | -2.841 / -2.922 | -2.896 / -3.033 |
| rows late, not loaded | 0, 0 / 0, 0 | 0, 0 / 0, 0 | 0, 0 / 0, 0 |
| largest sample over the line, dB | 2.91e-7 / 2.91e-7 | 1.45e-6 / 1.45e-6 | 1.45e-6 / 8.72e-7 |

No sample over the line by more than 0.00001 dB in any of the six. M41's mark: no deepest change
over 5 dB, no hold with no voice. Holds with a row of the street sounding in them: 0 / 0, 0 / 0,
1 / 0. With the list read the last ticks equal the engine's tenth owner's 68,427 / 97,825 / 115,189
(STATED by him). With the street off and the list read (the table of call 191 above) the nights end
in 68,407 / 97,198 / 115,189.

(b) The street's rows of each night, from the kept takes. THE LIST READ / SILENT LENGTHS.

| street on | seed 2 | seed 3 | seed 1987 |
|---|---|---|---|
| `street.siren_pass` starts, ticks | 32,044 and 67,800 / 31,318 and 66,452 | 22,121 and 65,935 / 21,929 and 64,971 | 38,722 and 75,982 / 38,108 and 74,967 |
| `street.car_pass` starts | 4 / 4 | 8 / 8 | 8 / 8 |
| `street.horn_far` starts | 0 / 0 | 1 / 1 (tick 84,762) | 1 / 1 (tick 85,442) |

Each siren also writes 119 rows that move it and each car 79. Seed 2's four cars start on the same
ticks both ways (16,187, 27,863, 38,371, 50,869).

(c) Seed 2 ends inside its second siren. `node src/sound/testing/nightend.mjs` on the kept take, THE
LIST READ. The level of a step is the root mean square of both sides, in dB against full scale.

- The night's last tick is 68,427; the second siren starts on tick 67,800 and its file lasts 12 s:
  the end is 627 ticks = 10.450 s into it. Its last place: [6.393, 1, 5], written on tick 68,424.
- The last 2 s before the night's end: -33.27 dB; the 10 ms steps run from -40.34 to -28.98 dB.
- AS THE TOOLS RENDER IT: nobody stands up. `renderTake` never calls `standUp`. The render goes on
  3,000.0 ms after the night's end and stops with the sound standing (last step -33.16 dB). So a
  night that ends by the player standing up is NOT rendered as the page ends it.
- AS THE PAGE ENDS IT (`standUpAtTick`, which calls `player.standUp()`): the step 0 to 10 ms holds
  -34.05 dB, the next -99.91 dB, then -121.88, -124.81, -131.38, -145.40; every sample is 0 from
  60 ms on.

THE FINDING (MEASURED at 1 ms steps on the page's take review.hand seed 27, the list read STATED,
160.0 s long: `node src/sound/testing/nightend.mjs --take <take> --step 1 --last 0.2`): for 9 ms
after the stand-up nothing moves; then the level falls to 71 to 74 dB under the render with nobody
standing up inside about one millisecond, sinks on, and every sample is 0 from 62 ms. It does not
fall along a 0.05 s line from where it stood. WHY, STATED from the code and the Web Audio rule and
not proven by a test of its own: `ramp()` in `player.ts` calls `cancelAndHoldAtTime(now)` and then
`linearRampToValueAtTime`. With no later event on the gain the hold adds no event, so the line runs
from the gain's LAST event (the master's fade-in at the night's start) to now + 0.05 s; at `now` it
already stands at 0.05 / (now + 0.05 - 0.5) of the level: -70.1 dB for 160 s and -87.2 dB for
1,140 s. The measured falls agree to about 1 dB. The 9 ms: UNKNOWN. The same `ramp()` serves a cut
line and a stopped key (line 482), the table's duck (428 to 429), a row that sets level and rate
(630 to 631, every move of the street's siren and cars) and the master's fade-in (689): STATED from
the code, NOT measured. Nothing is changed: the lead's rule was "change no number of the mix and
nothing that plays". Told to the lead at 8:36 PM MT with the exact request.

(d) The sirens of a night counted over more seeds (the manager's call M88), street on,
`node src/sound/testing/sirencount.mjs --from 21 --to 60` and the same with `--silent-lengths`. Both
were stopped by their process numbers at 10 min 01 s of machine time each, so the tool wrote no
record; the counts are read from its printed lines (`out/work/logs/sirencount.*.log`).

| street on | nights | no siren | one | two |
|---|---|---|---|---|
| the list read, seeds 21 to 55 | 35 | 6 | 23 | 6 |
| silent lengths, seeds 21 to 55 | 35 | 6 | 23 | 6 |
| silent lengths, seeds 21 to 56 | 36 | 6 | 24 | 6 |
| the engine's tenth owner, seeds 1 to 20 (STATED) | 20 | 0 | 8 | 12 |
| the room's 300 Node nights, silent lengths (STATED) | 300 | 30 | 165 | 105 |

Seed by seed the count is the same both ways for all 35 seeds. No siren: seeds 21, 26, 27, 35, 45,
55. Two: 23, 24, 33, 34, 43, 47. Why my shares (17 %, 66 %, 17 %) differ from the room's (10 %,
55 %, 35 %) and the engine owner's (0 %, 40 %, 60 %): UNKNOWN.

## Job 5: the whole `npx vitest run`, once, alone (MEASURED)

On `agent/sound-limiter` 24797439, started 8:43:17 PM MT with nothing else running, ended 8:57:40 PM:
178 files: 175 passed, 3 skipped, 0 failed. 1,897 tests: 1,859 passed, 38 skipped, 0 failed.
861.68 s (14.4 min). Two short reads of records (under 2 s each) ran beside its first minutes.

AGAINST THE LEAD'S COUNT FOR `main` 8f7245d7 (STATED by him: 176 files, 173 passed, 3 skipped;
1,887 tests, 1,850 passed, 37 skipped): 2 files more (`tests/livesound.listread.test.ts`, 5 tests;
`tests/livesound.radiofirst.test.ts`, 4 tests) and 1 test more in `tests/livesound.player.test.ts`:
10 tests more, all 10 passed. Passed is 9 more and skipped 1 more, so one test that he counts as
passed is skipped here. Which one: UNKNOWN (I did not run `main`).

THE SKIPPED, by name: whole files `tests/faces.body.sal.test.ts` (8 tests), `tests/faces.head.test.ts`
(8), `tests/look.winding.test.ts` (4); in part `tests/scene.sal.joined.test.ts` (13 of 14),
`tests/pipeline-faces.test.ts` (2 of 13), `tests/scene.sal.played.test.ts` (1 of 7),
`tests/scene.sal.loading.test.ts` (1 of 7), `tests/scene.sal.places.test.ts` (1 of 2). Sum 38.

AFTER THE WHOLE RUN the branch gained two commits. 10e73aba: `testing/nightend.mjs` and the option `standUpAtTick` of `renderTake` in
`testing/offline.ts` (tools only; the same bytes as on the side branch), and one row in README.md's table
of tools. Then this file. MEASURED on 10e73aba at 8:59 PM MT: `npx tsc --noEmit` exit 0; `npx vitest run tests/livesound`
26 files, 314 tests passed, 0 failed, 48 s; the three `--check` exit 0; `references/approved` untouched;
`origin/main` still 8f7245d7. `nightend.mjs` on review.hand seed 27 gave on this tree the numbers it
gave on the side branch (step 9: -83.62 dB, step 10: -105.03 dB), 30 s alone.

## Call 193: the fades are mended (9:23 to 9:29 PM MT; the lead's grant, the manager's M104 point 3)

PUSHED: c66436f6 on `agent/sound-limiter` (on the merge 3e75656c of `origin/main` f2ad87be, kit
texts). `src/sound/player.ts`, `ramp()`: the player keeps for each level the line it last wrote
(from, to, start, end), works out the level standing now from it, and on BOTH roads writes that
level at `now` before the new line. No number of the mix or of the tuning moved; the stand-up's
length is 0.05 s. New `tests/livesound.fadestart.test.ts`: 4 tests, two on each road (the made-up
audio is given `cancelAndHoldAtTime` in the test): the stand-up after 160 s, and a stand-up a quarter
of the way through the opening. MEASURED: on the code before the mend 3 of the 4 fail (both on the
road with `cancelAndHoldAtTime`, and the second on the other road); after it 4 pass. No older test
was mended. Before the push: tsc 0; `npx vitest run tests/livesound` 27 files, 318 passed, 55 s; the
three `--check` exit 0; `references/approved` clean.

BEFORE AND AFTER (all MEASURED, 1 ms steps; each number is the render with the fade against the
render without it, in dB; "the line" is a straight line over the fade):

| What | How its lines were timed | Before | After |
|---|---|---|---|
| The stand-up, review.hand seed 27, 160.0 s (`nightend.mjs --step 1 --last 0.2`) | the list read (STATED by the take) | step 9 ms -83.62 dB, step 10 ms -105.03 dB (levels, not against) | 48 of 50 steps within 0.54 dB of the line (9 ms: -0.06 against -0.09; 34 ms: -6.19 against -6.20; 55 ms: -22.56 against -23.10); the last two: 57 ms -29.08 against -30.46, 58 ms -42.67 against -40.00; under -90 dB from 59 ms, every sample 0 from 64 ms |
| A stopped key after 1 s (`fadeshape.mjs --guard no --room no --stop 60`) | no line of a man in it | 12 ms into the fade -28.53 | 11 ms in -1.92 against -2.27; 14 of 50 steps over 1 dB from the line, the largest +9.57 at 49 ms in |
| after 10 s (`--stop 600`) | the same | -48.25 | 10 ms in -1.98 against -2.05; 6 of 50 over 1 dB, the largest -4.80 at 48 ms in |
| after 60 s (`--stop 3600`) | the same | -64.27 (11 ms in) | 11 ms in -2.06 against -2.27; 12 of 50 over 1 dB, the largest +10.86 at 49 ms in |
| The static's 18 ticks = 300 ms (`--id bed.radio_static --kind sound --fade 18 --stop 600`) | the same | 12 ms in -31.07 against -0.37 | 294 of 300 steps within 0.72 dB of the line (10 ms in -0.34 against -0.31; 60 ms in -1.99 against -1.96); the last 6 (294 to 299 ms in) off by -1.12 to -6.10 |
| The 10 s key with the guard and the room on, as the page has them | the same | 38 ms after the tick -27.39 | first moved step 35 ms after the tick; 9 ms in -1.78 against -1.83; 10 of 50 over 1 dB, the largest +15.83 at 49 ms in |

THE MANAGER'S MARK (within 1 dB of the line at every step read) IS NOT MET AT EVERY STEP, and here
is each number's cause as far as it is known. STATED, not proved: (1) at the line's last
milliseconds it falls 4 to 10 dB in one step, and `fadeshape.mjs` counts its line from the first
step that moved by 0.01 dB, a whole millisecond, so half a millisecond of error is worth several dB
there (the static: only its last 6 steps; the stand-up: only its last 2); (2) a placed sound goes
through the head's table, which spreads each sample over some milliseconds, and the piece of music
changes fast, so one 1 ms step of one render against the other is not the level alone (the stopped
key's steps before the last 5 ms, from -1.21 to +3.33 dB off); (3) with the room on, the room after the sound stands
over the line near its end. The static, a steady sound, holds the line; the master, which has no
table after it, holds the line. A sharper measure for the key: a steady made-up tone in place of the
music, and the line counted from the sample the fade starts on. NOT DONE.

NOT MEASURED, FOR `sound_engine_ten` (call 193 point 3, the four that are left): a cut line; the
table's turn under a voice; a row that sets level and rate (one pass of a siren, on the side
branch); the master at Sit down (the opening, `bedFadeSeconds` 0.5). NOT DONE, point 4: the guard's
three nights with `--page` after the mend (seeds 2, 3, 1987, the list read) beside call 191's table,
and once more ended as the page ends it (a flag that hands `standUpAtTick` to `renderTake`; the
first line says which ending). DONE AT 9:30 PM MT, on the lead's word: the side branch holds the mend. `origin/agent/sound-street`
= 1503a7ad, the merge of `agent/sound-limiter` c5954aef into it (never the other way). MEASURED on
it: tsc 0; `npx vitest run tests/livesound` 27 files, 318 passed, 50 s; the three `--check` exit 0.
NOT DONE: README.md says nothing of call 193 yet.

M104 point 4, the sirens' count of 35 nights (`sirencount.mjs`): the player's hands were played by
the engine's own autoplay: `sirenNight` of `src/capture/testing/sirens.ts` calls
`startNight({ preset: "night.first", seed, mode: "capture", autoplay: true })` (STATED, read in the
code; not the driver of a browser, not a script of mine). It ran on the side branch, tree 14af2d3c;
the merge c4af0d0c came near its end and moved only `src/core/HANDOVER.md`. Whether the run ended
before that merge: UNKNOWN.

## After the hand-over mail: one stopped key's fade (MEASURED, 9:04 to 9:08 PM MT)

`node src/sound/testing/fadeshape.mjs --guard no --room no --stop N` (5 s each; a new tool that
changes nothing and plays nothing). A made-up take of two rows: `radio.last_kiss_goodnight` played
under a key on tick 0 at the radio's place, and the row that stops that key on tick N with a fade of
3 ticks = 50.0 ms. Rendered twice, with the stop row and without it; each number is the stopped
render against the other in the same 1 ms step, in dB. No line of a man is in the take: nothing in it
is timed by the list or by silent lengths. Guard off and room off, so that what is left is the sound
itself. "A straight line" is counted from the first step that moved.

| The sound played before the stop | First step that moved, after the stop's tick | 5 ms later | 9 ms later | 12 ms later | 24 ms later | First step with every sample 0 |
|---|---|---|---|---|---|---|
| 1 s (`--stop 60`) | 24 ms | -24.38 dB | -28.08 dB | -28.53 dB | -31.59 dB | 86 ms |
| 10 s (`--stop 600`) | 24 ms | -30.34 dB | -46.02 dB | -48.25 dB | -50.94 dB | 86 ms |
| 60 s (`--stop 3600`) | 25 ms | -23.87 dB (4 ms later) | -52.95 dB (8 ms later) | -64.27 dB (11 ms later) | -66.83 dB (23 ms later) | 86 ms |
| a straight line over 50 ms would give (STATED, arithmetic) | | -1.01 dB | -1.83 dB | -2.50 dB | -5.85 dB | 50 ms after the first |

The longer the sound has played, the deeper the fall: the same shape as the stand-up's. STATED, by
the same reading of `ramp()`: the line runs from the gain's last event (the sound's start) to the
fade's end, so 12 ms into a 50 ms fade the gain is 38 / (1,000 x seconds played + 50): -28.83 dB
after 1 s, -48.45 dB after 10 s, -63.97 dB after 60 s (11 ms in: -63.75 dB). MEASURED beside it:
-28.53, -48.25, -64.27 dB. Differences 0.30, 0.20 and 0.52 dB.

With the guard and the room on, as the page has them (`node src/sound/testing/fadeshape.mjs`, the
10 s case): the first moved step is 28 ms after the stop's tick; 36 ms: -4.42 dB, 37 ms: -12.32 dB,
38 ms: -27.39 dB; from 39 ms to 109 ms the stopped render stands between -12.38 and -41.47 dB under
the other and no step is all zeros in the 110 ms read. What that later part is made of (the room
after the sound, or more): UNKNOWN, not taken apart.

In a real take this is the radio's own stop row (review.hand seed 27, tick 9,864, `fadeTicks` 3) and
the static's (tick 10,055, `fadeTicks` 18). NOT measured: the fade of 18 ticks, a cut line, the
table's duck, a row that sets a level, the master's second fade-in. Nothing that plays is changed.
Records: `out/work/sound/fadeshape.*.json` (not in git).

## What is not done

- (Written before call 193; the fall IS mended now, see "Call 193".) THE STAND-UP'S FALL IS NOT MENDED (job 4 (c), the finding). It is `player.ts`, so it is this
  folder's, but it moves what plays and the lead's rule for this sitting was to change nothing that
  plays. It waits for his word. Of the other fades that go through `ramp()`, one is measured after
  the hand-over mail (a stopped key, the part above); the rest are NOT measured.
- THE TOOLS DO NOT RENDER A STAND-UP. `sound:nightguard`, `sound:takepeak` and `sound:peakplaces`
  render a take to its last tick and one second more with the sound standing. Only
  `testing/nightend.mjs` renders the page's ending.
- (d) stopped at seed 55 (the list read) and 56 (silent lengths), not 60: the 20 machine minutes
  were used. `sirencount.mjs` writes its record only at its end, so a stopped run leaves none.
- `nightend.mjs`, `fadeshape.mjs` and `sirencount.mjs` have no test, and README.md's table of tools does not name
  `sirencount.mjs` (it lives on the side branch only).
- The records of the nights are in `out/work/` of my sandbox, which git does not keep: the six
  guard records and the kept takes of the street, the before and after records of call 191. Every
  one is made again by the command beside its table.
- NOT READ by me: `sound/SOUNDS.md`, the addenda 005, 010, 011, 012, `kit/shared/quality-bar.md`.
  Read in part: addendum 014, this folder's README.md.
- The lengths of the four radio pieces in the config and in the list differ by up to 0.049 s
  (MEASURED; told to the lead; neither file is mine; nothing changed).

## Every command, with its minutes (MEASURED on this machine: 4 cores, 7 GB)

| Command | Time |
|---|---|
| `npx tsc --noEmit` | 14 to 30 s |
| `npx vitest run tests/livesound` (26 files, 314 tests) | 50 to 65 s |
| `npm run sound:nightguard -- --seeds 2 --page` (the list read, street off) | 191 to 195 s |
| the same, seed 3 | 270 to 329 s |
| the same, seed 1987 | 310 to 377 s |
| the same on the side branch (street on, the list read): seed 2; seeds 3 and 1987 side by side with other work | 196 s; 412 s and 461 s |
| the same with `--silent-lengths` (street on): seeds 2, 3, 1987 | 182 s, 283 s, 323 s |
| `npm run sound:nightguard -- --seeds 2 --take-only` | 13 s |
| `npm run sound:dealtable -- --preset hand.whole --seed 2 --keep` | 34 s |
| `npm run sound:dealtable -- --preset review.hand --seed 27 --keep` | 5 s |
| `npm run take -- --preset review.hand --seed 27` | 22 to 46 s |
| `node src/sound/testing/sirencount.mjs --from A --to B` (side branch) | about 17 s of machine time a night with other work running; the engine owner STATES 2.6 min for 20 nights alone |
| `node src/sound/testing/nightend.mjs` (seed 2's night, on the side branch) | 140 s with two guards running; `--take review.hand.s27.take.json --step 1 --last 0.2`: 49 s |
| the whole `npx vitest run`, alone | 861.68 s (14.4 min) |

A WARNING, MEASURED: three renders of a night at once take all 7 GB (each browser 2.5 to 2.7 GB) and
the machine stops answering. Run two at the most. Two nights in one process cannot be timed two ways:
the page's `sound` keeps its list, so the list read and silent lengths need a process each.

## The exact next steps for a fresh owner

1. Read the lead's answer on `ramp()` (my mail of 8:36 PM MT). If he rules the mend: in `player.ts`,
   `ramp()`, after `p.cancelAndHoldAtTime(now)` write the gain's own value at `now`
   (`p.setValueAtTime(<the value it holds>, now)`), so the line starts at `now`. BEFORE and AFTER,
   measure: `node src/sound/testing/nightend.mjs --take out/work/takes/review.hand.s27.take.json --step 1 --last 0.2`
   (49 s; make the take first with `npm run take -- --preset review.hand --seed 27`). Before: step 9
   holds -83.62 dB and step 10 -105.03 dB. Then the three nights' guard again
   (`npm run sound:nightguard -- --seeds 2 --page`, then 3, then 1987; two at once at the most) and
   say every number that moved beside the table of call 191 above. The made-up audio of the tests
   (`testing/fake-audio.ts`) has no `cancelAndHoldAtTime`, so the tests take the other road of
   `ramp()` and do not see this: give the made-up audio that function in one test and hold the line's
   start there.
2. Measure the other fades of `ramp()` before saying anything of them: a cut line (line 482,
   `lineCutFadeSeconds` 0.06), a stopped key (`stopFadeSeconds` 0.05), the table's duck (428 to
   429), a row that sets a level (630 to 631). `testing/mouthguard.mjs` plays one line alone; a
   made-up take of two rows (a play, then a stop of its key) through `renderTake` and `chunk` reads
   the fall at 1 ms steps the same way `nightend.mjs` does.
3. If the lead wants the nights rendered as the page ends them: give `nightguard.mjs` and
   `takepeak.mjs` a flag that hands `standUpAtTick` to `renderTake`. Say in the first line which
   ending was rendered.
4. THE STREET. The side branch `agent/sound-street` is never merged into `agent/sound-limiter`. When
   the lead joins the street into `main`, the tree needs what commit 2382e100 holds: the three
   entries out of `plan.json`, PLAYED.md written by `npm run sound:played`, and the two tests' lines.
   Before any push of the side branch: `git fetch origin`, merge `origin/agent/core-street` and
   `agent/sound-limiter` into it (`git merge --no-ff -m ... -m "Co-authored-by: ..."`), `npx tsc --noEmit`,
   `npx vitest run tests/livesound`, the three `--check`.
5. M88: to count more seeds, `node src/sound/testing/sirencount.mjs --from 56 --to 120` on the side
   branch, and the same with `--silent-lengths`, in two shells (about 17 s of machine time a night).
   Let it end by itself so it writes its record.
6. Every number of a night or a take says "the list read" or "silent lengths". A new tool that makes
   a night in Node calls `readTheList()` of `testing/listread.ts` first and prints its `said`.
7. Before every commit: `git status --short references/approved` prints nothing. Before every push:
   `git fetch origin`, `git merge --no-ff ... origin/main`, `npx tsc --noEmit`, `npx vitest run tests/livesound`,
   `npm run -s sound:played -- --check`, `sound:ranked -- --check`, `sound:dealmark -- --check`.

# HAND-OVER of src/sound (the sound engine's eighth owner, sound_engine_eight)

Written Dec 2, 2026, 4:53 PM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
I started at 3:33 PM MT from 10e746ab (the seventh owner's last commit on the branch). Nobody in the
build can hear: nothing here says how anything sounds. Every number is marked MEASURED (I ran it and
read it), STATED (someone else said it, or it follows from reading code and was not run) or UNKNOWN.
This part is new and stands on top. The seventh owner's hand-over follows it whole, as he wrote it,
under its own title, and the sixth owner's after that; where they differ, the upper part is the
newer. `HANDOVER.md` beside this file is a one-line pointer to this file; leave it.

## What is pushed

Everything of mine is on `origin/agent/sound-limiter`. None of it is on `main`: only the lead writes
`main`. Read `git log -1 origin/agent/sound-limiter` for the last hash (this file's commit).

| Commit | What |
|---|---|
| 0d7aa977 | THE SIREN'S SOUND SIDE (M69, addendum 014): `soundingSpanOf(id, piece = 0)` in `book.ts`, given out by `index.ts`. `sound:ranked` writes each piece's span (start, end, seconds) into `ranked.json` from `public/audio/manifest.json`: 290 spans of 117 sounds that are not loops, 0 without one (MEASURED). `street.siren_pass`: [0.73, 10.19, 12]. 4 tests in `tests/livesound.ranked.test.ts` hold the spans to the list |
| b06bdb84 | Merge of `origin/main` 7c7f3f10. PUSHED at 3:40 PM MT |
| e31e4ed0 | M52, STEP 1, WHOLE: `plannedBook` reads the orders of `ranked.json` (on the page and in a take alike, never through `useBook`); RULE A at the head of `deal.ts` and in `TUNING.dealMarkSeconds` (0.4831, 0.5393, 0.3966, 0.4371, 0.1877 s; ticks 29, 32, 24, 26, 11); new `testing/dealmark.mjs` (`npm run sound:dealmark`, `-- --check`, `-- --json`), which measures the marks on the cuts; tests mended (`livesound.log`, `livesound.ranked`, `livesound.deal`); README; `PLAYED.md` |
| 7fdad93a | `DEALT.md` and `dealt/*.json` made again on e31e4ed0 |
| ef6c1b4d | `testing/drawdiff.mjs` (`npm run sound:drawdiff -- --before A --after B`): the plays whose drawn piece, tick or level changes between two takes; `tests/livesound.drawdiff.test.ts` (4 tests). PUSHED at 4:01 PM MT. STEP 1 ALONE ENDS HERE: a join that takes step 1 without step 2 takes this commit |
| cb4ce944 | M52, STEP 2: a dealt card's force follows the length of its flight. Config group `mix.dealForce` (lent by the lead at 3:55 PM MT) and one sentence in `mix.note`; `dealForceMapOf`, `forceOfFlight` in `deal.ts`; `sound:dealtable` logs the map's ends and each flight's force; 9 new tests and 2 older ones run with the group present and absent, in `tests/livesound.deal.test.ts`; README; `PLAYED.md` |
| 89ef5797 | `DEALT.md` and `dealt/*.json` made again on cb4ce944. PUSHED at 4:10 PM MT |
| 95c00853 | Merge of `origin/agent/core` 1242a7fe (the lead's order of 4:32 PM MT: the engine's befores and the M69 door) |
| f0bec287 | `PLAYED.md` made again after that merge: the row `street.siren_pass` now also names `src/talk/tuning.ts:27`; 193 files read |
| the last one | This file |

MEASURED before the push of 89ef5797: `npx tsc --noEmit` exit 0; `npx vitest run tests/livesound
tests/core tests/config tests/game.night.test.ts tests/tools.checks.test.ts` 29 files, 378 tests
passed, 0 failed, 66 s (run on cb4ce944's tree before its commit; after it the five files I touched
again: 61 passed); `npm run -s sound:played -- --check`, `sound:ranked -- --check` and
`sound:dealmark -- --check` exit 0; `git status --short references/approved` printed nothing.

MEASURED before the push of this file (7a3b22ef, 4:54 PM MT): `npx tsc --noEmit` exit 0;
`npx vitest run tests/livesound` 24 files, 304 tests passed, 0 failed, 42 s; the three `--check`
exit 0; `references/approved` untouched; `origin/main` still 7c7f3f10.

THE WHOLE `npx vitest run`, MEASURED twice, each time alone on the machine:

| Tree | When (PM MT) | Test files | Tests | Time | Exit |
|---|---|---|---|---|---|
| 89ef5797 (step 1 and step 2, before the merge of `agent/core`) | 4:22:35 to 4:34:26 | 161: 156 passed, 2 failed, 3 skipped | 1741: 1701 passed, 2 failed, 38 skipped | 710.66 s | 1 |
| f0bec287 (the same with `agent/core` 1242a7fe merged in; the pushed head before this file) | 4:36:26 to 4:52:12 | 169: 165 passed, 1 failed, 3 skipped | 1779: 1740 passed, 1 failed, 38 skipped | 946.32 s | 1 |

The failed tests, all known to the lead, none the sound engine's, none mended by me:
- On both trees: `tests/sound.notebuy.test.ts`, "what may be bought on the note > the laugh's
  string is the script's, and the two rows are in the scene's order".
- On 89ef5797 only: `tests/pipeline-faces.test.ts`, "the mood of every row is committed data
  (kit/14, section 5) > row_moods.json is what the script's how and to give today, and names only
  moods of the table". It passes on f0bec287.

The 38 skipped tests, the same on both trees, by file (each is a `skipIf` or `runIf` on a file
that is not on this machine; the reasons are the seventh owner's reading, STATED):
`tests/faces.body.sal.test.ts` 8, `tests/faces.head.test.ts` 8, `tests/look.winding.test.ts` 4,
`tests/scene.sal.joined.test.ts` 13, `tests/scene.sal.played.test.ts` 1,
`tests/scene.sal.loading.test.ts` 1, `tests/scene.sal.places.test.ts` 1,
`tests/pipeline-faces.test.ts` 2.
No test of `tests/livesound*.test.ts` is skipped or failed on either tree. Nothing of step 1 or of
step 2 fails.

## What is not pushed, and why

- Nothing of mine is left on the machine only. No work is half done in the tree.
- NOT BUILT, not mine today: the line that writes the row of `street.siren_pass` (the room's
  schedule). See THE SIREN below.
- NOT BUILT, closed: the true peak between samples (M67). The page's limit is -0.1 dB.
- STEP 2 IS NOT IN THE NEXT JOIN (the lead, 3:55 PM MT): "It goes to the manager by name with its
  own join and its numbers". Its numbers are below.

## The jobs, as the lead ordered them, and what stands

### JOB 1, set-up. DONE.

Clone, `npm ci`, merge of main, `npx tsc --noEmit` exit 0, `npx vitest run tests/livesound` 23 files
283 passed, both `--check` exit 0, `references/approved` untouched (all MEASURED at 3:35 PM MT).

### JOB 3, THE SIREN'S SOUND SIDE (M69). DONE, PUSHED (0d7aa977), AGREED WITH THE ENGINE'S OWNER.

- THE ONE CALL, agreed by `/root/engine_owner_eight` at 3:41 PM MT as I wrote it:
  `soundingSpanOf(id, piece = 0)` from `src/sound` gives `{ start, end, seconds }` in seconds, or
  null for an id or a piece with no span (a loop, a sound that does not ship). It reads
  `ranked.json`, written by `sound:ranked` from the list; no number is written by hand. What
  "sounding" means in the list (the first and last sample over the cutter's floor) is STATED by the
  list's key and the seventh's reading; I did not measure it on a file.
- The engine's side (STATED by its owner; its commit 4d96069d on `agent/core`): `src/core/systems.ts`
  hands `soundingSpanOf` to the talk; the talk reads `.end` only; null is a fault and no siren
  starts; `TUNING.sirenSeconds` goes.
- OPEN, NOBODY'S TODAY: who writes the row of `street.siren_pass`. The engine gives the room's
  schedule two calls from `src/talk`: `sirenDue(world): boolean` and
  `sirenStartTick(world): number | null`. The row is written on the tick where
  `sirenStartTick(world) === world.tick`. A sound starts on the tick its row is written
  (`sounding`, `src/sound/log.ts`). `PLAYED.md` still says the row plays "nothing" today.

### JOB 2, M52 STEP 1. DONE, PUSHED (e31e4ed0, 7fdad93a, ef6c1b4d), TABLES SENT at 4:01 PM MT.

THE MINUTES THE MANAGER ASKED FOR ("Tell me if step 1 alone passes 2 hours."): step 1 took 28
minutes, 3:33 to 4:01 PM MT, MEASURED by the clock, with the set-up and the siren's side inside
them. The seventh owner's first part of it (the tool and the file, 950d6fc6) is not in that count.

- RULE A: the mark of a piece is its loudest sample, measured once on the cut
  (`audio/sfx/cuts/cards.deal.piece<N>.wav`) by `npm run sound:dealmark`. MEASURED: 0.4831, 0.5393,
  0.3966, 0.4371, 0.1877 s. One number moved: piece 1, 0.4938 to 0.4831 s, tick 30 to 29. A test
  holds each shipped set's own loudest sample (opus and mp3) within one tick of the mark.
- THE DRAW: `plannedBook` reads `ranked.json`. `tests/livesound.ranked.test.ts` holds that
  `book.ts`, `drawdiff.mjs` and `ranked.mjs` are the only readers, and that no line of `src/` or
  `tools/` calls `useBook(`.
- WHAT CHANGED IN THE TAKES (MEASURED by `sound:drawdiff`, main 7c7f3f10 against step 1):

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| Take | Rows | Plays | Plays whose piece changed | By sound (changed of plays) |
|---|---|---|---|---|
| review.hand, seed 27 | 365 | 338 | 86 | cards.deal 45 of 56, money.push 26 of 26, cards.slide 8 of 8, cards.toss 3 of 3, cards.flip 2 of 5, table.knock 2 of 4 |
| night, seed 2 | 1869 | 1468 | 469 | cards.deal 256 of 337, money.push 132 of 132, cards.slide 39 of 39, cards.flip 16 of 30, table.knock 14 of 21, cards.toss 12 of 18 |

  At plain force `cards.deal` now draws among the files .3, .4 and .5; .1 and .2 are never drawn.
- `DEALT.md` on step 1: hand.whole seed 2: 27 cards, 27 sounds, worst 4.4 ms, shut-outs 0 (16
  before), none left 0; review.hand seed 27: 4.4 ms, shut-outs 0 (15 before), none left 0. Worst
  before: 6.0 ms.
- A FINDING, told to the lead: the same piece twice running BY THE LOG'S ORDER (the order the
  pieces start) is 5 and 4 times; before it was 0. By the order the cards REST it is 0 and 0, and
  the rule (B174) is by rest. Nothing was changed for it.
- `beer.cap` ships 1 piece where the planner promises 2. `plannedBook` gives it the one order [0].
  It has 0 plays in both takes.

### JOB 4, M52 STEP 2. DONE, PUSHED (cb4ce944, 89ef5797). NOT IN THE NEXT JOIN.

- THE MAP (starting numbers, mine, logged; the manager: "A starting map, its owner's, logged"):
  config `mix.dealForce`: `shortFlightSeconds` 0.5, `longFlightSeconds` 0.7, `shortForce` 0.45,
  `longForce` 0.55. Force 0.45 for a flight of 30 ticks or under, 0.55 for 42 ticks or over, even
  between. `DEALT.md` prints the map's ends and the force of each flight of each take.
- GROUP ABSENT = STEP 1 TO THE DIGIT. A test holds it on seeds 2 and 27. MEASURED once on a real
  take as well: with the group taken out of the config, review.hand seed 27 has step 1's sha256
  (91bec63a...) and `sound:drawdiff` says "No play differs in piece, tick or level."
- No line was needed in `src/core/required-keys.json`: the group is optional, and the core and
  config tests pass with it present (MEASURED, the 378 above).
- MEASURED, group present, step 2 against step 1's takes:

| Flight, ticks | Force | Level against plain force, dB | Cards, review.hand seed 27 | Cards, night seed 2 |
|---|---|---|---|---|
| 30 | 0.45 | -0.90 | 41 | 250 |
| 38 | 0.516667 | +0.30 | 8 | 48 |
| 39 | 0.525 | +0.45 | 2 | 12 |
| 41 | 0.541667 | +0.75 | 5 | 27 |

  The levels were read on the takes' own rows, step 2's level over step 1's, card by card (the
  seeded spread is the same in both and falls out). Cards whose piece changes: 0 of 56 and 0 of
  337. Ticks changed: 0. No sound but `cards.deal` differs.
- `DEALT.md` on step 2: every count as on step 1 (27 of 27, worst 4.4 ms, shut-outs 0, none left
  0, same piece by rest 0, by the log 5 and 4). Cards whose level lies further from their force's
  level than the seeded spread: 0 and 0.
- WHY THESE NUMBERS MOVE NO DRAW (STATED by the arithmetic, and MEASURED above on two takes): the
  draw aims at `round(force x 4)` among five pieces, and that is 2 from force 0.375 up to 0.625.
  A map whose ends leave that span WILL change pieces: run `sound:drawdiff` before naming it.

### WHAT THE PAGE WOULD PLAY DIFFERENTLY WITH STEP 2 AGAINST STEP 1, ROW BY ROW (for M36).

Asked by the lead at 4:32 PM MT. MEASURED on the takes' own rows of the sound log, row against row.
A row is one line of the sound log: a tick, a sound, a piece, a level.

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| Take | Rows of the log | Rows that differ | Of them `cards.deal` | Rows of any other sound that differ | Piece changed | Tick changed | Level -0.90 dB (flight 30 ticks) | +0.30 dB (38) | +0.45 dB (39) | +0.75 dB (41) |
|---|---|---|---|---|---|---|---|---|---|---|
| review.hand, seed 27 | 365 | 56 | 56 of 56 | 0 | 0 | 0 | 41 | 8 | 2 | 5 |
| night, seed 2 | 1869 | 337 | 337 of 337 | 0 | 0 | 0 | 250 | 48 | 12 | 27 |
| night, seed 3 | 2700 | 528 | 528 of 528 | 0 | 0 | 0 | 402 | 72 | 18 | 36 |
| night, seed 1987 | 3258 | 632 | 632 of 632 | 0 | 0 | 0 | 478 | 92 | 23 | 39 |

- In words: with step 2 every dealt card's sound keeps its tick, its piece and its place, and
  its level moves by one of four steps. A card with the shortest flight (30 ticks, 0.5 s) plays
  0.90 dB lower than on step 1; a card with a flight of 38, 39 or 41 ticks plays 0.30, 0.45 or
  0.75 dB higher. Nothing else in the log differs: no field of a `cards.deal` row but its level,
  and no row of any other sound.
- What the guard does with it (the tables below): no hold, no sample count and no deepest change
  moves on the review hand or on the three nights.
- HOW THE "STEP 1" TAKES WERE MADE: review hand and night seed 2 on ef6c1b4d itself. Nights 3 and
  1987 on 89ef5797 with the group `mix.dealForce` taken out of the config for the run (then put
  back; `git status` clean). That such a take is step 1's to the digit is MEASURED on the review
  hand (the same sha256) and held by a test on seeds 2 and 27; for nights 3 and 1987 it is STATED.
- The same on the merged tree (with `agent/core` 1242a7fe): UNKNOWN, not run by me. The lead
  measures the join's worktree.

Every `cards.deal` row of the review hand (seed 27), in the log's order:

| # | Tick | Piece (file) | Level on step 1 (gain) | Level on step 2 (gain) | Change, dB |
|---|---|---|---|---|---|
| 1 | 912 | cards.deal.4 | 0.316050 | 0.284840 | -0.90 |
| 2 | 940 | cards.deal.3 | 0.297481 | 0.268105 | -0.90 |
| 3 | 948 | cards.deal.5 | 0.336648 | 0.348520 | +0.30 |
| 4 | 950 | cards.deal.4 | 0.381057 | 0.343428 | -0.90 |
| 5 | 965 | cards.deal.3 | 0.417160 | 0.375966 | -0.90 |
| 6 | 984 | cards.deal.4 | 0.330834 | 0.342501 | +0.30 |
| 7 | 1001 | cards.deal.4 | 0.298710 | 0.269213 | -0.90 |
| 8 | 1003 | cards.deal.5 | 0.360108 | 0.324547 | -0.90 |
| 9 | 1029 | cards.deal.5 | 0.342585 | 0.308755 | -0.90 |
| 10 | 1035 | cards.deal.4 | 0.366143 | 0.385681 | +0.45 |
| 11 | 1054 | cards.deal.5 | 0.321243 | 0.289520 | -0.90 |
| 12 | 1054 | cards.deal.3 | 0.313784 | 0.282798 | -0.90 |
| 13 | 1079 | cards.deal.5 | 0.305736 | 0.275544 | -0.90 |
| 14 | 1085 | cards.deal.4 | 0.400297 | 0.414414 | +0.30 |
| 15 | 1092 | cards.deal.3 | 0.324379 | 0.292346 | -0.90 |
| 16 | 1115 | cards.deal.4 | 0.308852 | 0.278353 | -0.90 |
| 17 | 1117 | cards.deal.5 | 0.339999 | 0.306424 | -0.90 |
| 18 | 1140 | cards.deal.4 | 0.326117 | 0.293913 | -0.90 |
| 19 | 1151 | cards.deal.5 | 0.402742 | 0.416945 | +0.30 |
| 20 | 1168 | cards.deal.5 | 0.333477 | 0.300546 | -0.90 |
| 21 | 2692 | cards.deal.4 | 0.360570 | 0.324964 | -0.90 |
| 22 | 2700 | cards.deal.3 | 0.405195 | 0.365182 | -0.90 |
| 23 | 2704 | cards.deal.4 | 0.357842 | 0.322506 | -0.90 |
| 24 | 4473 | cards.deal.4 | 0.379723 | 0.414091 | +0.75 |
| 25 | 4481 | cards.deal.3 | 0.406277 | 0.443048 | +0.75 |
| 26 | 4482 | cards.deal.5 | 0.305662 | 0.333327 | +0.75 |
| 27 | 4840 | cards.deal.3 | 0.375754 | 0.338649 | -0.90 |
| 28 | 4847 | cards.deal.5 | 0.354338 | 0.319347 | -0.90 |
| 29 | 4859 | cards.deal.5 | 0.299105 | 0.269569 | -0.90 |
| 30 | 9692 | cards.deal.4 | 0.322815 | 0.290937 | -0.90 |
| 31 | 9715 | cards.deal.3 | 0.322450 | 0.333821 | +0.30 |
| 32 | 9730 | cards.deal.4 | 0.353529 | 0.318619 | -0.90 |
| 33 | 9733 | cards.deal.5 | 0.333037 | 0.300150 | -0.90 |
| 34 | 9758 | cards.deal.5 | 0.416613 | 0.375472 | -0.90 |
| 35 | 9764 | cards.deal.4 | 0.378257 | 0.391597 | +0.30 |
| 36 | 9770 | cards.deal.3 | 0.396078 | 0.356966 | -0.90 |
| 37 | 9794 | cards.deal.4 | 0.324239 | 0.292220 | -0.90 |
| 38 | 9796 | cards.deal.5 | 0.317544 | 0.286186 | -0.90 |
| 39 | 9817 | cards.deal.3 | 0.347018 | 0.365535 | +0.45 |
| 40 | 9834 | cards.deal.5 | 0.365010 | 0.328966 | -0.90 |
| 41 | 9834 | cards.deal.3 | 0.304833 | 0.274731 | -0.90 |
| 42 | 9859 | cards.deal.5 | 0.374644 | 0.337648 | -0.90 |
| 43 | 9867 | cards.deal.3 | 0.342711 | 0.354797 | +0.30 |
| 44 | 9870 | cards.deal.4 | 0.303344 | 0.273389 | -0.90 |
| 45 | 9895 | cards.deal.4 | 0.321304 | 0.289576 | -0.90 |
| 46 | 9897 | cards.deal.5 | 0.303856 | 0.273850 | -0.90 |
| 47 | 9920 | cards.deal.4 | 0.388118 | 0.349791 | -0.90 |
| 48 | 9931 | cards.deal.5 | 0.314140 | 0.325219 | +0.30 |
| 49 | 9948 | cards.deal.5 | 0.392433 | 0.353681 | -0.90 |
| 50 | 12358 | cards.deal.4 | 0.331353 | 0.298632 | -0.90 |
| 51 | 12372 | cards.deal.3 | 0.310608 | 0.279936 | -0.90 |
| 52 | 12379 | cards.deal.5 | 0.313033 | 0.282121 | -0.90 |
| 53 | 14404 | cards.deal.3 | 0.337428 | 0.367968 | +0.75 |
| 54 | 14411 | cards.deal.5 | 0.330910 | 0.360860 | +0.75 |
| 55 | 14574 | cards.deal.5 | 0.402967 | 0.363175 | -0.90 |
| 56 | 14746 | cards.deal.3 | 0.393597 | 0.354730 | -0.90 |

### THE JOIN'S NUMBERS (M41's measure), step 1 and step 2. No M41 alarm in any of them.

Takes' sha256:

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| Take | main 7c7f3f10 | step 1 (ef6c1b4d) | step 2 (89ef5797) |
|---|---|---|---|
| review.hand, seed 27 | 1b1cbd67706e330f1aab5c9b93510a1d32e2c13601c043cace5b40b9ef158d9d | 91bec63a1814e122dc0ad08d4a767a2ad1d55bd5b0b75390343f6ed0f7496473 | 9dbb9a2a9e946ebaaeba741f50deec327a5a613229774c43d493c927490b1246 |
| night, seed 2 | 10d25168509e1535b99d3933b3511e155cd90b6c4b9e40db6d950a314ecc77db | f2b7f81c299521fd77b63c7535e47cb4a32d70972fdd6f53ed960376b47c0f66 | 82b2d4383724590cd0a54f85c8980d326ad269511225db2229cdcb2a8bd1f392 |

The three join commands on the review hand (all exit 0, all MEASURED):

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| | step 1 | step 2 |
|---|---|---|
| `take -- --preset review.hand --seed 27` | 365 rows | 365 rows |
| `sound:nightguard -- --take ... --page`: samples over -1 dB before the limiter, after | 664, 0 | 664, 0 |
| stretches the limiter works in, with no voice | 11, 0 | 11, 0 |
| holds, samples, time, deepest change | 15, 632, 438 ms, -2.210 dB | 15, 632, 438 ms, -2.210 dB |
| rows, started | 365, 204 | 365, 204 |
| samples over the line by a hair (B199, counted, no fault) | 1 | 2 |
| `sound:takepeak -- --take ...`: true peak, verdict, loudness | -0.82 dB (-0.8153), "No fault", -20.268 LUFS | -0.82 dB (-0.8153), "No fault", -20.268 LUFS |

The nights through `sound:nightguard -- --seeds <n> --page`, one at a time (all exit 0, MEASURED):

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays).

| Night | | Holds | Samples | Time | Deepest change | Stretches, with no voice | Rows, started | Hair samples |
|---|---|---|---|---|---|---|---|---|
| seed 2 | step 1 | 25 | 920 | 763 ms | -2.916 dB | 22, 0 | 1869, 1562 | 6 |
| seed 2 | step 2 | 25 | 920 | 763 ms | -2.916 dB | 22, 0 | 1869, 1562 | 5 |
| seed 3 | step 1 | 23 | 938 | 675 ms | -2.733 dB | 20, 0 | 2700, 2269 | 2 |
| seed 3 | step 2 | 23 | 938 | 675 ms | -2.733 dB | 20, 0 | 2700, 2269 | 1 |
| seed 1987 | step 1 | 25 | 1197 | 984 ms | -2.833 dB | 21, 0 | 3258, 2712 | 4 |
| seed 1987 | step 2 | 25 | 1197 | 984 ms | -2.833 dB | 21, 0 | 3258, 2712 | 5 |

Step 2 moves no hold, no sample count and no deepest change in any of the four. Only the count of
samples over the line by a hair moves, by one each way.

Before step 1 (the seventh owner's counts, STATED, not run by me): seed 2: 25 holds, 921 samples,
-2.917 dB; seed 3: 23, 938, -2.733 dB; seed 1987: 25, 1196, -2.834 dB.

### JOB 5, the whole run. DONE TWICE, SENT.

The counts and the names are under "What is pushed" above. The second run was the lead's order of
4:32 PM MT, after the merge of `origin/agent/core` 1242a7fe and `npm run sound:played`.
`tests/livesound.played.test.ts` failed 1 of 16 on `agent/core` (STATED by the engine's owner)
because `PLAYED.md` was stale there; it passes on f0bec287 (MEASURED).

`origin/agent/core` moved on to 980b9402 at about 4:50 PM MT. It is NOT merged here: the lead
ordered 1242a7fe. After any merge of it, run `npm run -s sound:played -- --check`.

THE LEAD'S WORD ON THE JOIN (4:32 PM MT): join 32 takes step 2 (cb4ce944, 89ef5797) only if this
whole run and his own on the join's worktree pass; otherwise he joins at ef6c1b4d (step 1).

## Requests in other folders, and what I touched there

- `config/showcase.json`: the group `mix.dealForce` and its one sentence at the end of `mix.note`,
  both lent by the lead at 3:55 PM MT. Nothing else.
- `package.json`: two lines, the scripts `sound:dealmark` and `sound:drawdiff`.
- `tools/`, `pipeline/sound/`, `public/audio/`, `sound/sounds.json`, `src/core/`, `src/game/`,
  `src/talk/`, `src/scenes/`, `src/main.ts`, `kit/`, `script/`: read only. No paid call, no
  credential, nothing bought. No browser closed by name.
- OPEN REQUESTS TO THE LEAD: (1) put `npm run -s sound:ranked -- --check` and
  `npm run -s sound:dealmark -- --check` into the join's checks (the first is the seventh's
  request, still open as far as I know: UNKNOWN). (2) Who writes the row of `street.siren_pass`.
  (3) Step 2's naming to the manager, with the tables above.

## Every command I ran, with its time (MEASURED on this machine: 4 cores)

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| Command | Time |
|---|---|
| `npm ci` | under 1 min |
| `npx tsc --noEmit` | 5 to 15 s |
| `npx vitest run tests/livesound` (24 files, 304 tests) | 42 to 56 s |
| `npx vitest run tests/livesound tests/core tests/config tests/game.night.test.ts tests/tools.checks.test.ts` (29 files, 378 tests) | 66 s |
| `npx vitest run tests/game.night.test.ts tests/sound tests/take` | 35 s |
| `npm run -s sound:played`, `sound:ranked`, `sound:dealmark`, each with or without `-- --check` | about 1 s each |
| `npm run -s sound:drawdiff -- --before A --after B` | 1 to 7 s |
| `npm run -s take -- --preset review.hand --seed 27` | 27 s |
| `npm run -s sound:nightguard -- --take out/work/takes/review.hand.s27.take.json --page` | 33 to 34 s |
| `npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json` | 19 to 21 s |
| `npm run -s sound:nightguard -- --seeds 2 --take-only` (seeds 3 and 1987 alike; writes `out/work/takes/night.first.s<n>.take.json`) | 13 to 14 s |
| `npm run -s sound:dealtable -- --preset hand.whole --seed 2 --keep` | 35 to 42 s |
| `npm run -s sound:dealtable -- --preset review.hand --seed 27 --keep` | 5 s |
| `npm run -s sound:nightguard -- --seeds 2 --page` | 188 to 192 s |
| `npm run -s sound:nightguard -- --seeds 3 --page` | 269 to 270 s |
| `npm run -s sound:nightguard -- --seeds 1987 --page` | 309 to 316 s |
| the whole `npx vitest run`, alone | 711 s (11.8 min) on 89ef5797; 946 s (15.8 min) with `agent/core` merged in |

The whole chain for one step (two tables, one take, the three join commands, the night's take,
three nights) is about 15 minutes. Long jobs were started with `(set -m; cmd >log 2>&1 &)`. Disk
free: 16 GB (MEASURED, `df -h`, 4:10 PM MT).

## The next steps for a fresh owner, in order

1. `git fetch origin`, check out `agent/sound-limiter`, `npm ci`, merge `origin/main` with both
   messages (`git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main`).
   Then `npx tsc --noEmit`, `npx vitest run tests/livesound`, and the three checks:
   `npm run -s sound:played -- --check`, `npm run -s sound:ranked -- --check`,
   `npm run -s sound:dealmark -- --check`. If one exits 1, run it without `--check`, read the diff,
   commit.
2. If the list (`public/audio/manifest.json`) or a cut of `cards.deal` changes: run `sound:ranked`
   and `sound:dealmark`. A changed mark changes the takes; a changed order changes the draws. Name
   both to the lead before the join, with `sound:drawdiff` between a take before and a take after.
3. If the lead or the manager changes the map of step 2: change the four numbers of
   `mix.dealForce` only (the lead lends the key each time; ask). Then, in this order: the tests,
   `sound:dealtable` twice with `--keep`, the take, the three join commands, the three nights one
   at a time, `sound:drawdiff` against the takes before. M41's alarm (a deepest change over 5 dB in
   plain play at the seat, or a hold with no voice in it) goes to the lead before anything else.
4. If a step is joined without the other: step 1 alone is ef6c1b4d. With the group `mix.dealForce`
   out of the config, the code of step 2 gives step 1's takes to the digit.
5. The siren: when the room's schedule has an owner, the row of `street.siren_pass` is written on
   the tick where `sirenStartTick(world) === world.tick` (`src/talk`). Then run `sound:played`: it
   will say the row plays today.
6. A dealt row's `speed` is still 0 and never read. A row with no `leaveTick` or `restTick` has
   plain force.
7. The same piece twice running by the log's order (5 and 4 in the two takes): only on the lead's
   word. The rule is by rest, and by rest it is 0.
8. The seventh owner's steps 5 to 8 below still stand. His steps 2, 3 and 4 are done by this part.
9. The takes and the nights were not run by me on the merged tree (with `agent/core` in): their
   sha256 and counts there are UNKNOWN. If the lead asks, it is the 15-minute chain above.
10. On my machine only, and gone with it: `/tmp/before/` (takes on main), `/tmp/after/` (takes and
   logs of step 1), `/tmp/step2/` (takes and logs of step 2), `/tmp/rows/` (the nights' takes of
   seeds 3 and 1987 with and without the group), `/tmp/tools/` (the two run scripts), and the
   records in `out/work/sound/` and `out/work/takes/`. The row-by-row table above was made by a
   one-off script on those takes; `npm run -s sound:drawdiff -- --before A --after B` gives the
   same counts by sound.

---

# HAND-OVER of src/sound (the sound engine's seventh owner, sound_engine_seven)

Written Dec 2, 2026, 3:30 PM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
I started at 2:27 PM MT from 0174f674 (the sixth owner's last commit on the branch). Nobody in the build can hear:
nothing here says how anything sounds. Every number is marked MEASURED (I ran it and read it),
STATED (someone else said it, or it follows from reading code and was not run) or UNKNOWN. This part
is new and stands on top. The sixth owner's hand-over follows it whole, as he wrote it, under its
own title; where the two differ, this part is the newer. `HANDOVER.md` beside this file is a
one-line pointer to this file; leave it.

## What is pushed

Everything of mine is on `origin/agent/sound-limiter`. None of it is on `main`: only the lead writes
`main`. Read `git log -1 origin/agent/sound-limiter` for the last hash (this file's commit and the
merge after it).

| Commit | What |
|---|---|
| 6877101b | Merge of `origin/main` bf4e5d24 |
| 4aa4898f | THE TOOL'S EXIT (the lead's ruling of 2:32 PM MT, M41 points 3 and 4, M67): `sound:takepeak` with the page's guard faults by the page's two limits. New: `testing/peaks.mjs`, `testing/peakplaces.mjs` (`npm run sound:peakplaces`), `TUNING.pageTruePeakMaxDb` (-0.1) and `TUNING.pageSampleHairDb` (0.00001), `renderTake` options `set` and `rate`, `sound:nightguard` flags `--take-only` and `--keep-take`, `tests/livesound.peaks.test.ts` (12 tests) |
| d45499fe | Merge of `origin/main` fd119af6 (join 31, addendum 013) |
| b4b5af18 | A type fix in the peaks test (tsc). PUSHED at 2:46 PM MT |
| 5fb887c4 | M60 (the lead's ruling B267): `peanut.ts`, `peanutOnHead`; `underDb` in `sounding`; the config key `mix.peanutOnHairDb` (-6) and one sentence in the `mix` note; `plan.json` (the words of `peanut.head`); `testing/played.mjs` (a function that waits for a caller); `PLAYED.md`; `tests/livesound.peanut.test.ts` (13 tests) |
| f9d655a8 | Job 6: `tests/livesound.held.test.ts` (3 tests): the two held rows are silent and counted. PUSHED at 2:53 PM MT |
| 950d6fc6 | M52, step 1, its first part: `npm run sound:ranked`, `src/sound/ranked.json`, `tests/livesound.ranked.test.ts` (6 tests). NOTHING READS THE FILE. README rows |
| e50fbfb1 | Merge of `origin/main` 9012fed4 (addendum 014, records). PUSHED at 3:17 PM MT. THE WHOLE RUN BELOW IS ON THIS COMMIT |
| the last ones | This file, and the merge of `origin/main` before its push |

MEASURED on e50fbfb1 before its push: `npx tsc --noEmit` exit 0; `npx vitest run tests/livesound`
23 files, 283 tests passed, 0 failed, 46 s; `npm run -s sound:played -- --check` exit 0;
`npm run -s sound:ranked -- --check` exit 0; `git status --short references/approved` printed
nothing.

THE WHOLE `npx vitest run`, MEASURED once, alone on the machine, on e50fbfb1, 3:17:24 to 3:30:02 PM MT:
160 test files: 155 passed, 2 failed, 3 skipped. 1720 tests: 1680 passed, 2 failed, 38 skipped.
757.93 s. Exit 1.

The 2 failed tests, both known to the lead on this main (his mail of 2:43 PM MT), neither the
sound engine's, neither mended by me:
- `tests/pipeline-faces.test.ts`, "the mood of every row is committed data (kit/14, section 5) >
  row_moods.json is what the script's how and to give today, and names only moods of the table".
- `tests/sound.notebuy.test.ts`, "what may be bought on the note > the laugh's string is the
  script's, and the two rows are in the scene's order".

The 38 skipped tests, by file, and why (each is a `skipIf` or `runIf` on a file that is not on
this machine):
- `tests/faces.body.sal.test.ts`, 8: no built body file of Sal.
- `tests/faces.head.test.ts`, 8: no built head file.
- `tests/look.winding.test.ts`, 4: no built head file.
- `tests/scene.sal.joined.test.ts`, 13: no built files of Sal ("film").
- `tests/scene.sal.played.test.ts`, 1: no body file.
- `tests/scene.sal.loading.test.ts`, 1: no built files of Sal.
- `tests/scene.sal.places.test.ts`, 1: no built files of Sal.
- `tests/pipeline-faces.test.ts`, 2: no pinned dictionary on the machine, and no built head of Sal.
No test of `tests/livesound*.test.ts` is skipped or failed.

## What is not pushed, and why

- THE MEND OF THE TRUE PEAK BETWEEN SAMPLES (the brief's job 2 (b) to (d)): CLOSED BY THE MANAGER'S
  CALL M67 (2:56 PM MT): "No mend that holds the peak between samples is built, switched on or
  off." I had started it at 2:54 PM MT, after M60 was pushed, as the lead's order of 2:32 PM MT had
  it (a switch, off). The lead's mail with M67 came at 2:59 PM MT. I stopped, and took every line
  of it out of my tree (`git checkout` of the seven files). It was never committed and never
  pushed, and it is on no branch. Do not build it again without a new word of the manager.
- M52, STEP 1, the part that changes what plays: NOT BUILT, by the lead's word of 3:04 PM MT.
  `plannedBook` does not read `ranked.json`. Its plan, by file and line, is below.
- M52, step 2 (the dealt card's force by its flight, the naming, M41's measure): not started.
- THE SIREN (M69, addendum 014): nothing built, by the lead's word. What I read is below.

## The jobs, as the lead ordered them, and what stands

The brief's order was changed by the lead's mails of 2:32, 2:40, 2:43, 2:59 and 3:04 PM MT.

### THE PAGE'S LIMIT (the brief's job 2, M41 point 3, B268, M67). SETTLED.

The brief's job 2 called a true peak of -0.82 dB on the page a fault (B261). The kit says otherwise
and the kit wins: M41, point 3, as this README has it under "WHOSE LIMIT IS WHOSE". The lead agreed
at 2:32 PM MT (B261 withdrawn as B268) and the manager at 2:56 PM MT (M67): "The page's own limit
is the guard's: true peak at or under -0.1 dB, and no sample over -1.0 dB after the limiter. -1.0
dB true peak is the rule for a take's file and for a finished video".

THE TOOL (4aa4898f): `npm run sound:takepeak` on a take through the page's guard faults when the
true peak is over `TUNING.pageTruePeakMaxDb` (-0.1 dB), or when a sample stands over
`mix.truePeakMaxDb` (-1.0 dB) by more than `TUNING.pageSampleHairDb` (0.00001 dB; B199's hair is
counted and printed and is no fault). It still prints the true peak beside -1 dB as a number. With
`--guard curve` or `--no-guard` it is a measure of one guard against `mix.truePeakMaxDb`, as
before. The rule is `takepeakVerdict` in `testing/peaks.mjs`; `tests/livesound.peaks.test.ts` holds
it. No number of the kit or of the config was changed. The mixer does not use this tool: its own
hold at -1 dB is `tools/lib/mixer.mjs` lines 763 to 766 and `tools/mix.mjs` line 494 (READ).

BEFORE AND AFTER, the review hand (seed 27): before, exit 1 on main 02c76266 (STATED by the sixth
owner, -0.87 dB) and on 8f7401b2 and fd119af6 (MEASURED, -0.82 dB). After, MEASURED on f9d655a8:
exit 0; "True peak -0.82 dB ... over by 0.18 dB"; "true peak at or under -0.1 dB (point 3): held,
under by 0.72 dB"; highest sample -0.999999 dB, 2 over by 8.72e-7 dB at the most, a hair; 20.2 s.

THE JOIN'S CHECK LIST, given to the lead at 3:00 PM MT and taken by him (from join 32). On a clean
tree that holds 4aa4898f, after `npm ci`:
1. `npm run -s take -- --preset review.hand --seed 27` (27 s). Prints `sha256 1b1cbd67706e330f1aab5c9b93510a1d32e2c13601c043cace5b40b9ef158d9d`
   while the game's rows are unchanged.
2. `npm run -s sound:nightguard -- --take out/work/takes/review.hand.s27.take.json --page` (36 s),
   exit 0. Prints: the limiter on, 664 samples over -1 dB before it and 0 after, 11 stretches, 0
   with no voice, deepest -2.410 dB, 0 frames differ; "Samples the guard changes: 632 in 15 holds;
   deepest change -2.210 dB"; the page's guard: highest sample -1.000000 or -0.999999 dB, 0 to 2
   samples over, each by less than 0.00001 dB. M41's alarm: a deepest change over 5 dB, or a
   stretch with no voice.
3. `npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json` (20 s), exit 0,
   the lines quoted above, and "No fault".

WHERE THE TRUE PEAK STANDS OVER -1 dB (the brief's job 2 (a)), MEASURED with
`npm run sound:peakplaces`. Sent to the lead and by him to the manager (his item 112); M67 asks
nothing more of it. The true peak is the mixer's own measure (`tools/lib/mixer.mjs` lines 172 to
204): the samples and three points between each pair, by a sinc of 12 samples.

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| take, tree | true peak | highest sample | points over -1 dB | places | largest over | loudness, gate / no gate |
|---|---|---|---|---|---|---|
| review hand s27, first set (opus), e50fbfb1's sound | -0.8153 dB | -0.999999 dB | 54 (53 between samples) | 14 | 0.185 dB, tick 6856, A6.11 | -20.263 / -22.330 LUFS |
| the same, second set (mp3) | -0.8876 dB | | | 12 | | -20.581 / -22.626 LUFS |
| the same, first set at 44100 Hz | -0.8611 dB | | | 12 | | |
| night of seed 2 (15.6 min), first set | -0.8637 dB | -1.000000 dB | 91 (89 between samples) | 22 | 0.136 dB, tick 17669, A5.16 with cards.slide | -24.658 / -25.019 LUFS |

Every place has a voice. All four are under the page's limit of -0.1 dB by 0.7 dB or more.
UNKNOWN: what the device's own mixer does after the browser. The records are in `out/work/sound/`
on my machine (`peakplaces.*.json`); they go with it.

### JOB 1, join 31's measures on main. DONE, SENT.

MEASURED on a clean worktree of main fd119af6 (join 31), 2:43 to 2:59 PM MT, set beside the sixth
owner's rows of join 31's trial tree (below, "JOIN 31's TREE"):

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| take | holds | samples | ms | deepest change | limiter stretches, with no voice | rows, started | samples over -1 dB after the page's guard |
|---|---|---|---|---|---|---|---|
| review.hand s27 (sha 1b1cbd67…) | 15 | 632 | 438 | -2.210 dB | 11, 0 | 365, 204 | 2 (8.72e-7 and 2.91e-7 dB over) |
| night of seed 2 | 25 | 921 | 763 | -2.917 dB | 22, 0 | 1869, 1562 | 1 (the trial tree's row said 2) |
| night of seed 3 | 23 | 938 | 675 | -2.733 dB | 20, 0 | 2700, 2269 | 0 |
| night of seed 1987 | 25 | 1196 | 984 | -2.834 dB | 21, 0 | 3258, 2712 | 3 (the trial tree's row said 5) |

Holds, samples, milliseconds, deepest change, stretches and rows equal the trial tree's rows in all
four. Only the count of hair samples moves from render to render (B199). No hold with no voice and
no change over 5 dB: no M41 alarm.

### JOB 3, why the review hand got louder. DONE, SENT. The manager: "The gate explains the rise and nothing is louder".

MEASURED, review hand s27 through the page's guard, main 02c76266 against 8f7401b2 (M57 and M58):
with the standard's gate -21.076 to -20.263 LUFS; with no gate -22.107 to -22.330 LUFS. The gate
stands 10 LU under the ungated level: it moved from -32.107 to -32.330 LUFS and dropped 362 and
then 630 of 1607 blocks. Each part alone, no guard, no gate: the voice -22.618 to -22.680; the
radio -32.643 to -33.289; the beds -34.170 to -37.468; the fan's tick -62.288 to -65.288; the
one-shots -54.111 to -54.111. The five parts added as energies stand within 0.012 LU of the whole.
So every part is as loud or lower, the whole with no gate is 0.22 LU lower, and the gated number
rose because the lower beds put 268 more blocks under the gate. `sound:takepeak` still prints the
gated number; `sound:peakplaces` prints both, and `--parts` each part.

### JOB 4, B199. CLOSED by the lead (2:59 PM MT): counted, printed, no fault. Nothing changed.

MEASURED today, samples over -1 dB after the page's guard: 0 to 2 a render on the review hand, 1 on
the night of seed 2, 0 on seed 3, 3 on seed 1987; the largest 8.72e-7 dB over.

### JOB 5, M60, a peanut on a head with hair (B267). DONE, PUSHED (5fb887c4).

`peanutOnHead(world, ctx, { man, at, hair, force?, speed? })` in `src/sound/peanut.ts`. Bare scalp
(`hair: false`): the row `peanut.head`. A head with hair: the row `peanut.leather` at the point of
the hit, its piece drawn by `peanut.leather`'s own stream and memory, its level
`mix.peanutOnHairDb` (-6 dB, "a starting number", the one config key lent) under a plain
`peanut.leather` row of the same force. That is the new field `underDb` of `sounding`
(`src/sound/log.ts`), applied after the level's clamp at 1. No row, word or sound is added, nothing
bought. `plan.json`: the words of `peanut.head` changed under B267. NOTHING CALLS IT YET: the
caller is the unit that sees the hit (Sal in Phase 3, Vince and Donnie in Phase 4). Until then
`npm run sound:played` lists the file under "Functions that write a row and wait for a caller" and
both rows stay planned: 88 rows, 19 played today, 69 planned (RULED), 0 UNKNOWN, 0 faults. The day
a file of `src/` calls it, the tool counts the rows as played and says the plan's entry may go.
One test of `tests/livesound.played.test.ts` read "all 69 RULED by B234": it reads 68 by B234 and
`peanut.head` by B267 now, and holds the lead's sentence word for word. No check was weakened.

### JOB 6, the two held rows, `tape.load` and `rocket.launch`. DONE, PUSHED (f9d655a8).

SILENT AND COUNTED, with no error (READ in the code, then held by a test). `sounding`
(`src/sound/log.ts` line 144) writes the row as for any id of sounds.json. `bookFromManifest`
(`src/sound/manifest.ts` line 200) keeps the planner's count for a sound with no shipped file. In
the live player `pieceOf` (`src/sound/player.ts` line 451) answers "unknown" at line 453 when the
loader holds no piece; `begin` (lines 481 to 485) then starts nothing and adds one to the count
`unknown` of `player.stats()`. (My heartbeat of 3:00 PM MT named lines 453 to 455 and 484: those
were read while two lines of the struck mend stood above them; the numbers here are the tree's.)
No test held this for the two rows before; `tests/livesound.held.test.ts` (3 tests) does.

### `tape.hiss`, the lead's question of 2:40 PM MT. ANSWERED.

Nothing in `src/sound` holds a number for its length. The loop's marks come from the shipped list
(`src/sound/manifest.ts` lines 126 to 128) and are played in `src/sound/player.ts` lines 541 to
544.

### JOB 7, M52. STEP 1 HALF BUILT ON PURPOSE, NOTHING OF IT PLAYS. Plan for the rest, by file and line.

The manager (2:36 PM MT): "it is built in two steps that can each be joined alone. Step 1: the
mark's rule for cards.deal.1 and the draw by peakDb, on the road its owner read (a small
tool-written file of the orders in src/sound/, read by plannedBook and held to the manifest by a
test, so that the log stays fixed). Step 2: the dealt card's force by its flight, the naming and
M41's measure."

BUILT AND PUSHED (950d6fc6): `npm run sound:ranked` (`src/sound/testing/ranked.mjs`) writes
`src/sound/ranked.json` from `public/audio/manifest.json`; `-- --check` exits 1 when it is stale;
`tests/livesound.ranked.test.ts` holds it to the list and to `bookFromManifest`. MEASURED: 130
sounds, 98 of several pieces, all 98 by peakDb, 73 not in the cut order; `cards.deal` runs 0, 3,
4, 2, 1; `beer.cap` ships 1 piece where the planner's list promises 2. Nothing reads the file.

THE TWO UNKNOWNS OF THE SIXTH OWNER'S PLAN, MEASURED NOW:

(a) The mark of `cards.deal.1`. Both rules, read on the cut (`audio/sfx/cuts/cards.deal.piece<N>.wav`),
the opus file and the mp3 file (ffmpeg, one channel, 48000 Hz; a one-off script, not in the repo):

| piece | today (`TUNING.dealMarkSeconds`, tick) | rule A, loudest sample: cut / opus / mp3 | rule B, middle of the loudest 20 ms: cut / opus / mp3 |
|---|---|---|---|
| 1 | 0.4938 s, 30 | 0.4831 / 0.4938 / 0.4831 s; ticks 29 / 30 / 29 | 0.4908 / 0.4908 / 0.4908 s; tick 29 |
| 2 | 0.5393 s, 32 | 0.5393 on all three; tick 32 | 0.5469 on all three; tick 33 |
| 3 | 0.3966 s, 24 | 0.3966 on all three; tick 24 | 0.3997 / 0.3997 / 0.3998 s; tick 24 |
| 4 | 0.4371 s, 26 | 0.4371 on all three; tick 26 | 0.4365 on all three; tick 26 |
| 5 | 0.1877 s, 11 | 0.1877 on all three; tick 11 | 0.1891 on all three; tick 11 |

Rule A (the mark is the cut's loudest sample; each set's own must lie within one tick of it) moves
one number: piece 1 from 0.4938 to 0.4831 s, tick 30 to 29; the opus file's loudest sample is 0.64
of a tick later, inside one tick. Rule B gives one tick for both sets in all five pieces and moves
two: piece 1 to tick 29 and piece 2 to tick 33.

RULED by the lead at 3:25 PM MT: RULE A. His words: "The mark of a piece is measured once, on the
cut itself (audio/sfx/cuts/<id>.piece<N>.wav, its loudest sample), and the test holds each shipped
set's own loudest sample within one tick of it. Why: one number from the file that no encoder
touches, so the mark does not move when a set is encoded again, and the night's log stays the same
whichever set the page loads." And: "It changes what the page plays by one tick on one piece, so I
name it to the manager before its join." The rule stands at the top of the eighth owner's first
job, in the next steps below. I built nothing of it.

(b) What fails when `plannedBook` reads the file. Tried in my tree only (the two lines below), the
whole `npx vitest run`, then taken out (not committed): 160 files, 4 failed; 1720 tests, 4 failed,
1678 passed, 38 skipped; 751 s. Of the four, two are the known ones that are not the sound's (see
the whole run above), one is my own "TODAY NOTHING READS IT" test, and ONE is real:
`tests/livesound.log.test.ts` line 117, which compares the mean of the piece NUMBERS of soft and
hard deals. With the order by peakDb a higher number is not a harder piece: compare the pieces'
places in the order (`rankedOf(id).indexOf(take)`). That keeps the test's meaning.

WHAT IS LEFT OF STEP 1, in order. My guess: about 1 hour for a fresh owner (none of it measured).
1. RULE A (ruled). Write the rule at the head of `src/sound/deal.ts` (lines 14 to 16 name
   today's) and in the note over `TUNING.dealMarkSeconds` (`src/sound/tuning.ts` lines 31 to 39,
   which says today "MEASURED on the shipped files of the first set"). The five numbers rule A
   gives, MEASURED on the cuts: 0.4831, 0.5393, 0.3966, 0.4371, 0.1877 s (ticks 29, 32, 24, 26,
   11). One number moves: piece 1, 0.4938 to 0.4831 s, tick 30 to 29. Measure them again on the
   cuts before writing them (I read them to four places with a one-off script that is not in the
   repo). The tests that hold the marks: `tests/livesound.deal.test.ts` lines 324 to 334 (the
   first set, within 0.0005 s) and 339 to 347 (the second set, within one tick). By rule A the
   first of them reads the cut, and each shipped set's own loudest sample is held within one tick
   of it (MEASURED today: the opus file of piece 1 is 0.64 of a tick later, the mp3 file is on the
   cut's sample; pieces 2 to 5 equal on all three). The five cuts of `cards.deal` are in the repo
   (MEASURED: `git ls-files audio/sfx/cuts`), so the test can read them on any clone. About 20
   minutes.
2. In `src/sound/book.ts`, `plannedBook.ranked` (from line 58): import `./ranked.json` and give
   `orders[id]` where the file has the id, else today's plain run. `bookFromManifest`
   (`src/sound/manifest.ts` line 200) falls back to `plannedBook` and stays right. Do NOT call
   `useBook` after the page has fetched its list. Mend `tests/livesound.log.test.ts` line 117 as
   said, and turn the last test of `tests/livesound.ranked.test.ts` round (the page's order equals
   the file's for every row). About 15 minutes.
3. Every take's sha changes that day, since the piece drawn is in the log. So: make `DEALT.md` and
   `dealt/*.json` again (`sound:dealtable`, two commands, 34 s and 4 s), run the three commands of
   the join's check list and the three nights again, and give the lead the new rows; the review
   hand's sha in the check list changes. About 25 minutes, 15 of them the nights.
4. Whenever the shipped list changes: `npm run sound:ranked`, read the diff, commit. Ask the lead
   to put `npm run -s sound:ranked -- --check` beside `sound:played -- --check` in the join's
   checks.

STEP 2 is the sixth owner's PART 3 and the naming, in his section "M52 and M60" below: about 1 to
1.5 hours by his reading; its numbers want config keys, so ask the lead first. Note for it: at
`TUNING.plainForce` the order by peakDb does not draw piece 1 of `cards.deal` (it is the softest);
a lower force will, and then the mark of piece 1 is used.

### THE SIREN (M69, addendum 014), the lead's question of 3:04 PM MT. READ, NOTHING BUILT.

- Where the room's schedule starts `street.siren_pass` today: nowhere. `src/scenes/room/room.ts`
  line 21 names the id and lines 139 to 142 give its place. No line of `src/` writes its row
  (`src/sound/PLAYED.md`, the row `street.siren_pass`: plays today "nothing"; planned for the room,
  Phase 4, RULED B234). No line of `src/` raises the fact `siren.pass` (`src/talk/facts.ts` line
  87); `src/talk/engine.ts` lines 988 and 989 read it and hold `siren_passing` for
  `TUNING.sirenSeconds`, 12 (`src/talk/tuning.ts` line 18).
- Where the span can be read with no number written by hand: `public/audio/manifest.json`,
  `record.sfx`, the row `street.siren_pass`: `"sounding": { "start": 0.73, "end": 10.19 }` (line
  10716), `"seconds": 12`. `readManifest` (`src/sound/manifest.ts`) does not keep `record` today.
  The talk cannot wait for the page's fetch of the list (the log must be the same in every mode),
  so the road is `ranked.json`'s: `sound:ranked` also writes each sound's `sounding` span into its
  tool-written file, the test holds it to the list, and `src/sound/index.ts` gives a function such
  as `soundingSpanOf(id)`. `engine.ts` line 989 then reads 10.19 s from it, and `sirenSeconds`
  goes. About 30 minutes on the sound's side; the engine's line is the engine's owner's.
- What the sound's side needs to hold a due siren until the table is calm: nothing new. A sound
  starts on the tick its row is written (`sounding`, `src/sound/log.ts` line 144); there is no
  start ahead of time to take back. The engine already says when the table is calm: `calm()`
  (`src/talk/engine.ts` lines 137, 291 and 1188). Missing is the door between the room and the
  talk. Either the room asks `calm()` each tick while a siren is due; or the room raises a fact
  that a siren is due and the engine answers with `siren.pass` at the first calm moment, on which
  the room writes the row. The second keeps the room free of the talk's state. Which one is the
  room's and the engine's owners' to pick (addendum 014, section 3.2).

## Requests in other folders, and what I touched there

- `config/showcase.json`: the one key lent for M60, `mix.peanutOnHairDb` (-6), and one sentence at
  the end of the `mix` note. Nothing else.
- `package.json`: two lines, the scripts `sound:peakplaces` and `sound:ranked`.
- `tools/`, `pipeline/sound/`, `public/audio/`, `sound/sounds.json`, `src/core/`, `src/scenes/`,
  `src/main.ts`, `kit/`: read only. No paid call, no credential, nothing bought.
- OPEN REQUESTS TO THE LEAD: (1) the mark's rule: ANSWERED at 3:25 PM MT, rule A (above). (2) Put
  `npm run -s sound:ranked -- --check` into the join's checks. (3) The caller of `peanutOnHead` is
  the units' owners' (Phase 3 and 4).

## Every command I ran, with its time (MEASURED on this machine: 4 cores, 7.9 GB)

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| Command | Time |
|---|---|
| `npm ci` | 5 s |
| `npx tsc --noEmit` | 2 to 20 s |
| `npm run -s take -- --preset review.hand --seed 27` | 26 to 28 s |
| `npm run -s sound:nightguard -- --take out/work/takes/review.hand.s27.take.json --page` | 34 to 36 s |
| `npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json` | 20 to 26 s |
| `npm run -s sound:nightguard -- --seeds 2 --page` (then 3, then 1987; one night at a time) | 3.9, 4.7 and 5.4 min, with light work beside |
| `npm run -s sound:nightguard -- --seeds 2 --take-only` (writes `out/work/takes/night.first.s2.take.json`) | 13 s |
| `npm run -s sound:peakplaces -- --take out/work/takes/review.hand.s27.take.json` | 20 to 22 s |
| the same with `--parts` (and `--tree DIR` for another tree) | 102 to 104 s |
| the same with `--second --rate 44100` | 55 to 59 s |
| `npm run -s sound:peakplaces -- --take out/work/takes/night.first.s2.take.json` | 105 s |
| `npm run -s sound:played` and `-- --check` | under 1 s |
| `npm run -s sound:ranked` and `-- --check` | under 1 s |
| `npx vitest run tests/livesound` (23 files, 283 tests) | 46 to 61 s |
| the whole `npx vitest run`, alone | 758 s (12.6 min) |

Long jobs were started with `(set -m; cmd >log 2>&1 &)`. Disk free: 12 GB at 2:53 PM MT and at 3:20 PM MT (MEASURED, `df -h`).

## The next steps for a fresh owner, in order

1. `git fetch origin`, check out `agent/sound-limiter`, `npm ci`, merge `origin/main` with both
   messages (`git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main`).
   Then `npm run -s sound:played -- --check` and `npm run -s sound:ranked -- --check`; if either
   exits 1, run it without `--check`, read the diff, commit.
2. YOUR FIRST JOB, M52's step 1. THE RULE, at its top (RULE A, the lead, 3:25 PM MT): the mark
   of a piece is measured once, on the cut itself (`audio/sfx/cuts/<id>.piece<N>.wav`, its loudest
   sample), and the test holds each shipped set's own loudest sample within one tick of it. The
   five numbers rule A gives for `cards.deal`, pieces 1 to 5 (MEASURED on the cuts): 0.4831,
   0.5393, 0.3966, 0.4371, 0.1877 s, which are ticks 29, 32, 24, 26, 11. Today's are 0.4938,
   0.5393, 0.3966, 0.4371, 0.1877 s (ticks 30, 32, 24, 26, 11): one number moves, piece 1. THE
   ONE TEST TO MEND when `plannedBook` reads `ranked.json`: `tests/livesound.log.test.ts` line
   117 (compare the pieces' places in the order, not their numbers). Then the four points of
   "WHAT IS LEFT OF STEP 1" above. Push nothing of it that is half done: the day `plannedBook`
   reads the file, the takes change, and it changes what the page plays by one tick on one piece,
   so the lead names it to the manager before its join.
3. Then M52's step 2, after asking the lead for its config keys.
4. The siren: only on the lead's word, and only the sound's side (the span in the tool-written
   file).
5. When a unit's owner calls `peanutOnHead`, run `npm run sound:played`: it will say the rows play
   today and that the plan's entry `peanut.head` may go. Take it out and run the tool again.
6. The true peak between samples: closed (M67). The page's limit is -0.1 dB.
7. My worktrees `/home/user/workspace/wt-main`, `wt-j31` and `wt-old` and the records in
   `out/work/` are on my machine only and go with it.
8. The sixth owner's steps 5, 7, 8, 9 and 11 below still stand. His steps 2, 3, 4 and 6 are done
   or closed by this part.

---

# THE SIXTH OWNER'S HAND-OVER, as he wrote it (sound_engine_six)

Written Dec 2, 2026, 2:07 PM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
I started at 12:28 PM MT from 5c83835c. Nobody in the build can hear: nothing here says how
anything sounds. Every number is marked MEASURED (I ran it and read it), STATED (someone else said
it, or it follows from reading code and was not run) or UNKNOWN. The fifth owner's hand-over is this
file at commit 5c83835c (`git show 5c83835c:src/sound/HAND-OVER.md`, 393 lines): what it says of the
deal's sound (M49), of the plan before B215, of the one sample over -1 dB (B199) and of the 45 ids
still stands and is not written again here. The fourth owner's is at 60658d12, the third's at
0751a6e. README.md holds how each part works. `HANDOVER.md` beside this file is a one-line pointer
to this file; leave it.

## Where the work is

Everything of mine is on `origin/agent/sound-limiter`. None of it is on `main`: only the lead writes
`main`.

| Commit | What |
|---|---|
| 3ddbb9a3 | Merge of `origin/main` 02c76266 (join 30) |
| 29b2f9c6 | Job 1: `DEALT.md` and `dealt/*.json` as the tool wrote them on a worktree of main 02c76266 |
| ef2224a4 | `PLAYED.md` made again on the joined tree (one line: 174 files read, was 173). PUSHED at 12:32 PM MT |
| 781f9afd | B225: the count of files read is on the tool's own line and not in `PLAYED.md`; one test. PUSHED at 12:36 PM MT |
| 7d347328 | B215 in the tool, `testing/played.mjs`: the kit's own table read, `holds` in the kit's row first and the config second, `units` for "the man"; three tests; `plan.json` not yet changed |
| 6636bba4 | `plan.json` proposed again after B215 (66 PROPOSED, 3 UNKNOWN), `PLAYED.md` made again |
| b33f5846 | Merge of `origin/main` 544329da (records only). PUSHED at 12:42 PM MT |
| 508c28db | README: the two rows for `PLAYED.md` and `plan.json` |
| 071a0bd7 | B234, the lead's rulings: `plan.json` (all 69 entries RULED), `testing/played.mjs` (the mark RULED, `ruling`, `lead`, `notRuled`, `willOf`, `planCounts`), `PLAYED.md` made again, two tests, README |
| 9a8e63f4 | Merge of `origin/main` 5e51829b. PUSHED at 1:05 PM MT |
| e5103986 | M57 and M58: the static only in the radio's gap, the beds and the fan's tick trimmed, the numbers in config, the tests. PUSHED at 1:24 PM MT |
| 731f6917 | The lent place in `tests/sound.noplace.test.ts` (the lead's leave of 1:26 PM MT) |
| 5467ae05 | One more test in `tests/livesound.trim.test.ts`: the static's row in the gap carries the radio's place of three numbers |
| 83bcc8b4 | Merge of the buyer's cb79a678 (`sound/sounds.json` and `sound/SOUNDS.md`: the new `when` of `bed.radio_static`) |
| d1b2fbce | `PLAYED.md` made again (one line: that `when`). PUSHED at 1:31 PM MT |
| 0244d2cb | Merge of `origin/main` 090b0b93 (`kit/CLOCK.json` and `kit/PROGRESS.md` only). PUSHED at 1:34 PM MT. THE WHOLE RUN AND THE LAST MEASURES ARE ON THIS COMMIT |
| 4eee0a42 | Merge of `origin/main` 99e57c88 (`kit/CLOCK.json` and `kit/PROGRESS.md` only). MEASURED on it: tsc exit 0; `sound:played -- --check` exit 0; my 20 files, 270 tests passed, 46 s |
| the merge after fafdee6c | Merge of `origin/main` c2bd8de4 (`kit/PROGRESS.md` only); fafdee6c was this file's first push, at 2:07 PM MT, made before that merge (a slip: main had moved in the nine minutes since my merge of 99e57c88) |
| the last one | This file. Read `git log -1 origin/agent/sound-limiter` for its hash |

## What was asked and what stands

### JOB 1, both M49 tables on main after join 30. DONE, PUSHED, SENT.

MEASURED at 12:30 PM MT on a worktree of main 02c76266 with nothing else changed in it. Both runs of
`npm run -s sound:dealtable -- --preset P --seed N --keep` exit 0. The records name the tree
"02c76266 (a merge of 7dcc3ef2 and ada20a52)".

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a take: SILENT LENGTHS (the take `npm run sound:dealtable` made in Node, which read no list before Dec 2, 2026, 8:20 PM MT).

| take | cards | sounds | equal | same piece as the one before: by rest, by the log | starts before the leaving | mark to rest, worst | each value in ms (cards) | piece longer than the flight | tail still running at the next start of the same seat | rule 3 shut-outs | no piece left |
|---|---|---|---|---|---|---|---|---|---|---|---|
| hand.whole, seed 2 | 27 (20 deal, 7 draw) | 27 | yes, one a card | 0, 0 | 0 | 6.0 ms | -3.4 (12), +3.8 (12), +6.0 (3) | 20 | 4 | 16 | 0 |
| review.hand, seed 27 | 27 (20 deal, 7 draw) | 27 | yes, one a card | 0, 0 | 0 | 6.0 ms | -3.4 (11), +3.8 (11), +6.0 (5) | 22 | 3 | 15 | 0 |

- Sounds of no card: 0 and 0. Still in the air at the take's end: 0 and 0. review.hand: before its
  first tick (8252) 29 cards and 29 sounds of earlier hands are in the log and not in the counts.
- Every count equals the fifth owner's trial tree. `npx vitest run tests/livesound.dealhand.test.ts`
  on that tree: 1 test passed, 35 s; there it counts real cards.
- THE DRAW, READ in the code on 02c76266: every card of the draw sounds at its own slot, as the
  deal's cards do. `src/sound/deal.ts:163` sounds each row at `c.at`, the row's own `at`
  (`deal.ts:124`); `deal.ts:111` takes every row with `what: "dealt"` and does not read `draw`. The
  row's `at` is the card's slot in the seat's row for both: `src/scenes/table/cards.ts:231`, in
  `dealCard`, which the draw calls with `draw = true` (`src/scenes/table/index.ts:62`). MEASURED in
  the tables: each of the 14 draw rows of the two takes sounds at its own slot's place.
- The lead took it as measured (12:34 PM MT) and runs the two commands on main before Phase 5's gate.

### B225, the count of files read. DONE, PUSHED.

Join 30 added one `.ts` file under `src/`, `PLAYED.md` printed "Files read: 173", and
tests/livesound.played.test.ts failed 1 of 10 on the merged tree. RULED by the lead (B225): the
count is printed on the tool's own line (and on the line of `--check`) and is not in the file. No
test asserted the count, so no assertion went. One test added (one more file that plays nothing
leaves the file's text as it was). A line number that moves in a file that plays a sound still makes
`PLAYED.md` stale, and should: run `npm run sound:played` on the joined tree.

### JOB 2, B215 in the tool, and the plan proposed again. DONE, PUSHED, SENT.

In `src/sound/testing/played.mjs`:
- (a) `kitTable(text)` reads the table "Part or group | Unit | Method section" of kit/03-METHOD.md:
  each row's first cell, the units in backticks of its second, its line. `kitWordsOf(table)` gives
  `{ unit: [{ words, line, by }] }`; a row that ends in "the same" (line 49, Vince and Donnie) gives
  its units the words of the row above too, with `by` the line that says "the same". `readPlan`
  puts it in `plan.kitWords` and throws if the table is not found.
- (b) `holdsWhere(holds, unit, plan)`: the words may stand in a row of the kit's table for the unit
  first, in config/showcase.json's `what` second; in neither is a fault of the plan. The kit's row is
  read without regard to capitals (a cell's first word has one: "Cards", "Walls"); the config's
  words are read as they are, as before. `planHolds` and `planCell` put the place into the cell:
  `Holds "chairs": the kit's table (kit/03-METHOD.md:51)`.
- (c) an entry may carry `units` (two or more different units of the seven) in place of `unit`, only
  where the row's own thing holds "the man". Its `phase` is one number (a phase the kit states for
  the row, or the phase of every one of its units) or a list `{ unit: phase }` with each unit's own.
  `holds` must stand for every unit named. `unitsOf(e)` gives the units of any entry.
- (d) three tests beside B206's two in tests/livesound.played.test.ts (14 tests in the file then).
  ONE ASSERTION OF B206'S FIRST TEST IS REWRITTEN, told to the lead: it read
  `expect([...seven, "UNKNOWN"]).toContain(e.unit)`; an entry with `units` has no `unit`, so it now
  runs the same check over every unit the entry names, and adds that such an entry has no `unit`,
  two or more units, each one of the seven. Nothing else of the two tests is touched.
- (e) `plan.json`, MEASURED by the tool: 69 entries, 66 PROPOSED and 3 UNKNOWN (the three of the
  street) when I pushed it at 12:42 PM MT; 0 faults. That state is commit 6636bba4. The lead has
  since ruled all 69 (job 3, below).
  No mark was a ruling then. Each entry's line of `why` no longer says where the unit's words stand: the
  tool's cell says that. The plan as a table is the last column of `PLAYED.md`.

### JOB 3, the plan's rulings and the kit's holes.

DONE, PUSHED (071a0bd7 in 9a8e63f4), SENT.

The lead ruled all 69 entries at 12:52 PM MT (B234). In the plan and the tool now:
- Every entry is marked `RULED` and carries `ruling: "B234"`. `MARKS` is RULED, PROPOSED, UNKNOWN.
  A RULED entry is checked as a PROPOSED one was (unit of the seven, phase, `says`, `holds`, `why`)
  and must name a decision (B and a number).
- An entry marked PROPOSED or UNKNOWN is a fault since B234 (`notRuled`): the tool prints it, writes
  nothing and exits 2. The made-up plans of B206's and B215's tests still use PROPOSED and still
  pass: `planFaults` checks an entry's shape whatever its mark, and `notRuled` is added by
  `playedTable` on the real plan and tested on its own.
- The three of the street (`street.car_pass`, `street.horn_far`, `street.siren_pass`): unit `room`,
  phase 4, `says` "the street beyond the wall" (the row's own source), `holds` "walls" (the tool
  finds it in the kit's table, kit/03-METHOD.md:50). MY CHOICE of the two the lead gave: the ruling
  stands in the entry with the decision's number; the tool does not read kit/12-SOUND.md's section 8.
- The other 66: RULED as proposed; no unit and no phase changed. The lead's own words stand word for
  word in a field `lead` of ten entries (the three of the street, `peanut.head`, `cigar.cut`,
  `cigar.light`, `peanut.crunch`, `peanut.bowl`, `beer.crate`, `felt.brush`) and end those rows'
  plan cells in `PLAYED.md`. Among them: `cigar.cut` and `cigar.light` are the LAST of the table's
  things in its owner's order; `peanut.head` is all three men, for a peanut on bare scalp only.
- M49's table is `src/sound/PLAYED.md`, made by `npm run sound:played` (0.4 s). Its cell "the unit
  and phase that will" is now the ruling, for example `room, Phase 4 (RULED B234)`. `willOf(e)`
  makes it; a row with no ruled entry would say UNKNOWN. `planCounts(t)` makes the counts.
- MEASURED by the tool on 9a8e63f4: 88 rows; 19 played today by a line of the code; 69 planned
  (RULED); 0 UNKNOWN; 0 faults. Planned rows by unit as the entries name them: table 47, sal 4,
  room 4, vince 1, donnie 1, hands 1, shop 1, "sal and vince and donnie" 8, "vince and donnie" 2.
  Each unit counted in every row that names it: table 47, sal 12, vince 11, donnie 11, room 4,
  hands 1, shop 1 (10 rows name more than one). By phase: Phase 3: 3; Phase 4: 54; Phase 6: 8;
  Sal 3 with Vince 4 and Donnie 4: 4. Of the 69, 68 have their `holds` words in the kit's table
  and 1 (`felt.brush`, "denim cuffs") in config/showcase.json only.
- TEST ASSERTIONS CHANGED because the ruling changes what is true, each replaced by a tighter one,
  told to the lead: (a) "a row with no play says UNKNOWN" is now "its cell is a ruling: unit or
  units of the seven, a phase, RULED B and a number"; (b) the file's count line now reads "UNKNOWN:
  0. Planned ...: 69."; (c) "each entry's mark is PROPOSED or UNKNOWN" is now "is RULED and names a
  decision", and "its unit is one of the seven or the word UNKNOWN" is now "one of the seven";
  (d) the two lines that used the made-up mark "RULED" as a mark that is not allowed use "DONE".
  Two tests added (B234 on a made-up plan; B234 on the file). The file has 16 tests.
- THE KIT'S HOLES, sent to the lead as one list at 12:43 PM MT; he passes them to the manager and
  the build fills them with nothing: the street (now ruled to the room); what a peanut on hair
  plays (no row); the player's mouth for `peanut.crunch` (no unit names it); which man in the eight
  rows of "the man" that name all three; the case of `beer.crate` and the bowl of `peanut.bowl`
  (the kit's table names neither; ruled to the table); the sleeve of `felt.brush` (ruled to the
  hands). What I looked for and did not find, for the street: "street", "beyond the wall",
  "outside", "car", "horn", "siren" in kit/03-METHOD.md lines 46 to 57, in kit/08-BUILD-ORDER.md
  and in the units' words of config/showcase.json.

### JOB 4, the change at the seat when the voices get their pinned places (B205, M41, B220).

DONE for all five on both trees, SENT (1:06 PM MT). Nothing of it is a change in the repo.

"Plain play at the seat" (B220): the three nights of the guard's table and the two takes of record.
BEFORE is main 02c76266. AFTER is a trial merge, commit b6a4d32a, of 02c76266 with
`origin/agent/core` at 76db676a, which holds the engine's de3358a1 ("B205 (b) and (c)"; checked
with `git merge-base --is-ancestor`). It merged with no conflict, was never pushed, and nothing
under `src/sound` differs in it from 02c76266. All MEASURED:

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| run | tree | holds | samples | ms | deepest change dB | limiter stretches, with no voice | holds with no voice | highest sample left / right dB (tick) | rows | started |
|---|---|---|---|---|---|---|---|---|---|---|
| take hand.whole s2 | before | 5 | 84 | 161 | -1.705 | 2, 0 | 0 | -4.653 / 0.905 (3904) | 211 | 143 |
| take hand.whole s2 | after | 4 | 59 | 138 | -1.529 | 2, 0 | 0 | -4.503 / 0.729 (3904) | 211 | 143 |
| take review.hand s27 | before | 19 | 748 | 509 | -2.657 | 14, 0 | 0 | 1.857 / 1.231 (3881) | 364 | 204 |
| take review.hand s27 | after | 15 | 645 | 438 | -2.316 | 11, 0 | 0 | 1.516 / 1.216 (3881) | 364 | 204 |
| night seed 2 | before | 26 | 1043 | 722 | -3.466 | 22, 0 | 0 | 2.666 / 1.674 (38638) | 1860 | 1558 |
| night seed 2 | after | 24 | 938 | 772 | -2.945 | 21, 0 | 0 | 2.145 / 1.373 (38638) | 1860 | 1558 |
| night seed 1987 | before | 29 | 1405 | 971 | -3.396 | 25, 0 | 0 | 2.596 / 1.778 (88233) | 3241 | 2704 |
| night seed 1987 | after | 25 | 1204 | 962 | -2.898 | 21, 0 | 0 | 2.098 / 1.450 (88233) | 3241 | 2704 |
| night seed 3 | before | 29 | 1084 | 881 | -3.278 | 27, 0 | 0 | 2.478 / 1.554 (82569) | 2685 | 2262 |
| night seed 3 | after | 21 | 946 | 678 | -2.749 | 19, 0 | 0 | 1.949 / 1.417 (82569) | 2685 | 2262 |

- Difference of the deepest change (after minus before; plus is less deep): hand.whole +0.176 dB,
  review.hand +0.341 dB, night 2 +0.521 dB, night 1987 +0.498 dB, night 3 +0.529 dB. The manager's
  line (M41) is a move of more than 5 dB or a hold with no voice: neither happened. 108 holds are
  listed before and 89 after; none says "voice: none".
- In all five the guard changes fewer samples in fewer holds after. One number goes the other way:
  night 2's time in holds is 722 ms before and 772 ms after. I did not look for why: UNKNOWN.
- The rows that sound at the deepest hold are the same before and after in all five. hand.whole:
  tick 3903, voice A6.43, one-shot fan.tick, radio bed.radio_static and radio.apero_hour.
  review.hand: tick 3878, voice A6.34, no one-shot, radio.niles_blues. Night 2: tick 38635, voice
  A6.34, no one-shot, radio.niles_blues. Night 1987: tick 88230, voice A6.34, no one-shot,
  radio.niles_blues. Night 3: tick 82566, voice A6.34, one-shot fan.tick, radio.in_your_arms. Each
  with bed.radio_static and the four beds (bed.fan_motor, bed.neon, bed.room_tone, bed.street).
  The deepest hold of a night is 178 to 184 samples in 137.08 ms before and 142 to 146 samples in
  109.71 to 109.73 ms after.
- Ids not on the list (the lines that are not bought yet): 45 in hand.whole, 0 in review.hand, 148,
  209 and 172 in the nights; the same on both trees. No file failed to fetch.
- After the page's guard (the limiter, then the fixed curve; B199's kind), samples over -1 dB,
  before / after: night 2: 6 / 3; night 1987: 6 / 2; night 3: 6 / 4; hand.whole 1 / 1; review.hand
  0 / 1. The highest is -0.999998 dB or lower. The lead's word of B199 stands: change nothing.
- The records are `out/work/sound/nightguard.*.json` in the two worktrees of my machine. They are
  not in the repo and go with the machine. The numbers above are what is kept.
- When the engine's branch lands on main, the "after" column is what main should then measure. A
  fresh owner checks it with the commands in the table of times below.

### M57 and M58, Brandon's notes on the sounds (the lead's mail of 1:09 PM MT; kit/addenda/012, sections 3.3, 3.4 and 5).

DONE, PUSHED (e5103986, then 731f6917 and 5467ae05), SENT.

What is built:

- M57. `bed.radio_static` no longer sounds under a piece of the radio. `stepStatic` in `system.ts`
  writes a `play` row with a fade on the tick the piece's `stop` row is written, and a `stop` row
  one fade before `world.room.radioQueue.nextAt`, so its fade ends on the tick the next piece
  starts. None before the night's first piece, none when no next piece is due (the radio is off),
  none while music that is not the radio's is open (Donnie's tape); a tape that starts in the
  middle of a gap stops the static at once. `TUNING.radioStaticAfterSeconds` is deleted.
  `testing/night.ts` sets `radioQueue.nextAt` in a gap, as the room does. `tape.hiss` is not changed.
- M58. `trimDbOf` and `trimGainOf` in `levels.ts` read config `mix.trimDb` by a sound's id.
  `system.ts` writes a bed's trim into its row's `gain` (six places); `sounding` in `log.ts` does it
  for `fan.tick` and for any id the config names. The neon's level by the lamp is the room's rule
  times the trim: it still rises with the lamp off, by the same step (0.6 to 1), from its new level.
- THE CONFIG KEYS, `config/showcase.json`, block `mix` (the lead gave these for this job only):
  `mix.trimDb` = { "bed.room_tone": -6, "bed.fan_motor": -3, "bed.neon": -3, "bed.street": -3,
  "bed.radio_static": -6, "fan.tick": -3 }; `mix.radioStaticFadeSeconds` = 0.3; `mix.trimNote`
  (words). No number of M57 or M58 is in code.
- THE PAGE AND THE MIXER. Both play a row at its `gain`, follow its fade and its stop
  (`player.ts`, `ramp(gain.gain, row.gain * level, fade)`; `tools/lib/mixer.mjs`, `voicesOf` and
  `changes[].gain`). So `tools/mix.mjs` needed NO change and no file of `tools/` is touched.
  `tests/livesound.trim.test.ts` holds both to the row's number: the real player on the made-up
  graph, and `renderMix` with one row alone (MEASURED in the test: the mixer's output falls by the
  trim inside 0.05 dB; the mixer states a loudness to 0.01).
- A row the room writes itself (`rows: "all"`, only a build with no sound system) holds no trim.
  The game runs the room with `rows: "seen"`, so every such row in the game is the sound system's.
- OUTSIDE MY FOLDER, each by the lead's word: the config keys (1:09 PM); ONE comment in
  `src/scenes/room/room.ts` line 410 (1:19 PM); one place in `tests/sound.noplace.test.ts`
  (1:26 PM, commit 731f6917: the loop keeps the three placed beds; the line that says
  `bed.radio_static` is not a row with no place stays, on its own).
- STATED, not mine: `tools/radiosampler.mjs` writes static rows of its own under the pieces (lines
  39 to 46 and 79 to 82). The lead gave it to the tools' owner.

Every assertion I changed, and why. All for one of two reasons: the static no longer starts with
the music, or a bed's row now holds its trim. No test was deleted and none loosened.

- `tests/livesound.engine.test.ts`, "plays one piece of the radio at a time…": it held one static
  `play` on the first piece's tick. Now: no static `play` while a piece plays; each is on a piece's
  `stop` tick with the config's fade; each static `stop`'s fade ends on a piece's `play` tick.
- `tests/livesound.log.test.ts`, "makes the neon louder…": the `set` gain was 1 and the `play`
  gain 0.6; now each times the neon's trim. "puts each piece in the log once…": the static's rows
  were ["play"] at or before the music; now ["play", "stop"], the `play` on the piece's `stop`
  tick, the `stop`'s fade ending on the next `play`.
- `tests/livesound.radio.test.ts`: "keeps the static on under the music and through every gap"
  became "sounds the static only in every gap…": one `play` and one `stop` for each of four gaps,
  their ticks, the fades, the place, the level (-6 dB).
- `tests/livesound.player.test.ts`: three counts of started beds went from 5 to 4 (and placed
  from 4 to 3), because the static has not started in those short nights. "brings a bed to
  mix.bedsBelowVoiceDb…": `bed.street`, `bed.room_tone` and `bed.neon` are held to the old level
  times the trim. The static's level line and its two filters moved to a new test, "plays the
  static of the radio's gap through the same small speaker, at the beds' level less its trim",
  which runs to the first gap. "plays the radio as one small speaker…" now also holds that nothing
  else is on the radio's speaker while the piece plays.
- `tests/sound.noplace.test.ts` (the buyer's, lent): as above.
- NEW: `tests/livesound.trim.test.ts`, 14 tests: the config's numbers; each bed's row; the fan's
  tick; the neon's rise; the page; the mixer; none while a piece plays; the place; the gap's
  level; the fades; none before the first piece; none while the radio is off (15 s on, past the
  old 10 s); none while the tape plays; the tape in the middle of a gap.

MEASURED, the night of seed 2 run in node (18.66 min, 67179 ticks), rows counted in its sound log,
on main 02c76266 and on e5103986:

| | before (02c76266) | after (e5103986) |
|---|---|---|
| `street.siren_pass`, `street.car_pass`, `street.horn_far` `play` rows | 0, 0, 0 | 0, 0, 0 |
| `neon.flicker` `play` rows | 3 (ticks 5347, 25778, 48026) | the same 3 |
| `bed.radio_static` | 1 `play` at tick 0, gain 1, never stopped | 5 `play`, 5 `stop`: one pair for each of the 5 gaps, gain 0.501187, fades 18 ticks |
| `bed.room_tone` / `bed.fan_motor` / `bed.neon` / `bed.street` gain at tick 0 | 1 / 1 / 0.6 / 1 | 0.501187 / 0.707946 / 0.424768 / 0.707946 |
| `fan.tick`, 839 rows, mean gain | -11.747 dB | -14.747 dB |
| rows in the log | 1860 | 1869 |

The three street sounds are 0 because no line of the code plays them (planned: unit `room`,
phase 4, B234). Each static `play` is on the tick of a piece's `stop` (14961, 26331, 36658, 45985,
57258); each static `stop` plus 18 is the next piece's `play` (15159, 26530, 36775, 46086, 57421).

MEASURED, the page's guard (M41), before (02c76266, 12:35 and 12:50 PM MT) and after (e5103986):

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| | holds | deepest change (the count, M37) | the limiter's deepest | holds or stretches with no voice |
|---|---|---|---|---|
| take hand.whole seed 2, before | 5 (161 ms) | -1.705 dB | -1.905 dB | 0 |
| take hand.whole seed 2, after | 5 (161 ms) | -1.655 dB | -1.855 dB | 0 |
| take review.hand seed 27, before | 19 (748 samples, 509 ms) | -2.657 dB | -2.857 dB | 0 (14 stretches) |
| take review.hand seed 27, after | 19 (738 samples, 503 ms) | -2.540 dB | -2.740 dB | 0 (14 stretches) |
| night seed 2, before | 26 (1043 samples, 722 ms) | -3.466 dB | -3.666 dB | 0 (22 stretches) |
| night seed 2, after | 26 (1034 samples, 726 ms) | -3.416 dB | -3.616 dB | 0 (22 stretches) |
| night seed 1987, before | 29 (1405 samples, 971 ms) | -3.396 dB | -3.596 dB | 0 (25 stretches) |
| night seed 1987, after (run on 0244d2cb) | 30 (1400 samples, 967 ms) | -3.363 dB | -3.563 dB | 0 (25 stretches) |
| night seed 3, before | 29 (1084 samples, 881 ms) | -3.278 dB | -3.478 dB | 0 (27 stretches) |
| night seed 3, after (run on 0244d2cb) | 29 (1070 samples, 810 ms) | -3.252 dB | -3.452 dB | 0 (26 stretches) |

hand.whole has 84 samples held before and 85 after, in 2 limiter stretches both times. No alarm
(M41): the largest move of a deepest change is 0.117 dB (the review hand), and no hold and no
limiter stretch has no voice in any of the ten records. 0244d2cb differs from e5103986 in no code
(two tests, the buyer's words, `PLAYED.md`, two files of `kit/`).

Samples over -1 dB after the page's guard (B199): seed 2 has 6 before and 6 after; seed 1987 has 6
and 6; seed 3 has 6 before and 9 after, the highest -0.999999 dB both times. The fifth owner
wrote "at most 6 in a night"; it is 9 now. The lead's word on B199 is to change nothing.

THE PAGE'S OWN LOUDNESS for the take review.hand, seed 27, the page's guard on, the page's own
graph (`npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json`), MEASURED,
integrated and gated (BS.1770), 161 s: -21.1 LUFS (-21.076) on main 02c76266; -20.2 LUFS (-20.237)
with M57 and M58. It rose by 0.84 LU though the beds went down. Why is UNKNOWN. One reading, not
tested: the measure leaves out blocks more than 10 LU under the mean, and with lower beds more
blocks with no voice fall out. The same tool reads a true peak of -0.87 dB before and -0.86 dB
after, against `mix.truePeakMaxDb` -1 dB: OVER by 0.13 and 0.14 dB, and it exits 1 on both trees.
The highest sample is -1.00 dB on both. M57 and M58 neither made that nor mended it.

The command for the counts is not in the repo (a one-off of mine): it runs `startNight({ preset:
"night.first", seed: 2, mode: "capture", autoplay: true })` of `src/capture/worldtake.ts` to the
game's end plus 120 ticks, as `nightOf` in `testing/nightguard.mjs` does, and counts
`world.sound.events` by id and action. 12 s.

### JOIN 31's TREE, measured for the lead (its mail of 1:53 PM MT). Nothing pushed.

The lead pushed the trial of join 31 as `scratch/join31`, commit 8f7401b2 (STATED by the lead: main
5786a043 with my 0244d2cb, pipeline-sound 33945eee, core d3e26ce0, tools-m36 422741a2). I measured
it in a worktree of its own (`git worktree add --detach wt-j31 origin/scratch/join31`, `npm ci`).
MEASURED there: nothing under `src/sound/`, `tests/livesound*`, `tests/sound.noplace.test.ts` or
`config/` differs from my 0244d2cb (`git diff --stat`, empty); `npx vitest run tests/livesound
tests/sound.noplace.test.ts` 20 files, 270 tests passed (57 s, beside a take), so NO TEST OF MINE
HOLDS A NUMBER THAT THE MERGE MOVES; `npm run -s sound:played -- --check` exit 0 (88 rows, 19
played today, 69 planned, 0 UNKNOWN; 190 files read, where my branch reads 174).

M41 on it, beside main 02c76266 and my own branch. All MEASURED, the page's guard on:

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| run | tree | holds | samples | ms | deepest change dB | limiter stretches, with no voice | holds with no voice | rows | started |
|---|---|---|---|---|---|---|---|---|---|
| take review.hand seed 27 | main 02c76266 | 19 | 748 | 509 | -2.657 | 14, 0 | 0 | 364 | 204 |
| take review.hand seed 27 | my branch (M57, M58) | 19 | 738 | 503 | -2.540 | 14, 0 | 0 | 365 | 204 |
| take review.hand seed 27 | join 31, 8f7401b2 | 15 | 632 | 438 | -2.210 | 11, 0 | 0 | 365 | 204 |
| night seed 2 | main 02c76266 | 26 | 1043 | 722 | -3.466 | 22, 0 | 0 | 1860 | 1558 |
| night seed 2 | my branch (M57, M58) | 26 | 1034 | 726 | -3.416 | 22, 0 | 0 | 1869 | 1562 |
| night seed 2 | join 31, 8f7401b2 | 25 | 921 | 763 | -2.917 | 22, 0 | 0 | 1869 | 1562 |
| night seed 3 | main 02c76266 | 29 | 1084 | 881 | -3.278 | 27, 0 | 0 | 2685 | 2262 |
| night seed 3 | my branch (M57, M58) | 29 | 1070 | 810 | -3.252 | 26, 0 | 0 | 2700 | 2269 |
| night seed 3 | join 31, 8f7401b2 | 23 | 938 | 675 | -2.733 | 20, 0 | 0 | 2700 | 2269 |
| night seed 1987 | main 02c76266 | 29 | 1405 | 971 | -3.396 | 25, 0 | 0 | 3241 | 2704 |
| night seed 1987 | my branch (M57, M58) | 30 | 1400 | 967 | -3.363 | 25, 0 | 0 | 3258 | 2712 |
| night seed 1987 | join 31, 8f7401b2 | 25 | 1196 | 984 | -2.834 | 21, 0 | 0 | 3258 | 2712 |

Alarm (a deepest change more than 5 dB from main, or a hold or a stretch with no voice): none in the rows that are read.
Samples over -1 dB after the page's guard on join 31 (B199): take review.hand seed 27 2 (highest -0.999999 dB); night seed 2 2 (highest -1.000000 dB); night seed 3 0 (highest -1.000001 dB); night seed 1987 5 (highest -0.999999 dB).

The page's own loudness for the review hand on the three trees (`sound:takepeak`, the page's guard
on, integrated and gated): main -21.076 LUFS, true peak -0.871 dB; my branch
-20.237 LUFS, true peak -0.856 dB; join 31 -20.263 LUFS, true peak
-0.815 dB. `mix.truePeakMaxDb` is -1 dB: all three are OVER, and the tool exits 1 on all three.

WHAT IN CORE d3e26ce0 MOVES A SOUND'S PLACE OR LEVEL AGAINST MAIN, by my reading of the two commits
(STATED; the numbers above are the measure):

- de3358a1 (`src/core/systems.ts`, `src/scenes/sal/puppet/rest.ts`): `makeSystems` now calls
  `setPlaces(soundPlaces(config))` once before a night, in every mode. On main nothing calls
  `setPlaces`, so a line's row takes its place from `mouth()` in `src/sound/places.ts`: a stand-in
  number from the config's seat and `STAND_IN_MOUTH` in `tuning.ts`. After it, a row whose source
  is `Sal.mouth` holds the built Sal's pinned mouth (`src/scenes/sal/built/places.json`), and
  `Vince.mouth` and `Donnie.mouth` hold the stand-in's mouth at rest (`mouthsAtRest`). So the `at`
  of every line's row can move, and with it the line's level by distance and its side at the
  seat. No row of a bed, a card, a chip or the radio is moved by it. Job 4's table (above) is
  that change alone, measured before and after.
- a1b0d97f (`src/scenes/sal/puppet/system.ts`): one line, `s.actionUntil`: an action Sal picks
  himself lasts the seconds of the performance drawn for it. No file of `src/sound/` reads the
  puppet (`rg "puppet|actionUntil" src/sound/*.ts` prints nothing), so it moves no place and no
  level by itself. MEASURED on the review hand: 365 rows and 204 started on join 31 and on my
  branch alike.

### M52 and M60, the manager's of 1:26 PM MT. NOT STARTED, by the lead's word. Steps and minutes by my reading of the code.

Nothing of this is built. The minutes are my guess from reading; none is measured. M54 (the three
street rows) is the room's.

M52 has three parts and a naming. My guess for all of it: about 2.5 to 3 hours for a fresh owner.
That is more than the manager's "about an hour", so the lead hears it before it is built (said in
my mail of 1:54 PM MT and in the hand-over mail).

What I read, MEASURED today on `public/audio/manifest.json` of 0244d2cb with a one-off count: 98
rows hold several pieces; every piece of them carries `peakDb`; in 73 of the 98 the order by
`peakDb` is not the order they were cut. So 73 rows can draw another piece once the list's order is
used. `cards.deal` is one of them: by `peakDb` its pieces run 0, 3, 4, 2, 1 (as piece numbers from
0), where today they run 0, 1, 2, 3, 4. `useBook` is called by `tests/livesound.ranking.test.ts`
and by nothing else (`rg useBook src tools tests`).

- PART 1, FIRST: a rule for the mark of `cards.deal.1` that reads the same in both sets. Today
  `TUNING.dealMarkSeconds[0]` is 0.4938 s (the opus file's loudest sample; 30 ticks at 60 Hz). The
  manager reads 0.4831 s on the mp3 (29.0 ticks). Steps: (a) read `tests/livesound.deal.test.ts`,
  the test that measures both sets (it needs ffmpeg); (b) choose the rule and write it at the head
  of `deal.ts`. Two rules that keep to the kit, for the lead to pick: the mark is measured on the
  cut itself (`audio/sfx/cuts/cards.deal.piece<N>.wav`, in the repo; 307 cuts are), and each set's
  own loudest sample must lie within one tick of it; or the mark is the middle of the loudest 20 ms
  window, measured on each set, and the two must round to the same tick. (c) change the five
  numbers in `tuning.ts` only if the rule gives other numbers; (d) the test holds the rule for all
  five pieces in both sets. About 35 minutes. Whether either rule gives one tick for both sets of
  piece 1 is UNKNOWN until it is run.
- PART 2: the draw goes by the list's `peakDb`, on the page and in the takes alike. Do NOT call
  `useBook` when the page has fetched its list: the fetch ends at a time no seed knows, so the
  piece drawn before and after it would differ and a night's log would no longer be the same in
  every mode. The way that keeps the log fixed: a small file in `src/sound/` (say `ranked.json`: id
  and order) written by a tool from the manifest's `peakDb`, as `PLAYED.md` is written (`npm run
  sound:ranked`, `-- --check`; one line in `package.json`), read by `plannedBook` in `book.ts`. A
  row with no shipped file keeps the cut order, as `bookFromManifest` does today. Tests: for every
  row of several pieces the page's order (`rankedOf`) equals the order by `peakDb` in the shipped
  list; the file is what the tool writes now; the order is by `peakDb` and never by `lufs` (the
  ranking test already holds that for `bookFromManifest`). Then: `dealMarkSeconds` is by piece
  number, so the marks stand; `DEALT.md` and `dealt/*.json` are made again (`sound:dealtable`, two
  commands, 34 s and 4 s); every test that names a piece number is read (15 files of
  `tests/livesound*` hold the word `take`; how many fail is UNKNOWN). About 60 to 75 minutes.
- PART 3: a dealt card's force follows the length of its flight. In `planCard` (`deal.ts`) the
  flight is `restTick - leaveTick`. Today every card is drawn and played at `TUNING.plainForce`
  (0.5), lines 121, 127 and 163. Steps: a map from the flight's ticks to a force (the shortest
  flight a little under 0.5, the longest a little over; the manager calls it a starting map); the
  numbers belong in config, which is not mine: ask the lead for the keys, as for M58; the force
  goes into `poolOfForce`, `pieceOfForce` and `sounding`; the map's ends are logged in `DEALT.md`
  by the tool; the seeded spread (`TUNING.levelSpreadDb`) stays as it is. The shortest and longest
  flights of seeds 2 and 27 are in `dealt/*.json` (read them first). Tests: force by flight at both
  ends and the middle; the mark still meets the rest. About 45 minutes.
- THE NAMING the manager asks for with the join, about 25 minutes: the count of rows whose draw
  changes (a night of seed 2 before and after, counted in the log by id and piece; my one-off count
  script is described at the end of the M57 section); the pieces of `cards.deal` across forces with
  their marks against the flights for seeds 2 and 27 (the two `sound:dealtable` commands); the
  largest distance of a mark from its card's rest (the same tables); the kept takes whose hashes
  move (the takes are the tools' owner's: ask it for the command; UNKNOWN to me).
- M41 goes with it: the two takes and three nights before and after (about 16 minutes of machine).

M60, a peanut on a head with hair plays `peanut.leather` at the head's place, 6 dB under the row's
level (a starting number). About 45 minutes for the sound engine's part.

What I read: no line of `src/` plays `peanut.head` or `peanut.leather` today (both are in
`plan.json`, RULED by B234: the head for sal 3, vince 4, donnie 4; the jacket for vince and donnie,
phase 4). `places.ts` knows `<man>.mouth` and the player's `head`; it has no place for a man's
head. Whether a head has hair is in no field of the world that I found (`rg -i hair
src/core/world.ts` prints nothing): STATED by the plan's words, it turns on the shop's tonic and
clippers, which are not built.

- Steps: (1) the number -6 goes into config (`mix`, a key such as `peanutOnHairDb`): not mine, ask
  the lead. (2) One small function in `src/sound/` that the unit which sees the hit calls, with
  the man, the point of the hit and whether that head has hair: bare, it adds a `peanut.head` row;
  with hair, a `peanut.leather` row at that point, its piece drawn by `peanut.leather`'s own stream
  (so "drawn as that row's pieces are drawn"), its gain the row's level less 6 dB. `sounding`
  needs one new field for "this many dB under" (it clamps at 1 today; nothing else changes). (3)
  Tests: the id, the place, the piece's stream, the gain against a plain `peanut.leather` row of
  the same force (6 dB inside the log's six places), the same log in every mode. (4) `plan.json`:
  the words of the `peanut.head` entry say a peanut on hair has no row; they change to M60 with a
  new ruling number from the lead, and the tool is run (`npm run sound:played`). (5) README, one
  row. The caller (who throws, who is hit, hair or bare) is the unit's owner's, phases 3 and 4.
- The manager also asks (M60's mail, point 11): when a take first shows a peanut on a bare head,
  name it to the manager with the piece drawn. Nothing to build for that.

### JOB 5, this file and the whole run.

DONE. The whole run, alone on the machine, on 0244d2cb (after it came only a merge of main
that moved two files of `kit/`, and this file; no code): `npx vitest run` exit 0 in 553 s. MEASURED: 141 files passed, 3 skipped (144); 1562 tests
passed, 22 skipped (1584). The 22 skipped are tests of built files that are not on this machine:
`tests/faces.body.sal.test.ts` 8, `tests/faces.head.test.ts` 8, `tests/look.winding.test.ts` 4,
`tests/pipeline-faces.test.ts` 2. `tests/engine.headset.test.ts` passed (it timed out once for
another owner, B217). An earlier whole run on 9a8e63f4 (before M57 and M58): exit 0 in 571 s, 140
files passed, 3 skipped; 1547 tests passed, 22 skipped.

## Requests in other folders, and what I touched there

No request is open. Outside `src/sound/` and `tests/livesound*.test.ts` I changed four things, each
by the lead's word: the keys `mix.trimDb`, `mix.radioStaticFadeSeconds` and `mix.trimNote` in
`config/showcase.json` (1:09 PM MT); ONE comment in `src/scenes/room/room.ts`, line 410 (1:19 PM
MT; no code); one place in `tests/sound.noplace.test.ts` (1:26 PM MT); and the merge of the buyer's
cb79a678, which brought `sound/sounds.json` and `sound/SOUNDS.md` as the buyer wrote them (I did
not edit either). No line of `package.json`, nothing in `tools/`.

For others, not requests of mine:

- The tools' owner has `tools/radiosampler.mjs` (lines 39 to 46 and 79 to 82): it writes static
  rows of its own under the pieces. STATED by my reading; the lead gave it to that owner.
- If M52's part 3 or M60 is built, their numbers want config keys: ask the lead first.

I made no paid call and used no credential. `git status --short references/approved` printed
nothing before every commit.

## How to work here

Every command I ran, with its time (MEASURED on this machine: 4 cores, 7 GB of memory):

HOW THESE LINES WERE TIMED (a line added by the ninth owner on Dec 2, 2026; the manager's call M100; the table is not made again and no number of it is changed): the rows of a night: SILENT LENGTHS (Node's night of `npm run sound:nightguard`, which read no list before commit c31e50e6 of Dec 2, 2026; every line lasted its silent length, a night the page never plays); the rows of a take review.hand or hand.whole: THE LIST READ where the take was made by `npm run take` (the page's own take; STATED, the take holds no word on it).

| Command | Time |
|---|---|
| clone and check out the branch | under 1 min |
| `npm ci` | 6 s to about 1 min |
| `npx tsc --noEmit` | 2 to 20 s, exit 0 every time |
| `npx vitest run tests/livesound` | 42 to 49 s (19 files, 249 tests now; 18 files and 228 tests when I started) |
| `npx vitest run tests/livesound tests/sound.noplace.test.ts` | 43 s (20 files, 270 tests, on 0244d2cb) |
| `npx vitest run tests/livesound tests/sound.noplace.test.ts tests/tools.mix tests/tools.media` | 60 s (22 files, 305 tests, on d1b2fbce) |
| `npx vitest run tests/livesound.played.test.ts` | 1 s (16 tests) |
| `npx vitest run tests/livesound.dealhand.test.ts` (on main's tree) | 35 s |
| `npx vitest run` (whole, alone) | 553 s on 0244d2cb, exit 0: 141 files passed, 3 skipped (144); 1562 tests passed, 22 skipped (1584). 571 s on 9a8e63f4: 140 passed, 3 skipped (143); 1547 passed, 22 skipped (1569) |
| `npm run sound:played` and `-- --check` | 0.4 s |
| `npm run -s sound:dealtable -- --preset hand.whole --seed 2 --keep` | 33.5 s |
| `npm run -s sound:dealtable -- --preset review.hand --seed 27 --keep` | 4.2 s |
| `npm run -s take -- --preset hand.whole --seed 2` | 36 to 41 s |
| `npm run -s take -- --preset review.hand --seed 27` | 26 to 28 s |
| `npm run -s sound:nightguard -- --take out/work/takes/<name>.take.json --page` | 26 to 43 s |
| `npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json` (the page's loudness and true peak; exits 1 today, see M57) | 18 to 20 s |
| the one-off count of a night's rows in node (not in the repo; end of the M57 section) | 12 s |
| `npm run -s sound:nightguard -- --seeds 2 --page` (18.7 min of play) | 3.1 to 3.4 min (185 to 205 s) |
| `npm run -s sound:nightguard -- --seeds 1987 --page` (31.7 min of play) | 4.9 to 5.9 min (291 to 355 s) |
| `npm run -s sound:nightguard -- --seeds 3 --page` (26.8 min of play) | 4.2 to 4.8 min (252 to 287 s) |

- Before every push: `git fetch origin`; `git merge --no-ff -m "<what>" -m "Co-authored-by:
  Perplexity <noreply@perplexity.ai>" origin/main` as a command of its own (never rebase, never
  force); `npm run -s sound:played -- --check` (a join can move a line that plays a sound);
  `npx tsc --noEmit`; `npx vitest run tests/livesound`; `git status --short references/approved`
  prints nothing; read `git log -1`; then the push. Add files by path, never `git add -A`.
- A measure on another commit: `git worktree add --detach <dir> <commit>`, `npm ci` there (6 s
  with a warm cache), and run the commands there. A trial merge is made the same way and never
  pushed: in such a worktree `git merge --no-ff` with both messages `origin/agent/core`. Today it
  merged with no conflict. Remove a worktree with `git worktree remove --force <dir>`.
- One night at a time on a machine of this size: a night's render is one whole take in the browser.
  Start a long job with `(set -m; cmd >log 2>&1 &)`.
- Never call `Math.max(...array)` on a whole render: it overflows the stack. Loop.
- Close only a browser you started, by its handle or its process number (B130). The tools here
  close their own.
- Every commit message ends once with `Co-authored-by: Perplexity <noreply@perplexity.ai>`.

## The next steps for a fresh owner, in order

1. `git fetch origin`, check out `agent/sound-limiter`, `npm ci`, and merge `origin/main` with both
   messages. Then `npm run -s sound:played -- --check`: if a join moved a line that plays a sound,
   or the buyer changed a row's words, it says so; run `npm run sound:played`, read the diff,
   commit.
2. JOIN 31 carries M57 and M58 and the core's d3e26ce0 to the page (STATED by the lead and the
   manager). Its trial tree is measured in the section "JOIN 31's TREE" above. When join 31 is on
   main, run the same on main: the take `review.hand` seed 27 (`take`, then `sound:nightguard --
   --take ... --page`, then `sound:takepeak`) and the nights of seeds 2, 3 and 1987, and compare
   with the join-31 rows (all four are read). Tell the lead at once
   if a deepest change is more than 5 dB from main 02c76266 or a hold has no voice (M41).
3. TWO THINGS MEASURED TODAY THAT ARE NOT MENDED AND NOT MINE TO RULE. Name them to the lead if
   they are still open: (a) `sound:takepeak` on the take `review.hand` reads a true peak of -0.87
   dB on main 02c76266 and -0.86 dB with M57 and M58, against `mix.truePeakMaxDb` -1 dB, and exits
   1 on both; the highest sample is -1.00 dB on both. (b) The same take's loudness rose from -21.1
   to -20.2 LUFS though the beds went down; why is UNKNOWN. The tool prints only the gated number.
   A measure with no gate, on both trees, would say whether the gate is the cause; that is a small
   change in `testing/takepeak.mjs` (mine) if `levelLufs` of `tools/lib/mixer.mjs` can give it
   (not read by me).
4. M52 and M60: the steps and my guessed minutes are in their section above. M52 is more than an
   hour by my guess: the lead hears it before it is built. Neither is started. Until the lead says,
   `useBook` (`log.ts`) stays as it is.
5. THE PLAN IS RULED WHOLE (B234). When a unit's owner builds a thing and a line of the code starts
   to play its sound, the tool will say "played today ... and in the plan; it may be one only":
   take that entry out of `plan.json` and run the tool. Do not change a unit, a phase or a mark
   without a new word of the lead; a new ruling gets its own number in `ruling`. The manager's
   word (M60's mail, point 7): a plan file counts as "by a tool" only if the tool refuses a bad
   entry; `sound:played` refuses the faults its tests name (`tests/livesound.played.test.ts`).
6. Job 4's "after" rows were a trial of the core's de3358a1 alone on main 02c76266. Join 31's tree
   holds it together with M57 and M58, so step 2 stands in for running job 4 again.
7. A new trim or another fade for M57 and M58 is a change of `mix.trimDb` or
   `mix.radioStaticFadeSeconds` in config and of nothing in code; `tests/livesound.trim.test.ts`
   reads the config's numbers, but it also holds today's numbers by value (lines 36, 37, 166 and
   169) and those lines change with them, by the lead's word. A row the room writes itself
   (`rows: "all"`) holds no trim; the game does not run that way.
8. If the engine changes when a `dealt` row is written, read the head of `src/sound/deal.ts` first,
   then run the two `sound:dealtable` commands of job 1 and `tests/livesound.dealhand.test.ts`.
9. B199's samples over -1 dB after the page's guard (6 in a night on main; 9 in the night of seed
   3 with M57 and M58; -0.999998 dB or lower):
   the lead's word is to change nothing.
10. My three worktrees, `/home/user/workspace/wt-main`, `wt-after` and `wt-j31`, are on my
    machine only and go with it. Nothing of them is on the remote; the trial merge b6a4d32a was
    never pushed. On a fresh machine make your own (see "How to work here").
11. The fifth owner's hand-over (`git show 5c83835c:src/sound/HAND-OVER.md`) holds the longer story
    of the deal's sound, the limiter and the 45 ids. Read it for any of those.
