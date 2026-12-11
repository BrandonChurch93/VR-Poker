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
