# RESULT b7325: film's own part mask and where the 571 dark px lie (B7325 (2), (3))

Clock as read: 6:54 PM MT, Dec 12. The pair's tip 0743e0b4. All facts MEASURED by the pushed tools unless labelled.
Prints: `out/mk_1.out`, `out/stage_{check,tip,draw,back}.out`, `out/log_film.txt`, `out/print_film.json`,
`out/read_1.out` (the first reader; its rule fell), `out/look_1.out`, `out/read2_1.out` (the second reader).
B7325 (1) is taken: the trial of the lining's colour on film is CLOSED, NOT MET. Nothing is chosen from this start (4).

## Misses first

- **The first reader's rule fell (my fault).** It asked for the flat colours as given, within 70. The film still does not
  hold them as given: seen (to the nearest 8) are 248, 8, 16 for 255, 0, 0; 152, 216, 80 for 0, 255, 0; 240, 216, 96 for
  255, 255, 0; 160, 216, 216 for 0, 255, 255; 248, 32, 216 for 255, 0, 255; 232, 216, 216 for white; 248, 144, 32 for
  255, 128, 0. So it sorted 0 px to upper teeth, gums and lining, and **(P2), (P3), (P4), (P5) FELL** by the rule, not
  as counts of the parts. I name no cause for the change of colour.
- A look by file (look_b7325.py) and a SECOND reader followed, each with words pushed first, on the same two stills; no
  still drawn, no second start. The second rule (the seen colours, within 45) was set AFTER a look at the same still: said
  as such. Which part a seen colour is, I took from its hue beside the given colour's: STATED by me, not checked by a
  still of one part alone. Lower teeth: no seen colour; never matched (rough's mask holds 0 px of it too).
- **(Q2) FELL.** Of the 571: forecast gums 180 to 260, skin 110 to 230, hair 0. Came gums 342, skin 0, hair 1.
  (Lining 106, tongue 6, upper teeth 0, brow 0, unsorted 38, not changed 78 are inside.)
- **(Q3) FELL.** Of the 227 on no part of rough's mask I forecast skin 100 or more. Came skin 0: gums 118, tongue 2,
  unsorted 32, not changed 75.

## Held

- (P0) the control: cf80c7d9a17622e5; 123 under Lum 12, 571 under Lum 32, with eight hidden pieces where five stood.
- (P1) the page: exit 0, **220 s** (forecast 209, 195 to 240; under the lead's 264; bound 330 s not reached); the frame at
  113 s; the control 51.6 s; the painted still 54.1 s; pieces 8, shown 8; hidden and colours back true.
  Triangles painted: skin 27,395; upper teeth 2,462; lower teeth 2,462; tongue 333; gums 1,995; lining 4,016; hair 10,779; brow 273.
- (Q1) unsorted in the box 116 of 2,075 (150 or fewer). (Q4) of the 109 px the colour moves, lining 106 (95 or more).
- (Q5) of the 123 under Lum 12: lining 98 (90 to 115), gums 24 (5 to 30).

## Where the dark px lie, by FILM's own mask (lead's (3); the second reader)

The box x 497 to 579, y 529 to 553, 2,075 px; film, c1, frame 46; the control cf80c7d9a17622e5; the painted still e2b9494865c4ef39.
The mask in the box: skin 848; upper teeth 411; lower teeth 0; tongue 12; gums 401; lining 129; hair 2; brow 27;
unsorted 116; not changed 129 (px with the control's own bytes: on no flat piece).

| the control's box px | all | lining | gums | tongue | upper teeth | lower teeth | skin | hair | brow | unsorted | not changed (on none) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| under Lum 32 | **571** | **106** | **342** | 6 | 0 | 0 | 0 | 1 | 0 | 38 | **78** |
| share of the 571 | | 0.186 | 0.599 | 0.011 | | | | 0.002 | | 0.067 | 0.137 |
| under Lum 12 | 123 | 98 | 24 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| under luma 32 | 506 | 106 | 307 | 1 | 0 | 0 | 0 | 1 | 0 | 32 | 59 |
| under luma 12 | 102 | 98 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

- The 38 unsorted under Lum 32, by the nearest seen colour with no limit: brow's colour 22, gums 7, skin 5, hair 3, tongue 1.
- The 78 on no flat piece stand at x 520 to 556, y 545 to 553; the control's mean colour there 66.0, 15.6, 10.8. What they
  are is NOT READ: triangles of mixed parts (885 on film) are in no piece, and so is all that is not the head.
- The 227 px that lay on no part of ROUGH's mask (b7311): by film's mask gums 118, tongue 2, unsorted 32, on none 75, skin 0.
- Rough's mask beside film's in the box (rough's px: film's same part): upper teeth 490: 384; gums 308: 248; lining 155: 122;
  tongue 19: 10. So b7311's way (a) was near, as said there, and it undercounted film's gums: 226 then, 342 by film's mask.
- Film's lining holds 129 px of the box; 106 of them are under Lum 32 at the control; all 129 are moved by the colour.
  b7311's way (b) floor of 109: film's mask calls 106 of them lining, 2 gums, 1 hair.

In numbers, as (3) asks: of the 571 px under Lum 32 at the control, **gums 342, lining 106, tongue 6, hair 1, upper teeth 0,
lower teeth 0, skin 0, brow 0; unsorted 38; on none 78**. Under Lum 12 the 123 are lining 98 and gums 24 (and hair 1).

## Kept

Nothing chosen, nothing placed, no point colour touched; the flat pieces were hidden and their colours put back (checked);
no file of the tree changed (root tree clean after; the clone back at d3a519d4). The two stills stay under
/dev/shm/mi/b7325/draw, unpushed. Root 1,961 to 1,962 MB; /dev/shm 1,768 MB after; memory 4,599 MB after. Key unopened;
sheet 20 to no reader.

## Own faults (said, not mended but where named)

- The first reader's rule, set on colours I had not seen on film; (P2) to (P5) fell by it. Its print stands as it came.
- The second rule was set after a look at the same still; the part names of the seen colours are STATED by hue.
- (Q2), (Q3) fell: I had forecast the dark px of no rough part to be skin; by film's mask they are gums and px on no piece.
- 27 px of the box sort to the brow's seen colour and 2 to hair's; why is NOT READ.
- The drawer's end line still prints "the lift's drawer ... cells 0" (carried).
- b7311's paper now names the mislabelled commit 3d2da7024 in one line, as B7325 (5) asks (cfa6452fe).

## Guard (where B7325 differs from my paper; my paper stands)

- "Your own two faults": Report 489 said four; all four stand as said. No hash or count in B7325 differs from my paper.

## Standing

(D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. The trial of the lining's colour on film: CLOSED, NOT MET
(B7325 (1)). FOUND, NOT MENDED: faces 8765, 8772, 11358, 9457; part 5's point colour on Vince at C6.21 (LEAVE; the lift
not placed; no colour chosen); the test's 2 red rows of 7; the sheet tool's lot (four free draws). N2, N3, C6 CLOSED
unread, not met. Lower set parked; proposals 2, 3, 4 not taken. Sheet 20 goes to no reader; its key unopened.
Nothing called MET on scratch. Nothing named, placed, offered or laid.
