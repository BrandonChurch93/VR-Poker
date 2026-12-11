# Does the scripted hand's path on a take know of the player's glass? BY FILE, no run. 06:22 MT Dec 11 (B6208 (6))

Read: the shop builder's base 1c6baf8b, src/hands/sources/scripted.ts (my copy /tmp/wp/lay/shop_scripted_base.ts;
line numbers are that file's). The five lines named below stand word for word in my standing file at ad2d9f1e too
(lines 195, 357, 396, 603, 703 there; found by word search). His 4 of 4 is STATED; I ran nothing. BY FILE is not MEASURED.

## It knows of the glass on ONE leg only
- The reach to the grip: line 142, `if (phases[1]) phases[1] = overWhatStands(world, step.hand, phases[1], shape.id)`.
  overWhatStands (568 to 588) reads that leg ahead tick by tick and asks solidClear (459 to 478), which counts every
  thing of port.all(world) that is not flat, is `where === "table"` and is not the thing reached for (line 470).
  The player's own glass standing on the table is among them, as a round of its radius up to its top. The hand's
  solid is asked 14 mm clear (KEEP_OFF_M 10 + REST_OVER_MORE_M 4); if not, the arc is raised by the least of
  10, 20, 30, 45, 60, 80 mm that clears.

## Where it does NOT know of the glass
1. WITH A THING HELD, NOTHING IS READ. Line 570: `if (!to || s[hand].holds !== null) return ph;`. And only
   phases[1] is handed over at all. So the take's own lift with the bought thing (line 345), and the way that
   carries it after, go as written. The ends are read where a thing is laid down (keptOff, 480 to 520) but not the
   way there. And what is read is the HAND alone (lines 460 to 467: wrist, palm, five finger ends, knuckles, the
   left's watch): the held thing's own body is not in the solid, nor the forearm, nor the sleeve.
2. THE DOWN LEG OF A TAKE FROM OVER. A bought thing that is not flat and takes a fist (fromOver, line 322: all
   but the roll and the keys) is taken from over: phases[1] is the way to the place OVER it, the leg straight
   down (line 338, second reach) is phases[2] and is not read.
3. THE GRASP ITSELF. takenOff (533) turns the grasp off its neighbours for a STACK only (line 534 returns the pose
   for any other kind): a bought thing's grasp pose is never asked against the glass.
4. NO WAIT. Where none of the six lifts clears, line 587 returns the leg as it was: the hand goes, it does not
   wait above (B1658 (4) words "or waits above it").
5. The way read is the asked hand's; the real hand follows it a little behind (4 mm is allowed for that).

## Which of these tips his glass
NOT SHOWN by file. I have not read where his bought thing stands against the glass, nor a tick of his run.
By file, likeliest first: 1 (the lift and the carry with the bought thing held, its body unknown to the
solid), then 2, then 4. That order is a reading, not a finding.

## Which line of mine would have to know
- Line 570 of his base (703 of my standing file): the return on `holds !== null`. A hand with a thing would have
  to be read ahead as the empty one is, and
- solidClear's list of balls (460 to 467; about 593 to 600 in mine) would have to carry the held thing's own round.
- Line 142 (195 in mine) hands over phases[1] alone: the down leg and the lift would have to go through as well.
Nothing is mended (B6143 (2), B6208 (6)).
