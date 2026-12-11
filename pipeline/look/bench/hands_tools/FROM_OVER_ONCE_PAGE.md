# Where the from-over rule would be written once, for all the hand sources and the shop's: on paper

B6264 (6), the lead to the hands, 7:53 AM MT Dec 11. Written 07:58 MT. BY FILE ONLY on tree ad2d9f1e: no build, no
run, no line of src changed. BY FILE is not MEASURED. STATED lines are the lead's, carried from the shop's builder
and the first table's builder. The shop's stand-in itself (its commit, its lines) is not known to me.

## 1. What is written today, and how many times

Three rules are in the files, and they are not one rule:

- (R-take) A thing that stands is come to FROM OVER it for the take. Written TWICE, with two tests and two heights:
  - src/hands/sources/scripted.ts lines 380-397: only a thing the whole hand takes (the grip "fist"), not flat,
    NOT the roll and NOT the keys; the place over is the grasp raised by 2 x half height + 40 mm.
    Why not the roll and the keys (lines 390-393): a second reach draws three more numbers from the stream and
    would move every line of the night after it (B1105).
  - src/hands/sources/mouse.ts lines 774-785 and 819: every thing not flat that stands 20 mm or more over its
    middle (the roll too, B1382 (6)); the place over is the grasp raised by half height + 80 mm.
- (R-pass) An empty hand PASSING a standing thing goes over it. Written ONCE as a height rule, in mouse.ts
  lines 634-652 (the idle hover; 122 mm for a glass), as the first table's builder says. The scripted source has
  a different rule for the same thing: the read ahead of two legs with six raises (lines 690-721, my page of
  7:18), which hands the way back not raised where none clears.
- (R-solid) The solid hand is kept out of the table's solids, for every source: src/hands/system.ts line 623
  (keepOut over port.solids). Whether a glass is among the table's solids is the table's (port.solids), read
  only to me; the table moves a standing thing that lies before an empty hand's flat, so it is not held out.
- 0 times: src/hands/sources/controllers.ts and tracked.ts (0 lines name a standing thing; they hand on the
  wrist the player's own hand has), and src/shop/cardhands.ts (its script takes the buy card, a flat thing; it
  asks the port for the card's shape alone, lines 53, 180, 196).

## 2. Where it could be written once

- A source that MAKES its way (scripted, mouse, the shop's card script) can come from over. A source that HANDS
  ON a way (controllers, tracked) cannot: the way is the player's. So no single line serves all four as a way.
- (W1) ONE FUNCTION beside graspPose in src/hands/poses.ts, called by the sources that make a way:
  - `comesFromOver(shape)`: the one test of which things are come down on;
  - `overPlace(pose, shape, clearM)`: the place over the grasp.
  - Lines that would change: scripted.ts 395-397 (the test and the height) and 193; mouse.ts 703, 706, 783-785;
    cardhands.ts none today (a flat card), but a shop's script that takes a standing thing would call the same.
  - The two tests differ (fist only, no roll, no keys / every thing 20 mm high) and the two heights differ (for
    a glass 125 mm against 122.5 mm over the grasp; for a roll 94 against 107). Written once WITH ONE NUMBER,
    one of the two sources changes its ways; written once with the height handed in, none does.
  - For the scripted roll and keys the second leg must draw no number and share the first reach's ticks, as the
    let-go's legs do (lines 730-737), or B1105's lines move.
- (W2) ONE RULE ON THE SOLID HAND in system.ts beside keepOut (lines 619-648): an empty hand that is not closing
  is kept over every standing thing it is not taking. It is the only single place that serves controllers and
  tracked hands too, and the shop's with them.
  - It is (R-pass), not (R-take), and it changes what the game is: no empty hand of any source could push or tip
    a glass; the drawn hand of a player in a headset would ride over a glass his own hand goes through. That is
    a ruling on the game, not a mend. What a tracked hand in a headset does stays UNKNOWN.
- My reading: (W1) with the height handed in is where "once" costs nothing; one number is a second step with its
  own rows; (W2) is not mine to choose.

## 3. The rows of my group that would change state (forecast, by file; none run)

- (W1), the function alone, each source keeping its own test and height: 0 rows. Line ticks the same.
- (W1), the scripted test widened to the roll and the keys (what a bought roll of quarters needs), no number
  drawn and the ticks shared:
  - tests/hands.stroke-calls (the ms row; committed failing): its counted calls of the made-up player change
    (the read ahead asks the port for every thing on each tick of the leg it reads, and the leg read becomes the
    reach to the place over). State: stays red by my forecast; its counts move.
  - tests/hands.take-standing: holds (it reads the glass, camera, ball, lighter; the roll is not in it).
  - tests/hands.bet, hands.table, hands.playthrough (the three hands' rows of those I searched that name the
    roll or the keys; other rows read nights in which they are taken without naming them: not counted):
    forecast 0 to 2 of the 3 red, on a number held for the roll's or the keys' way (a height, a push under
    5 mm, a tick).
  - tests/hands.keepoff (10 mm): forecast holds or betters on the four seeds.
  - line ticks seeds 1987, 2, 5, 9: the same ONLY if no number is drawn and the ticks are shared; else all move.
  - the stills of every night with a roll or the keys taken change on those ticks; fold rows not known.
- (W1) with ONE number for both sources: the mouse's rows that hold the mouse's own heights (hands.mouse,
  mouse-reach, mouse-table, mouse-freeplace, mouse-pile): forecast 2 to 4 of the 5 red if the mouse takes the
  scripted number; or tests/hands.take-standing and the scripted nights if the scripted takes the mouse's.
- (W2): hands.mouse-hover, hands.mouse-reach, hands.keepoff, hands.clearance-and-parity, hands.fuzz,
  hands.xr-switch, hands.resilience, hands.stroke-calls and every row that reads the solid hand against the
  asked one: forecast 5 or more red. Not offered.

## 4. Forecast for the 900 starts, beside the shop's counts (STATED: control 58 tipped and 52 never held of 900;
his stand-in from over 0 and 0; least margin 1.7 mm)

- If (W1) widened were built on my tree and read on his 900 starts: tipped 0 to 3 of 900; never held 0 to 5 of
  900; least margin 1 to 5 mm. I expect his numbers, because by his words his stand-in is this rule; I cannot
  confirm it by file.
- What from-over does NOT give, by my page of 7:18: the 14 mm the read ahead asks, or the 10 mm of my keep-off
  row. A least margin of 1.7 mm is a pass by 1.7 mm of the hands' solid, not a clear way: on a night my keep-off
  row read, it would be red. The leg down onto the grasp is still not read ahead, and a grasp whose END pose
  lies inside another thing's outline (his (c), the quarters by the bottle) is not moved by it. Forecast: (c)
  stays 3 of 3 inside the outline; whether it tips anything: UNKNOWN.
- So from-over mends the tips and the missed holds, by his count, and leaves the keep-off's distance NOT MET on
  those starts. Both should be named when it is ruled.

## 5. What I need to make the bands into counts (asked of the lead)

His stand-in's commit by its full name, or its lines of scripted.ts; and the prints the lead has asked of him.

## SET RIGHT, 08:04 MT (the lines above stand as written)
- scripted.ts, why not the roll and the keys: the comment's lines are 391 to 393, not 390 to 393. The other line
  numbers of this page were read again after the push and hold.
- Section 3, tests/hands.stroke-calls (08:05 MT): the page says "committed failing" and "stays red by my forecast".
  MEASURED after the page, on ad2d9f1e, the row alone, twice: GREEN both times (B6264_READ.md, section 2). The
  forecast for (W1) widened is therefore: its counted calls of the made-up player move; its state holds GREEN if
  the made-up player still calls restOf and letGoAhead 0 times (the bar 0), since that player's step is not
  timed (the header's line 24); RED if the read ahead of the new leg calls either. Which: not read.
