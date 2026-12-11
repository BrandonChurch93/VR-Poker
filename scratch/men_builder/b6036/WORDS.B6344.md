# WORDS.B6344: the line of (2), what the paper lacked for (3) and (4), step A as read, and the trial's bars

The men's builder, Dec 11, 2026, written 10:53 AM MT. Pushed BEFORE the trial is built or read. The paper itself is
PAGE.B6323.facereads.md (holds cfd5ad2a, pushed 10:48 AM MT, before B6344 reached me and before step A ran).
Every number is the emulator's unit rows in Node. Headset: UNKNOWN by name. 47016648 stays the named hash.

## B6344 (2): the 3 drawn steps of Vince's sip. From prints I hold; no run

BY NAME OF CUT: NOT READ. tests/men.pacestep prints the count and the most, not each step over.
WHAT THE PRINTS HOLD (MEASURED, the raws of fc51f11b and feff06f0): the 3 stand in 3 more starts (15 of 36
against 12), and they are the steps that move the turn more than 1.5 degrees in one drawn step (3 on fc51f11b and
on f0ce806f, 0 on feff06f0). PAPER.B6102.5.md names them raise.3's three, "on the 1.50 steps".
BY READING the yaw print of the far row's look (sip.1 cut after step 6 by "raise" v2; another look than
pacestep's): on feff06f0 the turn stands held at -0.25 on raise.3's steps 1, 2, 3; on fc51f11b the yield lets it
walk on at steps 2 and 3 (-0.50, -0.75), so it stands further out when the look's own turn takes it back at
raise.3's step 9: -1.546 -> -0.253, 1.293 in one step, against -1.500 -> -0.253, 1.247.
OVER 60 MM THERE: nothing on step 9 (21.84 mm on both). The steps over 60 are raise.3's steps 1 and 2, seven and
six drawn steps earlier: 60.18 and 60.20 mm on fc51f11b against 61.15 and 61.15 on feff06f0.

## B6344 (3): what the paper lacked

IN A PLAYER'S WORDS: the row measures nothing he sees as a shape. Each time one of the two men is drawn in the
first steps of a new move, the game works out his whole face (lids, eyes, mouth, brows) several times over to
learn one thing, how far his shoulders are turned, and throws the rest away. Vince's whole face is worked out 7.8
times a drawing where 2 would do; Donnie's 16.1 to 16.5 where 4 would do. What a player could feel of it is a
frame that comes late while a man changes move. Whether he does: UNKNOWN; headset UNKNOWN by name.

THE WAYS I SEE (minutes are my forecast of build and first read, one process; none is a measure):
| way | files | minutes | can it meet the bar | what it could shift |
|---|---|---|---|---|
| W1. The pace's reads ask the faces' `turnAt` as it stands in 47016648 (an import, as `faceAt` is imported) | vince/built/man.ts, donnie/built/man.ts | 20 build, 3 first read, 45 the twelve files | YES by forecast: 2.00 and 4.00 | a drawn turn, if `turnAt` were not `faceAt`'s turn (step A: 0 of 402,154 asks differ); the file's 5 marks and 5 pins read red as written |
| W2. One drawing keeps what a read of the pace gave and asks no step twice | the same two | 30 and 3 | NO: one read of the pace is already 2 calls more | nothing drawn; fewer calls where two reads ask one step: how many UNKNOWN |
| W3. The pace's turn kept from drawing to drawing (the kept walk of 6604b2ff and e9fbd4a3) | man.ts x2, headsum.ts, a new file | hours; built once on scratch | NO on the first drawing of each start | what is kept can be stale; its trials stand NOT MET on their own bars |
| W4. A read of the pace asks once, not twice (no second ask from where the eyes stand) | the same two | 15 and 3 | NO: 4.9 against 2 | the paced turn itself moves: every row of a turn |
| W5. An option in the faces' `faceAt` or a second reader | src/faces | not mine | - | STAYS PAPER; not needed, the reader is there |
The cheapest that touches my own files alone and can meet the bar is W1. src/scenes/men/headsum.ts is NOT in it:
the row does not read the sum, and the sum's own bar (tests/men.headcost) asks more than the pace's reads (the
sum's own face too). It stays NOT MET by name and is not built here.

B6344 (4), WHAT THE BUILD NEEDS: two source files changed by 40 to 80 lines each; one commit on a scratch branch
and its push (under 1 MB of git objects); tsc writes nothing; every read's temp and raw go to /dev/shm. FORECAST:
lowest free disk 1,860 MB or over (1,864 now; floor 1,800). No drawing, no browser, no strip.

## Step A as read (words in the paper, pushed 10:48 AM MT, before it ran). MEASURED on feff06f0

- A1, tests/zz_b6323_f1.test.ts (throwaway, from tests/men.headcost.test.ts; removed at once, git status 0 lines):
  10:49:07 to 10:49:29 AM MT, 22 s, 4 passed, 2 expected fail (as the file reads on this tree). Asks of the whole
  face by the game's own readers, each asked again of `turnAt`: seed 2 Vince 4,590, Donnie 5,884, Sal 1,025; seed
  1987 Vince 4,606, Donnie 5,640, Sal 985: 22,730. head.yaw differs on 0, shoulders.yaw on 0, head.pitch on 0.
- A2, tests/zz_b6323_f2.test.ts (throwaway, from tests/men.facereads.test.ts; removed at once, 0 lines):
  10:49:38 to 10:50:18 AM MT, 40 s, 5 passed, 5 expected fail. Asks: Vince 56,240 and 56,240; Donnie 88,736,
  83,808, 94,400: 379,424. Differs on 0, 0 and 0.
- Disk 1,864 MB before, after, and lowest sampled, both reads. Forecast 1,855 or over: held.
- AGAINST THE FORECAST: A2 as forecast. A1: the yaws as forecast; the pitch "on 0 to 5 of 100 asks": 0, the low
  end. No miss.
- WHAT IT DOES NOT SHOW: asks from seats and worlds these two files do not make (the film tier, a laugh on the
  page's man, a look past the seat's bound in a sip). The trial's own bars read those that the rows reach.

## The trial (W1). Scratch alone; nothing named, offered or laid; no src line to the joined line

Branch scratch/men_builder-b6344-turn from feff06f0. Changed: src/scenes/vince/built/man.ts and
src/scenes/donnie/built/man.ts, nothing else. No test file, bar, mark, pin, title, tick, seed or clock changed.
THE RULE: the reads that keep `.shoulders.yaw` alone (Vince's six, Donnie's five; the paper, 3) go through a
reader of the turn alone that makes the same two asks from the same two seats of the faces' `turnAt`; Donnie's
second world (the breath) is not asked there. The drawn face, Donnie's `then` and his rise's `.head` stay on
`faceAt`.

BARS, in the order read; I stop at the first NOT MET and say which and by how much:
- F1. `npx tsc --noEmit` prints nothing; `git status --short references/approved` prints nothing; the diff
  against feff06f0 names the two files alone.
- F2. THE BAR, by its letter, from the MEASURED lines of tests/men.facereads as it stands: 0 of 5,736, 0 of
  5,736, 0 of 4,384, 0 of 4,080, 0 of 4,688 drawings read the whole face more often with the pace; 2.00 against
  2.00 twice, 4.00 against 4.00 three times; starts and drawings as on feff06f0.
  FORECAST OF THE RUNNER'S PRINT, said so that it is not a red I did not forecast: 10 failed of 10. The 5 marked
  rows fail because they pass; the 5 plain rows fail on their strings. Both are a mark and a pin and neither is
  mine to move. Any other print is a red I did not forecast.
- F3. tests/men.pacestep: the five counts as on feff06f0 (Vince 24 of 551 twice; Donnie 40 of 606, 41 of 609, 40 of
  606) and every line of the print the same outside seconds and ms; the runner 5 failed, 9 passed, 7 expected
  fail as there (the five rows RED BY NAME under the note).
- F4. NO DRAWN NUMBER MOVES, Vince: the yaw print of all 468 cuts (run3.sh, the throwaway copy
  tests/zz_b6295_n.test.ts, removed at once): 0 lines differ from feff06f0's (yawroad). The two far rows at yaw 0
  read as on feff06f0: 12 of 468 on rough and on film, printed failed as written to fail.
- F5. tests/men.startcost and tests/scene.men.heads read as on feff06f0 outside seconds and ms (startcost 5
  passed, whole writes 5.38 and 4.38; heads 12 passed, outside the 78).
- F6. The ten files (men.pacebefore, pacejoin, secondturn, sipcuts, joinread, wrists60, walk and the three above
  again not needed): the seven read whole, each as on feff06f0 outside seconds and ms, each row inside its own
  clock. FORECAST of time: 2,130 s there (303, 63, 83, 237, 990, 403, 51), one process at a time.
PRINTED, NO BAR: ms inside `faceAt` a drawing and ms a drawing (facereads, startcost). FORECAST: a paced drawing
5 to 20 of 100 cheaper; MOST LIKELY WRONG here, `turnAt`'s own cost is UNKNOWN.
WHERE THE FORECAST IS MOST LIKELY WRONG: F6's clocks (a row near its clock can cross it either way; they are
timed rows); F2 if a read I did not find keeps more than the turn.
NOT READ by this trial, by name: tests/men.headcost's bar; the film tier beyond the far row; the browser files; a
headset.

Standing: no bar moved or reworded, no mark changed, no pin changed beyond the two ruled, no pin set to pass a red,
no row's tick, seed or clock changed, no row skipped, no title re-worded. The five counts stand red by name:
feff06f0 24, 24, 40, 41, 40; fc51f11b 27, 27, 40, 41, 40; c6abe358 and f0ce806f 27, 27, 68, 65, 68; the titles 64
of 549, 63 of 550, 68 of 606, 65 of 609, 68 of 606.
