# The glass holds' notes (Vince and Donnie)

Kept by the holds' builder (`/root/men_glass_holds_builder`). Every number is marked MEASURED (run and read),
STATED (read in code or said by someone) or UNKNOWN. Times are Mountain Time.

## Dec 7, 2026: the money-stand trial by count of walk-out steps (the lead's B3136 (3), ended by B3155 (1))

The question: a money move that cuts a sip with the glass in the hand takes the hand on the step the glass
stands, with no walk-out for that cutter alone, or with 3, 5, 7 or 9 of the walk-out's steps; every other cutter
keeps its walk-out. The answer, read 8:31 PM to 8:56 PM MT: red for Vince at 0, 3, 5, 7 and 9, and for Donnie
under his whole walk. The trial ended there. Nothing of it is pushed or named to the joiner; its commits are
local to the builder's machine and stay local (the lead's B3155 (1), (2): "A row on code that lands nowhere
guards nothing").

### What the table is, and is not

- MEASURED on the men's builder's `ef31785a310fa3caa36a111618e9797aaf739125` with the trial's hunk over it.
- **A count, not a proof.** Read by a scratch copy of `src/scenes/men/sipyaw.tool.ts --cuts` kept in `/tmp`, on
  no commit; no test row stood behind these numbers.
- **Money cutters only**: ante, push a bet, call, raise, match the keys, every variant, cutting every sip after
  each of its steps; 24 drawn steps read after each cut.
- **Two looks a man**: the look nearest a shoulders' yaw of 0 at rest, and the far look (Vince -20, Donnie 20).
  No yaw between the two was read.
- **Rough tier** for every count; **film** for 7, 9 and 11 only.
- "Glass": cuts with a point of the hand more than 2 mm inside the standing glass (B1161), of all the man's money
  cuts (Vince 1,339; Donnie 1,365).
- "Wrist": cuts with the glass in the hand (cut after the grab and before `back`: Vince 676, Donnie 884) in
  which a right-wrist step is over 60 mm and over the clip's own from-rest step plus 1.0 mm (B2756 (C)).
- The row of 0 steps was read by the tree's own tool over every action of the game and every reaction at the
  look nearest yaw 0 (Vince 6,592 cuts, Donnie 6,720), not by the scratch copy: its counts are not of the same
  cuts as the rows under it.

### The table (MEASURED)

| Walk-out steps kept | Tier | Vince glass, yaw 0 | Vince glass, yaw -20 | Vince wrist, yaw 0 / -20 (of 676) | Donnie glass, yaw 0 | Donnie glass, yaw 20 | Donnie wrist, yaw 0 / 20 (of 884) |
|---|---|---|---|---|---|---|---|
| 0 (the tree's tool, all game and react cuts) | rough | 524 of 6,592, deepest 31.7 mm | not read | not read | 884 of 6,720, deepest 34.8 mm | not read | not read |
| 0 (the tree's tool, all game and react cuts) | film | 524 of 6,592, deepest 31.2 mm | not read | not read | not read | not read | not read |
| 3 | rough | 622 of 1,339, deepest 28.0 mm | 0 | 312 / 676 | 664 of 1,365, deepest 34.8 mm | 598, deepest 34.1 mm | 88 / 861 |
| 5 | rough | 624 of 1,339, deepest 21.2 mm | 0 | 260 / 102 | 138 of 1,365, deepest 7.1 mm | 0 | 0 / 276 |
| 7 | rough | 624 of 1,339, deepest 34.1 mm | 0 | 260 / 66 | 0 | 0 | 0 / 0 |
| 7 | film | 624 of 1,339, deepest 34.1 mm | 0 | 260 / 66 | 0 | 0 | 0 / 0 |
| 9 | rough | 396 of 1,339, deepest 25.0 mm | 0 | 0 / 0 | 0 | 0 | 0 / 0 |
| 9 | film | 572 of 1,339, deepest 28.4 mm | 0 | 0 / 0 | 0 | 0 | 0 / 0 |
| 11 (the whole walk-out, no change from `ef31785a`) | rough | 0 | 0 | 0 / 0 | 0 | 0 | 0 / 0 |
| 11 (the whole walk-out, no change from `ef31785a`) | film | 0 | 0 | 0 / 0 | 0 | 0 | 0 / 0 |

### What it says

- Vince: no count of 0, 3, 5, 7, 9 passes on the glass at yaw 0; only 11, which is today's whole walk-out.
- Donnie: 3 and 5 fail; 7, 9 and 11 read 0 and 0. His whole walk away is 5 or 6 steps (STATED, from the way-home
  split: 36 + 24, 36 + 20, 36 + 24 ticks), so 7 is his whole walk-out and no saving. 6 was not read alone.
- Donnie's room of 0.5 mm was not spent at 7, 9 or 11: the way's longest right-wrist step stayed 59.5 mm at
  yaw 20 (sip.1 cut after step 4, drawn step 3), on both tiers.
- Cause of the inside counts: not named.
- NOT READ: film at 3 and 5; any yaw between the two looks; Donnie at 6; Vince at 10 (the lead's B3155 (4): not
  asked for).

### The local commits (not pushed, on the builder's machine only)

Row `bed5415e702ebcd5b593856aeabb785f0d36c5fd` (seen red: 2 failed, 5 passed of 7), mend at 0 steps
`4139029e2c9e90fa5066ee2ed167913db56c87f5`, 3 steps `dc069032a7e207be6a5f1c075e3ec80bd39fc65e`, 5 steps
`cad6e1311d90ec56708f7beda3cbc4ea265b9c8e`, 7 steps `5efed5d79a33d2ee9dc1dfb756012a6e9768c4ac`, 9 steps
`695ffdb9d0a8508e6e7a8f5934b76af69592037a`, 11 steps `0800d4fddef95c92f098067722b20b55c2a90f18`.

### Read beside it: today's state, which has a row (the lead's B3155 (3))

At every count, and so on `ef31785a` itself: Vince's money cuts with the glass NOT in his hand (cut up to the
grab, or at or after `back`) draw a right-wrist step over the bar in 365 of 663 cuts at yaw 0 and 11 of 663 at
-20 (the longest in the going-over 91.1 mm against 83.0 mm from rest; in the clip itself 12 steps at yaw 0, the
longest 67.4 mm against 60.2 mm from rest). Donnie: 0 of 481 at both looks. These were the scratch tool's
counts; the row of record is `tests/men.moneyfar.test.ts`, which reads them again on its own commit.

## Dec 7, 2026: where Vince's 91.1 mm step comes from (the lead's B3196), and a trial by count that is red

Every number here was read on `12531a93bb980d5379a38e4f7b73976b0850a642` (this file's row over the men's
builder's `ef31785a`), with scratch that sat on no commit and was put back. Counts, not proofs. Money cutters,
cuts with the glass not in the hand, the two looks of `tests/men.moneyfar.test.ts`.

MEASURED, Vince rough, yaw 0, sip.2 cut after step 40 by an ante (a scratch dump of the row's own stage):

- The shoulders' yaw of the look on drawn steps 5 to 13 after the cut: -7.01, -6.76, -6.51, -6.26, -4.76,
  -3.26, -1.76, -0.26, 0.00 degrees: 0.25 degrees a step to drawn step 8, then 1.5 degrees a step.
- Drawn step 12 is push-a-bet.1 step 1, mix 0.20: 91.1 mm against 83.0 mm from rest, the turn moving 1.5
  degrees on it. Drawn step 13 is step 2, mix 0.20: 77.6 mm against 76.0 mm, the turn moving 0.26 degrees.
- The same sip cut after step 51, where the turn stands at 0.00 on those steps and the mix is 0.20 alike:
  83.3 mm against 83.0 mm.

So on that cut the step over the bar is the look's turn of the shoulders moving on the clip's own long step;
the lay-out's mix stands held over those steps.

| scratch (src/scenes/men/drawn.ts, uncommitted) | Vince yaw 0 | Vince yaw -20 | Donnie yaw 0 | Donnie yaw 20 |
|---|---|---|---|---|
| none: today | 365 of 663, 91.1 mm against 83.0 | 11 of 663, 83.1 against 82.1 | 0 of 481 | 0 of 481 |
| `SHOULDERS_FREE_RAD` 0 (dump, Vince rough only) | 134 of 663, 84.6 against 83.0 | not read | not read | not read |
| both paces 0: the band 0 (the row file, 86 s) | 0 of 663 | 0 of 663 | 0 of 481 | 0 of 481, 59.5 mm on the sip's own steps as today |
| the band not growing on a step whose own step from rest is over 50 mm (85 s) | 105 of 663, 85.3 against 83.0 | 11 of 663, 83.1 against 82.1 | 0 of 481 | 54 of 481, 75.5 against 73.9 |

Rough and film read alike in the two rows read on both tiers (the last two).

What the rows are not:

- The band 0 is no mend: the shoulders then never follow a look after an action's start.
- The last row reached only the band of the action's own pace (the call in `src/scenes/vince/built/man.ts`
  and `src/scenes/donnie/built/man.ts`), through a switch in `shouldersBandAt` set by a scratch copy of the
  row; no line of the men's files was moved. It is red: Vince is not at 0 and Donnie loses his 0.
- UNKNOWN: why yaw 0 reads 365 and -20 reads 11, and whether the 11 at -20 are the turn too (with the band 0
  the from-rest number is read with the band 0 as well, so that pair shows nothing).

## Settled: the 11 at yaw -20 are the turn too (B3218 (4) (a), Dec 7, 2026)

MEASURED on 34977c1d (a scratch dump, Vince rough, the band as the game has it):

- All 11 are sip.2 cut after step 51 by the 11 money cutters, drawn step 2, the clip's step 1, mix 0.20: 83.06 mm
  against 82.05 mm from rest; the turn goes -19.952 to -19.835 degrees, 0.117 degrees on the step.
- Drawn steps at -20 whose own step from rest is over 60 mm, by how far the turn moved on them: 0.00 degrees:
  953 steps, 0 over the bar; 0.11: 275 steps, 0 over (the most 0.99 mm over the own step); 0.12: 11 steps, 11 over.
- At yaw 0, the larger groups (the dump has the small ones): 0.00: 151 steps, 0 over; 0.25: 244 steps, 217 over; 0.26: 46 of 46; 1.07: 88 of 88; 1.50: 192 of 192
  (91.07 mm, 8.36 mm over the own step); 0.28 and 0.29: 288 and 178 steps, 0 over (that movement is in the
  from-rest step too).

So yaw 0 reads 365 and -20 reads 11 because at -20 the turn moves at most 0.12 degrees on such steps and at 0 it
moves 0.25, 1.07 and 1.5.

## The hold's point with the hand empty: a row, and what moves on its red steps (B3218 (4) (b), B3245)

The row is `tests/men.emptyhold.test.ts`; its header has the bar, the ruling and the numbers by man and look.
Red by name: Vince at yaw 0, 1,364 drawn steps in 748 of 4,532 cuts, the longest 60.5 mm against 55.3 mm on the
whole sip. The 65.3 mm of the trial (F) is on no commit and is not today's number.

MEASURED on 2b726f5f (a scratch dump, Vince rough, the band as the game has it):

| sip.2, yaw 0 | step 46 | 47 | 48 | 49 | 50 |
|---|---|---|---|---|---|
| the whole sip: the turn moves, degrees | 1.206 | 1.203 | 1.199 | 1.196 | 0.524 |
| the whole sip: the hold's point's step, mm | 52.67 | 54.25 | 55.25 | 54.90 | 57.25 |
| cut after step 42 by call the ante.0: the turn moves, degrees | 0.250 | 0.250 | 0.250 | 0.250 | 0.250 |
| cut after step 42: the hold's point's step, mm | 57.38 | 59.20 | 60.47 | 60.35 | 59.19 |
| cut after step 42: the wrist's step, mm (the whole sip's) | 52.74 (48.38) | 52.70 (48.19) | 52.66 (48.01) | 52.63 (47.85) | 52.59 (50.88) |

- All 1,364 steps over the bar lie where the turn moved 0.25 degrees and the whole sip's own turn is 1.09, 1.10
  or 1.20 degrees (308 of 352, 352 of 1,056 and 704 of 1,056 drawn steps; the most 5.46 mm over the whole sip's
  own step). Every other group reads 0 over the bar.
- At yaw -20 the same cut reads the whole sip's numbers to two decimals on every drawn step; 0 over the bar.

So on these steps the turn moves less than the sip's own (the look's band of 0.25 degrees a step where the whole
sip turns back 1.1 to 1.2), not more. What the band-0 count is not: with both paces at 0 the row reads 0 over
the bar (2 failed | 71 passed, the two expected fails meeting the bar), but the whole sip then has no turn and
its own steps grow (Vince yaw 0: over 60 mm on 14,256 drawn steps against 4,972, the longest 61.6 mm against
61.5); the 0 came from the measure moving. A count, not a proof, and no mend. No line of the men's files was
moved for any of these reads.

On the men's builder's 27cde4d1 (agent/men-roadb-line), read once: the row reads the same 1,364 in 748; the
whole-degree read -20 to 20 has no wrist step over 60 mm (Donnie 59.5 mm at yaw 20.0, Vince 57.7 mm at -18.9);
`tests/men.moneyfar.test.ts` 248 of 663 at yaw 0 (84.6 mm against 83.0) and 11 at -20.

## Dec 8, 2026: the 13 MB a running test file takes, and 12 folders left in /tmp (B3496, B3534, B3546 (3))

MEASURED on the builder's machine, 3:36 to 3:42 AM MT, around `tests/men.salholdstands.test.ts` on a local scratch
merge (never pushed), each folder its own `du -sm`:

| folder | mid-file | at the file's end | 20 s into the next file |
| --- | --- | --- | --- |
| `VR-Poker/.git` | 9060 MB | 9060 | 9060 |
| `VR-Poker` without `.git` | 5187 | 5187 | 5187 |
| `/tmp` | 819 | 806 | 819 |
| the sparse worktree | 481 | 481 | 481 |
| `~/.cache` | 437 | 437 | 437 |
| free disk | 2539 | 2551 | 2539 |

`/tmp` is the one that grows: one folder a running file, `/tmp/<random name>/ssr`, 13 MB, there during the file
and gone at its end; a new one stands 20 s into the next file. STATED, not shown here: it is vitest's store of
the modules it turns for the run. So the free disk reads about 13 MB lower mid-file than between files, and the
13 MB comes back at each file's end.

Also MEASURED: 12 older folders of the same kind stood in `/tmp` (2 to 13 MB each, 109 MB by the sum of their
`du`, dated Dec 5 to Dec 8), each holding `ssr` and nothing else. They were removed by name at 4:24 AM MT with
no vitest and no node in the process list (the lead's B3534): free disk 2551 -> 2654 MB, `/tmp` 809 -> 705 MB.

Why those 12 were left: UNKNOWN. No cause is named.

If folders of that kind appear again: print the process list of that minute before anything else (B3546 (3)),
and remove nothing while a run is on.
