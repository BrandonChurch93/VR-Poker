# HOW A HAND THAT READS -6.2 MM AGAINST THE BOTTLE DOES NOT MOVE IT (B6298 (6)), 09:00 MT Dec 11
By file and by sum. No run, no build, no src line. The -6.2 mm, the 90 of 90 and the 0 of 180 are the shop's,
STATED to me by the lead. His tool I read by file at 0c965fce (tests/shop.takemoves.print.ts), not run.

## BY FILE: THE READ AND THE PUSH ASK TWO DIFFERENT THINGS OF THE HAND
- The read (his solidRead, lines 47-70, a copy of scripted.ts 592-599): the hand as BALLS. The wrist (26 mm),
  one palm ball (12 mm), five tips (9.5 mm), four knuckles (11.5 mm) and, on the left, two watch balls (6 and
  8 mm); skeleton.ts 47-57. Each ball against the thing's outline: its radius flat, its top over. The least
  of all balls is printed. It is the least over the ticks of the way down, not the hold's tick alone
  (his lines 172-178).
- The push (table's index.ts 402, queries.ts 787-807): the hand as ONE POINT, the grip point = wrist +
  turn x (0, -20, -80) mm (queries.ts 26, 75-78), with a round of 45 mm (things.ts 1954). Four gates:
  line 793, a hand that did not move flat in the tick pushes nothing; line 802, height (the bottle is 280 mm
  high: spared only with the grip point over 305 mm above the felt); line 807, the grip point farther than
  45 mm + the thing's radius (91.0 mm for the bottle) pushes nothing; line 807 again, a grip point moving
  away or across pushes nothing.
- No line of the table reads a tip, a knuckle, the palm ball, the wrist ball or the watch: the words
  handPoints, solidClear and tipRadius stand in 0 lines of src/scenes/table and src/core. So a ball inside
  the bottle's outline moves nothing by itself. Only the grip point does.

## BY SUM: HOW FAR FROM THE GRIP POINT A BALL MUST STAND TO READ -6.2 WITH NO PUSH
- A ball of radius r that reads -6.2 against the bottle (46.0 mm) has its middle 39.8 + r mm from the bottle's
  middle, flat: a tip 49.3, a knuckle 51.3, the palm ball 51.8, the wrist 65.8.
- With the grip point outside its round (over 91.0 mm), that ball stands flat from the grip point by more than:
  a tip 41.7 mm, a knuckle 39.7, the palm ball 39.2, the wrist 25.2.
- By the model's numbers (skeleton.ts 13-34), flat from the grip point with the hand level: the palm ball 30 mm,
  the four knuckles 12 to 39 mm, the wrist 80, the open index's tip about 60, the open thumb's tip about 74.
  So the palm ball and the four knuckles cannot read -6.2 with the grip point outside the round (the widest,
  the little finger's knuckle, 39.3 mm against 39.7); a tip or the wrist can.

## BY SUM: WHICH BALL, FOR THE LEFT HAND AT THE FLARE'S GRASP
- From my far-side paper: the left grip point stands 127.3 mm from the bottle's middle (span 103.8 to 152.5),
  36 mm outside the round. The bottle lies to the THUMB's side of a left hand that points from its shoulder
  at the flare: 123 mm across from the grip point and about 30 mm on along the fingers.
- The open thumb (thumbBase 26 mm to the thumb's side, thumbStraight 0.60 across x 79.5 mm of bones) carries
  its tip about 74 mm to the thumb's side of the grip point: about 60 to 62 mm from the bottle's middle,
  +4.4 to +6.2 mm clear by my sum, which is rough by 20 mm. The shop reads -6.2: 11 to 12 mm apart, inside
  the sum's error. (My sum of the right hand's grip point at the flare read 12 mm off his number as well.)
- Every other ball by the same sum: the open index's tip +45 mm, the index's knuckle +48, the palm ball +79,
  the wrist +93, the watch +120 and +138.
- So BY SUM the one ball that can read near 0 is the LEFT THUMB'S TIP WHILE THE THUMB IS STILL OPEN, at or
  near the grasp's flat place; closed into the pinch its tip stands at the flare, which lies 87.2 mm from the
  bottle's middle. Not MEASURED: which ball it is, and the tick, are UNKNOWN to me. His START line prints the tick
  (line 178); his tool does not print the ball.

## WHY THE SOURCE LET IT STAND, BY FILE
- The source's own keep-off (solidClear) is asked of a take's end pose for a stack alone (scripted.ts 667);
  of a way, over what stands, with a lift of 80 mm at most (690-721), and the bottle is 280 mm high. So for
  a flare by the bottle no line asks whether the open hand's balls stand clear at the grasp. This is the same
  line my (FS2) names. Not mended, not opened.

## WHAT IS NOT SAID
- That the hand passes through the glass as a picture: not read, not judged. The clay's thumb is wider than
  its 9.5 mm ball; what shows on the page is UNKNOWN.
- A tracked hand: UNKNOWN by name.
- The dart start at -0.1 mm against the glass (1 start, f0aca6de): not summed; UNKNOWN which ball.

## ON MY LIST BY NAME, NOT MENDED (the shop's finds, STATED)
- (TF8) the left hand at the flare reads -6.2 mm against the bottle in 90 of 90 on 1c6baf8b and on f0aca6de,
  the bottle not leaving its place. By sum: the open thumb's tip.
- (TF9) one dart start of the right hand reads -0.1 mm against the glass on f0aca6de.

## WHEN THE THUMB CLOSES ON A TAKE, BY FILE, 09:01 MT
- poses.ts 67-70 (graspPose): the pose a take reaches to has pinch 0 and the open curls (thumb 0.05): the hand
  comes to the grasp's place OPEN.
- scripted.ts 462-476 (take): the reach to that pose; then a pause there of 0.05 to 0.2 s
  (config/showcase.json 1160: 3 to 12 ticks at 60 a second), the hand still open; then the closing over
  0.1 s (6 ticks) to the closed shape (poses.ts 64: for a pinch, pinch 1 and the pinch's rest curls), on
  which the thing is held.
- So by file the open thumb stands at the grasp's flat place for the whole pause and the first of the closing,
  3 to 12 ticks and more, before the hold: those ticks lie in his way down. A least clearance that is the
  same in 90 of 90 starts fits a hand standing still in one pose at one place; it does not fit a way that the
  seed draws. BY FILE, not MEASURED.
- And a hand that stands still pushes nothing (queries.ts 793): through the pause the push's first gate is
  shut as well as its third.

## SET RIGHT, 09:12 MT (GRIP_POINT_BY_KIND_PAPER.md beside this page)
- "+4.4 to +6.2 mm clear by my sum" above came of the pinch point taken by a rough estimate. Summed from the
  model's own lines, the open left hand at the flare's grasp reads -6.2 mm, the thumb's tip, which is the
  shop's number; the next ball is +29.1 mm clear. The left grip point stands 117.5 mm from the bottle's
  middle, 26.5 mm outside the round, not 127.3 and 36. The ball is named BY SUM; the tick stays UNKNOWN.
