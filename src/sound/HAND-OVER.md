# HAND-OVER of src/sound (the sound engine's third owner, sound_engine_three)

Written Dec 2, 2026, 7:42 to 8:12 AM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
Nobody in the build can hear: nothing here says how anything sounds. Every number is marked
MEASURED (I ran it and read it), STATED (someone else said it, or it follows from reading code and
was not run) or UNKNOWN. The second owner's hand-over is this file at commit e1a8676 (`git show
e1a8676:src/sound/HAND-OVER.md`). README.md holds how each part works.

## Where the work is

| Branch | Tip | What it holds |
|---|---|---|
| `origin/agent/sound-m39` | see "The last commit", below | EVERYTHING of mine: M36, M37, the cover, job 3, job 4, M40 (b), M39 with the check at load, with `agent/pipeline-sound` e088cff and `agent/tools` bcc47c0 merged in. The lead gathers the sound join (B95) from it |
| `origin/agent/sound-engine` | see below | The same without M39 and without the two merges. No list with `lufsAfterBand` is needed for it |

Commits of mine, oldest first:

| Commit | What |
|---|---|
| d5772f9 | Jobs 1 and 2 (M36): `room.ts` as one pure function with two unlike ears, the feed before the place, the level by one gain. M37: the guard's own count in `player.stats()`. B81's hang mended: `loadPlaces` first |
| 7f0ea33, 4c6b17b | Job 3: tests/livesound.roomfeed.test.ts. The cover: one panner made and kept at load. B90's test. `npm run sound:liveplaced` |
| a659533, 0dd10be | Job 4: `npm run sound:nightguard`, `guardTable`. The page's column of M40 (b), held in a test |
| d96f0a7 | M39's live side (B89), on `agent/sound-m39` only: `gainDbOf` reads `lufsAfterBand` through a band; `bandOf` |
| ef6517c | The check at load (`checkBands` in `sound.prepare()`), on `agent/sound-m39` only |
| cd749c6 and the commits of this file | README.md and this file. No code |
| ee8093d | M41, point 2, on `agent/sound-m39`: `"pageMasterDb": 0.0` in config `mix` (that one line of the config was given to this owner by the lead for this, 7:49 AM MT). The master opens to it. Held by a test in tests/livesound.player.test.ts. No level is moved |
| ab0c113 | On `agent/sound-m39`: `SoundListError` (what `sound.prepare()` rejects with). M41's sentence in README.md |
| the last commit | `npm run sound:guardtone` (src/sound/testing/guardtone.mjs, one line of package.json): a measure, read by no test and no page. README.md and this file |

Only the lead writes `main`. None of this is on main yet: the lead held it until five whole runs
ended clean (they did, 7:34 AM MT) and gathers it in one sound join.

## What was asked and what stands

1. JOBS 1 AND 2, M36, the room. DONE. MEASURED: the click's tail -18.0000 dB against the click at
   48,000 samples a second; the five points a to e met at 48,000 and 44,100; the samples' hashes
   pinned in tests/livesound.room.test.ts. On the browser's graph: tail -18.00 dB, left -6.15 dB,
   right -6.29 dB at every place tried; the feeds 0.00 / -10.00 / 0.00 dB under a voice.
2. M37, the guard's count. DONE. `player.stats()` counts holds, held seconds, the deepest change and
   what it could not see. A test holds it equal to a count by hand on the same samples.
3. B81's HANG. MENDED AND PROVED. Cause, MEASURED: an offline render started while the browser's
   table of head shapes loads may never end (2 of 12 hung beside six busy loops; 0 of 19 with
   `loadPlaces` first). Five whole `npx vitest run` in a row on one unchanged tree (d5772f9 plus the
   mended B90 test), MEASURED: each 99 files passed, 0 failed, 1 skipped; 1216 tests passed, 0 failed,
   10 skipped; 323, 337, 317, 326 and 314 s; one browser started each time; no hang. A run before
   them is not counted: 1 failed, my own B90 test's rounding, mended. My other work ran on the
   machine during the five.
4. B90, a sound with no place. MEASURED live: 0.00 / 0.00 / +3.01 dB (left, right, both) against the
   sound's own level. RULED by the lead (M40): the page stands, the mixer follows the page.
5. THE COVER. DONE by the manager's word: one panner of the head's kind made at load and kept.
   MEASURED: the first placed sound after the press was silent 0.0 ms with and without it, in every
   run. UNKNOWN: the headset's browser, Safari, Firefox, and the game's whole page.
6. JOB 3, the room's feed against the mixer. The live side is DONE and passes. TWO TESTS ARE SKIPPED
   BY NAME until tools/mix.mjs exports `mixerRoomOf`: "the send's level and the feed before the
   place: the mixer's tail of the click is the live player's, at every place" and "M35 on the send:
   what a plain sound sends to the room has the same level over time in both players". A skip is not
   a pass. STATED by the tools' second owner: its `mixerRoomOf` reads -18.00 dB, -6.15 and -6.29 dB,
   the same as the live player. When it is in the tree, run tests/livesound.roomfeed.test.ts and
   read that 6 pass and 0 are skipped.
7. M39's LIVE SIDE (B89). DONE on `agent/sound-m39`. MEASURED from the list of e088cff: the four
   songs after the band and the gain all at -37.00 LUFS, 0.00 dB apart (limit 0.5; 6.76 dB apart by
   the rule before). Against the mixer's `mixerGainOf` of bcc47c0: each song, the static and the tape
   within 0.01 dB once the tape's 8 dB (`TUNING.tapeAboveRadioDb`, M31) is taken off.
8. M40 (b), the page's column. DONE and sent to the lead, `/root/tools_owner_two` and
   `/root/tools_owner_three`. The table is in README.md. The mixer's column and any trim are the
   tools' owner's. The page is not touched.
9. JOB 4, the guard's table. DONE, and THE COUNT IS NOT ZERO. See the next section.

## THE NEXT OWNER'S JOBS, in this order (the manager's call M41, the lead's mail of 7:49 AM MT)

None of the three is begun. Nothing in M41 moves a level, and none is moved.

JOB A. THE LIMITER, in front of the guard's fixed curve.

- One gain for both ears. It looks ahead as long as its attack and holds the sum at
  `mix.truePeakMaxDb` (-1.0 dB) by sample.
- The fixed curve stays behind it, unchanged, as the last stop.
- Under -1.0 dB nothing changes, sample for sample, after the delay. B74's tests at -20 and -2 dB
  stand.
- The gain comes back smoothly. Starting numbers: look-ahead and attack about 5 ms, release about
  100 ms. Tune them by measure.
- Its delay is MEASURED. It must be inside one tick (16.67 ms) and taken in by the mouth's lead
  (B63). If it is not, tell the lead before it is joined.
- If it cannot load on a device, the page plays with the fixed curve alone and the sound status
  says so. A sentence for the page that is not in src/copy.ts today is asked of the lead first.
- B74's sentence "never works on a voice sounding alone" is withdrawn. In its stead: "when the
  guard works it does not bend the wave". Change it in README.md and in the tests' names.
- The guard's count (M37) stays as it is and reads BEFORE the limiter. Zero is no longer expected.
  The table goes to the Phase 5 gate and to Review stop 2 (B83). Tell the lead AT ONCE, and only the
  lead: a deepest change over 5 dB in plain play at the seat, or a hold with no voice in it.
- It does not hold the sound join. The join is gathered without it.

Its three proofs:

1. A steady tone at 110 Hz and one at 1 kHz, driven 3.4 dB over: the harmonics of each. The
   limiter's are expected at least 20 dB under the fixed curve's. THE FIXED CURVE ALONE, MEASURED
   (`npm run sound:guardtone`, 8:05 AM MT; peak of the tone +2.4 dB, no place, no room): at 110 Hz
   the third harmonic is -17.3 dB against the tone, the fifth -32.9, the seventh -33.6, the ninth
   -43.7, all harmonics together -17.0 dB. At 1000 Hz: -17.2, -32.9, -33.6, -43.7, together -17.0
   dB. So the limiter's harmonics together are expected at or under -37.0 dB. The script measures
   whatever the player's guard is, so run it again with the limiter in.
2. The gain's path over A6.34's hold at Vince's mouth: the deepest, the time to come back, the
   largest step between two samples.
3. The takes of B102 again: no sample over -1.0 dB after the limiter, and the take with and without
   it the same wherever it does not work.

JOB B. ONE MEASURE, no level moved (M41, point 6). A6.34 at Vince's mouth and A5.16 at Donnie's,
with the head turned so the man is square to one ear and leaned towards him as far as the seat lets:
the highest sample and the deepest change. My two takes alone were at the seat's plain head
([0, 1.2, 0.9], facing -z): A6.34 left +1.61 dB, A5.16 right +1.48 dB (MEASURED).

JOB C. THE PAGE'S THINGS FOR THE CARD OF REVIEW STOP 2 (M41, point 7).

- The guard's count per night (`npm run sound:nightguard`; my table is in README.md).
- The page's own loudness for the review hand, the guard on, as the page plays it. Meta's target
  for the Quest, -16 LUFS, was read by the manager at
  https://developers.meta.com/vr/documentation/unity/audio-loudness-meter-overview/ and is NOT made
  a rule.
- One pair of short clips through the live player, A6.34 at Vince's mouth: turned down to fit with
  no guard (clean), and through the guard as shipped. Both at one loudness.
- One line that says the videos' sound is the mixer's.

## THE GUARD'S COUNT IS NOT ZERO (M37). RULED by M41. No level was moved

MEASURED, the guard off, the room on: in three whole nights (night.first, seeds 2, 3 and 1987) the
sum goes over `mix.truePeakMaxDb` in 27, 29 and 29 holds (1040, 1061 and 1399 samples; 0.74, 0.83
and 0.98 s a night; highest sample +2.60, +2.35 and +2.49 dB; deepest change 3.40, 3.15 and 3.29
dB). review.hand seed 27: 19 holds, 732 samples, highest +1.94 dB. hand.whole seed 1987: none
(highest -3.63 dB). The table is in README.md and was sent to the lead at 7:34 AM MT.

THE CAUSE, MEASURED on one line alone: the voice rule (B50) holds a line's own peak under -1.0 dB
before the line is placed. The head's shape then lifts the ear nearer to a man at the side by about
3 dB. A6.34 alone at Vince's mouth, the room off: left +1.61 dB. A5.16 alone at Donnie's mouth:
right +1.48 dB. It is not a sum of many sounds: a voice sounds in every hold, 58 of 85 have no
one-shot.

WITH THE GUARD ON, MEASURED (review.hand seed 27, `npm run sound:takepeak`): true peak -0.63 dB.

THE RULING (M41, 7:49 AM MT), STATED by the lead:

- No voice is turned down for its place. B50 stands.
- No trim on everything. The master has one number, `mix.pageMasterDb`, 0 dB, so a trim can be
  tried at Review stop 2 by that one number (built, ee8093d).
- `mix.truePeakMaxDb` (-1.0 dB) is the rule for a take (kit/12, section 6) and for a finished video
  (the mixer's hold), and it is the level over which the guard starts to work. The page's own limit
  is the guard's: true peak at or under -0.1 dB (B74). So -0.63 dB with the guard on is no fault and
  nothing is relaxed.
- A limiter goes in front of the fixed curve: Job A, above.

NOT IN THOSE NUMBERS: lines that are not on main's list are silent in the renders (148, 172 and 212
ids in the three nights). The player of the nights is autoplay's made-up one.

## Other things that are open

- `sound.prepare()` REJECTS when a piece through a band has `lufs` and no `lufsAfterBand`
  (`agent/sound-m39`). RULED by the lead at 7:49: it rejects with a reason that carries a short code
  and the row. Built (ab0c113): a `SoundListError` with `code` "no-lufs-after-band", `row` and `band`.
  The shape went to `/root/engine_owner_three` at 7:57. What the page does with it is src/main.ts's.
  Neither owner writes a new sentence for the page: one that is not in src/copy.ts is asked of the
  lead first. UNKNOWN: what the page shows today on a rejection. It was not run.
- The tape has no fixed place: it plays where the thing "boombox" is, and no boombox is in a world.
  Row 5 of the page's column is measured at the radio's shelf as a stand-in.
- The page's column is one tone at 1000 Hz. A file's level at the ears over its whole spectrum is
  UNKNOWN.
- What the room sounds like is UNKNOWN until Review stop 2.

## What I decided without an answer

- A piece through a band with no loudness at all is not M39's error. It stays the row with no level
  (M31). The lead agreed at 7:30.
- The M39 error is thrown at load AND when such a row is started.
- Four made-up lists in my tests got `lufsAfterBand`. No expected number was loosened.
- `agent/sound-m39` also holds a merge of `agent/sound-engine`, so the join needs one branch of mine.

## Requests in other folders

None of mine is waiting. I changed nothing outside `src/sound/`, `tests/livesound*.test.ts`, the
lines of package.json for `sound:liveplaced` and `sound:nightguard` (`sound:takepeak` was there),
and one line of config/showcase.json (`mix.pageMasterDb`, given by the lead for M41). package.json
also has the line for `sound:guardtone`.

## How to work here

- Before every push: `git fetch`; merge `origin/main` (never rebase, never force); `npx tsc --noEmit`
  (20 s); `npx vitest run tests/livesound` (26 to 37 s); `npm run -s determinism -- --preset
  hand.whole` (35 to 45 s); `git status --short references/approved` prints nothing.
- The whole `npx vitest run` takes about 5.5 minutes. Run it alone on the machine.
- A measure on the browser's graph must call `soundOffline.loadPlaces` before its first render.
  Else it may hang.
- `npm run sound:nightguard -- --seeds 2,3,1987`: 2 to 6 minutes a night, three nights in about 11.
  `npm run take -- --preset hand.whole` first for `sound:takepeak` and `--take`.
- The engine runs in node through tsx: `startNight({ preset: "night.first", seed, mode: "capture",
  autoplay: true })` of src/capture/worldtake.ts. The player reads only the head and the sound rows.
- A long command that starts background jobs may stop them when it ends. Start a long job with
  `(set -m; cmd >log 2>&1 &)`.
- I worked in three trees of one clone: /home/user/workspace/VR-Poker (the tree of the five whole
  runs), VR-Poker-w2 (`agent/sound-engine`) and VR-Poker-m39 (`agent/sound-m39`). In the last two
  `node_modules` is a link and shows as untracked: add files by path, never `git add -A`.
- Every commit message ends once with `Co-authored-by: Perplexity <noreply@perplexity.ai>`.

## The last commit and the whole run

THE TIP of `origin/agent/sound-m39` is the commit that holds this text: read it with `git log -1
origin/agent/sound-m39`. Under it: ab0c113 (the last commit that changes what the page or a test
runs), ee8093d, and a merge of main 5a2cb44 (records only: kit/CLOCK.json, kit/PROGRESS.md, three
pictures under out/host). `origin/agent/sound-engine` is at 0dd10be and is behind: the join needs
`agent/sound-m39` alone.

MEASURED on ab0c113: `npx tsc --noEmit` 0 errors. `npx vitest run tests/livesound`: 13 files passed;
173 tests passed, 0 failed, 2 skipped (the two of job 3 that wait for `mixerRoomOf`). `npm run -s
determinism -- --preset hand.whole`: every check passed, 38 s. `git status --short
references/approved`: nothing.

THE WHOLE `npx vitest run`, ALONE ON THE MACHINE, ON ab0c113, 7:56:44 to 8:02:01 AM MT, MEASURED:
113 files passed, 1 FAILED, 1 skipped (115); 1311 tests passed, 1 FAILED, 12 skipped (1324); 317 s.
THE ONE FAILURE IS NOT IN MY FOLDER: tests/engine.headset.test.ts, "starts a session from Sit down,
places the room under the emulated head, draws both eyes, reads emulated tracked hands, and ends
cleanly", after 241 ms: `TypeError: Cannot read properties of null (reading '0')` in iwer.js
`onDeviceFrame`, called from tools/emulator/xr-emulator.ts:36 and src/capture/emulated.ts:72. That
file run alone twice on the same commit, 8:02 to 8:05, MEASURED: 5 passed, 0 failed, both times
(76 and 75 s). It was in the tree of my two whole runs before (d04439a and 7c17f0c) and passed in
both. So: 1 failure in 3 whole runs and 0 in 2 runs alone. UNKNOWN: its cause. I did not look into
it; it is the engine's owner's file. The lead was told at 8:09. It is a failure, not a pass.
The same three checks on the tip itself (tsc, tests/livesound, determinism), 8:07 AM MT: the same
counts, all passed.

A SECOND WHOLE RUN on the tip was started after the push. Its count is in my last mail to the
lead. It is not in this file.

Whole runs before, MEASURED: on d04439a (this branch before main's join 26), 7:41:29 to 7:46:26:
106 files passed, 1 skipped; 1280 passed, 0 failed, 12 skipped; 296 s. On 7c17f0c
(`agent/sound-engine` with main merged, local only), 7:47:24 to 7:53:33: 113 files passed, 1
skipped; 1295 passed, 0 failed, 12 skipped; 368 s.

NOT DONE by me: the limiter and its proofs (only the fixed curve's number of proof (i) is
measured); point 6; point 7. They are the jobs above. B74's sentence "never works on a voice that
sounds alone" is still the name of a test (tests/livesound.player.test.ts, line 501). M41 withdraws
the sentence, not the test's numbers. The limiter's owner renames it with the limiter.
