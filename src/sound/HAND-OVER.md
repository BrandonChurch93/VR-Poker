# HAND-OVER of src/sound (the sound engine's fifth owner, sound_engine_five)

Written Dec 2, 2026, 11:05 AM to 12:14 PM Mountain Time, by the sandbox's clock (`TZ=America/Boise date`).
Nobody in the build can hear: nothing here says how anything sounds. Every number is marked
MEASURED (I ran it and read it), STATED (someone else said it, or it follows from reading code and
was not run) or UNKNOWN. The fourth owner's hand-over is this file at commit 60658d12 (`git show
60658d12:src/sound/HAND-OVER.md`): what it says of the limiter (M41) and its three proofs still
stands and is not written again here. The third owner's is at 0751a6e. README.md holds how each
part works. `HANDOVER.md` beside this file is a one-line pointer to this file; leave it.

## Where the work is

Everything of mine is on `origin/agent/sound-limiter`. None of it is on `main`: only the lead writes
`main`. I started at 10:37 AM MT from 60658d12.

| Commit | What |
|---|---|
| f7b6f3bd, f49df5fd | Merges: `origin/main` 56b1b643, then `origin/agent/tools-m36` 8fda1105 (the lead's word, for job 2) |
| a3d3394c | Job 2: the line `roomSendDb` and its comment gone from `tuning.ts`. Job 4: `testing/listcheck.mjs`, `npm run sound:listcheck`, tests/livesound.listcheck.test.ts |
| a136b35c | Merge of `origin/main` 6d9cb9ec. PUSHED at 10:49 AM MT (push mail 1) |
| 99ac7a19 | Job 1: `deal.ts`, `log.ts` (`poolOfForce`, `rankedOf`, `take` in `sounding`), `system.ts`, the marks in `tuning.ts`, `testing/dealtable.mjs`, `npm run sound:dealtable`, tests/livesound.deal.test.ts, README. Job 3: `testing/played.mjs`, `npm run sound:played`, `PLAYED.md`, tests/livesound.played.test.ts |
| d0e5d817 | tests/livesound.dealhand.test.ts: the real game, hand.whole seed 2, cards counted against sounds at the game's own tick order |
| 3116d1bb | Merge of `origin/main` 3e858126. PUSHED at 11:09 AM MT |
| 0c96acff | `testing/dealtable.mjs` counts only the take's own ticks, and names a happening by the tick it ran |
| d9a41ae0 | Merge of `origin/main` 861cb5da. PUSHED at 11:19 AM MT |
| 8351e1ba, cdb171ed | `--keep` of the table tool: a record a take in `dealt/`, and `DEALT.md` made from the records |
| d60b6b40 | `DEALT.md` and the two records (hand.whole seed 2, review.hand seed 27), made on a trial tree; the README's line |
| 0c9962cd | Merge of `origin/main` c073e4ad. PUSHED at 11:24 AM MT (push mail 2) |
| a531e3f4 | `testing/offline.ts` (`overLast` names where) and `testing/nightguard.mjs` (the "over" lines of `--page`); this file |
| c7fbc118 | Merge of `origin/main` b821403e. PUSHED at 11:40 AM MT |
| 98648c53 | `testing/played.mjs`: the last column of PLAYED.md (what the kit and the script state); tests; this file. PUSHED at 11:46 AM MT (`origin/main` was still b821403e) |
| 2d9cc7a5 | This file: B199 and the 45 ids as the lead ruled them. PUSHED at 11:48 AM MT |
| cb994814 | B206: `plan.json`, the tool reads and checks it, the plan's column in PLAYED.md, two tests; this file. PUSHED at 11:58 AM MT |
| e7e04b5b | Merge of `origin/main` c4e55ec7 (records only) |
| the commit after it | This file only: the lead's list of 12:01 PM MT and the second whole run. The last push |

## What was asked and what stands

### JOB 1, every card dealt sounds once where it lands (the manager's call M49; B170, B174)

BUILT. How it works is in README.md, "The cards dealt", and at the head of `deal.ts`. In short:
the table writes one `dealt` row a card into `world.things.happened`; `takeDealt` reads it on the
tick it is written (the sound system steps on every tick, after the things); the piece is drawn as
any sound's piece is drawn today, at plain force; it starts so that its loudest sample (the mark)
falls on the card's rest tick, and never before the card leaves the hand; it sounds at the row's
`at`, with the source `seat:<seat>`.

THE PROOF, MEASURED. My branch alone has no `dealt` row: the table that writes them is the engine's
(`origin/agent/core`, rows in b6b0eefb), and the lead makes the merge (join 30), not I. So I measured
on a trial tree of my own that was never pushed: my cdb171ed merged with `origin/agent/core`
9d48835a, the one place that differs (`soundOfHappening` in `system.ts`) kept as my side. That tree
is WITHOUT the engine's later mend of the deal's tells (its commit 6447fb6e, STATED by the lead
not to move any card's tick). The counts, made by the tool, are in `DEALT.md`:

| take | cards | sounds | equal | same piece as the one before: by rest, by the log | starts before the leaving | mark to rest, worst | each value in ms (cards) | piece longer than the flight | tail still running at the next start of the same seat | rule 3 shut-outs | no piece left |
|---|---|---|---|---|---|---|---|---|---|---|---|
| hand.whole, seed 2 | 27 (20 deal, 7 draw) | 27 | yes, one a card | 0, 0 | 0 | 6.0 ms | -3.4 (12), +3.8 (12), +6.0 (3) | 20 | 4 | 16 | 0 |
| review.hand, seed 27 | 27 (20 deal, 7 draw) | 27 | yes, one a card | 0, 0 | 0 | 6.0 ms | -3.4 (11), +3.8 (11), +6.0 (5) | 22 | 3 | 15 | 0 |

- Half a tick is 8.3 ms. A piece can only start on a whole tick, so this road lays no mark nearer.
- A piece longer than its card's flight is placed by its mark all the same: it starts inside the
  flight and rings on after the rest. Nothing is cut and nothing is faded.
- On a flight of 30 ticks (19 cards of seed 2, 20 of seed 27) piece .2 is shut out by rule 3 (its
  mark is 32 ticks in). Today's draw at plain force is among .3, .2 and .4, so those cards take .3
  and .4 in turn. Pieces drawn: seed 2: .3 12 times, .4 12, .2 3; seed 27: .3 11, .4 11, .2 5.
- The guard's count (`sound:nightguard --take ... --page`) on the engine's tree 59dfe0f8 (before:
  the deal sounds once at Sal's seat) and on the trial tree (after), MEASURED: review.hand seed 27,
  both: 19 holds, 748 samples, 509 ms, deepest change -2.657 dB, limiter 14 stretches, 0 with no
  voice, highest sample 1.857 dB; rows 310 before, 364 after; started 178 and 204. hand.whole seed
  2, both: 5 holds, 84 samples, 161 ms, deepest -1.705 dB, limiter 2 stretches, 0 with no voice,
  highest 0.905 dB; rows 185 and 211; started 117 and 143. No count moved.
- The ticks, read from the engine's tree: hand.whole seed 2 starts at the night's tick 1865,
  `deal_started` 4232, `deal_done` 4233, the first card leaves 4264. review.hand seed 27 starts at
  8252, `deal_started` 9650, `deal_done` 9651, the first card leaves 9680. The rows and the log
  carry the tick the step ran; after a step `world.tick` is one more.
- NOT MEASURED: the live page. There a row starts at the frame that draws its tick and the guard
  adds its own look ahead; neither is made up for; the headset's own delay is UNKNOWN. Whether the
  player's hand can catch a card before it rests is UNKNOWN (STATED so by the engine's owner).
- tests/livesound.dealhand.test.ts passes on my branch alone with 0 cards and 0 sounds, because
  there is no row there. It counts for real only on a tree with the engine's rows.

What I decided, and the lead took (11:02 AM MT):

- The deal as a whole has no sound of its own: the case `deal_started` is gone from
  `soundOfHappening`. The engine's push carries a commit of its own, 98b13c8c, that moves that
  line to `deal_done` (B158). At the join MY side of that one place is kept (no `cards.deal` on
  either happening). tests/livesound.deal.test.ts fails if either gives a row.
- "The one before" is the piece of the card that rests before. The table gives the count in the
  log's order too.
- The cards in the air wait in a list kept by the log, not in the world (README, KNOWN LIMIT).
- A card with no piece left takes today's draw and starts on its leaving tick; it is counted.
- The mark is the loudest sample (B174, point 2). Both numbers of each piece are in `tuning.ts`
  (`dealMarkSeconds`, `dealLastWithin20DbSeconds`); tests/livesound.deal.test.ts measures them again
  on both shipped sets with ffmpeg. MEASURED, the first set (length, loudest sample, last sample
  within 20 dB, in seconds): .1 0.940, 0.4938, 0.528; .2 0.620, 0.5393, 0.559; .3 0.520, 0.3966,
  0.415; .4 0.690, 0.4371, 0.455; .5 0.290, 0.1877, 0.203. In whole ticks the marks are 30, 32, 24,
  26 and 11. The second set (mp3) has the same marks but .1, whose loudest sample is at 0.4831 s.

A FINDING THAT IS WITH THE MANAGER (the lead, 11:02 AM MT: "nothing changes now, and no README line
is corrected yet"): `useBook` (`log.ts`) is called by nothing but tests/livesound.ranking.test.ts.
So the page and every take draw pieces in the list's own order, not by `peakDb`, though README.md,
"What the piece and the level follow", says by peak. MEASURED by a script
(`out/work/sound/bookdiff.mjs`, not committed; it compares `plannedBook` with `bookFromManifest`
over the shipped list by `poolOfForce` at plain force): of 81 rows of kind "sound", 9 have one
piece, 52 draw differently in some way, 44 have another piece as the likeliest, and 1 row
(`beer.cap`) has 2 pieces planned and 1 shipped. For `cards.deal` today's draw is among .3 (twice
as likely), .2 and .4; by peak it would be among .5, .4 and .3. If the manager has `useBook`
called, the marks of the pieces drawn change (to 11, 26 and 24 ticks), no piece is then longer in
its mark than the shortest flight, and both tables must be made again.

### JOB 2, `roomSendDb` (B162)

DONE in a3d3394c, after merging `origin/agent/tools-m36` 8fda1105. `rg -c roomSendDb` over the tree,
MEASURED. Before: kit/PROGRESS.md 8, src/sound/tuning.ts 1, tests/tools.media.test.ts 3,
tests/tools.room.test.ts 1, tools/HANDOVER.md 10, tools/lib/mixer.mjs 5, tools/mix.mjs 5,
tools/radiosampler.mjs 1. After: the same without src/sound/tuning.ts. `npx vitest run tests/tools.`
after it, alone: 18 files, 201 passed, 0 failed, 51 s (twice: at 10:47 and, with job 1 in, at 11:04).
One earlier run, started while tsc and my own tests ran beside it, read 1 failed of 201; which test
is UNKNOWN (its output was lost). No test was changed.

### JOB 3, what plays each of the 88 sounds of the game's own (M49)

DONE. `npm run sound:played` (0.4 s) reads `sound/sounds.json` and every `.ts` of `src/` but
`src/sound/testing/`, and writes `src/sound/PLAYED.md`. `npm run sound:played -- --check` writes
nothing and exits 1 when the file is stale. MEASURED: 88 rows; 19 are played today by a line of the
code; 69 say UNKNOWN, because the code names no unit and no phase for a sound that nothing plays
(in `parts/PARTS.json` every sound's unit is `sound`). The 69 went to the lead. "Played" is READ in
the code, not measured in a night. tests/livesound.played.test.ts holds every row once, and that
the rows marked as played are those the code plays now: when another owner adds or removes a
play, that test fails until `npm run sound:played` is run and PLAYED.md committed.

THE UNIT AND PHASE OF THE 69, AS FAR AS A TOOL GETS (the lead, 11:42 AM MT). The cell "UNKNOWN"
stays, because the code names none. Beside it the table now has a last column, what the kit and the
script STATE of the row (`statedOf` in the tool): the lines of `kit/NN-*.md` and
`script/moments.json` that name the id, and a phase of `kit/08-BUILD-ORDER.md` where a kit file that
names the id is in that phase's "Read first" line, or where the name of the row's group stands in
that phase's heading. MEASURED by the tool: of the 69, 8 are named by such a page; 7 have a phase
STATED that way, all Phase 6 (peanut.land, hit.slap, hit.pat, hit.head_pat, hit.body, hair.ruffle,
catch.palm; kit/13-SHOP.md names them and is read first in Phase 6, and for the six of group
`hands` the group's name "Hands on the men" stands in Phase 6's heading); street.siren_pass is
named by script/moments.json:40 with no phase; 62 have nothing. No page names a unit for a sound.
The addenda are not read: they speak of how files are bought and cut. READ by me and not by the
tool: kit/08-BUILD-ORDER.md line 108, Phase 5, says "Each sound is placed in the room"; it names no
row and no unit, so the tool gives no row a phase from it.

READ STEP 1 OF THE NEXT STEPS FIRST (B215, 12:08 PM MT): the kit's own table in kit/03-METHOD.md
names units this plan does not yet use, and the plan below is as it was before that ruling.

THE PLAN (the lead's ruling B206, 11:51 AM MT). The Phase 5 sentence is NOT read as naming a unit
or a phase for a row. A row gets them from a plan, and the plan is a file the tool reads:
`src/sound/plan.json`, one entry for each of the 69 rows nothing plays today. An entry holds the
thing that makes the sound (the row's own `source` in sound/sounds.json, word for word; the tool
fails when it differs), the unit of config/showcase.json's seven that builds that thing, the phase
in which kit/08-BUILD-ORDER.md builds that unit (READ by the tool from the headings: sal 3; room,
table, hands, vince, donnie 4; shop 6), and a mark: PROPOSED with `says` (words that must be in the
row's source or when), `holds` (words that must be in the unit's `what`) and a line of why; or
UNKNOWN with what is missing. The tool prints the entries in the last column of PLAYED.md, never
as "plays today"; column 4 still reads UNKNOWN. `npm run sound:played` exits 2 and names each fault
when the plan does not hold. MEASURED by the tool: 69 entries; 47 PROPOSED (table 37, sal 4, hands
2, room 1, vince 1, donnie 1, shop 1); 22 with the unit UNKNOWN, 6 of them with Phase 6 stated by
the kit; 0 faults. THE PROPOSED ENTRIES ARE MINE AND NOBODY HAS RULED THEM: I read the row's words
and the unit's words and chose; the lead rules each and logs it. When the lead rules one, change
its entry in plan.json (the mark is PROPOSED or UNKNOWN today; a ruled mark has to be added to
`MARKS` in the tool, with the lead's word for what it is called) and run `npm run sound:played`.

How the tool decides is at its head. Two things a fresh owner must know: an id built from parts at
run time would be missed (there is none today; the 10 calls it could read no id from are listed
at the foot of PLAYED.md, and all are rows of music, lines, or the writers' own insides); and the
two stretches of `system.ts` it reads by name (`soundOfHappening`, `BEDS`) are in `ROADS`: if one is
renamed the tool exits 2 and says so.

### JOB 4, `npm run sound:listcheck` (B170)

DONE and PUSHED in a136b35c. It runs the page's own reading of the list (`readManifest`, the
loader's start as the page starts and again with the first set failing to decode, the band check
row by row, every named file of both sets present) over `dist/`. Exit 1 on any refusal with the
row's name and why; exit 0 prints the counts. Flags: `--dist DIR`, `--list FILE`. It needs
`npm run build` first (2 s). MEASURED on my own build: "PASS ... 169 rows, 300 pieces, 600 files in
the site", exit 0, 0.65 s. ONE LIMIT: the two probe files are decoded by ffmpeg, not by a browser;
whether a browser decodes them stays UNKNOWN from this script. tests/livesound.listcheck.test.ts: 9
tests.

### JOB 5, this file, and the whole run

The whole `npx vitest run`, once, MEASURED: started 11:25:37 AM MT on my commit 0c9962cd, with
nothing else heavy on the machine (load average 0.38 at the start; no other test, take, build or
browser of mine ran beside it; I read files and edited text while it ran). Result: exit 0;
133 files, 130 passed and 3 skipped; 1480 tests, 1458 passed and 22 skipped, 0 failed; 452.18 s
(7.5 minutes). The skipped files are tests/faces.body.sal.test.ts (8), tests/faces.head.test.ts
(8) and tests/look.winding.test.ts (4); 2 more tests are skipped in tests/pipeline-faces.test.ts.
None of them is mine and why they skip was not looked into. ONE THING TO KNOW: near the end of that
run (about 11:31) I edited `src/sound/testing/offline.ts` and `src/sound/testing/nightguard.mjs`
(the "over" lines below), and after it `src/sound/testing/played.mjs`, `PLAYED.md` and
tests/livesound.played.test.ts. The sound's own tests had started before the first edit. THE WHOLE
RUN WAS NOT MADE AGAIN AFTER THOSE EDITS UNTIL 12:04 PM MT (the second run, below). After the edit, MEASURED: `npx tsc --noEmit` exit 0 and
`npx vitest run tests/livesound` (the numbers are in the table of commands).

THE SECOND WHOLE RUN, on the last tip of code, MEASURED: started 12:04:19 PM MT on e7e04b5b, alone
(load average 0.00 at the start), exit 0; 133 files, 130 passed and 3 skipped; 1484 tests, 1462
passed and 22 skipped, 0 failed; 427.73 s (7.1 minutes). It holds every edit named above. After it
only this file changed.

### Two numbers the lead asked about (11:31 AM MT)

1. "1 samples over -1 dB" after the page's guard, take review.hand seed 27. FOUND, MEASURED.
   `npm run -s sound:nightguard -- --take out/work/takes/review.hand.s27.take.json --page` now
   prints a line "over -1 dB after the page's guard" for each such sample (35 s a run). It is not
   there in every render: of 5 runs of the one take on the one tree after I added that line, 4
   read 0 samples over and 1 read 1 (earlier runs: 1 on the trial tree, 1 on the engine's tree
   59dfe0f8, 0 on my a136b35c). The one that was caught: frame 5485958 (114.2908 s), the take's
   tick 6856, the right ear, sample 0.8912509679794312, which is -0.99999971 dB: 2.9e-7 dB over the
   line. Sounding then: the voice A6.11, no one-shot, the radio (`bed.radio_static`,
   `radio.niles_blues`) and the four beds. It lies inside a stretch where the limiter works (the
   holds at the take's ticks 6849, 6855, 6862, all with A6.11).
   What the number is: the line -1 dB is 0.8912509381 as a number; the nearest sample under it is
   0.8912509083747864 (-1.00000029 dB), and that is the highest sample that leaves the limiter
   (MEASURED: "after it 0", top -1.0000 dB). The sample caught is exactly one step of a sample's
   own fineness (5.96e-8) above that. So between the limiter and the output it moved by one step.
   Between them stands only the fixed curve with its "4x" filters, which are the browser's.
   STATED from reading, not proved: those filters do not give every sample back bit for bit, and
   two renders of one take differ by up to 1.8e-7 before any guard (MEASURED), which is why it
   comes and goes.
   Is the guard's ceiling meant to hold it? The ceiling is `TUNING.guardCeilingDb`, -0.8 dB: the
   sample is 0.2 dB under it, so the ceiling holds. The line it is over is `mix.truePeakMaxDb`
   (-1 dB), which the limiter holds going into the curve. No test of mine asks for "0 samples over
   -1 dB" after the curve, and none was added. Nothing of the guard was changed (the lead's word is
   needed for that). If the lead wants the line held after the curve too, the smallest way I see is
   to let the limiter aim one step lower; that is a change of the guard and is NOT made.
   RULED by the lead at 11:42 AM MT, in the record as B199 (STATED): the guard is not changed and
   the limiter keeps its aim. The fact goes to the manager as measured (1 render of 5, one sample
   at -0.99999971 dB after the fixed curve, the limiter's own highest -1.00000029 dB, the ceiling
   of -0.8 dB holds). The line the night guard prints for such a sample is kept.
2. "45 ids not on the list" in hand.whole seed 2. MEASURED from the take
   (out/work/takes/hand.whole.s2.take.json, read by a script): 45 ids, 45 rows, each id once, every
   row a "play" of kind "line" (a spoken line of the script, in script/lines.json), with no row on
   the shipped list `public/audio/manifest.json`. NONE is a row of `sound/sounds.json`, so none is
   among PLAYED.md's 69. The ids, with the count of each: A1.10 (1), A10.01 (1), A3.01 (1), A5.13
   (1), A5.22 (1), A5.28 (1), A6.01 (1), A6.08 (1), A6.29 (1), A6.70 (1), A8.01 (1), A9.05 (1),
   A9.07 (1), B1.01 (1), B1.04 (1), B7.11 (1), D1.05 (1), D1.06 (1), D1.07 (1), D1.r02 (1), D4.03
   (1), D4.05 (1), E1.01 (1), E1.02 (1), E1.03 (1), E1.04 (1), E1.05 (1), E1.06 (1), E1.07 (1),
   E1.08 (1), E1.09 (1), E1.10 (1), E1.11 (1), E1.12 (1), E1.13 (1), E1.14 (1), E1.19 (1), E1.20
   (1), E1.21 (1), E1.22 (1), E1.23 (1), E2.01 (1), E2.02 (1), E2.04 (1), E2.05 (1). The same 45
   ids are in the guard's records of the engine's tree 59dfe0f8 and of my a136b35c (compared, equal),
   so they were there before the deal's sound. Why those lines have no file on the list is not mine
   to say (the voice files are the sound files' owner's). The measure renders nothing for a row that
   is not on the list. review.hand seed 27 has 0 such ids.
   ACCEPTED by the lead at 11:42 AM MT (STATED): the 45 are spoken lines with no file on the
   shipped list, and that goes to the sound files' owner. Nothing is to be done here.

## Requests in other folders

None made. I changed nothing outside `src/sound/`, `tests/livesound*.test.ts`, and three lines of
package.json (`sound:listcheck`, `sound:dealtable`, `sound:played`). I made no paid call and used
no credential. `git status --short references/approved` printed nothing before every commit.

## How to work here

Every command I ran, with its time (MEASURED on this machine):

| Command | Time |
|---|---|
| `npm ci` | about 1 min |
| `npm run build` | 2 s |
| `npx tsc --noEmit` | 2 to 20 s |
| `npx vitest run tests/livesound` | 42 to 45 s (18 files, 228 tests) |
| `npx vitest run tests/livesound.deal` | 1.2 s |
| `npx vitest run tests/tools.` (alone) | 51 s (18 files, 201 tests) |
| `npx vitest run` (whole, alone) | 7.1 to 7.5 min (452 s on 0c9962cd, 1480 tests; 428 s on e7e04b5b, 1484 tests; 133 files) |
| `npm run sound:listcheck` (after a build) | 0.65 s |
| `npm run sound:played` | 0.4 s |
| `npm run -s sound:dealtable -- --preset hand.whole --seed 2` (add `--keep` to make DEALT.md again) | 35 to 43 s |
| `npm run -s sound:dealtable -- --preset review.hand --seed 27` | 4.4 s |
| `npm run -s take -- --preset review.hand --seed 27` | 26 to 28 s |
| `npm run -s take -- --preset hand.whole --seed 2` | 37 s |
| `npm run -s sound:nightguard -- --take out/work/takes/<name>.take.json --page` | 26 to 36 s |

- Before every push: `git fetch origin`; `git merge origin/main` as a command of its own with two
  `-m` lines, the trailer the second (never rebase, never force); `npx tsc --noEmit`;
  `npx vitest run tests/livesound`; `git status --short references/approved` prints nothing; read
  `git log -1`; then the push as a command of its own. Add files by path, never `git add -A`.
- A measure on another commit without touching the work tree: `git worktree add --detach
  /tmp/before <commit>`, a link `node_modules` to this clone's, and run the commands there.
  Remove it with `git worktree remove --force /tmp/before` when done. A trial merge is made the
  same way and never pushed: in such a worktree `git merge origin/agent/core`, then
  `git checkout --ours src/sound/system.ts`, `git add` it and commit.
- Start a long job with `(set -m; cmd >log 2>&1 &)`. Never run the tools' tests beside another
  heavy job: one test of 201 failed once that way.
- Never call `Math.max(...array)` on a whole render: it overflows the stack. Loop.
- Every commit message ends once with `Co-authored-by: Perplexity <noreply@perplexity.ai>`.

## The next steps for a fresh owner, in order

Step 1 is the lead's ruling of 12:08 PM MT; steps 2 to 5 are the lead's own list of 12:01 PM MT,
in the lead's order.

1. B215, RULED BY THE LEAD AT 12:08 PM MT, NOT BUILT BY ME (it came 14 minutes before my
   hand-over, while the whole run was under way; I did not touch the tool or a mark). A reading
   the lead and I both missed: kit/03-METHOD.md, lines 44 to 57, is the kit's own table "Part or
   group | Unit | Method section". It names a unit for nearly every thing the 22 UNKNOWN entries
   and my weakest proposals turn on (STATED by the lead; the lines READ by me):
   - line 48, "Sal: body, head, face shapes, clothes, cigar, every action, every line's
     performance" is `sal`; line 49, "Vince and Donnie, the same" is `vince`, `donnie`
     (cards.overhand, cigar.draw, the cloth rows; and a man's answer to a hand on him is his
     action: hit.slap, hit.pat, hit.body, catch.palm, hair.ruffle, money.jacket, liquid.thrown,
     liquid.poured, peanut.head, peanut.leather are rows of MORE THAN ONE man's unit);
   - line 50, "Walls, floor, door, beads, fan, lamp, shelf, crates, kegs, radio, phone, calendar,
     dartboard" is `room`;
   - line 51, "Table, felt, rail, chairs, the two side spots" is `table` (chair.creak,
     chair.scrape; table.slap);
   - line 52, "Cards, money, glasses, bottle, beer, ashtray, lighter, dice, keys, peanuts, cigars,
     cutter, matchbook, opener, caps" is `table` (beer.cap, beer.crate, beer.down, beer.smash;
     peanut.crack, peanut.bowl, peanut.crunch, peanut.plop, peanut.ashtray, peanut.land; cigar.cut,
     cigar.light; drop.metal_floor);
   - line 53, "The player's hands and every grip in `hands`" is `hands`;
   - line 55, "Captions, the watch and its help, the ranking card" is `table` (watch.button, which
     I proposed for `hands`; card.ranking);
   - line 56, "The house card and the eighteen things" is `shop`;
   - line 57, "Every sound and voice file, the mix" is "none (sound)": that is why
     `parts/PARTS.json` gives every sound the unit `sound`.
   THE RULING: the tool reads that table as it reads kit/08's headings, and a plan entry's `holds`
   words may stand in that table's row for the unit (the kit's words first, config/showcase.json's
   `what` second); an entry may name more than one unit where the row's thing is "the man" (the
   men whose units build it), with the phase the kit states for the row or each unit's own. With
   that, propose again; what is still UNKNOWN after it stays UNKNOWN with what is missing (the
   lead expects the three street rows: no row of that table names the street).
   WHAT TO DO, in `src/sound/testing/played.mjs`: (a) in `readPlan`, read kit/03-METHOD.md and take
   from each row of that table its first cell and the units in backticks of its second, into
   `plan.kitWords = { unit: [words of each row] }` (the row "Vince and Donnie, the same" needs the
   words of Sal's row with it); (b) in `planFaults`, let `holds` stand in one of the unit's
   `kitWords` first, in `plan.units[unit].what` second, and say in the cell which it was; (c) let
   an entry carry `units` (a list, each one of the seven) in place of `unit`, with a phase for
   each or the phase the kit states for the row; print all of them in `planCell`; (d) add tests
   for (a) to (c) to tests/livesound.played.test.ts, beside the two of B206, and weaken none;
   (e) only then change the entries of plan.json: every entry stays PROPOSED or UNKNOWN, and a
   mark is never changed on the lead's behalf; (f) `npm run sound:played`, the tests, push, and
   send the lead the plan as a table again (the script that made mine is one line of node over
   plan.json: id, thing, unit, phase, mark, why or missing). Until that is done, plan.json and
   the last column of PLAYED.md are AS THEY WERE BEFORE B215: 22 entries say UNKNOWN that the
   kit's table can name a unit for, and watch.button is proposed for `hands` where the kit says
   `table`.
2. BOTH M49 TABLES ON `main` AFTER JOIN 30. NOT DONE BY ME: main's commit after join 30 had not
   come when I handed over (the lead, 12:01 PM MT: its whole run on the lead's machine was still
   under way). The lead sends that commit; it holds the engine's rows, my side of `system.ts`, and
   the tell's mend. On a worktree of that commit (see "How to work here"), with nothing else
   changed in it, run
   `npm run -s sound:dealtable -- --preset hand.whole --seed 2 --keep` (35 to 43 s) and
   `npm run -s sound:dealtable -- --preset review.hand --seed 27 --keep` (4.4 s). Each exits 0 only
   when every card has exactly one sound. Copy `src/sound/DEALT.md` and `src/sound/dealt/*.json` as
   the tool wrote them into this branch, commit them, and send the counts to the lead: those are
   the ones that go to the manager. The lines of DEALT.md today name a trial tree (ae3e0d24),
   without the tell's mend. Expect 27 cards and 27 sounds in both; if a number differs, send it as
   it is. On that same tree run `npx vitest run tests/livesound.dealhand.test.ts` (37 s): there it
   counts real cards (on this branch alone it passes with 0 cards, because no row is written).
3. THE PLAN'S ROWS, AS THE LEAD RULES THEM (B206). `src/sound/plan.json` has 69 entries: 47
   PROPOSED by me and ruled by nobody, 22 UNKNOWN with what is missing. The lead rules them row by
   row (STATED: the weakest eight first, then the 22 UNKNOWN; an UNKNOWN unit is a hole in the kit
   and goes to the manager as a list). DO NOT CHANGE A MARK ON THE LEAD'S BEHALF. When a ruling
   comes: change that entry in plan.json, add the lead's word for the ruled mark to `MARKS` in
   `src/sound/testing/played.mjs` (today it holds PROPOSED and UNKNOWN only, and the tool fails on
   any other), run `npm run sound:played` (0.4 s; exit 2 names each fault of the plan), then
   `npx vitest run tests/livesound.played.test.ts` (1 s). `npm run sound:played -- --check` exits
   1 when PLAYED.md is stale. The tool does not read `parts/PARTS.json` or the script's lines: one
   row (lighter.flame) is a word in three men's parts there, and whether that word means the
   sound is UNKNOWN.
4. THE CHANGE AT THE SEAT WHEN THE VOICES GET THEIR PINNED PLACES (B205, STATED by the lead). The
   engine's commit that gives the voices their pinned places is not joined before the deepest
   change in plain play at the seat is measured (M41). The engine's owner's table by distance alone
   reads +0.99 dB for Sal and +1.15 dB for Vince and Donnie: STATED, and not a measure of the mix.
   I measured nothing of this. The commands that measure a take's deepest change are in the table
   of commands: make the take (`npm run -s take -- --preset P --seed N`) and run
   `npm run -s sound:nightguard -- --take out/work/takes/<name>.take.json --page` on a tree without
   that commit and on a tree with it (a trial merge in a worktree, never pushed), and send both
   lines. For comparison, MEASURED on trees without it: review.hand seed 27 deepest change -2.657
   dB, hand.whole seed 2 -1.705 dB. Which take the lead means by "plain play at the seat" is
   UNKNOWN to me: ask the lead before measuring.
5. THE WHOLE RUN. MADE AGAIN ON MY LAST TIP OF CODE, MEASURED: `npx vitest run`, alone, started
   12:04:19 PM MT on e7e04b5b (cb994814 merged with `origin/main` c4e55ec7), ended 12:11:28 PM MT:
   exit 0; 133 files, 130 passed and 3 skipped; 1484 tests, 1462 passed and 22 skipped, 0 failed;
   427.73 s. The same three files skip as in the first run. While it ran I edited this file only
   (text), read files and ran no other test, take, build or browser. The one commit after
   e7e04b5b changes this file only. Nothing is owed here; a fresh owner makes the whole run again
   after the next change of code, alone (7 to 7.5 minutes).
6. `useBook` is with the manager. Change nothing until the lead says. If it is to be called: the
   draw of `cards.deal` becomes .5, .4, .3, both tables are made again, and the README's line on the
   draw is then true as written. If it is not: ask the lead whether the README's line "by peak" is
   to be corrected; I was told to leave it.
7. If the engine's owner changes when a `dealt` row is written (today: once, on the tick the
   card's way is written, before it leaves), read `deal.ts` at its head first: a row that comes
   after its own start tick is started at once and counted in `noneLeft`.
8. The one sample over -1 dB after the page's guard (above, "Two numbers"): ruled, B199. Change
   nothing of the guard for it and keep the line the night guard prints. The command that shows
   it is there; run it up to five times, it does not show in every render.
9. No worktree of mine is left in /tmp: `git worktree list` shows this clone only.
