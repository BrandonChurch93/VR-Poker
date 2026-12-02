# HAND-OVER of src/sound (the sound engine's fourth owner, sound_engine_four)

Written Dec 2, 2026, 8:48 to 9:40 AM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
Nobody in the build can hear: nothing here says how anything sounds. Every number is marked
MEASURED (I ran it and read it), STATED (someone else said it, or it follows from reading code and
was not run) or UNKNOWN. The third owner's hand-over is this file at commit 0751a6e (`git show
0751a6e:src/sound/HAND-OVER.md`); what it says of M36, M37, M39 and M40 still stands and is not
written again here. README.md holds how each part works and every number of the proofs.

## Where the work is

| Branch | Tip | What it holds |
|---|---|---|
| `origin/agent/sound-limiter` | see "The last commit", below | EVERYTHING of mine. Cut from `agent/sound-m39` 0751a6e at the lead's word (8:20 AM MT). The limiter in front of the fixed curve, its three proofs, point 6's measure, point 7's clips, this file |
| `origin/agent/sound-m39` | 0751a6e | The third owner's work, as it went into the one sound join (join 28, on main as 3b25ed4c, 9:08:46 AM MT). I did not touch it |

Commits of mine, oldest first:

| Commit | What |
|---|---|
| 7a870e0 | The limiter (M41, point 4): `limiter.ts`, three numbers in `tuning.ts`, the player's wiring and its words on the stats line, the made-up audio's worklet, `testing/offline.ts` (the tap, the limiter's proof), `testing/nightguard.mjs` (`--limiter`, `--page`), tests/livesound.limiter.test.ts, new tests in tests/livesound.player.test.ts and tests/livesound.browser.test.ts, README |
| 8b3ea75 | Proofs (ii) and (iii), point 6, point 7: `testing/mouthguard.mjs` (`npm run sound:mouthguard`, one line of package.json), `testing/takepeak.mjs` (`--guard curve|limiter`), README |
| 0eb6b927 | README: the cause of the older table's numbers narrowed, the two UNKNOWNs with what is ruled out. This file's first form |
| f8ddf896 | After join 28: the two room tests beside the mixer no longer skip; a missing export of the mixer fails |
| the last commit | The numbers on the tree with join 28 in it, in README.md and here |

Only the lead writes `main`. None of mine is on main. Join 28 (the one
sound join, main 3b25ed4c) holds `agent/sound-m39` 0751a6e with the fixed curve as the guard. The
limiter follows in a join of its own, join 29 (the lead, 8:55 and 9:10 AM MT, B131). The lead runs
guardtone, mouthguard, takepeak and nightguard with `--page` on the joined tree himself before it.

## What was asked and what stands

JOB 1, THE LIMITER (M41, point 4). BUILT, AND ALL THREE PROOFS PASS. Told to the lead at 8:45 AM MT.
It is NOT joined: the lead joins it on its own after the one sound join, if at all.

- What it is: one gain for both ears; it looks 5 ms ahead (240 frames at 48 kHz) and its attack is
  those same 5 ms; release 100 ms; it holds every sample at or under -1.0 dB (`mix.truePeakMaxDb`).
  The fixed curve stays behind it unchanged. It runs in an AudioWorklet made from
  `limiterSource()`; node runs the same function (`limiterCore`).
- THE DELAY, MEASURED with a click on the browser's graph: the limiter 240 frames (5.000 ms), the
  curve 173 frames (3.604 ms), the page's guard 413 frames (8.604 ms). One tick is 16.67 ms: inside
  one tick. A mouth's lead is 62 ms (B63). Nothing was moved for it.
- Under -1.0 dB nothing changes, MEASURED: tones at -20 dB and -1.01 dB, 0 of 192,000 samples
  differ, 240 frames later.
- PROOF (i), MEASURED (`npm run sound:guardtone`): a tone 3.4 dB over. Harmonics together: the curve
  alone -17.0 dB at 110 Hz and at 1 kHz; the limiter alone -138.2 and -149.1 dB; the two together
  -137.3 and -136.3 dB. All that is not the tone, limiter alone: -102.9 dB at 110 Hz, nothing at
  1 kHz. Asked: at or under -37.0 dB. Lower tones add more: 55 Hz -54.1 dB, 40 Hz -45.6 dB (node).
- PROOF (ii), MEASURED (`npm run sound:mouthguard`): A6.34 at Vince's mouth. In +2.36 dB, out
  -1.0000 dB. Gain under 1 for 424.8 ms. Deepest -3.362 dB. Back at 1, 282.8 ms after the last
  sample over. Largest step between two samples 0.0132 dB. Table and plot:
  out/work/sound/mouthguard/proof2.md and proof2.plot.png.
- PROOF (iii), MEASURED (`npm run sound:nightguard -- --seeds 2,3,1987 --page`, and `--take`):
  samples over -1.0 dB before / after the limiter: seed 2 1072 / 0; seed 3 1120 / 0; seed 1987
  1422 / 0; review.hand seed 27 774 / 0; hand.whole seed 1987 0 / 0. Where it does not work, 0
  frames differ in all five. Deepest -3.670 dB (seed 2). 75 stretches in the three nights, a voice
  in every one. The whole table is in README.md.
- Where it cannot load (no `audioWorklet`, or the module fails): the graph is master -> curve as
  before, and the stats line says "limiter NOT on (why): the fixed curve alone". Held by a test in
  tests/livesound.player.test.ts. The stats line shows only with `?stats=1` and `?mode=probe`; its
  words are in src/sound/index.ts, where its other words were (not in src/copy.ts). No sentence
  was added to the page itself (the lead's word, 8:20).
- It joins the graph only while the master is shut (before the press, or at a later start), so
  the 5 ms never land in the middle of a sound. If it loads late it says "late" and stays out
  until the next start.
- B74's sentence "never works on a voice that sounds alone" is withdrawn (M41). The test that
  carried it is renamed; its numbers are not changed.

LEVEL LINES, MEASURED, sent to the lead at 8:45 and by the lead to the manager (8:55). A level
matter goes to the manager as a measured line and no more:

- The limiter turns a whole loud stretch down; the curve bends only the tops. A6.34 alone at
  Vince's mouth: no guard -15.39 LUFS; the curve alone -15.63; the limiter and the curve -17.52.
  The review hand whole: -20.94; -20.96; -21.24 LUFS.
- Between the voice's own peaks the limiter's gain comes up and goes down again, by up to 0.37 dB
  in A6.34. Whether that can be heard is UNKNOWN.
- A few samples (1 to 7 per take) are over -1.0 dB behind the curve, by 0.0000015 dB at the most,
  0.9 dB under the page's -0.1 dB. That count is printed and recorded only, is held by no test, and
  moves from run to run, because two renders of one take differ by up to 0.00000012 in most frames
  (cause UNKNOWN). Two readings of the same nights, seeds 2, 3 and 1987: this owner's on 7f21f1f8:
  6, 4, 4, and 1 for the review hand; the lead's on 1a4ac866: 3, 4, 7, the review hand not counted
  by the lead yet.
  Before join 28 the most was 0.000003 dB (the curve's own 4x filters). They never meet the page's
  -0.1 dB.

WHAT THE LEAD NEEDS FOR THE LIMITER'S JOIN (the lead's mail of 8:55 AM MT, B131):

- (a) THE DELAY, MEASURED: the limiter 240 samples (5.000 ms); the fixed curve 173 samples
  (3.604 ms); the page's guard, both together, 413 samples (8.604 ms). One tick is 800 samples
  (16.67 ms): it is inside one tick. The mouth's lead is 62 ms (B63) and takes it in. Held by
  tests/livesound.browser.test.ts, "M41: the delay, MEASURED: the limiter's is its look-ahead to
  the sample, the curve's is its own, the two together are inside one tick", and by
  tests/livesound.limiter.test.ts, "its numbers are the manager's starting numbers: ... its delay
  is inside one tick".
- (b) WHERE IT CANNOT LOAD: the graph is master -> curve as before the limiter, and the stats line
  says "limiter NOT on (why): the fixed curve alone". Held by four tests of
  tests/livesound.player.test.ts: "where the browser cannot run it, the graph is master -> curve as
  before, and the stats line says so" (no `audioWorklet`); "where its program does not load, ...
  and the stats line says why"; "where its program fails on the sound's thread, it is taken out at
  once and the curve stands alone"; "where it loads only after \"Sit down\", it is not put in
  under a sound: the curve alone until the next \"Sit down\"".
- (c) THE THREE PROOFS' COMMANDS, to run on the joined tree:
  (i) `npm run sound:guardtone`, 17 s. Also held by tests/livesound.browser.test.ts, "M41 proof
  (i)".
  (ii) `npm run sound:mouthguard`, 20 s. It writes out/work/sound/mouthguard/proof2.md,
  proof2.path.csv and proof2.plot.png (and point 6 and the clips).
  (iii) `npm run -s sound:nightguard -- --seeds 2,3,1987 --page`, 13.9 min (seed 2 ends after
  4 min, seed 3 after 8.5). Then `npm run take -- --preset review.hand --seed 27` and `npm run take
  -- --preset hand.whole --seed 1987` (14 s each), and `npm run -s sound:nightguard -- --take
  out/work/takes/review.hand.s27.take.json --page` and the same with hand.whole.s1987 (25 to 35 s
  each). Read the lines that start with the take's name; the lines that start with "  tick" are
  the holds. What must be read: "after it 0", "0 with no voice", "0 frames differ".
- (d) THE CARD BOTH WAYS, under out/work/sound/point7/: CARD.md as it stands for join 28 (the
  fixed curve as shipped, the limiter an extra row and clip), and CARD.limiter-joined.md with the
  files named `if-joined.*` (the guard as shipped is the limiter in front of the curve; the fixed
  curve alone is the extra row and clip). Both were sent to the lead as attachments.

M37 FROM NOW (M41, point 5). The count is kept as before and is read BEFORE the limiter. MEASURED:
seed 2: 27 holds, 1045 samples, 736 ms, deepest -3.47 dB; seed 3: 29, 1071, 881 ms, -3.18 dB; seed
1987: 29, 1399, 971 ms, -3.29 dB; review.hand: 19, 745, 509 ms, -2.67 dB; hand.whole: 0. No level
was moved. Nothing met the two "at once" bounds: no deepest change over 5 dB in plain play at the
seat, and no hold with no voice in it.

DETERMINISM. The limiter gives the same samples for the same input, bit for bit, in node and in
the browser (MEASURED, five takes and a tone). The game's takes do not move: the take holds the
sound's rows, not its samples, and I touched no file that writes a row (STATED, by reading);
`npm run -s determinism -- --preset hand.whole` passed every check (MEASURED, 39 s). BUT: two
renders of one whole take in the build's headless browser are NOT the same samples, guard or no
guard: 51% to 72% of the frames differ by 1.19e-7 at the most (-138.5 dB). MEASURED on five takes.
It was so before the limiter. The cause is UNKNOWN. Told to the lead at 8:32; "taken and logged".

WHICH CHECKS COMPARE THE SAMPLES OF TWO RENDERS (the lead's question of 8:34):
- tests/livesound.browser.test.ts, "M41: under mix.truePeakMaxDb nothing changes, sample for
  sample after the delay": two renders of a lone 1 kHz tone, no place, no room; bit for bit.
- tests/livesound.browser.test.ts, "B74 (a)": two renders of a tone, within 0.1 dB, not bit for bit.
- "M41: the limiter on the browser's graph gives the samples of src/sound/limiter.ts": ONE render
  with the tap; it compares the browser with node, not two renders.
- The first passed 12 of 12 tries in 6 runs in a row, and in every run of tests/livesound today.
  A lone tone with no place did not differ between renders. If it ever fails by one float step,
  move it to one render with `tap: true`, as `limiterProof` does. Do not loosen it.
- No measure of a take compares two renders: `nightguard --limiter` and `mouthguard` keep the
  limiter's input and output from one render.
- Outside this folder, pipeline/format/measure.mjs and pipeline/sound/browsercheck.mjs also render
  in a browser. A search of both for words of a two-render check found none (STATED, by search;
  not read through).

JOB 2, POINT 6. MEASURED, no level moved. In README.md and out/work/sound/mouthguard/point6.md.
- The engine does not bound a headset player's head at all (src/core/headset.ts, `readHeadsetFrame`
  and `intoRoom`: no clamp). With mouse or script the head never leaves [0, 1.2, 0.9]
  (src/hands/sources/mouse.ts, line 117). Neither config nor kit says how far a seated head leans.
- The leans tried: 0, 0.15, 0.30, 0.45, 0.60 m towards the mouth. 0.30 m is my own stand-in;
  0.60 m is `seat.reachM`, the outer bound. Both are mine (B128).
- THE LEAN CHANGES NOTHING: a voice keeps its level wherever the head is. Only the turn moves it.
- A6.34 at Vince's mouth, room on: at the seat +2.36 dB (deepest change -3.36 dB by the limiter,
  -3.16 dB by the curve alone); Vince square to the left ear +2.65 dB (-3.65 / -3.45); the worst
  of 24 turns +2.79 dB (-3.79 / -3.59).
- A5.16 at Donnie's mouth, room on: at the seat +1.53 dB (-2.53 / -2.33); square to the right ear
  +1.48 dB (-2.48 / -2.28); the worst of 24 turns +2.13 dB (-3.13 / -2.93).

JOB 3, POINT 7's FILES. MADE and sent to the lead as attachments at 8:45 AM MT. They are under
out/work/sound/point7/ (not in git: out/work/ is ignored). The guard on the card is THE FIXED
CURVE ALONE, what ships at the sound join; the limiter is one extra clip and one extra row, marked
not joined.
- CARD.md; count-per-night.json; page-loudness.review-hand.s27.fixed-curve.json (-20.96 LUFS,
  true peak -0.63 dB); 1-A6.34.vince.clean.turned-down.no-guard.wav;
  2-A6.34.vince.guard-as-shipped.fixed-curve.wav; extra-A6.34.vince.limiter-then-curve.not-joined.wav.
  The three clips are each at -18.75 LUFS. Nobody has listened to them.
- IF THE LIMITER IS JOINED before Review stop 2, the card is CARD.limiter-joined.md with the
  three files named `if-joined.*` beside it; clip 1 (the clean one) and count-per-night.json are
  the same for both cards.

THE TWO SKIPPED TESTS of tests/livesound.roomfeed.test.ts. DONE at 9:11 AM MT (f8ddf896), after
the lead's word that join 28 is on main. Main 3b25ed4c is merged into `agent/sound-limiter`. The
two tests no longer skip: where tools/mix.mjs has no `mixerRoomOf` or `mixerDuckOf` they FAIL.
MEASURED: `npx vitest run tests/livesound`: 14 files, 191 passed, 0 failed, 0 skipped; the file
itself 6 passed, 0 skipped.

ON THE TREE WITH JOIN 28 IN IT, MEASURED 9:10 to 9:35 AM MT. The three proofs pass there too.
- (i) and (ii): every number the same as before the merge.
- (iii), review.hand seed 27 (take sha256 70b31622...): over -1.0 dB before / after 778 / 0; top
  +1.857 dB; 14 stretches, 0 with no voice; deepest -2.857 dB; back in 312.2 ms; 0 frames differ.
  The page's guard: 1 sample over, by under 0.000001 dB. The count (M37): 19 holds, 748 samples,
  509 ms, deepest -2.657 dB. hand.whole seed 1987 (take sha256 6426c51e...): 0 over, top
  -3.462 dB, the limiter never works, 0 frames differ.
- (iii), the three nights (14.0 min): samples over before / after the limiter: seed 2 1071 / 0;
  seed 3 1118 / 0; seed 1987 1418 / 0. Deepest -3.666, -3.342, -3.488 dB. 23, 27 and 25 stretches,
  0 with no voice. 0 frames differ where it does not work. The count (M37): seed 2: 27 holds, 1044
  samples, 722 ms, -3.466 dB; seed 3: 29, 1070, 881 ms, -3.142 dB; seed 1987: 29, 1396, 971 ms,
  -3.288 dB. Behind the curve: a few samples, see the line
  above on that count (this run read 6, 4 and 4; the lead's run read 3, 4 and 7).
- The review hand's loudness there: no guard -20.81 LUFS, true peak +1.88 dB; the fixed curve
  alone -20.82 LUFS, true peak -0.62 dB; the limiter and the curve -21.08 LUFS, true peak -0.87 dB.
- These are a little off the numbers before the merge (774 over, +1.866 dB, -20.96 LUFS with the
  curve). STATED, not measured apart: join 28's list plays `bed.room_tone` 3.2 dB lower (M42).
- The two cards under out/work/sound/point7/ carry the numbers of the joined tree.

M42 (`bed.room_tone`: `lufs` -37.2 over two channels, `lufsChannels: 2`, `foldLufs: -40.4`).
No test and no rule of mine takes a piece's `lufs` as the fold's number. The player plays the bed
as its file is, two channels, and reads `lufs` (src/sound/levels.ts). MEASURED on a scratch merge
of the sound branches (below): the live gain of `bed.room_tone` is -5.80 dB and the mixer's
(`mixerGainOf`) is -5.80 dB, both from -37.2. One made-up list in tests/livesound.levels.test.ts
(line 169) has -40.4 for a row named `bed.room_tone`; it is a stand-in in the check of the check,
both sides by one rule, and reads nothing from the shipped list.

A SCRATCH MERGE, 8:46 AM MT, local only, thrown away after: `agent/tools-m36` 808c53d +
`agent/pipeline-sound` 5007229 + `agent/sound-m39` 0751a6e + main c9eda71: `npx vitest run
tests/livesound` 13 files, 175 passed, 0 skipped: the two roomfeed tests RAN there and passed
(they skip only when tools/mix.mjs has no `mixerRoomOf`). With `agent/sound-limiter` 50298b8 on
top: tsc clean; 14 files, 191 passed, 0 skipped, 41 s.

## Other things that are open

- UNKNOWN: why A6.34 alone at Vince's mouth, room off, is +2.26 / -2.97 dB (left / right) in my
  render and was +1.61 / -2.88 dB in the third owner's. RULED OUT: the list's numbers of the line
  (the same at cd749c6 and now), the voice file's bytes, src/sound/places.ts and the seat's numbers
  in the config (none moved), the head (both [0, 1.2, 0.9] facing -z), a turn of the head (none of
  24 turns gives +1.61 / -2.88). NOT ruled out: how the older number was measured; its command is
  not written down.
- UNKNOWN: which change moved the M37 counts a little off the README's older table (seed 2: 1040
  samples then, 1045 now; review.hand 732 then, 745 now; the holds the same). RULED OUT, MEASURED
  at 8:58: the limiter's commits, the take, the machine and the browser. One take (review.hand seed
  27) on the tree of cd749c6, where the table was written, gives the table's numbers (+1.941 dB,
  732, -2.741 dB); on the tree of 0751a6e it gives today's (+1.866 dB, 745, -2.666 dB). So it is in
  what `agent/sound-m39` holds and cd749c6 does not: M39's level rule (d96f0a7) and the list with
  `lufsAfterBand`. Which of the two, and by how much each, is not measured.
- Whether the limiter is joined is the lead's and Brandon's. Until then the page plays with the
  fixed curve alone.
- The limiter on a real headset or phone was not run. UNKNOWN: whether its worklet loads there.
  If it does not, the page says so on the stats line and plays as today.
- Everything "open" in the third owner's file still stands.

## What I decided without an answer

- `limiterLandOver` 0.01 in tuning.ts: the gain's way back aims 1% over 1 and stops at 1, so the
  gain gets back to exactly 1 and the samples leave bit for bit again. Asked of nobody; "how it is
  built is its owner's" (M41).
- The limiter joins only while the master is shut (see above).
- A check of my own that the curve alone tops under -0.8 dB was dropped: it tops at -0.79997 dB.
  It was my own number, not the kit's. No test of the kit's numbers was loosened.
- Point 6's leans (taken by the lead at 8:34, B128).

## Requests in other folders

None. I changed nothing outside `src/sound/`, `tests/livesound*.test.ts`, and one line of
package.json (`sound:mouthguard`). I made no paid call and used no credential.

## How to work here

Every command I ran, with its time (MEASURED on this machine, 4 cores, 7.8 GB):

| Command | Time |
|---|---|
| `npx tsc --noEmit` | 2 to 20 s |
| `npx vitest run tests/livesound` | 27 to 42 s |
| `npx vitest run` (whole, alone) | 6.8 min (407 s and 411 s) |
| `npm run -s determinism -- --preset hand.whole` | 39 s |
| `npm run take -- --preset review.hand --seed 27` (and `hand.whole --seed 1987`) | 14 s each |
| `npm run sound:guardtone` (proof (i)) | 17 s |
| `npm run sound:mouthguard` (proof (ii), point 6, the clips) | 20 s |
| `npm run -s sound:takepeak -- --take FILE [--guard curve] [--no-guard]` | 20 s |
| `npm run -s sound:nightguard -- --take FILE --page` | 25 to 35 s |
| `npm run -s sound:nightguard -- --seeds 2,3,1987 --page` | 13.9 min |
| `npx vitest run tests/livesound.browser -t M41`, six times in a row | 1 min |

- Before every push: `git fetch origin`; `git merge origin/main` (never rebase, never force);
  `npx tsc --noEmit`; `npx vitest run tests/livesound`; `git status --short references/approved`
  prints nothing. Add files by path, never `git add -A`.
- A measure on the browser's graph must call `soundOffline.loadPlaces` before its first render.
- Start a long job with `(set -m; cmd >log 2>&1 &)`.
- Never call `Math.max(...array)` on a whole render: it overflows the stack. Loop.
- Every commit message ends once with `Co-authored-by: Perplexity <noreply@perplexity.ai>`.

## The next steps for a fresh owner, in order

1. The limiter waits for the lead's join 29. If the lead's own run of a proof on the joined tree
   gives a number that is not in this file or in README.md, measure it again with the commands
   under (c) and say which of the two moved.
2. If the limiter is joined: the card of Review stop 2 is CARD.limiter-joined.md. If Brandon or
   the manager asks for other numbers of the limiter, they are three lines of `tuning.ts`
   (`limiterLookSeconds`, `limiterReleaseSeconds`, `limiterLandOver`); run the three proofs and
   tests/livesound again after any change. Move no level without the manager's word (M41).
3. The older tables of README.md ("THE GUARD'S TABLE OVER A NIGHT") are the third owner's, from
   before M39. Today's numbers are under them and in the limiter's part. Do not mix the two.
4. Not asked, and not done: the limiter on a real device.
5. A merge commit of mine, 7f21f1f8 (main's records into this branch), has git's own message and
   no trailer. The lead was told at 9:15. It was not forced away.

## The last commit and the whole run

THE TIP of `origin/agent/sound-limiter` is the commit that holds this text: read it with `git log
-1 origin/agent/sound-limiter`. Under it: 7f21f1f8, which holds main 3b25ed4c (join 28) and
f8ddf896.

MEASURED on 7f21f1f8: `npx tsc --noEmit` 0 errors. `npx vitest run tests/livesound`: 14 files
passed; 191 tests passed, 0 failed, 0 skipped, 41 s. `git status --short references/approved`:
nothing.

THE WHOLE `npx vitest run`, ALONE ON THE MACHINE, ON 7f21f1f8, 9:14:02 to 9:20:53 AM MT, MEASURED:
125 files passed, 0 failed, 2 skipped (127); 1406 tests passed, 0 FAILED, 14 skipped (1420); 411 s.
The 14 skipped are not mine: 2 of tests/pipeline-faces.test.ts, 8 of tests/faces.head.test.ts, 4
of tests/look.winding.test.ts.

THE WHOLE RUN BEFORE IT, on 50298b8 (before join 28), 8:47:51 to 8:54:39 AM MT, MEASURED: 116
files passed, 1 FAILED, 2 skipped (119); 1337 tests passed, 1 FAILED, 16 skipped (1354); 407 s.
THE ONE FAILURE WAS NOT IN MY FOLDER: tests/sound.ship.test.ts, "each piece's own lossless cut ... >
a row of several pieces: one cut a piece, named <row>.piece<N>.wav, each with its two fades and of
its piece's length": `Error: Test timed out in 5000ms.` (5095 ms). That file run alone right
after: 16 passed, 0 failed, 15 s; the same test took 2670 ms. It passed in the second whole run.
Its cause is UNKNOWN. The lead was told at 8:59. tests/engine.headset.test.ts passed in both
whole runs. So today, in my two whole runs: 1 failure, a time-out, in a file that is not mine.
