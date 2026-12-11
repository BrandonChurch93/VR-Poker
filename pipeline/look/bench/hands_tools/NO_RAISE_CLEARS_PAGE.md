# Where no raise clears: what the scripted hand's source does, and what else it could do

B6243 (2) and (3), the lead to the hands' builder, 7:14 AM MT Dec 11. BY FILE ONLY: no build, no run, no line of
src changed. Tree ad2d9f1e. File: src/hands/sources/scripted.ts (853 lines) unless another is named. Every line
below is BY FILE unless it says STATED (carried by the lead from the shop's builder or the first table's builder)
or UNKNOWN. BY FILE is not MEASURED.

## 1. What the source does today

- The rule (lines 690-697, B1658 (4)): an empty hand's way to rest or to a grip is read ahead tick by tick; where
  its solid comes nearer than KEEP_OFF_M + REST_OVER_MORE_M = 10 + 4 = 14 mm to a standing thing it does not reach
  for, the arc is raised by the least of 10, 20, 30, 45, 60, 80 mm that clears (line 698; read at 705-716).
- Where none of the six clears: `return ph` (line 720). The way is handed back as it was, not raised at all, not
  even by the raise that came nearest. Nothing is said: no skip, no line in `skipped`, no wait.
- THE RAISE IS NOTHING AT BOTH ENDS. It is `lift * arc`, arc = sin(pi * e) (lines 710, 712): 0 at the first and
  the last tick, full only midway. The end tick is among the ticks read (i runs to ph.ticks, line 707). So a way
  whose END pose is itself under 14 mm of a standing thing can be cleared by NO raise, however high; the same for
  a blocker that stands by the START. At a tenth of the eased way the 80 mm raise gives about 25 mm, at a fifth about 47.
- Only two legs are ever read: phases[1] of a take (line 195) and the way to rest (line 357).
  - A take from over (line 396: a standing thing held in a fist, not a roll, not keys) has phases[1] = the reach to
    the place OVER the thing; the leg down onto the grasp (line 471, lift 2 mm) is not read.
  - A straight take (a roll, keys, a flat thing, a pinch) has phases[1] = the reach to the grasp itself: its end
    pose is the grasp.
  - A hand that holds is never read (line 703, `s[hand].holds !== null`): the way back with the bought thing in
    the hand, the settle and the lift are not read. Puts, pulls and letGo's legs are not read by this rule
    (keptOff, lines 612 on, reads a put's own three poses).
- The grasp pose is turned off a standing thing only for a stack (takenOff, line 667: `shape.kind !== "stack"`
  returns the pose as asked). A bought thing's grasp is never turned.
- The right hand's rest (poses.ts line 58): wrist 0.14 m to the right, 85 mm over the felt, z 0.52. A glass is
  85 mm tall (mouse.ts line 680). So at rest the hand's knuckles and finger ends lie below a glass's top: a glass
  standing beside the rest is beside the hand at the first tick, where the raise is 0.
- My own comment at line 579 names the kind already: "NOT MENDED HERE: a place that is itself inside a standing
  thing's outline".

## 2. How this meets the three carried findings (STATED, the shop's builder, his scratch 1c6baf8b, 23 starts)

- (b) "in 16 of 23 no raise of 10 to 80 mm reaches the 14 mm ... the source hands the way back not raised": this
  is line 720 as written. BY FILE the likeliest cause is a blocker at an end of the way, not in its middle; which
  end: UNKNOWN, his prints say it, mine do not.
- (b) "a ball 4.3 to 26.0 mm inside the glass's outline at the lift in use": a way not raised goes at its own arc
  (line 178: 20 mm + 0.10 to 0.18 of the way's length), which is under a glass's 85 mm on most of a short way.
- (c) "at the grasp of the bought quarters a ball of the hand is read 16.3 mm inside the whiskey bottle's outline,
  3 of 3": if the quarters are a roll or keys the take is straight, the grasp is the END pose, the raise there is
  0 and the grasp is not turned (not a stack). No raise can clear it. The quarters' kind: UNKNOWN to me.
- (a) "tips the player's own glass in 58 of his 900 starts": on which leg (the reach out, the leg down, or the way
  back with the thing held, which is not read at all): UNKNOWN.
- My own read of 7:12 (MEASURED, hand.whole, no glass by the player) fits in small: the least asked clearance was
  12.68 mm, under 14, with nothing raised.

## 3. What else it could do there, by the rules already in the file; the rows each touches; forecast

Nothing here is built. B6143 (2) and B6201 (4) stand. Forecasts are for his 23 starts unless said; they are made
without his prints and say so.

- (A) A higher raise (100, 120, 160 mm added to the six).
  - Clears a blocker midway only. Forecast: 0 to 4 of his 16; (c) 0 of 3.
  - Rows touched: line ticks seeds 1987, 2, 5, 9 the same (no number drawn, ticks kept); the leaned reach
    (B1319 2 c) and the arm's rows where the wrist goes 180 mm and more up; the stills of a night change only
    where a way is today handed back not raised (how many on the standing nights: UNKNOWN, not counted).
- (B) Up first, then across, then down: the way cut in three legs that share the phase's own ticks, as letGo
  already does (lines 735-737, B1692 3), the middle leg at a height over the blocker's top.
  - Clears a blocker at the start or midway. Forecast: 8 to 14 of his 16; (c) 0 of 3 (the end pose is not moved).
  - Rows touched: line ticks the same if the ticks are shared and no number is drawn; the phases' count changes,
    so `phases[1]` (line 195) must be re-read; the hand goes farther in the same ticks, so rows on the hand's
    speed (the knock's 0.3 m/s, the carry's 0.4 m/s) may fall: forecast 1 or 2 red; "an empty hand stays low"
    (B1319 4) is met less; the sleeve's folds on those ticks change (fold rows: forecast no lower, not known).
- (C) The grasp turned about the thing, takenOff's own rule (5 to 60 degrees each way, the wrist's bend at most
  60, at most 20 mm farther from the shoulder) widened from stacks to every thing taken.
  - The only way of these that moves an END pose. Forecast: (c) 1 to 3 of 3; of his 16, those blocked at the end.
  - Rows touched: tests/hands.take-standing, the grips' rows, every standing night where a grasp that is not a
    stack's lies under 11 mm today (count UNKNOWN); the thing lies turned in the hand, so the held thing's stills
    change.
- (D) A wait. B1658 (4) says "or waits above it". A glass does not go away, so a wait above it never ends: by the
  file's own form it is a skip (`skip(step)`, as for a thing not found), the bought thing left on the felt.
  - Forecast: 0 tips from the ways it skips; the player does not take what he bought on 16 of 23.
  - Rows touched: the player's script and the shop's rows on what is taken; line ticks MOVE (a take's ticks are
    not played). The heaviest on standing rows.
- (E) Not mine, named for completeness: the place. Where the glass stands beside the right hand's rest, or the
  quarters lie inside the bottle's keep-off, no pose of mine is clear (line 579). The places are the shop's and
  the table's; I change none and mail neither.
- Worst first by my reading: (c) is certain by file (an end pose, never turned); (b) is line 720 as written; (a)
  cannot be placed without the leg.

## 4. What the page needs of his prints (asked of the lead, not of him)

For each of the 23: the leg (reach out, leg down, way back held); the tick of the way's ticks where the least
clearance falls, and the thing; the glass's place; the bought thing's kind and whether its take is from over.
With these (A) to (D) can be told apart on paper; without them the forecasts above are bands, not counts.

## 5. B6243 (3): the mouse hand's idle hover, 101.8 mm (STATED, the first table's builder)

- BY FILE (mouse.ts line 495): the idle hover puts the hand's PINCH point 80 mm over the aim on the felt. The grip
  point is another point (PUSH.grip, 20 mm under and 80 mm before the wrist, line 169); its height follows from
  the hand's turn and I have no recorded number of my own for it. 101.8 mm is not gainsaid by the file; to the
  tenth it is UNKNOWN to me (no run on this page).
- What the file says of that height: the table pushes a thing that lies from 25 mm under the grip point to as far
  over it (PUSH.belowM, lines 628-629). At 101.8 mm that band is 76.8 to 126.8 mm over the felt, and a glass's
  top at 85 mm lies 8.2 mm inside it. So the hover at its own height DOES meet a glass; that is why hoverOver
  (lines 634-652) raises the wrist near a standing thing until the grip point is top + 25 + 12 = 122 mm over the
  felt for a glass, coming in over 120 mm outside (radius + 45 + 20 mm).
- So: 101.8 mm agrees with the file as the hover's height AWAY from a standing thing. AT a glass the file asks
  122 mm. If his 101.8 was read with the hand at the glass, that would be a fault of hoverOver, found, not mended.
  Where it was read: UNKNOWN to me.
- This is the mouse's hand. The scripted hand has no such rule; its only one is section 1.

## SET RIGHT (same page, minutes later)

The first push of this page (11065b4f) named ten line numbers of scripted.ts four lines too high (720 as 724,
698 as 702-704, 710 and 712 as 713 and 716, 707 as 711, 703 as 706, 612 as 613, 178 as 180, 735-737 as 726-728,
690-697 as 694-701). They are set right above. No finding changes.
