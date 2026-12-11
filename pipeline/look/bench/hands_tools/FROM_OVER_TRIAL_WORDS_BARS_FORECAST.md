# The from-over trial for the five pinched bought kinds: words, bars, forecast. Pushed before any line. 10:57 MT Dec 11

The hands' builder, by the lead's B6341 (3) and B6345. A hands-side scratch trial: nothing named, offered or
laid; no test, bar, row or pin changed; one source file of the hands alone (src/hands/sources/scripted.ts).

## Words: what the trial builds
- The kinds: bottle_rocket, die, dart, quarters, flare, and only a thing whose id begins "bought" that lies on
  the table and is not flat. The table's own dice (dice.0 and so on) keep today's way.
- The way: where such a thing is taken by a scripted take, the hand first goes over it (the fist's own height
  rule, 396-397: twice its half height and 40 mm), then straight down, as the fist does today (462-471).
- The choice, as near to B6341 (2) as the file holds: THE NAMED HAND IS KEPT. Every scripted take names its
  hand (scripted.ts 22) and the lines after it (toss, put, rest) name the same hand; a take moved to the other
  hand would leave them to act with an empty hand. So the trial chooses the WAY alone: from over where the named
  hand reads clear from over at that place, today's level way where it does not. The mouse's hand stays the
  player's (mouse.ts is not touched). The other hand's read is printed beside it by my print, and a place
  clear for neither hand is printed by kind and row as NOT MET.
- "Clear from over", by the source's own rule (solidClear, 592-610, the way read ahead tick by tick as 701-720
  reads it): on the first reach, after the read ahead has raised it where it can, and on the reach down, no
  ball of the hand comes nearer than 14 mm (KEEP_OFF_M 10 and REST_OVER_MORE_M 4, what the read ahead asks) to
  a standing thing. Not counted in the choice: the thing asked for, and the other bought things of its own
  kind (the order's other things lie 8 mm from it, nearer than 14 mm at any grasp); whether those move is a
  bar below and is MEASURED.
- Where the way is not clear the numbers drawn for it are given back to the stream and today's way is drawn,
  so a take that keeps today's way draws what it draws today.

## Bars (the lead's, then mine)
1. Before the pinch closes the asked thing moves 0.00 mm.
2. Before the pinch closes the bottle, the player's glass and the order's other things move 0.00 mm.
3. The least clearance of each take against the 14 mm the read ahead asks, in mm, by the world's own hand.
4. Every tick inside hands.checks.
5. The rows of tests/shop.by-hands.test.ts, tests/hands.grips.test.ts and tests/table.peanutreach.test.ts read
   before and after; a red not forecast below stops the trial.
6. MEASURED, not by sum: both hands at the first place of each of the five kinds, and the left hand at
   (240, 160) for the flare (set there by my print, not by the table's list; no place of the list changed).
7. The shop's print tests/shop.asked.print.ts (9531dee0) run on the trial's tree as a copy, removed after,
   the tree's status 0 after, its six counts beside his (B6345 (4)).
8. Mine: the take is held in every start of bar 6; the wrist's greatest height says which way was taken.
9. Mine: line_ticks seeds 1987, 2, 5, 9 read the same as on ad2d9f1e.

## Forecast (written from FROM_OVER_ROWS_BY_FILE.md and TABLE_PLACES_HANDS_SUMS.md; BY FILE and BY SUM)
Rows that MAY TURN RED, by name:
- tests/shop.by-hands.test.ts 233 and 243 (each of the eighteen bought things taken by the left hand and
  tossed at Vince): MAY TURN RED. The five kinds are among them; a take from over is two reaches and a way
  back up, so it is longer and draws more numbers, and every line after it in that row starts on another tick.
- tests/shop.by-hands.test.ts 468 and 489 (the quarters on the rail; their takes at 480 and 501): MAY TURN RED,
  the same cause.
- Every other row of tests/shop.by-hands.test.ts that takes a bought thing of the five kinds (20 lines hold a
  take; which are of the five kinds I have not read line by line): MAY TURN RED.
Rows forecast to stay as they are:
- tests/hands.grips.test.ts 17 and 52 and tests/table.peanutreach.test.ts 156 and 170: the table's own dice,
  whose ids do not begin "bought": no line they pass through changes. Forecast: as before.
- line_ticks seeds 1987, 2, 5, 9: the player's script takes none of the five kinds (player-script.ts 52, 55,
  124, 134, 144). Forecast: the same.
Bar 6, by sum (six draws, from rest; TABLE_PLACES_HANDS_SUMS.md row 1 of each list):
- dice (180, 90) and bottle rocket (180, 150): both hands from over. Forecast: asked thing 0.00 mm, held.
- quarters (250, 120) and darts (220, 150): the left hand from over; the right hand NOT clear, so today's way,
  and on today's way the asked thing moves before the hold (the shop's 777 of 848). Forecast: bar 1 NOT MET
  for the right hand at these two.
- flare (250, 160): clear for NEITHER hand; today's way for both; bar 1 NOT MET for both; printed NOT MET by
  kind and row. The left hand at (240, 160): clear by sum, from over. Forecast: asked thing 0.00 mm.
- My sums took no lag of the solid hand and 0 mm, not 14 mm, as the line; a hand I summed as clear may read
  under 14 mm and keep today's way. That is not forecast by number and would not be a red of a test.
Bar 7, the shop's six counts on the trial (his on 1c6baf8b: held 848 of 900, never 52, moved before the hold in
777 of 848 and in 52 of 52, the push names it in 805, neither 26, late 9):
- held 848 to 900; never held 0 to 52; moved before its hold in 200 to 420 of the held (the starts that keep
  today's way: by sum the flare both hands, the quarters and the darts with the right hand, 360 of 900, and
  more where a seed's table reads under 14 mm); moved in all of the never held; the push names it in 200 to
  440; neither 0 to 26 (his tipped-glass starts stay, the way does not touch them); late 0 to 9.
- NOT 0 of 900 as on f0aca6de: the trial keeps today's way where the hand is not clear, by B6341 (2).
Bars 2 and 3: the dart's start at -0.1 mm and the left hand's flare at -6.2 mm on f0aca6de (the shop's): by
sum both are places the trial reads NOT clear, so the trial takes them by today's way and does not share the
from-over fault there; what today's way reads at them is UNKNOWN until measured.
