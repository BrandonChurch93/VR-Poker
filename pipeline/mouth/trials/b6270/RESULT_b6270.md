# B6270: the read of the upper row's count, and the one draw of the make

Written 8:30 AM Mountain Time, Dec 11. Words first: WORDS_b6270.md (fe86da07, 8:23 AM); READ_b6270_1.md, WORDS_b6270_2.md,
the drawer and the chain (6a69844d, 8:27 AM), pushed before the draw. One call at a time: tip 8:27:58 AM, the ONE draw
8:28:05 to 8:28:28 AM (22 s, one process), back 8:28:39 AM. Prints beside this file: chain_tip.out, chain_draw.out,
chain_back.out, draw.preset.json. The still: stills/mouth1 at 98f9e521 (four files named b6270_...).
Root 779 MB before the draw and after it; 777 MB after the still's commit. Shared memory 2,602 to 2,606 MB.

## Misses first

1. What I forecast to see is NOT seen. I wrote: "under it a band of lower teeth over the lower lip, in four to five
   lit pieces, about 13 px at its tallest". SEEN in the still: the upper row lit, about eight pieces; under it the
   opening is dark down to the lower lip; no lit lower tooth. MEASURED on the still, 14 columns (x 360 to 620, every
   20 px), every 5th row from the upper row's lower edge to the lip's edge: luminance 0 to 12 of 255, a smooth rise
   from 0 to 12 toward the lip; the lip itself reads 126 to 179. So the reader's lower strip (2.81 mm at the seat,
   0.266) is not a lit thing in this still. Whether the lower row is drawn there and stands dark, or is not drawn
   there, is UNKNOWN from one lit still. The one print that would settle it: a parts still of the same page and eye
   (the row painted flat), or the page's own weights of Sal's head at the still. Not drawn: one draw is ruled.
2. I did not make the drawer print Sal's shape weights at the still. So that the page held sal_laughLowerRow at 1
   and jawOpen at 0.30, the reader's pose, is UNKNOWN for this still. A lack in my tool.
3. Report 370, item 6, and LIST_b6255.md, limit 3, were wrong in the road: the page's start repairs an unknown
   preset name to the nearest good name (src/core/address.ts 53 to 62, 92 to 97), not to the default by
   worldtake.ts 90. On which preset the 16 rows' pages opened is UNKNOWN by text as well as by log.
4. The draw's time forecast (60 to 150 s) missed: 22 s.
5. One command of mine before the tip stage removed a file name that did not exist (rm -f of
   /dev/shm/mi/b6232/faces.sal-smile-teeth-band.keep). It changed nothing; it was not in my words.
6. (1) is answered by text as far as "the cause is in the reader, by two roads"; which road: UNKNOWN (READ_b6270_1.md).
7. No still of today's rough from this eye stands beside it; I can say no change by px.

## (1) The upper row's count: READ_b6270_1.md

The reader finds the lips' opening with the help of the lower row. lowstrip.py 54 and 58 to 61: the gap of skin is
the one that holds the point half way between the lower tops and the upper tips; the make lifts that point 0.31 mm,
so a column at the corners can open or take a higher rim. lowstrip.py 34: the skin taken is the skin before the
lower row's backmost point at the pose, which the make sets 0.049 mm back. Which of the two: UNKNOWN; the print
that would settle it is lowstrip.py's --lines file for both files with its count of skin triangles. Not run.

## (2) The draw

The make was handed to the page by the drawer's route; no file of the clone was changed.

The page's own preset, read from the page before the draw laid its hand on the world (draw.preset.json):
- address: ?mode=capture&tier=rough&w=1080&h=1080&preset=hand.before-draw&seed=1987
- info(): preset hand.before-draw; seed 1987; mode capture; page game-stand-ins; tier rough, the scene's tier
  rough, assets rough; game startTick 4416, tick 4476, autoplay false, over false, standInSystems ["moves"];
  take null; format 1080 x 1080; captions true.
- the world: preset hand.before-draw; seed 1987; mode capture; tick 4476 (the preset's start, 4416, and the
  drawer's 60 steps).
- the world's game: started true, happeningsBefore 35, waitingSince 4415, stepNumber 10, over false.
- the talk: 23 lines said, none being said. The things: 137 in the list.
- the men: Sal idle since 4408, looking at Donnie, cards held, his last line A2.01 (3798 to 3940); Vince idle since
  4396, looking at Donnie; Donnie idle since 4392, looking at his cards.
- the page's console warnings and errors: 0. No note of a repaired preset.
- by file, not from the page: presets.ts 85, "The betting before the draw, as it opens", seconds 12, reached when
  the betting round before the draw starts, autoplay false.
What the draw set itself, not from the preset: the world's tick to 1260; Sal's line F1.03 and action laugh from
tick 1200; his look to the eye; the camera; the head file on rough; the answer to voice/*.json.
What the still holds from the preset, STATED: the room and its light, the table and its things, the other men, and
Sal's body as the world held it (cards held).

| bar | MEASURED | |
|---|---|---|
| (P1) the page's preset is the one asked | info() and the world both say hand.before-draw, before and after the still | MET |
| (P2) the page asked for the rough head and got the make | 1 ask, /assets/men/sal-head.rough.glb; given 3,397,200 B, sha256 11352250...89bc7a5b3 | MET |
| (P3) one PNG of 1080 x 1080 under 10 MB | 1080 x 1080, 1,361,640 B, sha256 ddee4741...f1896b8f | MET |
| (P4) after the still | 60 ticks into the laugh, action laugh, line F1.03, preset hand.before-draw | MET |
| (P5) the clone unchanged | status as before; its rough head b59581fc; back at d3a519d4 | MET |
| (P6) root 500 MB or more | 779 MB before, 779 MB after | MET |

Also MEASURED: the page asked for voice/*.json 38 times and each got the drawer's answer. Forecast of the world's
tick (1,900 to 4,500) held at 4,476, near its end.

The still (stills/mouth1, 98f9e521):
- b6270_sal_rough_seat6_laugh_make.png: 1080 x 1080, as drawn, not scaled. Eye (0, 1.25, 0.898), aim
  (0, 1.20, -0.859), 13.313 degrees, tier rough, seed 1987.
- b6270_sal_rough_seat6_laugh_make.mouth_3x_nearest.png: the box x 330 to 700, y 510 to 630 of it, at 3 times,
  nearest.
- its .preset.json and .log.txt.
SEEN: Sal's face from the front, the cigar at his left corner; the upper row lit in about eight pieces; the
opening under it dark red to black down to the lower lip; no lit lower teeth; no tooth through a lip.

## What stands

The two rough rows stay my NOT MET by name on the joined line (0.207, 0.226 against 0.25 to 0.40). The make is in
shared memory alone, on no commit, named to no one. No sheet, no word to a reader, nothing laid.
