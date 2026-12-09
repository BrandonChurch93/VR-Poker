# B5288 (3): bars for ONE trial on the rough file alone (VT92r). Written before any build, by a words-only commit

Written 1:18 PM MT, Dec 9, 2026 (clock read). No file of the trial, no fit of it, no draw and no read of it exists when this is pushed.

THE RULING (the lead's B5288, his words). "(1) The bar: I rule W1, against the placed pair, as the carry bar: at the page's lit still from seat1 at 1280 x
720, both tiers, at the laugh's peak and at the widest speech, the opening's share of px under luma 35 and its share under 70 no greater than the placed
pair's same still, and its middle luma no lower; read A3g, drawn one-sided as the page draws. It was worded after the print, so it binds from a fresh
draw. ... (3) Next, reads only ... then bars as words for ONE trial on the rough file alone, pushed before any build."

THE READ (`README.md`, MEASURED): every px under 35 of the rough fitted opening is the lining's (157 of 157; 388 of 388); the shadow maps put none of
them there; it is the lining's paint (unlit middle luma 55.5 and 54.2 at those px) of which the lights leave 0.47 and 0.51.

THE ONE CHANGE (VT92r). VT90L's recipe (`pipeline/mouth/trials/vince.VT90L.json`) with ONE number changed for the rough tier alone: `hollowShade`'s
`top` 1.0 -> 2.5 (written as a `rough` entry of that key: top 2.5, bottom 3.6, fromMm -146.0, toMm -100.0; the film's entry as it is). Fitted by the
same command, tool and head pair as VT90L's rough (`fitvin5.sh`, /tmp/vtool, the pair of 5c7a3ad2), rough alone, into /dev/shm. Nothing else: no
geometry, no other colour, no material, no head file, no film file. Nothing is laid and nothing is named.

SAID BEFORE THE BUILD, plainly:
- Why 2.5: the sum on the stills (`lift_sum.out`) meets W1 at times 2.0 with a thin margin at the laugh (middle luma 43.8 against 41.4), and it leaves
  out hollowSides' cap, which holds the corners' points down; top 2.5 gives the darker half of the hollow's points 2.28 (`topfactor.out`). STATED, not
  measured. If the lead wants 2.0 in its place it is his to say before the fit; I run ONE.
- The share under 70 at the widest speech is the thinnest: the fitted rough reads 0.7307 against the placed 0.7306 now (red by B4802) and the sum
  gives 0.7082 at 2.5 (0.7244 at 2.0). A draw may land either side; it is read by the exact number. (Line added 1:21 PM, before any build.)
- `hollowShade` was laid to draw the shade under the upper teeth in colour (B2296 (4)); top 2.5 against bottom 3.6 takes most of that shade away on
  the rough. A reader may then name the hollow flat, pale or red where earlier readers named it black. That is not a bar a number can hold; it is
  named here so that it is not a surprise (B1489: the readers decide).
- The film file is not made again; the rough and the film linings would then differ in paint.
- The rough file stands on the pair of 5c7a3ad2, as VT90L's rough does.

THE BARS (each MET or NOT MET with its exact number; none is moved, none is added after the build; 0.0501 against 0.05 is red):

- (c0) the control: the same command with VT90L's recipe unchanged gives ad91a0d7e99d875f… byte for byte. If it does not, the trial is not read.
- (g1) against ad91a0d7…: the made file differs in COLOR_0 on the hollow's own rows alone (the 43; not the lip loop's copies). POSITION, NORMAL, every
  shape's deltas, _PART, the uv, the triangles, the pictures, the nodes: byte for byte. Rows whose COLOR_0 differs outside the hollow's own: 0. Rows
  of the hollow at 1.0 in a channel: no more than on ad91a0d7…, both printed.
- (g2) triangles of the piece 848 (the cap 900); no new draw on the head; the file 10,000,000 B or under, its size printed beside 3,142,148 B.
- (W1), fresh draw, rough, the laugh's peak (C6.21, tick 60) and the widest speech (viseme_aa 1, jawOpen 0.749), seat1's camera at 1280 x 720, the made
  file and the placed rough file (cf2fda54…) drawn in the same run, READ A3g with one-sided masks made from each file: at each pose the made file's
  share of px under 35 no greater than the placed file's, its share under 70 no greater, its middle luma no lower. Six numbers a pose, by 4 decimals.
  F2's copy's numbers (0.38 under 70, 0.28 under 35, middle 107.4; between its two rows only, by the picture alone) are printed beside as the
  distance to the copy, the unlike reads named.
- (W1c) ad91a0d7… drawn again in the same run reads as on Report 251's print (157, 189, 29.5; 388, 586, 35.9). If it does not, said, and (W1) is read
  against the same run's numbers only.
- (h1) the lining does not pass the tongue: at each pose the lining's lit middle luma under the tongue's of the same still (now 27.2 under 88.8; 30.5
  under 102.9).
- (h2) outside the hollow: in the same four stills, px that are under half lining by the mask and differ from ad91a0d7…'s same still by more than 2
  levels in any channel: printed by part; on px with no share of the lining at all: 0.
- (h3) the corners at the laugh: px of the lining with red over 50 in x 604..612 and x 650..658 (the opening's two ends in this still): no more than
  on ad91a0d7…'s same still, both printed. (B3080's bar stood on other stills and boxes; this is its like at this camera, named so.)
- (a) the rough rows of tests/faces.head.vince.test.ts as d3a519d4 holds it, in the scratch clone with the made rough file in the head file's place:
  no row green with ad91a0d7… in that place is red with the made file; every row printed; none skipped or changed.

THE DRAWS: one at a time into /dev/shm; 900 MB or more free in /dev/shm and 250 MB or more on root before each, or it stops; root is not written to.
If the browser is lost I stop and mail.

THEN: nothing is laid and nothing is named. The numbers go to the lead. W1 on the film binds from a fresh draw too and is not part of this trial.
