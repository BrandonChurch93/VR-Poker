# RESULT_lamp.md: the sum by files on VT95r's darker px (B5778 (2)). Written 3:31 AM MT, Dec 10 (the clock's print)

One tool, lamp.py (pushed at b2fa540c, mended before any run at 1fc36204: two counts printed in place of asserted), ONE run at 3:28 AM MT, exit 0,
the print in lamp.out (8d7b0603). No draw, no build, no fetch, no file changed. VT95r 27ea6640 against the carried rough ad91a0d7, tree b581e6db.

SAID BEFOREHAND (in the tool's head and in WORDS_lamp.md): a line that meets a triangle says "could be its shadow" and no more.

## A. What the tree's files say (MEASURED by reading them by name in the scratch clone)
- src/faces/headcast.ts:59-71 and src/faces/head.ts:167: on the rough tier the shape named `head` and the eyeballs are set `castShadow = false`
  unless the page is asked `headsCast=1`. drawlit94c.sh and proofb29.mjs hold the word headsCast 0 times. The ten triangles are of the shape `head`.
  So by the files the lining is not in the lamp's shadow picture on rough at all. Whether the page did as the files say was not read on a page.
- src/world/lights.ts:908 the lamp casts; :1068 the men's own lights cast on film only; :918 the wide light casts none; the lamp's picture on rough is 1,024 px.
- config/look.json lamp: sourceRadiusM 0.03, shadowBias -0.0002, shadowNormalBias 0.012. MY SLIP: WORDS_lamp.md wrote -0.0004 for the bias; the file reads -0.0002.
- The bulb at rest hangs at (0, 1.61, 0) (layout.ts: pivot's x and z, rimY 1.53 + bulbAboveRim 0.08), 0.896 m from the head's middle. The page's
  state in hand holds no swing, so the frame's own bulb place is UNKNOWN; the sum took the rest place and eight more, 0.10 m and 0.25 m off in x and z.

## B. The sum (MEASURED; 256 cells a px; a count is of cells whose line from the skin to the bulb meets one of the ten triangles)
| px | VT95r | carried rough | triangles met, how far from the skin |
|---|---|---|---|
| darker (754, 380) close | 0 | 106 | 10298, 10299; 0.0 to 0.5 mm |
| darker (754, 381) close | 0 | 182 | 10298, 10299; 0.0 to 0.4 mm |
| darker (754, 382) close | 0 | 167 | 10298, 10299; 0.0 to 0.2 mm |
| darker (753, 384) close | 0 | 0 | none |
| darker (659, 361) seat | 152 | 168 | 10212 on both; 0.0 to 2.4 mm and 0.2 to 2.8 mm |
- All nine bulb places gave the same count on every px: the bound of 0.25 m moved nothing.
- Started 12 mm off the skin along its normal (the tree's shadowNormalBias): 0 on every px, both files.
- Every meeting has the triangle's BACK to the lamp (front to the lamp on 0 of all meetings).
- The 15 lighter px (the streak's): the carried rough meets on 11 px, VT95r on 2 px ((757, 370) 173 against 173; (757, 371) 171 against 238).
- The 20 control px: 3 px meet triangle 10212 on both files alike (230, 256, 256 cells; (758, 365), (759, 366), (759, 367)); 3 px meet none.
  MY SLIP: 14 of the 20 control px hold no front of showing skin by the lay, so the control is of 6 px, not 20.
  (This file's first writing, at 92f09f4a, said 11, 9 and 6 here; lamp.out reads 14, 6 and 3. Set right before the mail.)
- Sums over nine places and both starts: darker close px VT95r 0, carried 4,095; darker seat px 1,368 and 1,512; lighter 3,096 and 13,608; control 6,678 and 6,678.

## The answer to B5778 (3)
A line from a darker px meets one of the ten on VT95r and not on the carried rough: **NO**. On three of the four close px it is the other way
round (the carried rough's lining lies between skin and bulb, within 0.5 mm; VT95r's does not); on the fourth neither meets; from the seat both meet.
So NO probe draw is made. The cause of the darker px stays **UNKNOWN** by name and the item is closed with no draw.
B5778 (3) names two cases (meets on VT95r alone: draw; no line meets: closed). The seat's px meets on BOTH files, which is neither by the letter;
I took no draw as the choice cheapest to undo.

## Seen beside the sum (bytes of the two close stills read by hand in the shell, not by a pushed tool; said so)
The four darker px on VT95r read [188, 144, 126], [187, 144, 126], [204, 152, 132], [182, 140, 121]; the same px on the carried rough read
[203, 164, 146], [202, 163, 146], [202, 164, 146], [199, 160, 142]. The carried rough's streak at its lower end, px (756, 378) and (756, 379),
reads [186, 145, 126] and [187, 145, 127]: within 2 of 255 of two of VT95r's darker px. What that likeness means is UNKNOWN; no read was made on it.
NOT READ: whether the two files differ in any row's NORMAL besides row 6178's place. That would be a read by files and is the lead's to order.

## What stands
VT95r in shared memory, not offered, not carried, not placed, not named. (O2) and (O3) on VT95r NOT MET by name; bar 4 on the carried rough at the
laugh NOT MET by name (16 px close, 3 at the seat). No bar moved. Picture: stills/mouth1/b5771_lamp.png at e97df81d (16 times, NEAREST, no filter).
