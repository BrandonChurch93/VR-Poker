PAPER.B6947.3: W on paper, by file (B6947 (3)), and the forecast of its three reads (B6947 (4)); pushed before anything of W is built or started
The men's builder. Clock read 4:54 AM MT, Dec 12. Root read 1795 MB free on /. No start was made for this paper. By file: src/scenes/men/reach.ts as it is on the lift 6e61bdeb (line numbers are that file's); by print: the probe of 3:51 AM (seed 2) and of 4:48 AM (seed 1987).

1. WHICH FORM DRAWS EACH CLOCK STEP OF A HELD PAYMENT'S WAY IN
A held payment is one whose stacks are stamped after its action has begun (heldOf, line 1203). hs is the first whole clock step after the stamp's tick; the drawing sees a stamp on the tick after it is laid.
(i) After a top up, stamped more than one tick after the action began (Donnie's three):
- clock steps 0 to hs-1: the form with no stacks (bare, line 1183, which is pushAfterTopUp, line 1119). Up outside the rim to a corner 88 mm over the reach's rail top, then in toward the touch, even steps; then the pads as drawn are lifted until the lowest is 1 mm over the reach's own table top under it (padsShort, lines 1140 to 1146: the felt inside 517 mm, a flat ring 12 mm high from 517 to 600 mm). On the ticks before the stamp is seen there is no held payment for the drawing: line 1201 goes to this form because no stack is on his move.
- clock steps hs to the touch: the paced form (lines 1219 to 1241) with the held rule in it: from the wrist as the form before drew it on step hs-1, by that form's corner where it is still ahead, even steps to the wrist at the stacks; the wrist's joint kept 15 mm over the felt inside 529 mm; then the lift L-b (pads 0.5 mm over the felt inside 529 mm). No reading of the ring here. This is where the pads go into the rail.
- from the touch on: the clip's own steps by stepHeld (the last return, line 1261); the pads are kept up by the step's own pose.
  MEASURED by print: seed 2, call since 47,408, stamped 47,420, seen 47,421, hs 4: steps 0 to 3 the form with no stacks (shares 0.1 to 0.4), steps 4 to 9 the paced form (shares 1/6 to 1), touch 47,444. Seed 1987, call since 38,892, stamped 38,900, seen 38,901, hs 3: steps 0 to 2, then steps 3 to 9 (shares 1/7 to 1), touch 38,928.
(ii) After a top up, stamped on the action's first tick or the tick after: no step of the form with no stacks; the paced form from his first step, from the top up's pose by the corner. By file only; none of the six is shown to be this.
(iii) With no top up before it, stamped more than one tick after: steps 0 to hs-1 are the clip's own pose (the reach does not act, but for holding the wrist on the action's first tick, lines 1191 to 1196); steps hs to the touch the paced form, straight from the file's wrist of step hs-1. By file only.
(iv) With no top up and stamped at once: not a held payment for the reach (heldOf gives null); the standing lines of a plain push.
Which of (i) to (iii) draws Vince's three held payments is NOT READ.

2. W AS I SET IT OUT FOR (4)
In the paced form, where the payment is held and the step is before the touch: after the arm is solved the pads as drawn are lifted until the lowest is 1 mm over the reach's own top under it, and the arm solved again, two passes: the same lines the form before it already has (1140 to 1146), in place of the lift's reading there. On the touch's own step, on a plain push and on the last return the lift L-b stays as it is.
- No new number: the ring, its 12 mm and the 1 mm over are the reach's own (topUnder, padOverM). The rail's rounded shape stays on paper.
- Size: about 12 lines added and 1 changed in reach.ts alone.
- It acts on held payments alone. A plain push is not touched: by the rail count none of the 302 has a pad under the drawn face before its touch, and the flat ring would lift some of them for nothing drawn.
- It changes no step count, no tick, no share: the counts are made from the clips' files (heldOf), the lift is laid on the drawn wrist after.

3. WITH (b) LEFT OUT (this is what I build) AND WITH (b) INSIDE
(b) left out, by sum on seed 2 (footing: the same sum gave B's read step of 51.7 mm). Wrist over the felt by step from 47,416:
  the lift   58.0   99.8   98.5  102.3   99.7   96.8   94.0   91.9
  W          58.0   99.8  117.3  114.8  102 to 112  97 to 104  94.5  91.9
  The rise is 17.5 mm in the one step into 47,424 (the lift has 3.8 mm into 47,428), then it falls to the touch. Longest wrist step 54.5 mm, at 47,424 (the bar is 60). 47,432 and 47,436 are lifted because 95 and 18 of the 242 points are still over the flat ring there, though clear of the rail as drawn; by how much I have no reading, hence the ranges. 47,440 is 0.5 mm higher (1 mm over the felt in place of 0.5).
(b) inside, by file and by sum: I would not build it.
- By file: the steps before hs are drawn before the stamp is seen, all but the last ticks of step hs-1 (seed 2: 47,421 to 47,423 of the step 47,420 to 47,423; seed 1987: 38,901 to 38,903). The drawing cannot know on the earlier ticks that a held payment is coming or where its stacks stand. So a carry into the form before can only begin inside step hs-1, between two ticks of one step: a new jump of about 17 mm upright where there is none now.
- By sum: the step into 47,420 is 42.7 mm now, nearly all upright (41.8). With 17.5 mm more it is 59.9 mm, at the bar; seed 3's payment sits 2 mm deeper and would be over.
- Spreading it over all the rising steps needs the corner known higher from the action's first tick, which the drawing cannot know (above), or a higher corner for every push after a top up, which changes the way's length, so its count of steps and the late steps of record. Not on the table.

4. FORECAST OF THE READS OF (4), one process at a time, bound 1.25 times, B6937 (6) for a start ended by its bound alone; no start under 1,640 MB, stop at 1,600; 0 MB on root, prints under /dev/shm/men_builder-b6106/b6947/
(W1) timeout 10 npx tsc --noEmit -p . : exit 0, 0 lines, 8 s. Then the commit (reach.ts alone, scratch/men_builder-b6947-W over 6e61bdeb) and its push; then the readers picked onto scratch/men_builder-b6947-W-readers (9fa14845, 1f97403f, da1d50ed, 8e1ccd60; test files alone).
(W2) NO_COLOR=1 timeout 84 npx vitest run tests/men.heldpush.test.ts : 67 s. 1 passed (8 in 10; its bar is no wrist over 60 mm in a tick). Wrist by step as in 3: 117.3 at 47,424 and 114.8 at 47,428, each within 1.5 mm; 47,432 between 102 and 112; 47,436 between 97 and 104; 94.5 at 47,440; 58.0, 99.8 and 91.9 as they are. Donnie's longest step 54.5 mm at 47,424 (53.5 to 55.5). Under the felt inside the rail 0 of 25 and 0 of 38. Against the rail as drawn: 0 of 63 ticks on both tiers (was 8), since 13 mm is over the drawn face everywhere on the ring (it is 11.7 mm at its highest by my reads). 8 in 10.
(W3) NO_COLOR=1 timeout 363 npx vitest run tests/men.padsin.test.ts : 290 s. 2 passed. Under the felt: 0 of 308, tick totals the same (9 in 10). Against the rail as drawn before the first touch: Donnie 0 of 177, held 0 of 3 (was 3 of 3); Vince 0 of 131 (8 in 10).
  The plain pushes: every plain line as at 4:33 AM, 0 of 302 before the touch, 0 between touch and let go: W does not act on them (9 in 10).
  Vince's hand going home: as at 4:33 AM, 19 | 41 of 131 pushes, 100 | 408 ticks, 0.5 | 2.6 mm, his held "ante" of seed 3 among them on film (9 in 10): W does not reach it.
  Vince's three held payments before the touch: 0 against the drawn rail as now. Whether W lifts them (pads over the flat ring but clear of the drawn rail) the count does not print; NOT KNOWN.
  The TOP UPS lines print "drawn 0" again: that tally is blind and says nothing.
WHAT STOPS: a type error; a red of my row; a tick under the drawn face before the touch on a held payment; any plain line other than as at 4:33 AM; Donnie's longest step over 57 mm. Then I stop and mail, as with B. A reading on the better side is printed as a miss and the list goes on.
NOT IN (4), so NOT READ by it: tests/men.reach (its bar on the longest wrist step of a way in, over the other five held payments: by sum about 55 mm against 60); men.wrists60; what is seen from a seat.

5. WHAT W DOES NOT REACH, by name
- Vince's graze going home: after his stacks have landed, 19 | 41 of 131 pushes, 2 or 3 pad points, 0.5 | 2.6 mm under the drawn face. That is after the let go; W acts before the touch, on held payments.
- A top up's way down: Donnie's fingers through the rail and the rim on the clip's steps 1 and 2 (RUN.B6947.1), 11.4 mm under the felt inside 529 mm on step 1. A top up is not a push clip; the reach does not draw it.
- The first steps of a push up out of the pocket against the rim: NOT READ.
- The rise itself: W makes it 17.5 mm in one step where the lift has 3.8. B's aim (no rise after the top) is not met by W and cannot be from this form alone (3).
- The rail's shape: W clears a flat 12 mm ring. At the ring's inner shoulder the drawn rail is 0 to 9 mm high, so W carries the hand up to 12 mm higher than the drawing needs for two steps more.
- The plain pushes and the way in of a push that is not held: left as on the lift.
Not named, not offered, not laid; no bar, pin, limit, tick, seed or test of record is changed; I call no bar MET.
