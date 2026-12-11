# B6041 (5): THE CARRY ON THE JOIN, ON PAPER. sal2, written 10:16 PM MT, Dec 10, 2026. No build. No bar moved.
Join = a484f8f5 + src/scenes/table/keysend.ts of 7ed25e2f, working tree alone. Numbers MEASURED are from prints/b6032 (the join) and
prints/b6013 (a484f8f5) unless a line says RECKONED. A whole step is 4 ticks (60 ticks a second, 15 body steps).

## 1. The red row's words (not added to any test; for the lead to rule)
"On the join, on seeds 3 and 7, film and rough: from the touch to the part's last tick, no whole step of his right hold, of his left
hold or of the joint of his right elbow is over 60 mm."
Read today (MEASURED, largest whole step, seed 3 / seed 7):
| | carry (ages 32 to 56) | way home (ages 60 to 84) |
|---|---|---|
| right hold | 85.1 / 86.5 mm (age 44) | 51.8 / 50.9 mm (age 68) |
| left hold | 108.8 mm (age 48) / 78.5 mm (age 52) | 40.3 / 41.2 mm (age 64) |
| right elbow | 134.0 mm (age 36) / 113.1 mm (age 44) | 113.5 / 104.9 mm (age 84) |
The row would be red on every one of the three, on both nights.

## 2. What in my part sets the carry's 7 whole steps
- KEYS_TICKS in src/scenes/sal/built/keys.ts: touch 28, letGo 56. 28 ticks / 4 = 7 whole steps (ages 32, 36, 40, 44, 48, 52, 56).
  They stand there because the puppet's marks stand at 0.4 and 0.8 of the action's 72 ticks (28.8 and 57.6), which are not mine.
- The way between them: way() eases by u*u*(3 - 2u) and lifts the hold 30 mm at the middle. The straight way on the join is 398.2 mm
  (keys at (0, -70), kept place (-83.0, -459.5)). The ease's seven shares are 0.055, 0.143, 0.195, 0.213, 0.195, 0.143, 0.055:
  22.1, 56.9, 77.8, 84.7, 77.8, 56.9, 22.1 mm (RECKONED). Drawn (MEASURED): 11.5, 59.3, 80.7, 85.1, 72.8, 49.3, 18.4 mm (seed 3);
  23.3, 59.8, 80.2, 86.5, 74.1, 49.7, 18.5 mm (seed 7). So the hold's red is the ease's middle: 0.213 of 398.2 mm.
- The left hold's red is the lean, not the left arm: with the lean taken out its steps are 8.2 and 0.6 mm (seed 3, ages 48, 52).
  keysPlanAt gives the lean by the place's distance from his shoulder, 25 deg over 140 mm. As the hold comes home the lean falls
  25.0, 18.2, 10.8, 8.1, 6.0, 1.0, 0 deg (ages 44 to 68): 6.8 and 7.4 deg in one whole step, and the left hold rides the trunk
  13 to 16 mm a degree on seed 3, 10 to 11 mm on seed 7.
- The elbow's red has three sources. (i) Age 36 on seed 3 (134.0 mm): the arm leaves its full stretch (section 4). (ii) Ages 40 to
  48: it is carried by the hold's own steps and by the rig's side (my 9:17 PM paper). (iii) Ages 76, 80, 84 (85.3, 80.4, 113.5 mm;
  82.0, 76.4, 104.9 mm): the arm's weight goes out over KEYS_BLEND_TICKS (0.896, 0.352, none) and the rig's elbow at a low weight
  does not stand near the clip's.

## 3. Ways for the hold, with what each costs in ticks (all RECKONED on the 398.2 mm way; none built)
| way | let go at age | largest hold step | ticks added |
|---|---|---|---|
| as it is: ease, 7 steps | 56 | 84.7 mm | 0 |
| A. even steps, no ease, 7 steps | 56 | 56.9 mm flat; 58.4 mm with the 30 mm lift | 0 |
| B. half steps at both ends, even between, 8 steps | 60 | 56.9 mm | 4 |
| C. even steps, 9 steps | 64 | 44.2 mm (45.4 with the lift) | 8 |
| D. half steps at both ends, 9 steps | 64 | 49.8 mm | 8 |
| E. the ease kept, 10 steps | 68 | 58.9 mm | 12 |
| F. the ease kept, 11 steps | 72 | 54.2 mm | 16 |
- A costs no tick but leaves 1.6 mm under the bar, and it holds only while the kept place is no more than 420 mm from where the keys
  lie (7 x 60). If the table's builder moves the place further off, A is over. The hold starts and stops at full step.
- B has A's margin and softer ends for 4 ticks. C and D have room (10 to 16 mm) for 8 ticks. E is thin. F ends the carry on the
  action's last tick.
- What a later let go moves with it: the way home (28 ticks) and the part's end. Now the hand is at rest 12 ticks after the action
  ends; with C or D it is 20 ticks after. UNKNOWN: what his next action's arm does in those ticks. The puppet's release mark stays at
  age 57.6; the let go would stand 6.4 ticks after it (now 1.6 before). The table reads the let go from my steps (STATED by the
  header of keysend.ts), so the keys would ride to the later let go; not read.
- The grab mark is not touched by any of these.
What I would take if asked: C (even, 9 steps, 8 ticks). It is the one with room if the place moves.
PUT RIGHT 11:27 PM MT, Dec 10 (B6068 (1)): this table weighed one half of row (a). The row has two: the touch within 4 ticks of the grab
mark AND the let go within 4 ticks of the release mark (tests/scene.sal.keys-part.test.ts 272, 273). The release mark stands at age 58.
- C: let go at age 64, 6 ticks after it: BREAKS the row's second half while the release mark stands at age 58.
- D: let go at age 64, 6 ticks after it: BREAKS the row's second half while the release mark stands at age 58.
- E: let go at age 68, 10 ticks after it: BREAKS the row's second half while the release mark stands at age 58.
- F: let go at age 72, 14 ticks after it: BREAKS the row's second half while the release mark stands at age 58.
- A (let go at 56, 2 before) and B (60, 2 after) hold it.
I take back C as my word. The miss is mine. The table on the four measured chords: PAPER.b6042.reach-carry-home.md, section 14.

## 4. What the hold's ways do not mend
- The left hold: it needs the lean to change no more than about 3.7 deg a whole step (60 mm at 16 mm a degree). A way on paper: the
  lean never under what the place needs, but shed no faster than 2.8 deg a step, so it ends at age 80 and not 68. No tick of the part
  moves. It is a change to the part's lean in keysPlanAt (mine). UNKNOWN whether B5845 (2) covers it; I treat it as covered: paper only.
- The elbow at age 36 on seed 3, and the same at age 24 on the reach: MEASURED (prints/b6041/elbowside.read1.seed3.txt), from age 24
  to 32 his shoulder and wrist are 544.9 mm apart and the arm's two bones are 295.0 + 250.0 mm: full stretch, at the full 25 deg of
  lean. Going into and out of the stretch the elbow steps 127.5 and 134.0 mm whatever its side. A longer carry does not change it. It is
  the reach's: on seed 3 the arm has no length left at the keys.
- The touch's 30 mm ("keys moving with no hand", 42.7 / 38.6 mm at the touch) is NOT explained by the stretch. MEASURED on the join:
  at the touch the hold stands 37.2 / 37.3 mm OVER the keys in height on both nights, and at the most 19.0 / 18.2 mm from them seen
  from above. The part asks for 8 mm over (KEYS_HOLD_OVER_M). So about 29 mm of height is lost on both nights, stretched arm or not.
  UNKNOWN what holds the hand up (not read tonight). No way of this paper touches it.
  (A first writing of this paper laid that red to the stretch. That was wrong and is struck here.)
- The elbow on the way home (ages 76 to 84): by the read, way (d) brings these to 21.7, 19.7, 11.4 mm (RECKONED on a484f8f5). The
  build of (d) is running; its rows say.

## 5. The reach, since (6)'s read puts the red there (RECKONED from MEASURED paths)
- Seed 3: the hold goes 522.9 mm in 7 whole steps; even steps would be 74.7 mm. Under 60 mm needs 9 steps: the touch at age 36,
  8 ticks later, which is past the grab mark at age 29. Seed 7: 363.3 mm, 51.9 mm even: 7 steps are enough if the ease goes.
- So on seed 3 the three words (60 mm a whole step, the grab mark where it is, the touch at the keys) cannot all hold as the part
  stands. Which gives is the lead's to rule. Not built, not proposed as a build.
- Seed 11 (B6041 (4)): the action is 28 ticks long, the grab mark falls at age 11 and the keys leave 17 ticks before my touch. The
  part's fixed ages (28, 56) fit only a 72-tick action. On paper only.

## 6. UNKNOWN
- Whether any of A to F meets the elbow's 60 mm in the carry: the elbow's steps follow the hold's but are larger (1.0 to 1.3 times
  where the arm is not stretched). Not built.
- The left hold under any of A to F: its red is the lean's and stays.
- Where the table's kept place will stand after tonight; every number of section 3 is for 398.2 mm.
