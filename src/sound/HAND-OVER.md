# HAND-OVER of src/sound (the sound engine's third owner, sound_engine_three)

Written Dec 2, 2026, 7:42 to 8:10 AM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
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
| cd749c6 and the commit of this file | README.md and this file. No code |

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

## OPEN, with the lead and the manager (M37). No level was moved

MEASURED, the guard off, the room on: in three whole nights (night.first, seeds 2, 3 and 1987) the
sum goes over `mix.truePeakMaxDb` in 27, 29 and 29 holds (1040, 1061 and 1399 samples; 0.74, 0.83
and 0.98 s a night; highest sample +2.60, +2.35 and +2.49 dB). review.hand seed 27: 19 holds, 732
samples, highest +1.94 dB. hand.whole seed 1987: none (highest -3.63 dB). The table is in README.md
and was sent to the lead at 7:34 AM MT.

THE CAUSE, MEASURED on one line alone: the voice rule (B50) holds a line's own peak under -1.0 dB
before the line is placed. The head's shape then lifts the ear nearer to a man at the side by about
3 dB. A6.34 alone at Vince's mouth, the room off: left +1.61 dB. A5.16 alone at Donnie's mouth:
right +1.48 dB. It is not a sum of many sounds: a voice sounds in every hold, 58 of 85 have no
one-shot.

WITH THE GUARD ON, MEASURED (review.hand seed 27, `npm run sound:takepeak`): true peak -0.63 dB.
That is 0.37 dB over `mix.truePeakMaxDb`. The guard's ceiling is -0.8 dB by sample; its tests hold
-0.1 dB of true peak (B74). No number was relaxed.

Three ways it could go, none built, none chosen by me: the voice rule leaves room for the place;
the guard's ceiling and the kit's number are set against one another on purpose; or it stays, with
the guard doing this work. WAIT FOR THE RULING. Do not move a level before it.

NOT IN THOSE NUMBERS: lines that are not on main's list are silent in the renders (148, 172 and 212
ids in the three nights). The player of the nights is autoplay's made-up one.

## Other things that are open

- `sound.prepare()` REJECTS when a piece through a band has `lufs` and no `lufsAfterBand`
  (`agent/sound-m39`). STATED: src/main.ts awaits it. What the page shows then was not run. The lead
  was asked at 7:39 whether a failed start with the reason is wanted instead; no answer yet.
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

None of mine is waiting. I changed nothing outside `src/sound/`, `tests/livesound*.test.ts` and
three lines of package.json (`sound:liveplaced`, `sound:nightguard`; `sound:takepeak` was there).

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

WHOLE_RUN_PLACEHOLDER
