# Lifting the forearm's line during a take: by file and by sum (B6599 (4))

Written 5:07 PM MT, Dec 11, by the hands' builder. BY FILE and BY SUM ON BALLS. Nothing ran in the game, nothing
was posed, no src line, no build, no draw, no place moved, nothing offered or laid. Tree ad2d9f1e, 0 changed.
A sum on balls is a sum on balls and no more (B6545 (1)): none of its numbers is a word on the sleeve until a
cloth read stands beside it. Along the line the balls do not stand for the cloth (B6555 (1)). Scripted hands
alone; a tracked hand is UNKNOWN. The elbow stays closed as a road; this paper opens nothing.

## Misses first

1. NO CLOTH READ stands beside any pitch below. The sum is six balls on the forearm's line (40 to 240 mm from
   the wrist, 46 to 54 mm round). The cuff's hem by the wrist and the cloth from 294 to 520 mm along are not
   in it. "14 mm clear" here is the balls' 14 mm, not the cloth's.
2. THE PITCH ALONE DOES NOT MAKE AN ARM. At every one of these places the wrist is 741.7 to 930.8 mm from the
   shoulder and the two bones are 560 mm: the file then draws one straight sleeve of 520 mm from the wrist
   (armAim, sleeve.ts 415 on: `lifted` is 0, the upper piece runs straight on). Tipped up, that whole sleeve
   stands up from the wrist; no upper arm of 300 mm can join its elbow to the shoulder (dice 2, right hand:
   the lifted elbow 555.0 mm from the shoulder).
3. Within the file's own two bars the pitch is found at 14 of the 26 units that need a lift, not at 26: at 12
   the lifted elbow stands over the line elbowFor holds it under (the eyes less 205 mm), and at 8 of those the
   wrist is bent over the drawn line's 75 deg.
4. The three things the lead named are the glass, the ashtray and his roll. The cloth read also found the cloth
   in the standing dice (left hand, 14 units) and in the bottle (dice 8, right hand). For every standing thing:
   at dice 8 with the right hand NO pitch to 90 deg carries the balls clear of the bottle (the most -4.5 mm).
5. The hand's own line is taken BY FILE (reachTurn: fingers from the shoulder toward the thing, tipped up
   0.15 rad; a bought thing is taken "over"), not by record: the wrist's bend below is a sum on that.
6. The wrist is the forecast's model (by record at place 1, right hand; the left hand as its mirror). The
   model's own sums stood within 3 mm of the cloth across the line; that says nothing for a tipped line.
7. Place 1 is not among the 20. There the earlier sum (KEEP_OUT_BY_SUM.md row (a), 41 starts, 2:33 PM) found a
   lift to 14 mm in 16 of 41 and NONE to 90 deg in 25.

## (1) Which lines set the forearm's pitch from the first reach to the hold (BY FILE)

The forearm has no pitch of its own. Each tick it is the line from the wrist to an elbow that `elbowFor` gives
for that wrist alone; it knows no thing on the table.

- THE WRIST, each tick: `src/hands/sources/scripted.ts`: `take` 462 to 480 (a look, one reach, a pause, the
  close that holds, the settle), `reach` 173 to 179 (ticks, the arc's lift, the bow), the tick's place 765 to
  770 (`lerp3` with `easeBoth` 153, the arc and the bow by `sin`). `graspPose` and `reachTurn`
  (`src/hands/poses.ts` 67, 34) give the wrist's place and turn at the grasp.
- THE SHOULDER: `shoulderFor` 131 (`shoulderOf` 115; REACH off, no lean).
- THE ELBOW, `elbowFor`, `src/hands/sleeve.ts` 168 to 296, three parts by the wrist's distance d from the shoulder:
  - d under 500 mm: on the circle of the two bones (223 to 231), the place on it chosen from the hand's own
    turn (the search to 287), held under the eyes' line and to its own side (`held` 181 to 206).
  - 500 to 560 mm: `lifted = smooth((0.56 - d) / reachFadeM)` (290), the forearm turned from the circle's place
    toward the seat's line (292, 293).
  - 560 mm and over, which is the grasp at all 20 places: `off(seat)` (220, 210 to 212): the elbow is a
    forearm's length from the wrist along the line to the elbow by the seat (`toward` 209; `elbowOf` 108 to
    112: 0.3 m out, 0.1 m over the felt, 0.35 m behind the rim, SLEEVE 20 to 22), then `held`.
    So at the grasp the pitch is the rise of that one line: the seat's elbow is 100 mm over the felt, the wrist
    52.7 to 53.7 mm over the top and 741.7 to 930.8 mm from the shoulder. BY SUM, the 40 units: 2.54 to 3.60 deg up.
- WHAT IS DRAWN: `sleeveAim` 304 (`aimAlong` 380) turns the sleeve from the hand's own line onto that line.
  For the right hand alone (`easedSides` 65) `sleeveAimDrawn` 321 and `drawnLine` 334 to 377 draw the mean of
  this tick's line and the 7 before (`easeTicks` 64), tip it down where a forearm up it would stand over the
  eyes' line (350 to 353), and bring it back toward the tick's own line where the wrist would bend over
  75 deg (`wristBendMostDeg` 71; 356 to 376). `armAim` 415 to 441 and `armAimDrawn` 445 add the upper piece;
  `src/hands/clay-pose.ts` 715 poses the cloth with it.
- From the pause to the hold the wrist stands still (the pause is 3 to 12 ticks, the close 6), so the line
  stands still too; on the right the mean has caught up with it 7 ticks after the reach ends.

## (2) What pitch at the grasp carries the balls 14 mm clear, the wrist where it is (BY SUM)

`sleeve_line/pitch_places.py`: the forearm's line tipped up about the wrist on its own heading, 0.25 deg a
step to 90 deg. 20 places, both hands, 40 units; one line a unit in `pitch_places.txt`; the counts below by
`pitch_sets.py`, `extra.py`, `cap.py`. Check: at today's pitch the sum is the forecast model's own to 0.00 mm.

- RIGHT HAND, a lift is needed at 20 of 20 places, and a pitch to 14 mm is found at 20: 28.63 to 70.58 deg.
  - glass.You (the balls in it today at 14 places): dice 2 52.78, dice 5 31.20, dice 8 46.23, dice 9 37.07,
    dice 10 28.63, dice 12 42.46, dice 13 33.00; darts 5 35.30, darts 6 34.30, darts 7 39.38; quarters 2 52.96,
    quarters 6 45.41, quarters 8 28.85, quarters 13 60.01 deg.
  - the ashtray (in it today at 6): dice 3 69.88, dice 6 38.56, dice 7 69.84; darts 8 70.58; quarters 7 66.54,
    quarters 17 66.61 deg.
  - his roll: 14 mm clear today at all 20.
- LEFT HAND, a lift is needed for the three at 6 of 20 places, found at 6: 22.60 to 69.85 deg.
  - the ashtray (under 14 mm today at 6, in it at 5): dice 3 69.85, dice 6 47.59, dice 7 22.60; darts 8 62.04;
    quarters 7 66.58, quarters 17 66.58 deg.
  - his roll (under 14 mm today at 6, in it at 5): dice 3 27.85, dice 6 16.59, dice 7 19.85; darts 8 18.79;
    quarters 7 27.58, quarters 17 30.33 deg.
  - glass.You: 14 mm clear today at all 20.
- EVERY STANDING THING (19): right hand found at 19 of 20, NONE at dice 8 (the bottle, the most -4.5 mm); left
  hand found at 20 of 20, a lift needed at 19 of them (the dice), 10.59 to 69.85 deg.
- AT THE PITCH FOUND for the three (26 units):
  - the elbow 83.6 to 233.5 mm higher than today, 152.8 to 297.9 mm over the table's top; over the 255.0 mm
    line that `held` keeps it under at 12 (8 right, 4 left);
  - the wrist bent 31.7 to 79.6 deg (today 12.5 to 17.9), over 75 deg at 8 (5 right, 3 left);
  - the straight sleeve's end 252.7 to 543.1 mm over the top (the eyes are 460.0 mm over it): over the eyes'
    height at 12; 412.7 to 658.3 mm from the eyes;
  - under both of the file's bars (the eyes' line and 75 deg) at 14 of 26.

## (3) What it would change, in my words

FOR THE HOLD. By file, nothing, if the wrist is kept and the lift is made only where the sleeve is drawn. The
hold is made by the wrist's place and turn, the fingers and the thing's place in the hand (`graspPose`,
`gripFor`, the take's phases, the hands' own checks); none of them reads the forearm. `elbowFor` is read by the
drawn arm (clay-pose.ts 715), `src/ui/system.ts` 300, the watch's seat, and in scripted.ts by the camera's pose
(420, 450), a put's keep-off turn (633) and a stack's turned take (671), each with a bar of 60 deg on the
wrist's bend. A bought thing's take reads none of these (`takenOff` returns the pose for any thing but a
stack). So: lifted inside `elbowFor` for every caller, the camera's pose, the turned puts and the stacks' takes
would reckon another bend and could choose another wrist; lifted in the drawn line alone, they would not.
Not run: STATED by me by file. The turn at the hold stays NOT READ.

FOR THE HAND'S OWN LOOK. Four things, none of them drawn or seen by me:
- The wrist. Today the hand runs on from the sleeve within 12.5 to 17.9 deg. At the pitch found it is bent back
  31.7 to 79.6 deg: the back of the hand folds toward the cuff, more so the nearer the thing lies to the glass
  or the ashtray. What the hem's edge, the cover and the fold rows do at such a bend is NOT READ; they were
  read at today's line.
- The elbow. It rises 84 to 234 mm, to as much as 298 mm over the table. The player sits with eyes 460 mm over
  it. An elbow that high over a thing 50 mm high is, in my words, an arm reaching down from above, not along
  the table.
- The sleeve's far end. Today it runs off low toward the seat's elbow. Tipped up it stands in the air over the table, 253 to 543 mm up and 413 to 658 mm from the
  eyes, with no upper arm behind it (miss 2). Whether its open end comes into the picture is NOT READ; by
  height alone it is over the eyes at 12 of 26.
- The way in. Until the wrist passes 560 mm the pitch is the circle's; the wrist is last under 560 mm 9 to 28
  ticks before the reach ends (the circle sum, 44 units). The lift of 19.00 to 68.00 deg over today's pitch would have to come in over those
  ticks, and on the right through the mean of 8. How fast the sleeve may turn in a tick is a bar of a
  standing row; which rows it meets is NOT READ.

WHAT IT DOES NOT CHANGE: any place; the thing in the hand. The rest pose is not in this sum: I name no
change to it and none is asked.

## Files

`sleeve_line/pitch_places.py`, `pitch_places.txt`, `pitch_sets.py`, `pitch_sets.txt`, `extra.py`, `cap.py`, `verify.py`.
