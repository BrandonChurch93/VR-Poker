# RESULT_b6978.md: B6978 (2) to (5)

Written 6:07 AM MT, Dec 12, by file, with no start. Root 1,976 MB free. No cause is named. Nothing mended, placed, offered or
laid. No src line, head, page or check file changed. Nothing is called MET.

## (2) C4: every face whose plane holds 1.108955 m at the mirrored place (MEASURED; out/fread.out, sha 23016b39a2d70637, exit 0, 2.9 s, at 09a681127)

| row | forecast | came | |
|---|---|---|---|
| (F1) | exit 0, under 60 s, no page, root the same before and after | exit 0, 2.9 s; the same | HELD |
| (F2) | faces covering the place that hold the stored depth within 1 mm: 0; nearest drawn 1545 at 1.129981 m | 0 of 6 covering; 1545, 1.129981 m, +21.03 mm | HELD |
| (F3) | faces within 8 px whose plane holds it within 1 mm: 1 or more; with the outline within 1 px: 0 | 1 of 297: face 8617 (skin, facing), plane -0.50 mm, its outline 6.720 px off; within 1, 2 and 4 px: 0 | HELD |
| (F4) | the px's 256 places: 0 within 1 mm; all with a face; 1.126 to 1.134 m | 0; 256; 1.128146 to 1.131298 m; the nearest to the stored 19.19 mm off | HELD |
| (F5), beside | the head itself comes as near as the stored depth 4 to 12 px from the place | 9.737 px off, at (479.625, 528.625), skin face 2558 | HELD |

- The six faces covering the mirrored place (472.375, 535.125), nearest first: 1545 skin facing 1.129981 m; 9535 lining turned
  away 1.138142; 9586 lining facing 1.149952; 9646 lining turned away 1.167516; 9689 lining facing 1.183458; 7027 hair turned
  away 1.316438. All lie behind the stored depth, the nearest by 21.03 mm.
- Face 8617's own corners run 1.122591 to 1.137337 m: the stored depth is not within them. Its plane holds that depth only
  when carried 6.7 px past its outline.
- The same search at the place as the readers have had it, (472.625, 535.125): the same one face, 8617, 6.727 px off.
- As forecast, C4 names NO face. Cause 2 of STANDS_b6973.md (a face the GPU fills at that sample that the lay's cover lacks) is
  not borne out by any face of the lay within 8 px. STATED limit: the fill rule on a shared side is not modelled; no side of
  a face that holds that depth lies near enough for it to matter.

## (3) Earlier prints of mine that read the places unmirrored, and which numbers would change (struck: none)

1. b6889 out/dread.out: (Q7) 1 of 4 within 1 mm would be 3 of 4; (Q8) 16 of 32, greatest 2.20 mm, would be 32 of 32, greatest 0.54 mm; its lines 58 to 67 (the faces at each sample, the planes 2.244 and 1.765 px off) are NOT SUMMED again.
2. b6907 out/wread.out: the lay's skin at the four places and "other meshes cover 0 of the four samples" were at the unmirrored places; NOT SUMMED again.
3. b6921 out/sread.out: the ladder's six lines and (S5) +20.30 mm would be +21.03 mm (still FELL); (S6) 1 of 4 would be 3 of 4 (still FELL); its 8 neighbours' counts would change.
4. b6956 out/cread.out: (K8) +0.51, -2.17, +2.00, +20.30 mm would be -0.02, -0.23, -0.15, +21.03 mm, face 1545 at sample 4 as before; the nine px 17 of 36 within 1 mm would be 35 of 36. b6936's and b6956's papers quote the 20.30 mm.
5. b6973 out/mread.out (M2), (M3), (M4) and b6978's "place as the readers have had it" lines are at the unmirrored places by their own rule; they stand as read.
6. Not touched: every stored depth, which draw (b6907 vread), b6921 (S1) to (S4), b6931, b6936's rows, b6956 (K1) to (K7) and (K9), C3. b6832 and b6873 used places MADE, not the page's table (STATED, by a search of the readers for the table's numbers).

## (4) C6, frame 20's fragment text: it needs a start. Its way and forecast; NOT STARTED

On file, by hand sums that started nothing:
- frame 20's fragment text is on no file. The with still's hook writes out the vertex text only.
- the head's vertex text of b6697 (frame 46, an older run) and frame 20's (b6921, b6936, b6956): the same bytes, 20,788, sha
  begins 7b7c68caffd05141 in all four.
- b6697's fragment text (b6697/out/headFragment.glsl, 85,820 bytes, sha begins 6ffe29c5c0381acb): gl_FragDepth is written on one
  line, inside `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )`; that name is defined on 0 lines. STATED: the same vertex text
  does not show the same fragment text.

The way: one page start. A drawer made from cdraw_b6956.mjs by a maker; in the with still's hook, beside the vertex text, the
head program's fragment text is read with getShaderSource and written to f20_c1_seat.with.draw0.frag.glsl; nothing drawn,
no state set, no still more. Then by file: vtext_b6931.py's own working out of the `#if` lines, on the fragment text.

Forecast: exit 0, 258 s, bound 322 s; 7 stills, each the plain's bytes; the fragment text's sha begins 6ffe29c5c0381acb
(b6697's); lines kept that write gl_FragDepth: 0. Root 1,976 MB before and after. What it would show if it is the cause: a
kept line that writes gl_FragDepth. STATED: with one written depth a px, the four samples would hold one depth; samples 1 to 3
do not hold sample 4's. I forecast this read names NO cause.

## (5) C5 on paper: the stored depth at that px read a second way. Its way; NOT STARTED, no start without the lead's word

How the depth read reads now (STATED, from ddraw_b6889.mjs as pushed, lines 266 to 296): the sample places come from a table
made by cover alone; then for each sample a rect 1/8 px wide about its place is drawn at a depth z with the test LESS and the
depth mask off, and the span 0 to 1 is halved until two neighbouring 32-bit numbers. By a hand look at b6956's print: sample 4
of that px ended at lo 0.95570886, hi 0.95570892, 25 steps, as the others did. So the halving ran to its end there.

The second way, by counts and not by halving, in the same hook at the head's draw, depth mask off, the page's own buffer:
- a rect over the WHOLE px at one depth, 0.9562 (between sample 4's 0.95570892 and the least of the other 35, 0.95634741), test
  LESS: the count of samples it shows, for each of the nine px. If sample 4 of the px holds what the halving says: 3 of 4 at
  (472, 544 window) and 4 of 4 at the eight px about it.
- the same over the left half, the right half, the upper half and the lower half of that px: which halves hold the one
  sample that stays dark. That names the dark sample's place by cover, apart from the table.
- one value a px by a third road: the depth buffer copied to a one-sample depth texture (blitFramebuffer, DEPTH, NEAREST) and
  that texture read through a float buffer. STATED: which sample such a copy takes is the GL's own choice.

Forecast, if it is started: 3 of 4 at the px, 4 of 4 at the eight; the dark sample in the right half and the upper half in
window terms (x 0.625, y up 0.875, as the table has sample 4); the copied value at each px is one of that px's four halving
values. About 262 s, bound 328 s, one still more. If the whole-px count gives 4 of 4 at the px, the depth read's own number
at that sample is at fault. Where the mirror's fault lies (the page's table, the depth read's order of samples, the readers'
use): NOT READ, and the half rects speak to it only at this one sample.

## What stands after B6978

The 21.03 mm at sample 4 of px (472, 535) (20.30 mm at the unmirrored place): cause UNKNOWN. Of STANDS_b6973.md's five: 2 is
not borne out by C4; 1 (the depth read's own number), 3 (the fragment text), 4 (gl_VertexID) and 5 (that sample 4 follows
the mirror) are NOT READ. (D6) in c2, c3, c4 and (D7) in c1 to c4 NOT MET. Frame 46's four px by sample NOT DONE.
