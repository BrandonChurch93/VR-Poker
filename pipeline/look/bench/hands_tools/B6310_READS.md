# B6310 (5), (6), (7): TWO READS BY FILE, THE ROLL IN A SHUT HAND BY SUM, 09:20 MT Dec 11
No run of the game, no build, no src line. Sums on the sheet GRIP_POINT_SUMS.py beside this page.

## (5) WHERE THE HAND THAT TAKES A BOUGHT THING IS CHOSEN: NOWHERE IN src. BY FILE
- The hand is a field of the script's own line: { do: "take", hand, thing } (scripted.ts 22). The source
  does what the line says (scripted.ts 189-196: it reads the step's hand, the thing's shape from the port,
  the grip of that hand on that shape) and chooses nothing.
- Who writes such lines in src: the hands' player's script alone (player-script.ts 52, 55: the fan, "right";
  124, 134, 144: a bet's picks, the kept cards, the keys, "left"), each hand written outright. It takes no
  bought thing: the word "bought" stands in 0 lines of player-script.ts. cameraLines (scripted.ts 86-90)
  takes its hand from its caller, and its callers are two tests.
- In the shop's print it is the tool that names the hand (tests/shop.takemoves.print.ts 151 at 0c965fce),
  each hand in turn. So today no line of the game picks a hand for a bought thing and none reads the layout
  to pick it: it is a line still to be written, in the player's script (mine) if you rule it so.

## (5) WHETHER THE GRIP WORD A KIND CARRIES IS READ ANYWHERE: IN ONE LINE OF src, AND THAT LINE'S READERS DROP IT
- Kind.grip (kinds.ts 25-26, "The grip of config.hands the player's hand uses on it") is read in src at
  queries.ts 156 alone, into the grip field of grabbable's answer. grabbable's two callers in src (queries.ts
  161, 195) read the id and the distance, not the grip. The hands read no line of it: their grip comes of
  the kind's NAME and the radius (grips.ts 163-164, 221-222).
- Tests read it: tests/shop.kinds.test.ts 50 (the word is one of the config's grips) and
  tests/table.hands.test.ts 43. core/validate.ts 152-153 reads another thing, the grip of a config part.
- So the quarters' word "roll" changes nothing today. The hands' own roll (kind "roll") is in WRAP_GRIPS and
  FIST_KINDS; the quarters (kind "quarters") is in neither.

## (6) WHETHER A SHUT WHOLE HAND HOLDS A ROLL 12.15 MM THICK. BY FILE AND BY SUM, RIGHT HAND
- The hold, by file (system.ts 455-465, 152-156): for a thing the source names, a whole hand takes it when
  the fist reads 0.7 or more and the palm's point is within 42 mm of the thing's body. By sum: the closing's
  curls (poses.ts 25) read a fist of 0.90; the palm's point stands 13.7 mm from the roll's middle, 1.6 mm
  from its body. So the world gives the hold. Today that line is not reached: the hands' table names the
  quarters a pinch, and the hold is then asked of the pinch.
- The fingers, by sum. The hands reckon a thing that is not flat as a BALL of its radius (grips.ts 176): a
  ball of 12.15 mm for a roll 70 mm long. On that ball the thumb stops at curl 0.50 and the ring finger at
  0.705; the index, the middle and the little finger never meet it (least gaps 11.4, 0.8, 8.4 mm) and shut
  to 1 (grips.ts 196-204).
- Against the roll as it is, a cylinder 70 mm long across the palm, the tips would meet it at curls 0.395
  (thumb), 0.71, 0.84, 0.67, 0.525 (index to little). So at the grip's curls the tips' balls stand INSIDE
  the roll: thumb 5.6 mm, index 5.3, middle 0.5, ring 2.2, little 9.0. At the closing's curls: index 8.7,
  middle 1.2, ring 9.0, little 15.1; the thumb 10.0 mm off it.
- So: the hold yes, by file and sum; the fingers through the roll by up to 9.0 mm held and 15.1 mm in the
  closing, by sum. That is a second line to write with (FS3), the roll's own length in the hands' body for
  it, not the list alone. Which curls the hand shows while it holds (the blend) I have not read.
- The left hand's pinch on the quarters is today's grip on today's body: nothing new to hold.
- The dart start at -0.1 mm against the glass: UNKNOWN which ball; the sheet has neither the seed nor the
  two places.

## (7) B6298 AND B6303 AGAINST MY OWN MAILS
- Where they give back my numbers, names and file lines (B6298 (1), (2); B6303 (1), (2)) I find none that
  differs from my mails and pages. The carries of the shop's and the table's numbers (B6298 (3) to (5),
  B6303 (3), (4), (6)) I cannot set against anything of mine, but for these, which agree: 87.2, 111.0, 84.7,
  56.9, -6.2, 0 of 180.

## B6316 (3) AND (4), 09:33 MT. BY SUM ON THE SAME SHEET AND BY FILE; NO RUN, NO SRC LINE
SET RIGHT of (5) above: "no line in src picks a hand for a bought thing" held for the scripted hands alone.
For the mouse's hands src/hands/sources/mouse.ts picks: the hand the mouse is on (s.active: 275 starts on
the right; 1422 the switch key; 1363, 1384 a press), and the nearer free hand only for the player's own
things (1342-1345; playersOwn 171-172: glass.You, keys, house card, ranking card, and what playerMoney
lists, table-port.ts 266-271). A bought thing is not named there; whether a bought roll of quarters is in
playerMoney's list is NOT READ. So the first table's builder's reading agrees with the file.

(3) The flare at (0.240, 0.160), 96.3 mm from the bottle's middle (my sum agrees with his number). The hand's
pose reads the place, not the thing's turn (poses.ts 34), so turn 90 changes none of these.
Controls on the old place (0.25, 0.16) met again: right grip 56.9, left grip 117.5, left least ball -6.2.
Grip point to the bottle's middle (round 91.0) | least ball against the bottle's outline, open, halfway, shut:
- right pinch: 65.8, INSIDE the round | -30.8, -30.8, -30.8 (the little finger's knuckle each time).
- right whole hand: 102.6, outside | +5.9, +5.9, +5.9 (the little finger's knuckle).
- left pinch: 126.7, outside | +3.4 (thumb's tip), +19.8 (thumb's tip), +38.6 (index knuckle).
- left whole hand, not asked: 92.6, outside by 1.6 | -32.5, -7.8 (thumb's tip), +2.5 (index knuckle).
The left pinch turned to the player's right: +7.9 at 10 degrees, +10.0 at 14, +13.6 at 20, +18.6 at 30.
The right pinch turned to the player's left stays inside the round: 68.2 at 14 degrees, 73.6 at 30.
NOT SUMMED: the way in and the way down (the grasp pose alone); the source's keep-off is 10 mm
(scripted.ts 583), which +5.9 and +3.4 are under.
Side read, same sheet, the hand's balls against the flare's own box (38 x 38 x 200, long side along z at
turn 90): right whole hand, wrist's ball -17.1 and palm's -7.5 open; ring tip -20.4, middle tip -13.1 at the
fist's curls. Limits: fixed curls, not the curls grips.ts stops on the thing; the hand reckons the flare as
a ball of 19 mm (grips.ts 176), as it does the roll.

## THE WAY IN TO THE FLARE AT (240, 160), 09:36 MT. BY FILE AND BY SUM; NO RUN
BY FILE, how the source goes to a thing taken from over (scripted.ts):
- 462-471: two reaches, the first from where the hand is to the point over the thing (twice the half
  height + 40 mm up: 78 mm for the flare), the second straight down with the same turn.
- 193-195: the first reach alone is read ahead against what stands (701-721). Where the solid comes
  nearer than 14 mm the arc is raised by the least of 10, 20, 30, 45, 60, 80 mm that clears (698, 718-719);
  where none clears, the way is kept as drawn (721). The reach down is not read ahead.
- 592-610: the read is ball against a round with a top; a ball's middle inside the outline reads minus
  its radius, not its depth (606-607). My flat numbers for a middle inside the outline are depths.
- 173-178: the first reach draws its ticks (17 to 26 for 305 mm), its lift (20 mm + 0.10 to 0.18 of the
  way's length) and a bow sideways of up to 0.08 of the way's length to either side.
BY SUM, from the rest pose (poses.ts 57-62), open hand, balls as the source's, bottle 280 mm tall:
- the reach down: every ball stays under the bottle's top, so the least is the grasp pose's throughout:
  right whole hand +5.9, left pinch +3.4, right pinch a knuckle inside the outline.
- the first reach, right whole hand, way 305 mm, least against the bottle by the bow drawn:
  bow 0.08 away from the bottle +5.9; none +4.2; 0.04 toward the bottle +1.7; 0.06 +0.2; 0.08 -1.5
  (the little finger's knuckle, 3 to 5 ticks before the reach ends; same at 17 and at 26 ticks).
  No lift mends it: with 80 mm more it reads -1.5 again, the bottle standing over the hand's whole way,
  and the reach's own end is +5.9, under the 14 mm asked. So the read ahead keeps the way as drawn.
- the first reach, left pinch, way 431 mm: +3.4 at its end for every bow and lift; nothing nearer before.
- against a glass at (238, 328), the place the shop states for his dart start: right whole hand 18.4 or
  more, left pinch 57.2 or more.
NOT SUMMED: the solid's lag behind the asked way (4 mm allowed for, scripted.ts 700); a hand that does not
start from rest.
- SET RIGHT of a line number above: the way kept as drawn where no lift clears is scripted.ts 720, not 721.

## THE WAY IN FOR THE QUARTERS AND THE THREE DARTS, FIRST PLACES, 09:38 MT. BY SUM; NO RUN
From the rest pose, open hand, 26 ticks, the bow and the lift at their ends and their middle. Least ball
against the bottle on the first reach (least to most over the draws) | on the reach down:
- quarters (250, 120), left pinch, way 465 mm: +12.8 to +14.8 (thumb's tip) | +14.8.
- quarters, right pinch: the wrist in the outline at the end of both.
- dart at 200, left pinch, way 408 mm: +43.7 | +43.7.   right pinch, 294 mm: +5.0 to +9.5 | +9.5.
- dart at 220, left pinch: +24.7 | +24.7.   right pinch: a knuckle in the outline.
- dart at 240, left pinch: +6.0 | +6.0.   right pinch: a knuckle in the outline.
Controls: the ends agree with the grasp pose's numbers of 9:12 and 9:22 (14.8, 43.7, 24.7, 6.0, 9.5).
The left hand's way in comes from the side away from the bottle, so its least is at or near its end.
Where a first reach ends under 14 mm (the left pinch at the dart at 240 and at the flare; the quarters by the
draw) the read ahead finds no lift that clears and keeps the way as drawn (scripted.ts 718-720).
