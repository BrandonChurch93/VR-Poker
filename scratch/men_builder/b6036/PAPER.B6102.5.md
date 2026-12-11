# B6102 (5): what the trace read, and on paper the cheapest mend of the cause that is not a factor for one man.

Written 1:44 AM MT, Dec 11, 2026, by the men's builder. PAPER ALONE: nothing here is built, no source file changed, no
pin, bar, mark, tick or seed changed. 47016648 stays the named hash. The numbers are the emulator's unit rows in
Node; Headset: UNKNOWN by name.

## THE TRACE (MEASURED 1:40:13 to 1:40:21 AM MT on the scratch tip f0ce806f, git status 0 lines after)

Words and forecast pushed first (WORDS.B6102.5.md, holds 27122ebd). Files: v.trace.raw.txt (256 T lines, 512 U
lines), v.sum.txt, v.sum.py, v.done.txt. Disk 1,892 MB before, 1,891 after, lowest sampled 1,877 (forecast 1,870 or
more: held). The print's two rows read 27 of 551 each as before (RED BY NAME, rows 1 and 2); 19 rows not run.

In the print's window (the clip's drawn steps 4 to 11 of call.1, push-a-bet.1, raise.1, push-a-bet.3) 24 steps a
sip are over: the 15 the lead names and the 9 at 0.252. With raise.3's three they are the 27. Same in both sips.

For all 24 of 24 in each sip:
- He looks at You; the look's point for his shoulders stands still at (0.000, 1.200, 0.900) on every line. The look
  is not going over.
- The look's own turn of his shoulders stands INSIDE the band (0.09 to 0.74 degrees from the turn before, of a band
  of 1.75 and 2.00), and the drawn turn stands on it (off by 0.000; 0.004 on push-a-bet.3's step 8).
- What lookAtTick gives out for his shoulders is the sum of `shouldersOf` on that step and the step before (YES
  on 512 of 512 lines). The seat's bound is not in it (weight 1.0000 on both steps).
- What changes is his trunk as the clip poses it: the turn from his trunk to the look's point and his trunk's turn
  to the seat's eye point move together (0.721 and 0.719; 1.718 and 1.716; 1.083 and 1.081; 2.380 and 2.378).

Which line moves each, and by how much:
| the step | the turn from his trunk to You | x 0.35 | drawn step |
| call.1, push-a-bet.1, raise.1, the clip's drawn step 7 (own step 6) | -41.538 -> -42.259: 0.721 | 0.252 | 0.252 against 0.25 |
| call.1, push-a-bet.1, raise.1, the clip's drawn step 8 (own step 7) | -42.259 -> -43.977: 1.718 | 0.601 | 0.601 against 0.25 |
| push-a-bet.3, the clip's drawn step 7 (own step 6) | -41.538 -> -42.621: 1.083 | 0.379 | 0.379 against 0.25 |
| push-a-bet.3, the clip's drawn step 8 (own step 7) | -42.621 -> -45.001: 2.380 | 0.833 | 0.829 to 0.830 against 0.25 |

Two lines make it, and both are needed:
1. src/faces/live.ts `shouldersOf` (lines 612 to 615, called on line 664): the look gives his shoulders 0.35 of the
   turn past 30 degrees, so 0.35 of every degree the clip turns his trunk away from You comes back on his shoulders
   on the same step. A number for all three men (config faces.live.shoulderShare).
2. src/scenes/men/sip.ts `lookPaced` (line 541): where the look's own turn stands inside the band the face is
   handed back whole. The pace is a band about the turn before the action; it is not a bound on a step. A step of
   the look's own turn inside the band goes through at any size.

The fourth cut shows the second line from the other side (MEASURED, same print): after the cut at step 36 the turn
before is -10.275 and the look's own turn -4.0 to -5.3, OUTSIDE the band through the clip's drawn step 9; the drawn
turn rides the band's edge and moves 0.250 against 0.25 and 1.500 against 1.50. None over there, on the same clips
and the same steps of his trunk.

FORECAST AGAINST READING: (a) met, 24 of 24. (b) met, YES on all. (c) met: 1.718 (said about 1.72), 2.380 (said
about 2.37), 1.083 (said about 1.08; the turn does not cross 30 degrees there). (d) met: his trunk, the point
still, You. (e) the reading I said I could see is NOT what is read: the turn stands at 41.5 degrees on the clip's
steps 4 and 5 and the clip begins to turn his trunk on its own step 6; I had not forecast it. (f) read: above.
(g) met. No row red that I did not forecast.

NOT READ: Donnie's steps over (17 of 151, 68 of 606, 65 of 609, 68 of 606) and Vince's 9 of 122 from his rest are
not traced; whether they are the same two lines is UNKNOWN.

## ON PAPER: THE MENDS OF THAT CAUSE THAT ARE NOT A FACTOR FOR ONE MAN

The row the 27 are counted by is the count of a bar that stands NOT MET by name today for both men (B3287 (3): no
drawn step of the count moves the turn more than the band widens on that step). Any mend of the cause moves that
count for every row it reaches, and the pins and the NOT MET rows with it. That needs bars pushed first and the
lead's word; none of it is done or begun.

P1. THE PACE MADE A PACE ON THE STEP (the men's own files; no line of src/faces/live.ts, no number changed).
    The rule: on the action's drawn step i the drawn turn of his shoulders moves from the drawn turn of step i-1
    toward the look's own turn by no more than the band widens on that step (shouldersBandAt(i) - shouldersBandAt(i-1)).
    The band is the sum of those, so the band as it stands holds by it. The head takes what the shoulders leave, as now.
    Where: `lookPaced` in src/scenes/men/sip.ts takes the drawn turn of the step before; the three places that lay
    the pace hand it in (src/scenes/men/headsum.ts, src/scenes/vince/built/man.ts, src/scenes/donnie/built/man.ts).
    Lines: my guess 20 to 40 over 4 files; UNKNOWN until written.
    Its cost: a face keeps no memory, so the drawn turn of the step before is walked from the action's first step:
    up to i-1 more readings of the look, each on its own step's pose, for a drawing made alone (i up to 33 while the
    band is under 40 degrees). A table a run fills in order would make it 0 or 1 more in a run and leave a drawing
    made alone the same picture; whether such a table is allowed in the head's sum is the lead's to say.
    What I forecast it mends: Vince's 27 a sip (the 24 traced and raise.3's 3, which is the look's own step too).
    His 9 from rest and Donnie's four counts IF they are the same kind: UNKNOWN, not traced.
    ROWS I FORECAST IT TURNS (a forecast; nothing is read):
    - men.pacestep: the 7 count rows read fewer than their pins (0 of N where the cause is whole; N may move): red
      against 9 of 122, 64 of 549, 63 of 550, 17 of 151, 68 of 606, 65 of 609, 68 of 606. The 7 NOT MET rows turn
      red wherever the count reaches 0 (a row written to fail that passes). The 7 rows that pin the drawn step by
      which the pace reaches the look's own turn: UNKNOWN (after a cut the turn before is itself a paced drawing).
    - men.facereads: the 5 count rows red (pins 7.80, 7.80, 16.24, 16.54, 16.14 calls of faceAt a drawing rise);
      its bar of 2.00, NOT MET today, further off.
    - men.startcost: its 5 rows hold "over 1 more whole write of his bones in 0 of 5,736 drawings": red without
      the table; with it UNKNOWN.
    - men.headcost: the counts of the whole face asked a sum rise: its 4 passing rows forecast red on their pins.
    - men.pacebefore (23 rows), men.pacejoin (3), men.pacedmix (11), men.secondturn (6): they hold paced turns;
      some red, how many UNKNOWN.
    - The wrists (6.6 mm a degree of his shoulders, STATED in drawn.ts): men.wrists60 (6), men.sipcuthome (5; the
      longest 56.5 mm of 60), men.sipcuts (42), men.cuts (5), men.reach (10), men.reachlook (2): the pins of the
      longest step move; whether any step passes 60 mm is UNKNOWN.
    - The head takes what the shoulders leave, up to 0.58 degrees more on a step (0.833 less 0.25): men.headturn,
      men.lookbound, men.headdrawn, men.sip, men.siprelease, scene.men.heads, scene.men.holds: pins may move; bars
      UNKNOWN.
    - Made files that hold his drawn shoulders' turn (src/scenes/men/sipyaw.rows.json) are made again by their
      tool, and the rows that hold them to what is drawn move with them.
    - Sal's rows: none forecast (the pace is laid in Vince's and Donnie's drawers and the head's sum). Sal's
      drawer is not touched.

P2. THE SHARE FOR ALL MEN: config faces.live.shoulderShare 0.35 -> 0.105 (one number in config/showcase.json, not
    my folder; no line of live.ts). 2.380 x 0.105 = 0.2499: the 24 and raise.3's 3 go. It mends only what is the
    share. It moves every look past 30 degrees of all three men (Vince at rest toward You -5.60 -> about -1.68
    degrees, the head taking the rest): I forecast it turns more rows than P1 in every file that holds a head's or
    shoulders' turn, the faces' own tests and Sal's among them. Cheapest in lines, dearest in rows.

P3. THE PACE ON THE FIRST 8 STEPS ALONE (P1 walked no further than the steps a going-over may last): at most 7
    more readings. It leaves raise.3's three (they are on the 1.50 steps) and can make the ninth step a catch-up
    step over 1.50. Not whole.

NOT OFFERED, said so it is not thought missed: the steps a going-over may last (OVER_MOST_STEPS 8) set to 6 would
put these steps on the 1.50 pace. That moves the bar's own measure. No bar moves.

MY VIEW (STATED, mine): P1 is the cheapest that mends the cause and not a number; P2 is cheaper to write and far
dearer in rows. P1 pays in readings a drawing, where bars stand NOT MET today. I do not build either without bars
pushed first and the lead's word.
