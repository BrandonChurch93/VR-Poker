# B6308: the one draw read, misses first (9:26 AM Mountain Time, Dec 11)

Root 767 MB (771 before the draw, 771 after it, 767 after the stills' push); shared memory 2,593 MB. One process, one
draw, 28 s. Words, tools, bars and forecast pushed first (effabffe0). Stills by commit 9b06a671 on stills/mouth1.

## Misses and slips, mine

1. The forecast missed 11 numbers; every miss is on the low side of what the shape does.
   - the plain still against 8:43 AM's: 3,277 px differ, against 50 to 1,500;
   - depth test ON: 3,107 green px against 0 to 500; tallest column 19 px against 0 to 8; 238 columns against 0 to
     220; 3,093 on the 8:43 dark opening against 0 to 500; the green's top less the 8:43 opening's lowest dark px,
     median -14 against -6 to 0;
   - depth test OFF: 6,311 in the box against 800 to 5,000; 3,093 on the 8:43 dark opening against 0 to 700; least
     -18 against -12 to +3; median -13 against -5 to +8; columns at or over the edge 236 against 0 to 200.
   Why, STATED after the read: the record's own note gives the turn's axis, 35 mm behind the row's front on rough,
   and I did not use it. 35 mm at 9 degrees is 5.5 mm, and the lay 0.63 mm: 6.1 mm of the file, about 27 px at 4.39
   px a mm. The row's top rose 27 px at the median (14 under the edge at weight 0, 13 over it at weight 1) and 27 at
   the least (9 under, 18 over). I forecast 9 to 18 px of lift and then a seen band of 0 to 8 px.
   Hit: (S1) to (S3); all the green in the box with the test on; 0 green px on this draw's own dark opening, both
   ways; 17,603 in the whole still with the test off (15,000 to 20,000); the greatest 51 (30 to 56); 28 s.
   None of the four things I named as not forecast came: so no mail at once was owed.
2. The drawer, the reader and the chain were written, and the reader run on old stills, before the words file was
   pushed. No read of the game and no draw before the push.
3. Two reads of mine differ by 3 px: the tool prints 14 green px "lit and outside the opening's span at 8:43 AM";
   a read I added after the draw (p5_r8.out, not in the words) finds 11 such px. Not run down.
4. That added read (the place of those px, and the box of the px that differ in the plain still) was not in the
   words pushed before the draw. It sets no bar.

## (4) The one draw: MEASURED (chain_draw.out; the columns in depthon.columns.txt, depthoff.columns.txt)

The tip 0743e0b4 in the scratch clone, the make 11352250 by route (asked once), preset hand.before-draw, seed 1987,
rough, 1080 x 1080, eye (0, 1.25, 0.898), aim (0, 1.20, -0.859), 13.313 degrees, the laugh at tick 60 (world tick
1260, laugh from 1200), line F1.03. The hold: the head mesh, sal_laughLowerRow (index 69) at 1, 0 other weights
touched. The page's own notes: 0.

- (S1) MET: preset hand.before-draw before and after; the head asked and given the make.
- (S2) MET: 26 weights not 0 after each still: the 25 of 8:43 AM, each at its value of 8:43 AM, and
  sal_laughLowerRow 1; the same at all three.
- (S3) MET: root 771 MB before; the clone's status unchanged after, back at d3a519d4.

| what | depth test ON (what is seen) | depth test OFF (where the row lies) |
|---|---|---|
| green px, whole still | 3,107 | 17,603 |
| green px in the box x 330 to 700, y 510 to 630 | 3,107 | 6,311 |
| the green's box | x 433 to 670, y 597 to 620 | x 406 to 687, y 597 to 681 |
| columns; tallest; median column | 238; 19 px at x 592; 15 px | 282; 75 px at x 502; 64 px |
| green px on this draw's own dark opening (14,436 px) | 0 | 0 |
| green px on the dark opening of 8:43 AM (17,529 px) | 3,093 | 3,093 |
| top less this draw's opening's lowest dark px: least, median, greatest | 1, 1, 1 | 1, 1, 51 |
| top less the 8:43 opening's lowest dark px: least, median, greatest | -18, -14, 1 | -18, -13, 51 |
| columns with the top at or over the 8:43 edge | 236 of 238 | 236 of 282 |
| luminance of the plain still under the green: least, median, greatest | 76, 172, 197 | 63, 142, 197 |

- The plain still against the plain still of 8:43 AM (weight 0): 3,277 px differ, all within x 433 to 670, y 597 to
  630; 3,093 px of the 8:43 dark opening are lit now. This draw's dark opening is 14,436 px against 17,529.
- At 8:43 AM (weight 0): 0 green px with the test on; the top 9, 14, 54 px under the edge with it off.
- Seen in the crops: in the plain still a row of lit teeth stands along the lower lip across the opening, where the
  still of 8:43 AM is dark. With the test on, the green lies on that band and on no other px. With the test off,
  the green runs from that band down over the lower lip and the chin to y 681.
- Of the green with the test on, 11 px (my added read; the tool says 14) lie on px that were lit at 8:43 AM, each 1
  px under the 8:43 opening's lowest dark px, at x 464 to 469 and 490 to 491 (y 619) and x 668 to 670 (y 613).
  Against "more than 30" named before the draw: not come.
- Not measured here: the upper row's px, so no share of the lower row against the upper row is given. The two rough
  rows read the record, not this draw, and are not moved: NOT MET at 0.207 and 0.226 against 0.25 to 0.40.

Stills (stills/mouth1, 9b06a671): b6308_row1_plain.png, b6308_row1_paint_depth_on.png,
b6308_row1_paint_depth_off.png: 1080 x 1080, as drawn, not scaled. b6308_row1_plain.mouth_3x_nearest.png and
b6308_row1_paint_depth_on.mouth_3x_nearest.png: the box at 3 times, nearest.
b6308_row1_paint_depth_off.mouth_chin_2x_nearest.png: x 330 to 700, y 510 to 720 at 2 times, nearest. Beside them
b6308_row1.preset.json, b6308_row1.log.txt and the two column tables.

## (5) By file, no draw: where the record's pose falls

- MEASURED by file: clock tickHz 60, captureFps 30 (config/showcase.json 634, 637); tickOfFrame = frame x tickHz /
  captureFps (src/core/tick.ts 27, 29; the same blob lines at the tip, 745cb159). So frame 124 is tick 248 of the
  take. A kept print of the page says the same: b5006/sal_peak_f124.frames.jsonl, askedFrame 124, frame 124, tick
  248, preset night.first, takeSha256 67d4f57e.
- MEASURED by file at the tip (worldtake.ts, blob 4a3b3f20, lines 38, 156, 321): the take's line is said at the
  preset's start, and the take's tick t is the world's start tick + t. So the record's instant is 248 ticks (4.13 s)
  after F1.03 is said, on F1.03's own sound, on night.first.
- My draws: the drawer's own hand sets the laugh from tick 1200 on a constant sound of 4.0 s (240 ticks) and takes
  the still at tick 60 of it, on hand.before-draw. So the record's instant is 188 ticks later than my draws', and 8
  ticks past the end of the drawer's laugh: it falls on NO tick of the laugh I drew. trials/README.md line 858 said
  so before: "the proof's page cannot draw tick 248 (its row ends at tick 240)".
- STATED from that README (jawat.ts, not run again): on F1.03's own sound the jaw is 0.986 at tick 248 and 0.071 at
  tick 124; the drawer's constant sound holds the jaw at its peak.
- The weights differ as well: the record's pose has jawOpen 0.3, mouthUpperUp 0.12, mouthLowerDown 0.08; the page
  at tick 60 gives 0.22, 0.5 and 0.22 / 0.25.
- UNKNOWN by name: (a) at which tick Sal's laugh begins in the take (his actionSince), so how many ticks into the
  LAUGH tick 248 is; (b) the weights the tip's page gives at the take's frame 124 today; (c) whether night.first is
  usable at the tip. The one read that tells all three: the tip's page run with makeTake({ preset: night.first,
  line: F1.03 }), loadTake, frame(124), printing the preset given, Sal's action and actionSince, the tick and the
  head's weights. It is a run of the page; with a still it is a draw. Not made: none is opened.

## (6) The red row, in words only (no file written)

"From the seat, Sal's lower row is seen in his laugh." The row draws the committed page with a committed head,
tier rough, preset hand.before-draw, seed 1987, 1080 x 1080, the seat's eye (0, 1.25, 0.898), aim (0, 1.20,
-0.859), 13.313 degrees, at a named instant of the laugh on F1.03. It holds no weight: it reads the page's own.
It takes two stills, plain and the lower row (_part 2) in the flat paint with the depth test on, offset -1, -1.
It counts, in the box x 330 to 700, y 510 to 630: the green px, the columns with green, the tallest column; and as
guards the green px outside the box and the green px on px of the lip's skin. It prints sal_laughLowerRow as the
page gives it.
- Red today, MEASURED: the page gives the weight 0 and the count is 0 px (8:43 AM). With the weight held at 1 by
  hand: 3,107 px, 238 columns, tallest 19 px.
- The floor in px, columns or tallest column is the lead's to set. Any number written now is written after today's
  read (B5098): I write none.
- Open, the lead's to rule: the instant (tick 60 of the drawer's laugh is not the record's instant, see (5)); which
  head (the make is scratch); and the row's kind, since it needs a draw: a bench row, or a row over a record kept
  from a draw, as the b4038 row is.

## (7) Found, not mended, by name

- No committed page plays sal_laughLowerRow.
- The 4 px at the top edge of the green of 8:43 AM.
- The row's tips near the lower lip's outer skin; at weight 1 the 11 (or 14) px named above, 1 px under the 8:43
  edge.
- 169 px (test on) and 182 px (test off) differ between the plain and the painted still and are not green: not
  placed.
- UNKNOWN by name: the smile's teeth band on the make; the one px 42 px from any green in (a) of B6294; the 6
  versions of face.ts and live.ts not held; the blame at the tip.

## (8) B6294 against my reports

The numbers B6308 says again (1,117; 17,578 and 59; 9, 14, 54 in 281 columns; night.later and the 16 rows; 0
commits, 0 files, 6 versions; 3,665; 42 px; 0.207 and 0.226) are each in my kept files as written: MEASURED by
search (p5_r9.out). Of B6294's own text I found no number, name or count that differs when I answered it; I have
not read it again word for word now: STATED. So: none does, by my reading.

## Held

The clone to the tip before and back after (chain_tip.out, chain_back.out). The make stays scratch. No bar, pin or
limit moved; nothing placed, named, carried, offered, laid or mended; no line of src changed on any branch; no
sheet; no word to a reader, to the faces' owner or to another builder. My question to the faces' owner is not sent.
