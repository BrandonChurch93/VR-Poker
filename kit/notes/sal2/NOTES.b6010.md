# NOTES B6010 (Dec 10, 2026; Sal's scene's second builder). Written 7:30 PM MT.

Reads by runs; no build, no mend. Nothing named, placed or sent to the joiner; no bar moved; no test changed.
45814ad0, 675acb13, 8dc9c5cd, 9c34e8e3 stay NOT MET by name. Every tree below is scratch, named to no one, laid nowhere.
Labels: MEASURED (I ran it; the command is given), STATED (another's word, or my read of code without a run that isolates it), UNKNOWN.

## The short result

- No tree of Sal's three files (keys.ts, man.ts, handsteps.ts; alone, by pairs, all three) turns any of the 7 body-wholestep rows red.
- The lay 65ae1d7d holds EIGHT files (MEASURED, `git diff --stat 0743e0b4 65ae1d7d`): Sal's keys.ts, man.ts, handsteps.ts; the table's
  keysend.ts, index.ts, handsteps.ts; tests/scene.sal.keys-part.test.ts, tests/table.keysend.test.ts.
- Rows 1 to 7 are turned red by FOUR files together: keys.ts and man.ts with the table's keysend.ts and index.ts (tree kmt: 8 red of 27,
  the lay's 8 rows). Without the table's two (km): 27 of 27 green. The table's two alone (t): 27 of 27 green.
- Row 8 (film Lab record) is turned red by man.ts alone.
- The two handsteps.ts files change no row's state.

## (a) The trees and their reads

Ref MEASURED 6:44 PM MT (`git ls-remote origin refs/heads/agent/whole-game-upper`): 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, not moved.
Each tree is 0743e0b4 with the lay's own blobs laid over it and nothing else (`git commit-tree`; pushed, read back by ls-remote, SAME).
Words before the runs: scratch/b6010.sh (commit 3ecb9ff6, 6:45 PM MT; chain 6:46 to 7:15 PM MT), scratch/b6010.x.sh (commit 9b3f94d8,
7:02 PM MT; chain 7:15 to 7:30 PM MT). MEASURED: `npx tsc --noEmit`; `npx vitest run tests/world.sal.bodymask.test.ts`;
`npx vitest run tests/scene.sal.body-wholestep.test.ts`, one at a time (prints/b6010/a.rows.txt, acmp.print.txt; compare
scratch/b6010.acmp.sh: count line, each row's name and state, each assertion line and printed number line, beside 0743e0b4's logs of
6:29 to 6:36 PM MT and the lay's of 6:20 to 6:27 PM MT).

| tree | files of the lay | tsc | world.sal.bodymask | scene.sal.body-wholestep |
|---|---|---|---|---|
| 0743e0b4 alone | none | (not run here) | 4 of 4 green | 27 of 27 green |
| k f1974b82 | keys.ts | 0 | 4 of 4 green, as 0743e0b4 | 27 of 27 green, as 0743e0b4 (52 lines) |
| m b38927f2 | man.ts | 1: cannot find module './keys' | 3 red of 4: film Lab record; two rows on the import | no row run |
| h e5f12150 | Sal's handsteps.ts | 1, 2 errors: module './keys'; kind "keys" | 2 red of 4, both on the import | no row run |
| km 789142fb | keys.ts, man.ts | 0 | 1 red of 4: film Lab record, the lay's lines | 27 of 27 green, as 0743e0b4 (52 lines) |
| kh 6c3e779b | keys.ts, Sal's handsteps.ts | 1: kind "keys" | 4 of 4 green | 27 of 27 green, as 0743e0b4 |
| mh afad8249 | man.ts, Sal's handsteps.ts | 1, 3 errors | 3 red of 4 | no row run |
| kmh 855fb963 | Sal's three | 1: kind "keys" | 1 red of 4: film Lab record | 27 of 27 green, as 0743e0b4 |
| kmt e59ec842 | keys.ts, man.ts, table's keysend.ts, index.ts | 1: keysend.ts, kind "keys" | 1 red of 4: film Lab record | 8 red of 27: the lay's 8 rows; 24 lines differ from the lay |
| t 3561d738 | table's keysend.ts, index.ts | 1: the same | 4 of 4 green, as 0743e0b4 | 27 of 27 green; 14 printed lines differ from 0743e0b4, no row's state |
| the lay 65ae1d7d | all eight | not run on it; 0 on 8dc9c5cd (B5950 (4c)) | 1 red of 4 | 8 red of 27 |

Where a file alone cannot stand, plainly: man.ts and Sal's handsteps.ts each import ./keys and do not load without keys.ts (m, h, mh:
no row of body-wholestep is run). Sal's handsteps.ts and the table's keysend.ts each read the kind "keys", which only the lay's table
handsteps.ts names: without it tsc reads 1 error and vitest runs all the same (kh, kmh, kmt, t).

Why Sal's files turn nothing without the table's: STATED by my read, in line with the runs: keys.ts `keysMoveOf` gives his hand a move
only for keys whose owner is Sal, lying on the table in no hand; on 0743e0b4 the table's index.ts has no case for "keys_lost"; the lay's
index.ts calls keysend.ts `keysLost`, which makes them his.

kmt beside the lay (24 lines): right hold 57 off-step ticks against 59; elbow 57 against 59; points in his own stacks deeper than 2 mm
on 23 ticks against 26. One print with no bar differs largely on kmt: his right elbow on a whole-step tick 459.48 mm at tick 101196, his
hold 510.49 mm on it (the lay: 298.37 mm, "deal"). kmt is not a tree anyone carries; said so the number is not lost.

## (b) Each row the lay turns red: the file, and the reading at its red tick against its bar

On the lay 65ae1d7d, night.first seed 3, "take the keys" since tick 101164.

| row | turned red by (MEASURED by (a)) | bar | reads |
|---|---|---|---|
| 1 holds off-step | keys.ts + man.ts with the table's keysend.ts + index.ts | 0.01 mm a tick | left 54.00 mm at 101177 (23 ticks); right 30.72 mm at 101173 (59 ticks) |
| 2 right hold, the money's off-step ticks | the same four | 5 mm | 24.32 mm at 101178 (2 ticks) |
| 3 a point in a stack of his | the same four | 2 mm | 2.99 mm in stack.Sal.5 at 101216 (26 ticks); on 9c34e8e3 2.99 mm in stack.Sal.3 at 101191 (4 ticks) |
| 4 elbow no further than hold, the money's off-step ticks | the same four | elbow at or under hold | elbow 38.201 mm, hold 24.324 mm at 101178 (3 ticks) |
| 5 elbow, the money's off-step ticks | the same four | 5 mm | 38.20 mm at 101178 (2 ticks) |
| 6 elbow off-step, not the money's | the same four | 0.01 mm | 98.10 mm at 101166 (59 ticks) |
| 7 hold, the drawn money's off-step ticks | the same four | 5 mm | 24.32 mm at 101178 (2 ticks) |
| 8 film Lab record | man.ts alone | the two sums equal | recorded c8e6dd98..., tree 9692c17d... |
| the further row (a stack he has won, drawn) | the same four; green with 45814ad0 | 2 mm | 3.00 mm in stack.Vince.1 at 101228 (19 ticks) |

## (c) In words only: what each row finds, and the roads to green with no bar moved. No mend is made.

All labels here are STATED (my read of the code and of the rows' printed lines) unless a run is named. Nothing below is built.

### What the rows find

ONE CAUSE, SIX ROWS (1, 2, 4, 5, 6, 7). The rule they ask is the lead's B2864: his body does not move between its whole steps (a whole
step: a whole number of puppet steps, 4 ticks, from the start of his action). The keys' part is a closed form of the tick: keys.ts gives
the right hold a place for each of the 84 ticks, man.ts steers the right arm and the lean by it on every tick. So on the off-step ticks
of "take the keys" his right hold moves on 59 ticks (the largest 30.72 mm in one tick), his right elbow on 59 (98.10 mm in one tick at
age 2, his hold 5.90 mm on it), his left hold on 23 | 22 (54.00 mm in one tick at age 13).
- Row 1 (holds, 0.01 mm) and row 6 (elbow, not the money's ticks, 0.01 mm): they find the trial's motion itself. It is not the motion of
  before that they pin: on 0743e0b4 his arms have no part in "take the keys" and the rows are green there because nothing moves. Any part
  drawn at 60 a second turns them red. What a player at the seat could see of it: his right arm moving on every drawn tick while the rest
  of his body moves on every fourth; and, apart from the rate, two one-tick jumps: the elbow's 98.10 mm at age 2 (the same thing bar (h)
  of the keys' rows reads red: 98.1 mm on night 3 against 60 mm) and the left hold's 54.00 mm at age 13. Which part moves the left hold
  (the lean coming in, or the guard that keeps the other hand over the felt): UNKNOWN, not read by a run.
- Rows 2, 5, 7 (the money's off-step ticks, 5 mm) and row 4 (elbow no further than hold on those ticks): they find nothing of the money's
  clear or lift. Two ticks (101178 and 101207) are "the money's" by the row's measure (a value his right hand reads from the table changed
  on them) while his hand is on the keys' way, so the keys' travel of that tick (24.32 mm, elbow 38.20 mm) is read as if it were from the
  money. They pin: on a money tick nothing else moves his hold. The same cause as row 1, counted again on 2 ticks (3 for row 4 on the lay).

ROW 3 (a point deeper than 2 mm in a standing stack's box of his): it finds a fault of the trial's motion, not a pin of before: on the
carry his sleeve passes through his own money. The lay: 26 ticks, 2.99 mm in stack.Sal.5. With 45814ad0's place: 4 ticks, 2.99 mm in
stack.Sal.3 at tick 101191 against 2 mm; the point is vertex 2325 of sal_jacket, the sleeve's underside (prints/b5950/pile.print.txt).
Whether a player at the seat sees a sleeve's underside 0.99 mm past the bar for 4 ticks: UNKNOWN, not drawn close. Whether 2.99 mm is
the true depth or the measure's ceiling (2.99 and 3.00 mm recur as "the deepest" in this file's own head text for other cases): UNKNOWN.
The further row (a stack he has won, drawn): the same kind of fault on the lay (19 ticks, 3.00 mm in stack.Vince.1), gone with 45814ad0.

ROW 8 (film Lab record): it finds no fault of motion and nothing a player sees. It pins the bytes of man.ts: any change of man.ts turns
it red until pipeline/look/film-lab-record.json is recorded again.

### The roads, each with its cost and its risk. None is taken.

A. THE PART LAID ON HIS WHOLE STEPS: the plan read at the last whole step (tick less `sinceBodyStep`), for the arm and for the lean, and
   the same stepped way given to the table (Sal's handsteps.ts) so the keys ride where the hand is drawn. Rows 1, 2, 4, 5, 6, 7 would
   read 0 off-step moves. Cost: keys.ts, man.ts, Sal's handsteps.ts; every bar of the keys' rows read again on six nights, rough and
   film. Risk, by arithmetic and not by a build: the hold's step in one drawing becomes the sum of four ticks; it reads 21.6 to 56.3 mm a
   tick now against (M6)'s 60 mm, so stepped it would stand over 60 mm on every night unless the lead rules what (M6) reads; the elbow's
   step (h), red now at 98.1 to 446.4 mm, grows the same way; the 12 ticks home after the action's end fall in his next action, whose
   whole steps count from another tick. His clips of before do step so (his hold 167.01 mm in one whole step of "deal", seed 3), so the
   stepped form is the form of his other moves; (M6) is the bar that does not fit it.
B. THE ROW'S MEASURE TELLS THE KEYS' TICKS APART, as it tells the money's and the talk's (by the table's stamp on the keys, never by a
   list of ticks), and reads them against a bar of their own. It moves no bar's number but it CHANGES A TEST and sets a bar after a read,
   so it is not open without the lead's word; named so the lead has it. Cost: the test file alone. Risk: the rule B2864 gets a third
   exception, 84 ticks on each night the keys are lost; the jumps (elbow 98.10 mm, left hold 54.00 mm) pass unless that new bar holds
   them, and (h) holds the elbow's already.
C. NO PART: the keys go with no hand at them, as on 0743e0b4 (the lay's table files without Sal's). All 7 rows green (tree t, MEASURED: 27 of 27,
   7:30 PM MT). Cost: the keys' part and its rows are dropped; risk: the keys move over the table with his hand at rest, the thing B5479 (5) asked
   the part for.
D. A CLIP OF HIS OWN FOR "take the keys", baked at his body's steps as his other actions are, with the arm's rig bringing the hold to the
   keys at the touch and the let go alone. Cost: a clip from the shop that makes his clips (not mine), PLAYED.md, parts; days, not hours.
   Risk: the keys' place differs by night (the landing and the stake), so a clip alone misses them; the miss bars and (f)/(g) are open again.
E. ROW 3 ALONE, with any of A to D: (i) a higher carry (KEYS_CARRY_RISE_M, 30 mm now): cost one number in keys.ts and all keys' bars
   read again; risk: a longer way a tick, (M6) stands at 56.3 and 53.8 mm on nights 11 and 14. (ii) the keys' plan passed through the
   clear his right hand has for his money (read, not changed: sip.ts): cost man.ts; risk: the clear swivels the elbow, (h) is red already,
   and the hold leaves the keys' place ((f)/(g), the miss). (iii) another landing place: closed (places.json is not changed; (B1) pins it).
F. ROW 8: the record's owner runs `node tools/record-film-lab.mjs` on the tree that carries man.ts and commits the record; no bar moves.
   Cost: one run and one commit of a file that is not mine (B5303). Risk: the record takes in every other sum that differs on that tree at
   that moment. No road keeps man.ts's bytes: the arm is posed in man.ts.

## Disk (MEASURED, `df -m /`)

1,672 MB before the first run; 1,669 to 1,676 through the first chain; 1,669 before kmt, 1,668 after; 1,667 after t. Floor 1,400 not reached.

## Standing

Tree on ff16c96a, status 0, no vite, chromium or vitest left (`ps -eo pid,etimes,args`). Branches of the trees: agent/sal2-b6010-k, -m, -h,
-km, -kh, -mh, -kmh, -kmt, -t. UNKNOWN: the ruling on naming and on the readers' reading (the lead's, owed).
