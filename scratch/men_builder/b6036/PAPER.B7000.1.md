PAPER.B7000.1 — the way's corner by sum (B7000 (2)), and the forecast of ONE start on the one shape that says YES (B7000 (3))
Written 6:43 AM MT, Dec 12, before the type check and the start. Root 1795 MB free. No start was made for the sums.

CORRECTION LINES (pushed files are not rewritten)
C3. RUN.B6981.2 said the straight line from the wrist's start to its touch is about 357 mm and the way 496.3 mm in 9 steps. The 357 took the level leg from the radii (742 to 429 mm out); by its steps the level leg is 334.7 mm, the wrist does not go straight at the table's middle. The straight line is 372.1 mm. The 496.3 is the sum of the drawn steps; the aim's way is 499.6 mm (9 steps of 55.5).

HOW THE SUMS ARE MADE, AND WHAT EACH NUMBER RESTS ON
The sums were made on a calculator (python arithmetic on numbers typed in from the prints below; no file of the repo read, no process of the repo; two goes, the second a search over corners). MY DECISION to call that a sum and not a start; said here.
(P1) the probe's print of 6:27 AM MT on c87480d9 (/dev/shm/men_builder-b6106/b6981/probe.txt): the wrist's start 742.3 mm out, 64.8 mm under the felt's height; its touch 429 mm out, 97.9 over; the level leg's radii by step (740.6, 687.2, 634.2, 581.7, 529.8, 478.7, 429); and by clock step 1 to 9 how the pads hang from the wrist: the lowest pad point 113.9, 112.1, 110.0, 107.5, 104.7, 101.5, 97.9, 94.3, 90.6 mm under it, the innermost 86, 90, 97, 97, 99, 99, 100, 101, 101 mm nearer the middle (each to about 1.5 mm: the print's radii are whole mm).
(P2) PAPER.B6927, my read of the table's two files at about 3:26 AM MT: the rail's drawn top over the felt's height by radius, the higher of rough and film: 517 mm 0.4; 520 3.6; 524 7.3; 528 9.4; 535 11.3; 545 to 560 12.0; 579 10.5; 590 6.0; 596 0.7; no rail from 600.5. The table's outer edge is the rail's, 600 mm.
(P3) the lift's count print of 5:53 AM MT on 60fbf821; (P4) W's count print of 5:17 AM on 2936eca2; (P5) the spread's count print of 6:01 AM on 390a080a.
THE MODEL, and its doubt: the pads are taken as flat at their lowest point from their innermost to 4 mm beyond the wrist; clearance = that height less the highest drawn top under that span; where the span is outside 600 mm the clearance is the innermost point's distance from the edge. It is the worse case. ITS FOOTING: on the lift's own way it gives 17.3 mm under the top on step 5, where (P3) reads the deepest 17.0 (rough) and 17.2 (film) on steps 4 and 5; it gives 14.5 and 10.2 under on steps 6 and 7, where (P3) reads no pad under: there the lowest point is over the felt and the model is too dark by 10 mm or more. Pads alone: the rest of the hand is NOT READ. Seed 3's raise alone: seeds 2 and 1987 are NOT SUMMED.
YES is read as: every step at or under 57.0 mm AND every pad 0.5 mm or more clear on every step.

THE TABLE (seed 3's held raise, 9 steps, the touch's tick kept)
| shape | largest step | least clearance of the pads, by step | against 57 |
| A. the lift, the corner at 742 out, 100 over (base) | 55.5 MEASURED (P3) | under the drawn top on steps 4 and 5, to 17.2 mm MEASURED (P3); from the edge 56, 52, 44 mm on steps 1 to 3 BY SUM (P1) | NO: pads |
| B. W, the rise on the first step in, by the flat ring | 59.1 MEASURED (P4) | 0 under MEASURED (P4) | NO: step, by 2.1 |
| C. the spread, half the rise a step early | 64.2 MEASURED (P5) | 0 under MEASURED (P5) | NO: step, by 7.2 |
| D. the corner raised where it stands, 20.5 to 26 mm | 57.9 to 58.5 BY SUM (P1) | 3.9 under to 0.8 over on steps 5 to 7 BY SUM (P1, P2), the dark model | NO: step, by 0.9 to 1.5 |
| E. the rail's rounded shape: W as it falls, by the drawn top and 0.5 mm | 56.2 to 57.2 on the first step in (the need there is between 9.1 and 14.4, NOT READ which), and 57.5 on the fall two steps later unless the fall is spread BY SUM (P1, P2, P3) | 0.5 over by its making | NOT YES: I cannot say it holds 57 |
| F1. one straight line, start to touch | 41.3 BY SUM (P1) | 150 mm under the top on step 2: through the table's edge BY SUM (P1, P2) | NO: pads |
| F2. ONE MORE, in while it rises: the corner moved 50 mm toward the touch and 32 mm up (692 out, 132 over) | 54.4 on eight steps, 44.1 on the step over the corner BY SUM (P1) | from the edge 43.3, 26.4, 6.6 mm on steps 1 to 3; over the top 14.0, 7.1, 3.8, 2.7, 10.1, 7.3 mm on steps 4 to 9 BY SUM (P1, P2), the dark model | YES by sum |
| F3. plumb to 60 over, then to that corner | 55.5 BY SUM (P1) | from the edge 56, 52, 22 mm; over the top 16.6, 7.6, 4.2, 2.4, 10.2, 7.3 BY SUM (P1, P2) | YES by sum, no better than F2 in the step |
Why F2 has room where D has none: the pads' innermost point is 97 mm nearer the middle than the wrist, so the wrist can go 45 mm in before any pad is over the table; going in while it rises makes the way shorter (489.8 mm against 499.6), and a higher corner is then paid for.
The thin places of F2, said: 6.6 mm from the edge on step 3 with the pads 16.6 mm under the felt's height beside the rail (a 1.5 mm doubt on it); two sums of mine on this fell this morning.

(3) THE TRIAL OF F2
8ccf944880a52ed43d1a8f332b662c24c89c3256 on scratch/men_builder-b7000-corner: src is the lift's 6e61bdeb but for src/scenes/men/reach.ts +13/-1 (in the paced form, a held payment with its corner ahead: the corner 50 mm nearer the first touch, level, and 132 mm over the felt; two starting numbers of the trial); tests/men.heldpush.test.ts as at c87480d9 (seed 3, ticks 85,900 to 85,990, Donnie alone). NOT type checked yet. It acts on every held payment whose corner is ahead, so on seeds 2 and 1987 too: NOT SUMMED, not read by this start.

THE STARTS
1. npx tsc --noEmit: about 9 s, exit 0.
2. NO_COLOR=1 timeout 125 npx vitest run tests/men.heldpush.test.ts > /dev/shm/men_builder-b6106/b7000/row.corner.txt : ONE start, about 85 s (70 to 100), bound 125 s, 0 MB on root. No start under 1,640 MB free on root; stop at 1,600 MB. Beside the run: nothing is read.

FORECAST
- 1 passed, no red. 7 in 10.
- WAY, the steps on ticks 85,932 to 85,964: 54.4 54.4 54.4 44.1 54.4 54.4 54.4 54.4 54.4 mm, each within 1.0; the longest between 53.4 and 55.4; none over 57. 7 in 10.
- The wrist as drawn: 85,940: 93.4 mm over the felt, 704 out; 85,944: 130.3, 680; 85,948: 123.8, 629; 85,952: 117.3, 578; each within 2.0. 7 in 10.
- RAIL: 0 of 242 pad points under the rail's drawn face, rough and film, on 47 of 47 ticks; on 85,940 to 85,943 the pad points stand from 607 mm out (604 to 610), none over the ring. 6 in 10: this is the thin place.
- PADS: the lowest pad point on 85,944 between 20 and 26 mm over the felt. 7 in 10.
- NEED lines: none (the lift's reach.ts does not speak to the probe).

WHAT STOPS
- A step over 57 mm, a pad under the rail's drawn face, or a red: F2 is put aside on scratch as B, W and the spread were, the fallen line is written before any further start, and I mail. No second start.
- Ended by its bound with no reading: once more at 188 s under B6937 (6), said in the mail.
- Whatever it reads: scratch, not named, not offered, not laid; I call no bar MET. One raise on one seed, rough men, is not the held payments.
