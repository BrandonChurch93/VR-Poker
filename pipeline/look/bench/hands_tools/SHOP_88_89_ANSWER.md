# The shop builder's sections 88 and 89, read once by file; and the push test on paper. 06:38 MT Dec 11 (B6218 (4) to (6))

Read: kit/notes/shop/LENS-FRAMES-WAYS.md at d0a1b46031ec952be66262f39dec0c2d1c6aaaf9, sections 88 and 89 (lines 4752
to 4824); src/scenes/table/queries.ts, index.ts, things.ts and my src/hands/table-port.ts, port.ts and
sources/scripted.ts at the standing ad2d9f1e. No run, no build, nothing mended. BY FILE is not MEASURED. His counts
are STATED to me. Section 89 at that tip ends with his forecasts; its numbers I have from the lead's mail alone.

## (5) His points, each in a line
1. HIS. My (A) said "every reach to a grip in this file is ... passed through overWhatStands". Only phases[1] of a
   take is (his line 142 / 150; 195 in mine), and the empty hand's way to rest. I wrote it too wide; my 6:23 mail
   said it rightly (one leg only).
2. HIS. My section 5 said the aim alone "keeps (C)". The second block (aa4fa84f lines 651 to 659) holds no reach
   test at all: it goes with the thing on any step over 1e-6 m. (C) belongs to the first block alone. And his
   further line stands by file: so written, the aim alone would move the close of every one-reach take whose thing
   has moved at all, flat things too.
3. HIS. My (H) said a night with a buy was UNKNOWN. It was when I wrote; he has measured it since (+51 ticks on the
   hand's own later lines). STATED to me.
4. The world's right hand under 10 mm of the glass in 21 of the 58, least 6.6 mm, against my 14 mm: HIS as a
   measure (STATED; his copy of solidClear I have not read, it is not in his branch), and by file it does not
   surprise: the 14 mm is asked of the hand the SCRIPT asks, on the one leg, with the fingers by the leg's own
   mix; the world's hand follows it behind (REST_OVER_MORE_M, 4 mm, is all that is allowed for that) and its
   thumb is shaped by system.ts as it nears a thing (PRESHAPE_FROM 0.14 m). 14 less 6.6 is 7.4 mm: over the 4.
   Which of the three (the lag, the fingers, the legs after phases[1]) makes the 7.4: UNKNOWN.
5. The fault itself, "your solid passes and the table's push does not": HIS, and by file I read the same two
   solids he does. The hands keep off by eleven balls (the largest 26 mm, the wrist); the table pushes by a round
   of 45 mm about the GRIP POINT (the wrist and [0, -0.02, -0.08] turned by it; queries.ts lines 26, 30, 75),
   25 mm under it and over it (line 802), for an empty hand that moves on the flat toward the thing (lines 788,
   793, 807). BY SUM from skeleton.ts lines 13 to 15 and 47 to 52: the ball nearest the grip point is a
   knuckle's, 11.5 mm round and 23.3 mm from the point; the palm's, 12 mm round, stands 31.0 mm from it. The
   push's round is 45 mm about the point itself. (A line of mine in the first push of this page said the finger
   ends were nearest: wrong, not checked before it was written; set right here.)
   My 6:23 reading's order (the held thing first, the down leg second) was WRONG for his glass: all 58 are on the
   leg I said knows of the glass, with the hand empty. I gave that order as a reading, not a finding; it fell.

## (6) The push test in scripted.ts, on paper. No build.
HOW IT SHOULD STAND
- Beside solidClear, one more read for an EMPTY hand at a pose: would the table push a standing thing from here.
  The grip point G of the pose; for every thing solidClear counts (not flat, on the table, not the thing
  reached for): if its top is no lower than G less 25 mm and its foot no higher than G plus 25 mm, its gap is the
  flat distance from G to its axis less (45 mm plus its radius); else it has no gap. The least gap goes into the
  same least that overWhatStands already takes over the leg's ticks, so the same six lifts answer it.
- Asked clear by the lag's allowance alone (REST_OVER_MORE_M), not by the 10 mm of the keep-off: the push's round
  is not the hand's body and nobody sees it. But the 4 mm is shown short by his point 4 if his copy is true; the
  allowance is a number to MEASURE on the world's hand before any build, not one to choose.
- The push's two other conditions (the hand moves on the flat; the thing lies ahead of its way) I would NOT read
  in the first form: without them the test is the stricter one and needs no tick before. Their cost: an end that
  lies inside a standing thing's round at its height can be cleared by no lift (the arc comes down again), and
  line 587 (720 in mine) then hands the leg back as it was. For his 58 the grip point passed 16.7 to 25.0 mm OVER
  the glass's top: a lift of 10 or 20 mm takes it out of the 25 mm band BY SUM in each, if the leg's end is not
  itself inside the band. How many of the 58 end inside it: UNKNOWN (not in his numbers).
- Flat things (cards, stacks) are pushed by the table too. I would not count them: the hand goes low over the
  player's own piles on most reaches and the stroke means to push. So the test would not touch his 52 takes never
  held, where the open hand pushes the very thing it reaches for (it is the thing left out). That stays with his
  page of three ways.

CAN IT ASK THE TABLE'S OWN TEST AND NOT A COPY OF ITS NUMBERS
- The NUMBERS: yes, today, with no line of the table's changed. The hands meet the table through
  src/hands/table-port.ts, which is mine and already imports the table's own HAND (as TABLE_HAND, line 18: its
  gripOffset, pushRadiusM, palmBelowM) and gripPointOf. A new optional question on the port (src/hands/port.ts),
  answered there from those imports, carries no copied number; a table that moves 45 mm moves the test with it.
  The hands' bench table (fake-table.ts) would answer by its own or not at all (optional: no push read there).
- The TEST's own lines: no, not today. pushWith (queries.ts line 787) acts as it reads: it sets speeds, wakes and
  tips. It cannot be asked. For one writing of the test, the table's builder would have to export from queries.ts
  the question alone (which things a hand going from here to there would push) and have pushWith call it. That
  is his file (B1829, B1405) and his to say; I ask nothing of him (B5662).

WHICH OF MY ROWS IT WOULD MOVE, BY FILE
- No tick and no draw: overWhatStands keeps the leg's ticks, bow and end and draws nothing. Line ticks (seeds 1987,
  2, 5, 9): 0 by file.
- The wrists' places on every leg whose arc is raised more, and from there everything a pushed thing did after:
  on a night where today's empty hand pushes a standing thing, that thing would stay, and every later take of
  it or near it begins from another place. How many such pushes the four nights hold: UNKNOWN; it is the first
  count to make (the table marks a pushed thing, things.ts data.pushed).
- tests/hands.keepoff.test.ts (10 mm, read on the world's hand): can only rise by file; to be read.
- The bound (B1319 (2 c)): a higher arc is not a farther one on the flat; whether its top goes past the leaned
  reach: UNKNOWN, to be read with the flag as it stands (off).
- The forearm and sleeve rows, and any still drawn mid-way: frames 400, 833 and 1500 of the film and the rough
  are stills of hands on a way. If one of those legs is raised, every hem and row number on those stills is of
  another picture. To be read FIRST: which legs of hand.whole and the film's night rise at all.
- At rest: nothing. The rest pose is not moved.

WHAT IT LEAVES OPEN FOR A HAND THAT HOLDS A THING
- The table's push is for an empty hand only (queries.ts line 788; index.ts line 396): a holding hand pushes
  nothing by it. So this test has nothing to say there, and overWhatStands returns at once for a holding hand
  (line 703 in mine).
- Left open as before: the hand's own solid on the lift, the carry and the way to the laying place with a thing
  in it (only the laying place itself is read, keptOff); the held thing's own round against what stands (the
  table has one, HELD_ROUND in things.ts, read by its name only); the tick the hold is given against the tick of
  the push; and the flat speed the world's hand still carries into a straight-down leg, since it follows behind.
