# B6281: result (8:46 AM Mountain Time, Dec 11). Misses first.

Prints beside this file: chain_lines.out (2), chain_tip.out, chain_draw.out, chain_back.out (3). Stills: stills/mouth1
at 430d900a. One draw, one process. Nothing placed, named, carried, offered, laid or mended; no bar moved or reworded.

## Misses and slips, by name

1. NOT FORECAST, MEASURED: sal_laughLowerRow is 0 at the still. It is not among the 25 weights that are not 0. I
   forecast 0.8 to 1.0. The shape at 1 beside sal_cigarClench is sal_laughUpperLip.
2. NOT FORECAST, MEASURED: the flat colour shows in 0 px of the still (green px: 0 in the box, 0 in the whole still).
   I forecast 900 to 1,800 px.
3. Bar (Q5) NOT MET, MEASURED: 4 px differ between the plain and the painted still, all outside the mouth's box, at
   x 515 to 527, y 630 to 634 (0 to 4 px under the box's lower edge). They are not green: (201,173,85), (204,173,86),
   (219,180,101), (219,180,102); the plain still reads luminance 140 to 166 there. Why: UNKNOWN.
4. Forecast missed: jawOpen 0.22 (I wrote 0.25 to 0.35).
5. My slip: the paint has no control. I did not show, by a still where the row is known to be seen, that the second
   mesh draws. So "0 px" has two readings that this draw does not part: the row is hidden at this pose, or the paint
   did not draw. UNKNOWN which.
6. My slip: at 8:44 AM I made two tool calls in one step (a look at the crop and a read of address.ts). Both were
   reads; no draw or build ran beside another. The practice is one call at a time.
7. My slip of Reports 370 and 371 and of this morning's forecasts, found now by file: I took the reader's pose
   (sal_laughLowerRow 1.0) for the page's pose. At the tip 0743e0b4 no file under src/ holds the text
   "sal_laughLowerRow" (0 files; 0 blobs unreadable); "sal_laughUpperLip" stands in src/faces/face.ts (1 line, line
   145: Sal's laugh sets it to kJaw at least) and src/faces/live.ts (2 lines). The one test that holds
   "sal_laughLowerRow" is tests/head.sal-b4038-laugh-lower-row.test.ts. STATED by file: the page does not play that
   shape; the lay I made on its 206 rows cannot show in any still of the page as the page stands.
8. Corrected at 8:47 AM: I first wrote here that the print "r1_weights.out" named in WORDS_b6281_2.md was not
   kept. That was wrong and written without looking: the file stands in /dev/shm/mi/b6281/ and is now beside this
   file. My slip is the wrong line, pushed in 8d6dda7c and struck here.

## (2) The lines print: MEASURED (no draw)

N, the skin's triangles taken: 2,190 today, 2,190 the make, at level and at the seat; difference 0. Line 34 of
lowstrip.py is out; lines 54 and 58 to 61 (the half-way point) are the road. New upper columns: level x -30.75,
+33.25, +33.75; seat x +34.25 to +36.25 (5); each shut in today's file and open in the make; 0 lost. The shut
columns' point 0.31 to 0.32 mm higher in the make. Forecast held on each count. It settles the road only.

## (3) The one draw more: MEASURED (8:43:12 to 8:43:36 AM, 24 s; root 777 MB before and after, shared memory 2,605
and 2,603 MB; load 0.08, memory 5,420 MB before)

- Same page, eye, preset and seed as 8:28 AM: preset hand.before-draw by info() and by the world, before and after
  (startTick 4416, tick 4476, seed 1987, mode capture, 0 console notes); tier rough; 1080 x 1080; eye (0, 1.25,
  0.898), aim (0, 1.20, -0.859), 13.313 degrees; laugh tick 60 (world tick 1260), line F1.03.
- The head asked for once and given the make (3,397,200 B, sha256 11352250...89bc7a5b3).
- The plain still: sha256 ddee4741...f1896b8f, the same bytes as the still of 8:28 AM; 0 px differ.
- Sal's head in the page: mesh "head", 1 under the mount, 70 shapes, 6,525 points, 11,709 triangles, attribute
  _part held by the page, MeshStandardMaterial; children cigar, eyeball_L, eyeball_R, mouth.
- Sal's weights at the still, 25 not 0: eyeBlinkLeft 0.0892, eyeLookDownLeft 0.0477, eyeLookInLeft 0.0481,
  eyeBlinkRight 0.0892, eyeLookDownRight 0.0477, eyeLookInRight 0.0974, jawOpen 0.22, mouthSmileLeft 0.78,
  mouthSmileRight 0.78, mouthFrownLeft 0.4, mouthFrownRight 0.4, mouthShrugLower 0.6, mouthLowerDownLeft 0.22,
  mouthLowerDownRight 0.25, mouthUpperUpLeft 0.5, mouthUpperUpRight 0.5, browInnerUp 0.12, browOuterUpLeft 0.52,
  browOuterUpRight 0.11, cheekSquintLeft 0.6, cheekSquintRight 0.6, noseSneerLeft 0.14, noseSneerRight 0.14,
  sal_cigarClench 1, sal_laughUpperLip 1. The same at the painted still. All other shapes 0, sal_laughLowerRow
  among them.
- Against the reader's pose of the record: jawOpen 0.22 against 0.30; mouthUpperUp 0.5 against 0.12; mouthLowerDown
  0.22 and 0.25 against 0.08; sal_laughUpperLip 1 against none; sal_laughLowerRow 0 against 1.0. Smile, frown,
  shrug, brows, cheeks, nose, clench the same.
- The paint: part 2 by the page's own _part, 154 points, 230 triangles; MeshBasicMaterial 0x00ff00, no light, not
  tone mapped; depth offset -1, -1; drawn after the head. Green px in the painted still: 0. Px that differ from the
  plain still: 4, none in the box.
- SEEN in the painted still's crop (box x 330 to 700, y 510 to 630 at 3 times, nearest): the upper row lit in about
  eight pieces; under it dark to the lower lip; no green anywhere; no lit lower tooth.
- The clone after: back at d3a519d4, status "?? pipeline/mouth/proofb29.mjs" as before, its rough head b59581fc and
  film head a461f884 unchanged.

Bars: (Q1) MET. (Q2) MET. (Q3) MET, 0 px. (Q4) MET. (Q5) NOT MET, 4 px outside the box. (Q6) MET, root 777 MB.

UNKNOWN: whether the lower row is drawn at the seat and stands behind the lower lip or the mouth's inside, or the
paint did not draw (slip 5). What would settle it, not run: the same paint in a still where the row is known to
be seen (the level eye of the reader's pose), or the paint with the depth test off.

## (4) On paper, by file, no run

The rule (src/core/address.ts, the tip's text as held in the clone, lines 41 to 68): the same letters in any case
first; else the name with the fewest single letters added, dropped or changed, if that count is no more than the
greater of 2 and half the good name's length rounded down; the earlier in the list on a tie; else the fallback.
The list (src/capture/presets.ts line 138): the game's presets in their order, then phase0.throw, phase0.still.
Reckoned by hand for "night.open" (10 letters):
- night.first: "open" to "first" shares no letter in order, 5 changes; limit 5; taken first at 5.
- night.later: "open" to "later" keeps the e: o to l, p to a, add t, n to r: 4 changes; limit 5; 4 is under 5: taken.
- night.later-after-bust: 12 letters longer; over its limit of 11.
- hand.* (ante, deal, before-draw, draw, after-draw, showdown, pot, whole): "night" to "hand" is 4 at least, and no
  ending is "open"; each is over 4, and a tie at 4 would go to the earlier name.
- review.hand, keys.offer, keys.hand, phase0.throw, phase0.still: over 5 each.
- shop.<thing> and shop.card.<play> (in-hand, held, where-it-lies): at most 6 letters in common in order with
  "night.open", so 4 at least; a tie goes to the earlier name.
- gag.<event>: the events come from src/talk/data (SHOP_EVENTS), not read name by name: UNKNOWN whether one of
  them stands 3 or fewer apart. By the head "gag." I hold it unlikely; it is not reckoned.
So by the rule as I read it the nearest good name is "night.later" (4 letters apart): STATED by file, by hand.
With the name given, src/main.ts line 84 uses the repaired name. So the 16 rows most likely ran the later night
from sitting down, not hand.before-draw and not the default: STATED, not measured.
The logs: none of the four kept logs of those rows holds "preset" or "night" (LIST_b6255.md), so no kept log
holds the console note "VR Poker: preset=night.open is not usable; using ...". UNKNOWN by log. The one read that
would settle it, not run: one page opened with preset=night.open and its console read for that note (or its
info().preset).

## (5) Held as ruled

The two rough rows of tests/head.sal-b4038-laugh-lower-row.test.ts stay NOT MET at 0.207 and 0.226 against 0.25
to 0.40. A second word on the measure, STATED by file (slip 7): the reader's pose sets sal_laughLowerRow to 1.0 and
the page's laugh does not set it.
