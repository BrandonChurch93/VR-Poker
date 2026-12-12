# WORDS_C5_b6984.md: read C5, its words, forecast and bound, before its tools

Written 7:02 AM MT, Dec 12. Root 1,974 MB free. B6984 (1), sent again 6:54 AM; B7002 (2): it stands once root reads 1,640 MB
or more, which it does. ONE page start. Nothing placed, offered or laid. No src line, head, page or check file changed.

## The way

The drawer is cdraw_b6956.mjs, its lines as they stood, written by a maker (mk_edraw_b6984.py), with one block more in the
depth read's hook, after the halving has ended, at the head's draw of frame 20, c1. The depth mask stays false; the block
draws into the reader's own colour buffer alone, as the halving does. No still more: 7 stills, as in b6956. (My paper of
6:07 AM said "one still more"; the block fits in the depth read's own still, so none is added.)

The block, at window px (472, 544) and the eight about it:
- (a) a rect over the whole px at depth 0.9562 with the test LESS: how many of the 4 samples show. The same with no depth
  test: the cover.
- (b) the same over the left, right, lower and upper half and over the four quarters of the px (window terms, y up).
- (c) beside my paper of 6:07 AM, written here before the read: for each sample the halving read, each quarter at the
  halving's lo and at its hi. The quarter whose count falls by one between lo and hi holds that depth. This sets each
  stored depth in a quarter by cover alone, apart from the table of places.
- (d) the depth buffer copied to a one-sample depth texture of the reader's own (blitFramebuffer, DEPTH, NEAREST, a box of
  5 by 5 px), and that texture read through a float buffer of the reader's own. Which sample such a copy takes is the GL's
  choice. If the copy gives a GL error it is marked NOT READ and the rest stands.

Then by file (a reader, pushed before it runs): the counts set beside the halving's numbers of this start.

## Forecast

| row | forecast |
|---|---|
| (P1) | exit 0; 262 s, bound 328 s; 7 stills, each with the plain's bytes; the GL's state put back; GL errors 0; root the same before and after |
| (P2) | whole px at 0.9562: 3 of 4 at (472, 544); 4 of 4 at each of the eight; cover 4 of 4 at all nine |
| (P3) | at (472, 544): left 2, right 1, lower 2, upper 1; quarters: lower left 1, lower right 1, upper left 1, upper right 0. The dark sample lies in the upper right quarter, window terms, as the table has sample 4 (x 0.625, y up 0.875) |
| (P4), beside | the quarter that falls by one between lo and hi is the quarter of the table's place for that sample: 36 of 36 |
| (P5) | the copy comes with no GL error; at each of the nine px its value is one of that px's four halving values, within 2 steps of a 24-bit depth. Which of the four: not forecast |
| (P6) | the halving of this start gives b6956's numbers again: 72 of 72 the same hi |

## What the counts would say

- (P2) 4 of 4 at the px: the halving's own number at that sample is at fault (the first cause).
- (P2) 3 of 4 and (P3) upper right: a second way gives the halving's number, and the dark sample lies where the table
  has sample 4, not at the mirrored x (that would be the upper left quarter). STATED: both ways rest on the depth test of
  a rect of the reader's own; (d) alone does not.
- (P4) 36 of 36: the depth read's order of samples is borne out; the mirror's fault is then not in it. Whether it lies in
  how the GL lays a depth at a sample or in the readers' use would stay NOT READ.
- I forecast this read names NO cause of the 21.03 mm.

Bound: 328 s by the wall, from outside. No start under 1,640 MB on root; stop at 1,600 MB.
