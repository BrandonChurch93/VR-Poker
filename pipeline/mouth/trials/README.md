# Trials of the mouth's piece (branch agent/mouth-inside-trials)

Tools of the trials, as they ran on the first mouth's builder's machine. Their paths are that machine's
(`/home/user/workspace/VR-Poker` the clone, `/tmp/wt26` a tree of merge 31 b09bcdfe, `/tmp/sal9b` Sal's pair of
9b9243fd7, `/tmp/sal33/<name>` a fitted trial, `/tmp/mouth-proof/sal33/tongue/<name>` its stills). No head file is
committed on this branch: a trial is a fit on a copy.

- `fitsal9.sh <outdir> <fit json> <tiers>`: Sal's pair of 9b9243fd7 fitted with a trial fit.
- `ttrial.sh <name> <tier> <faces>`: plain stills and part-mask stills, front (13.3 degrees upright) and seat (26.3).
- `maskhead.py`, `builtmouth.py`, `trow.py`: the part mask and the row (the tongue's share of the opening and its lum).
- `tstep.py`: how far the tongue's own points stand from the pair as it stands, at a face, in mm.
- `tsheet.py`: the by-lot sheet of B2008 (3) and its key.
- `guard.sh`: waits for a 1-minute load under 4 and 1,500 MB free before a step (B2057 (4)).
- `vprobe.sh`: Vince's green probe stills.

Sal's tongue trials (fits in `pipeline/mouth/fit/trials/`): `sal.T1.json` (tongueStepIn on mouthSmileLeft and Right),
`sal.T2.json` (tongueShade), `sal.T3.json` (both).

Vince's ring 2 (pair a291090d, trial copies; B2057 (3)):
- `fit/trials/vince.WA.json`: fit H plus `wallsIn` on ring 2, turn 0.5 to 0.571, 4 mm, with `"shape": "viseme_aa"`: the
  move is added to that one shape's step and not made at rest (new key of fit_mouth.py; a fit without it is the same
  bytes: H's rough file a6f76cbc... MEASURED before and after, Dec 6 2026).
- `fitvin2.sh`, `vring3.sh <name> '<wallsIn json>'`: the fit and its nine probe stills (laugh, widest speech, smile from
  seat, front, frontNear).
- `trace30.mjs`, `vtr2.sh`, `pxang.py`: where every point of the served head falls in a still, and what lies under a px.
- `shellpx.py`, `shellras.py`: what the game draws at each green px of a probe still, and the shell and the head's
  fronts drawn again from the trace at n x n samples a px.
- `vfar.sh`, `vfarfilm.sh`, `farcount.py`: the far green sheet (`bake.py --far`) and its count inside the head's
  outline and over the piece's picture; `--cut 30` is its control.

Vince's body in his mouth (B2139 (4); pair a291090d, trial copies):
- `vfb.sh <tier> <fit dir> <stills dir> <head's points> <views> <faces>`: bar 1 as ruled: one still a view with the far
  green sheet and the body painted unlit blue (`body_probe.py --colour 0,0,1`); `farcount.py` now also reads the blue
  over the piece's picture and in its box; `count_body.py --body blue --apart` reads the body's patches apart from
  the picture's edge. `vfar3.sh` is the same without the body.
- MEASURED Dec 6 2026, fit WA (and H alike), body apart from the edge, px: rough widest speech seat 6,064, front
  1,503, left three-quarter 0, right three-quarter 31,795; rough laugh 102, 1, 0, 1,238; film widest speech 6,149,
  2,757, 0, 31,996. The far sheet reads 0 over the piece in every one: the body hides it.
  STRUCK (B2178 (1), Dec 6 2026): every left three-quarter number above and in Reports 49 and 50 on Vince (far sheet
  and body alike, WA, H, W4f and WN) was read on the view left34, which stands 78.5 degrees to his left and holds part
  of his mouth only (244 of the piece's 549 rough points outside the picture); they stand for no bar. The numbers
  named right three-quarter were read 9.2 degrees to his right and those named front 35.8 degrees to his left; they
  stand as stills of those angles and for no bar. From now the mouth's rows are read at the seat and at faceFront,
  faceLeft34, faceRight34.
- `fit/trials/vince.WN.json`: WA plus a `neck` entry read by `neck_front.py --low -200 --high -120` (the hollow's back
  wall 3 mm in front of the body's neck). `vwn.sh`, `vwnf.sh`: its fit and rows; `vm31.sh`: a head as it lies.
- `straces.sh`: Sal's plain bake traced from the front (B2139 (3)).

Sal's tongue trial T4 (B2139 (2)): `fit/trials/sal.T4.json` = T3 with `tongueShade` from z +10 to z -10 and the new key
`tint` [r, g, b] on the gain (fit_mouth.py; off unless named), tint 1, 0.75, 0.85; and for B2139 (3) the hollow's own
colours times 0.55, 0.35, 0.45 (`hollowTint`) with its floor by the same. `st4.sh` fits T3 again first (the bytes must
be T3's), then T4, then draws; `tlum.py` reads the tongue's px by the mask with the readers' lum weights.

Where the eye stands by the man's own face (`viewang.py`, MEASURED Dec 6 2026 on Vince's pair a291090d over merge 31, at
rest, the skin's points laid on the trace's with 0.0 mm left over): the view named seat stands 16.3 degrees to his
right, front 35.8 to his left, left34 78.5 to his left with 244 of the piece's 549 rough points outside the picture,
right34 9.2 to his right. So no still of the four stands at his right three-quarter, and left34 does not hold his
mouth. `proof.mjs` and `trace30.mjs` now carry faceFront, faceLeft34, faceRight34 (13.3 degrees upright, the eye dSeat
from `--faceAim`, turned by `--faceTurn`); `vface.sh` draws bar 1's rows with them; `q2.sh`, `q3.sh` are the queues as
run; `probepx.py` lists a probe still's green px and in how many draws each stands; `fbsheet.py` makes the sheet.

The face views as drawn for Vince (`--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768`), MEASURED by `viewang.py` on WN's
rough traces at rest (0.0 mm left over): faceFront 3.9 degrees to his right, faceLeft34 36.1 to his left, faceRight34
43.9 to his right, 0 of 549 piece points outside the picture in each. The turn was set from the old front's angle, and
the eye of a face view does not stand where the old front's did, so the three stand 3.9 degrees to his right of their
names. Donnie (merge 31's rough head, no piece in it; the mouth's middle from agent/mouth-inside's file): seat 16.8 to
his left, front 33.1 to his right, left34 10.0 to his left, right34 74.9 to his right. Sal (rough T3): front -0.1,
left34 +45.0, right34 -45.2.

Sal's T4 (Dec 6 2026, B2139 (2)): NOT MET. The tongue's px at the widest speech stayed (rough front lum 50.9 -> 50.0,
film front 29.8 -> 29.2) though the tongue's stored colours fell to a third: the light on the lump is not carried by
its colour. T6 and T7 turn the tongue's normals with the hollow's (`oneLight`, part 3 at 1.0 and 0.5). The hollow went
from lum 17.3 to 9.4 on film (the bar is 12 to 15): T6 and T7 bring its tint back up. T5 is T4 with the lower row's
back shade on rough. `tlum.py` now reads only px near the tongue's middle (it had taken 2 px of the cigar's band) and
gives the px 2 px inside the tongue's edge beside the whole. `q5.sh` to `q8.sh` are the queues as run; `frows.py`
prints vface.sh's rows short; `c505.sh` and `c505row.py` draw and read C5.05's row.

Dec 7 2026, B2215 (3), (4) and B2008 (4). Three knobs in `fit_mouth.py`, each off unless a fit names it (MEASURED with
all three off: Vince's WN rough comes out with its bytes again, sha256 0bda7f1d...; the later `sideY`/`shoulderY` lines
stand inside tongueSpread's own block): `tongueFlat` (the tongue's stored colours taken a share of the way to one
colour), `tongueGroove` (the top middle point of each ring lowered, its colour times a gain), `tongueSpread` (the
tongue's back rings spread to the cheeks' walls). Sal: T7 (oneLight on the tongue at 0.5) reads lum 103 to 130 on the
tongue and is dropped; T6 (at 1.0) reads its stored colours alone, 29 at the back to 47 at the front; T8 = T6 +
tongueFlat + tongueGroove; T9 = T8 with the colour times 0.9 and the tongue stepped down and back at viseme_aa.
`trow3.py` reads B2215 (3)'s two floors, `tgap.py` whether the lower row stands between the tongue and the lip
(seen NOT MET on T3, T6, T8 and on ddf252b93's rough: 0 of 143 to 164 columns at the widest speech, front), `plum.py`
every part's px and lum. By `trow3.py` at my views ddf252b93's rough stands 35 to 48 lum under the lip: the lip floor
is not seen failing on it here (the readers' 9 levels are of their sheet, which I do not hold). Vince: WS = WN +
tongueSpread; C5.05's row (px under lum 20, frames 54 to 57) 271, 505, 486, 338 against WN's 361, 633, 616, 438 and
merge 31's own head's 115, 264, 270, 170: NOT MET. WS2 holds the flank up and lightens the root. `q11b.sh`, `q12.sh`,
`q8c.sh` are the queues as run (the inputs /tmp/vin29 are merge 31's own two heads, sha256 96aeaba8... and 932f9443...).

Dec 7 2026, B2237. Sal, rough (front 13.3 and seat 26.3 degrees upright; the widest speech, then the laugh): T10 lifts the
lower row 3 mm at viseme_aa (`lowerRowUpMm`) and hides the tongue behind it at the front; T11 is T10 without T9's step
of the tongue and with the hollow's floor times 1.25 (`hollowFloor`): the top third of the tongue reads 34.4, 34.4,
33.8, 33.2 (the trial's window is 32 to 40), +22.1 to +22.7 over the dark, nothing over lum 40, and `tgap.py` finds the
lower row between the tongue and the lip in every column; T12 is T11 with the lower row's normals half turned
(`oneLight`, part 2 at 0.5): the lifted row reads lum 180 where T11's read 207 (the upper row reads 159 in the laugh).
`tnamed.py` lays lots side by side with their names (for the lead, not for a reader). `q18b.sh` fits T12 on film.
Vince, C5.05's row: WS3 (the spread points' normals turned to the top's, `normalsToTop`) moved it by 0 to 5 px; WS4
(the flank raised) reads 231, 409, 439, 316. `c505parts.py` splits the box by part, read by the mask's hue: at frame 55
merge 31's own head holds 353 px of the hollow (264 under lum 20) and no tongue px under 20; WS4 343 px of the hollow
(282 under 20) and 491 px of the tongue (127 under 20) though the spread points' stored red stands at 0.157 to 0.19.
WS5 and WS6 turn the tongue's normals with the hollow's (`oneLight`, part 3 at 0.5 and 1.0), `q19.sh`.
`proof.mjs --noChain` (B2237 (3)): the bench's face views are drawn without the lamp's pull chain; the built script is
changed on its way to the page, no file of the game is touched, every other view of the same run draws the chain.
`chainrow.py` counts the px that differ between two stills (`q17.sh`: faceLeft34 with and without the flag 63,988 px,
two draws without it 0 px). `q8d.sh` (with `vface2.sh`, `relq8b.sh`) is Vince's bar 1 with the flag: the flag's own
check, the shell probe, three draws.

T12 on film (`q18b.sh`): the two floors, the window and `tgap.py` hold on all four rows, the hollow reads 10.4 to 11.8
(the bar is 12 to 15). T13 gives film its own hollow floor and a flatter tongue (`q20.sh`): the hollow reads 12.1 and
12.5 in the laugh and the front laugh's top third stands +19.6 over the dark (the floor is +20). `tpair.py` lays the
standing tongue against a trial in eight pairs, the lot drawn for each pair. `ttop.py` reads the tongue's top edge on
the mask (B2215 (2), the level top): the longest run of columns within 3 px and the middle's dip; P9 reads 97 to 99
columns of 165 to 169 from the front, T12 110 of 147 on film at the widest speech with a dip of +1.0 px: the groove
stopped at z -48 and the outline is the far rings'. `tongueGroove` takes `dome` and `width` (off unless named); T14
runs the groove to the last ring, 2.2 mm deep, with a dome of 2 mm (`q22.sh`, rough first).
Vince: WS5 and WS6 read 215, 390, 421, 300 and 249, 343, 372, 338. `q21.sh` is a measure and not a row: the same
frames of WS4 with the lamp's shadow map off (the scratch tree reads `?noshadow`; without it it draws as before).
`q21.sh`'s measure is void: its four frames came out byte for byte the frames of WS4 (the same sha256), so the query
changed nothing in what was drawn; why is not known.

T14 on rough (`q22.sh`): the top's longest level run reads 61 of 115 columns from the front and 58 of 70 from the seat
at the widest speech, but the whole top went down behind the lower row: 707 px of tongue from the front where T12
shows 1,362, and 15 px in the laugh where T12 shows 333. Not taken. `tongueGroove` takes `rise` (mm): the ring's upper
points lifted by rise times (1 - the square of their share of the half width), the sides left where they are; T15 is
T13 with the groove 2.0 mm deep to the last ring and a rise of 3.0 mm (`q23b.sh`, rough first, with the byte check of
the two fits that name none of `width`, `dome`, `rise`: Vince's WN and Sal's T12 on rough).

Vince, bar 1 (`q8e.sh`, with `vface2.sh` and `probesum.py`): `proof.mjs --noChain` hides the lamp's pull chain before
the views named `face*` and shows it before every other view of the same run. Its check (`q8d.sh`, step 0): the still
of faceLeft34 drawn with the per-view flag against q17's still drawn with the chain taken out for the whole run
(`chainon`, the flag on): 0 px differ; the seat against q17's still without the flag (`chainoff1`): 0 px differ.
`q8d.sh` was stopped by its builder at its first probe run on a misreading of those two names and started again as
`q8e.sh` from the probes. WS7 is a measure for C5.05's row and is named to no merge: WS4 with the hollow's own colours
times 3.2 (WS4: 1.6).

B2283 (1): Vince is fitted and read on the pair of 85191cf93 (agent/head-vince,
`pipeline/heads/vince/tripo/built/`: film blob 94558afb, rough blob f12b7c71) from 1:15 AM on Dec 7. `q8e.sh`,
`q8f.sh`, `killq8e.sh` and `q23b.sh`, which read merge 31's heads, were stopped (q8e after its probes of rough and of
film's widest speech and laugh; q8f and q23b before they drew). `q30.sh` is the queue on the new pair: `fitvin3.sh`
(the fit, with the blob of what it wrote), `firstrow.py` (the fitted file's points, the piece's first triangle row and
first point), `vface3.sh` (vface2.sh with those numbers read off the file), and `slot.sh`, which runs one thing of
Sal's between two steps (`t16r.sh <lot> <tier>`). The byte check of `fit_mouth.py` with `width`, `dome` and `rise`
not named holds: Vince's WN on merge 31's rough head comes out sha256 0bda7f1d... and Sal's T12 on rough bced3470...,
the bytes they had.
`pxang.py`'s third word is a triangle row (the piece's first row: 9454 on Vince's rough, 38937 on film) and
`farcount.py`'s fourth is a point (5657 and 22155 on merge 31's heads; 5691 and 22155 on the new pair).

T15 on rough: the tongue shows again (2,936 px at the widest speech from the front; T12 1,362), both floors hold on
all four rows, the top third reads 34.5, 34.6, 32.3, 32.7, the hollow 13.1, 15.2, 12.2, 14.6 (the seat's widest
speech is 0.2 over the bar's 15), and the top's level run reads 94 of 148 and 103 of 136 columns from the front: the
ring's top is three points across. T16 is T15 with the groove 4.5 mm deep and, on film alone, the groove's points at
0.9 of their colour.

T16 close up (3 screen px a still px, front 13.3 degrees, both tiers): the top stands in two pointed rises with a V
between them, straight sides, the V 7 to 8 px deep: the ring carries three top points (the middle and 0.57 of the half
width each side) on both tiers, so a deeper groove is a deeper V and no rounder. T17 is T15 with the groove 3.0 mm
(the middle 2 mm under the two points beside it, where T15 stood 1 mm and T16 3.5 mm under).

Vince on the pair of 85191cf93 (WN fitted, rough blob 70dbf49c), the shell painted green, the widest speech, one draw:
seat 6 px in 6 patches of 1 px, faceFront 1 px, faceLeft34 130 px in 70 patches (largest 4 px), faceRight34 100 px in
74 patches (largest 2 px). SEEN: the seat's 6 and faceFront's 1 lie on the neck under the jaw, outside the mouth's
opening; the two three-quarter views' px stand in dotted lines along joins inside the hollow. `probesum.py` reads
the PROBE85 lines of q30.sh too.

B2296 (1:35 AM, Dec 7): both blind readers took P9 (the committed fit, the lit tongue) over T12 on the pairs' sheet
(drawn on 9b9243fd7), so the dark low tongue (T12 to T16) is dropped and the window of lum 32 to 40 with it. The fault
left on P9 is the lower middle teeth at the widest speech and the tongue standing high in the laugh.
`notongue.py` writes a head file with the tongue's triangles left out; `tnot.sh` draws its part mask at the same
views; `teethrow.py` reads the two lower middle teeth's height column by column on the mask with the tongue and with
none; `tover.py` reads how many px the tongue's top stands over those teeth's tops; `p10r.sh` runs a lot.
MEASURED on P9, rough, the widest speech: the lower row shows 499 px from the front and 225 at the seat with the
tongue and the same 499 and 225 with none: the tongue hides no px of the row; the two middle teeth read 0 px either
way (the lip stands before them). T12, which lifted the row 3 mm in viseme_aa, reads 13 and 13 px on rough and 24 and
18 on film from the front (the reader counted 12 and 14, 20 and 21); P9 reads 0 and 0, 10 and 4 (the reader 0 and 2,
5 and 7). In the laugh P9's tongue stands 48 and 46 px over the two teeth's tops on rough and 57 and 56 on film from
the front (ka7: 57 and 66). In the head's frame the tongue's top is 3.1 mm over the teeth's tops and 55 mm behind
them; the rest of the px is the view looking down on it.
P10 is P9 with T12's lift of the lower row and its half turn of the row's normals, and the tongue 3.85 mm down in each
smile shape (6.0 mm in the laugh, 4.1 mm at the widest speech).

## B2303: the row restated, the outline, the seams (Dec 7)

The row of B2296 (3) as restated in B2303 (1): at the widest speech the two lower middle teeth stand no less than 0.8
of T12's px by `teethrow.py` (13 and 13 on rough, 24 and 18 on film from the front; 7 and 7, 12 and 10 at the seat).
MEASURED, P10 on rough (blob 7a4f1b02, pair 9b9243fd7): 13 and 13 from the front, 7 and 7 at the seat; the tongue
stands 25 and 24 px over the two teeth's tops at the widest speech and 22 and 20 in the laugh from the front (P9: 48
and 46 in the laugh).

The outline (B2303 (3)): `tstraight.py` reads the tongue's top outline on the part mask and gives the longest piece
that stays within 1.0 px of a straight line. MEASURED at the laugh from the front: P9 56 px on rough and 57 on film,
P10 52 on rough. `make_piece.py --tongueRound` gives the tongue's ring 24 points on film and 14 on rough (16 and 10
without it), at even steps along a half ellipse, with a groove down the middle that fades toward the tip; without the
option the arrays of piece.film.npz and piece.rough.npz equal the built ones (MEASURED). `pieceRound/` holds the piece
made with it (film 4,352 triangles, rough 822); `fitsal9p.sh` fits a lot on a named piece and `p11r.sh` runs one.
P11 is P10 on that piece.

Vince on the pair of 85191cf93 (film blob 94558afb, rough f12b7c71; fitted rough blob 70dbf49c, film 9ccda212).
The shell's px at the three-quarter views (130 and 100 at the widest speech on rough) lie in dotted lines along joins
inside the hollow. MEASURED: `seams.py` finds the hollow's 116 triangles closed but for the 32 edges of the lip's loop,
and every edge of the rows under the dotted px held by two triangles; `shellat.py` and `shellat2.py` carry the probe's
shell into the picture of the traced still and find the hollow's wall before the shell at each of 144 places in each
of six px that are drawn green (by 0.00002 to 0.00003 of depth, about 0.4 mm along the view); the green px read g 146
to 191 and none 200 or more, which is one or two of four samples. The far sheet with the blue body reads 0 px at the
same four views at the widest speech (one draw). What lets the shell through in the drawn picture is UNKNOWN.
`killq30.sh` stops queue 30 after its first rough draw. C5.05 on this pair, px under lum 20 in frames 54 to 57 on
rough: WN 403, 682, 664, 446; WS4 260, 427, 439, 315; WS7 147, 196, 209, 175.

Dec 7, 2:25 AM, after B2316 and B2330. Sal on the pair 9b9243fd7 still (the next sheet for the readers is drawn on the
reconciled pair once Sal's head names it). P10 on film (blob cc161bbf, piece 4,231 triangles, 0 points through the flesh
over 13 faces) holds the row of B2303 (1): the two lower middle teeth at the widest speech 24 and 18 px from the front,
12 and 10 at the seat; rough (blob 7a4f1b02, piece 875) 13 and 13, 7 and 7. Not mended on P10 by its own count: the
tongue's level top (95 to 97 columns from the front on film) and no groove (1.4 and 1.2 px). P11 is P10 built on the
piece of `--tongueRound` (`p11r.sh`); that piece changes the ring's shape and adds a groove at once, which is two
changes in one trial. P11 rough (blob 4f35ae9c, 11,731 triangles, piece 897, 0 through the flesh): the longest straight
piece of the tongue's top outline at the laugh from the front 29 px (`tstraight.py`; P9 56, P10 52; the row's bar is 32
or under), the teeth 13 and 13, 7 and 7, the level run 87 columns from the front, the groove 0.9 and 0.7 px.

`rootrow.py <stills dir> <tier> <view> <face>` reads two rows on the plain still and the part mask. GUMROW: for each
column of a row of teeth, what stands at the tooth's root end (gum, lip, the dark, the tongue). On P10 the gum is 0 px
in every still but one px (film, seat, widest speech), and the root end meets the lit lip in 258 of 261 columns of the
upper row at the laugh from the front on film (267 of 282 on rough) and in 293 of 293 of the lower row at the widest
speech (272 of 272 on rough). HOLLOWROW: the hollow's lum, its spread (the 90th centile less the 10th) and its thirds:
spread 3.4 on film at the laugh and the widest speech from the front, 7.1 and 10.3 on rough.

Vince, the dotted px of the shell (pair of 85191cf93, rough, the widest speech, faceLeft34, the trace tree, one draw
each). `slivers.py` and `shellat3.py`: 15 thin rows of the piece (least height 0.08 to 0.22 mm) and 35 of the 70 green
px within 1 px of them. `weldgeo.py` (8 piece points moved onto a neighbour, 12 rows left with no area): 70 px, the
same 70. Shell pushed against each point's normal (`bake.py --probe-out winding`): 70, the same 70. `pieceout.py`
(control, the piece's 848 rows given no area): 20,707 green px, g 221 at the median. `shellgrow.py` (the shell's points
moved away from the shell's middle): 1.2 percent further (0.1 to 1.27 mm) leaves 11 of the 70; 5 percent further (0.42
to 5.27 mm) leaves 0 of the 70 (and 3,928 new px where the grown shell comes out of the skin). The head's material is
one-sided. At the bench probe's 130 px the still with the far sheet and the blue body is green in 0. On film the same
face draws 0 green px in the mouth's box and 2 px at x 893, y 836 to 837 outside it. Read: the 70 px go when the shell
stands further behind the wall, so they are the shell near the wall and not a gap in the piece; how the picture comes
to draw a shell that the trace puts 0.5 to 3.5 mm behind the wall is UNKNOWN. Draw 1 of three of the far sheet with the
blue body, rough, seat and the three face views: 0 px of the far sheet over the piece and 0 px of blue over the piece's
picture at the widest speech, the laugh, the smile and rest.

## B2347: the readers' result, the names put right, the new row (Dec 7, 2:55 AM)

The readers (sheet h27, eight pairs of P9 and P10, both readers): the cell with the lower tongue reads more as a living
mouth in all eight, and by the key that is P10. P10 is the base on the pair 9b9243fd7. Their faults against P10, worst
first: the tongue's top outline (a level top with corners and straight slanted sides, a straight piece of 45 to 67 px
in all 16 cells); the hollow one flat dark colour (lum 14 to 19, spread under 1 in a box) with no back and no roof; the
tongue a smooth lump of one colour with no groove and no floor of the mouth round it; the lower teeth squared blocks of
one width (seams 32 to 36 px) with flat tops; the outer lower teeth stacked plates 32 to 42 px tall that step 23 to 32
px over the front row; a piece standing apart at the picture's left in the seat view (50 px from the row); a black line
under the right lower teeth.

The gum row of the section before this one is WITHDRAWN (B2347 (7)): the approved F1 shows no gum in the laugh, and the
approved picture stands over a reader's remark. `rootrow.py`'s GUMROW stays as a tool and is no row of the bar.

Names put right (B2347 (5)). `make_piece.py` now has two options: `--tongueRound` (the ring's points at even steps along
a half ellipse, 24 on film and 14 on rough) and `--tongueGroove` (the bell groove down the middle). P11 is P10 on the
ring alone; P12 is P10 on the ring with the groove. What the two sections before this one call P11 (rough blob 4f35ae9c)
is P12, and `pieceRound/` equals `--tongueRound --tongueGroove` (MEASURED: the arrays are equal); with no option the
arrays equal the built ones (MEASURED). The stills of P12 lie in the lot folder named P11 and those of P11 in P11a.

MEASURED on the pair 9b9243fd7, the longest straight piece of the tongue's top outline at the laugh from the front
(`tstraight.py`, bar 32 px or under on both tiers):

| trial | piece | rough | film |
| --- | --- | --- | --- |
| P10 | built | 52 (blob 7a4f1b02) | 53 (blob cc161bbf) |
| P11 | ring alone | 54 (blob 3787a62a) | not drawn |
| P12 | ring and groove | 29 (blob 4f35ae9c) | 31 (blob e2a5a494) |

So the ring alone leaves the level top (rough: 54 px at the laugh and 56 at the widest speech from the front, 38 and 39
at the seat) and it is the groove that breaks it. P11's film tier was not drawn, since the row fails on rough. P12 on
film (49,528 triangles, piece 4,471 of 6,000, 0 points through the flesh over 13 faces): the two lower middle teeth 24
and 18 px from the front and 12 and 10 at the seat; the straight piece 32 px at the widest speech from the front, 41 and
38 at the seat; the level run 89 columns at the laugh from the front; the groove 1.1 px at the laugh and 0.6 at the
widest speech; the tongue 30 and 29 px over the teeth's tops at the laugh from the front.

The new row (B2347 (4)): `teethstep.py <stills dir> <tier> <view> <face>` reads the step of the outer lower teeth over the
front row on the part mask: the front row's line is the median top of the columns of the four middle teeth, a front
tooth's height the median height of those columns, a side's step the line less the third highest top among the columns
outside them. The bar: the step no more than one front tooth's height. F1's copy shows the lower row in the laugh as a
strip 3 px tall (5 at most) over 72 columns with its top within 2.5 px of a straight line and no outer tooth standing
over it, so the bar's second form is used. MEASURED at the widest speech (P10, and P12 the same): from the front, film,
step 26 px picture-left and 28 picture-right against a front tooth of 17 (tallest column 32 and 35); rough 19 and 23
against 12; at the seat, film 16 and 17 against 9, rough 12 and 14 against 7. NOT MET on both tiers.

The hollow (B2347 (6)): at the laugh from the front on both tiers a spread of 12 or more and the bottom third 6 lum or
more over the top third; the mean 12 to 15 until a trial comes under 15. `sheethollow.py <png> x0 x1 y0 y1` reads the
same three numbers off a picture's box; on a copy of F1 (never the approved file itself) the laugh reads mean 11.3,
spread 15.7, thirds 7.1, 9.3 and 14.9. P10 on film reads spread 3.4 and thirds about 13, 14.5 and 16. `fit_mouth.py`
takes a new key `hollowShade {"top", "bottom"}`: the hollow's own point colours times a factor that runs with the rest
height between the hollow's 5th and 95th centile (no triangle, no draw added). H1 is P10 with top 0.30 and bottom 1.15
(`sal.H1.json`, `h1r.sh`).

Vince, the dotted px (B2347 (9)). `depthbits.mjs` (the trace with every draw call read with its own target bound), the
rough tier, faceLeft34, the widest speech: the main target is a renderbuffer of DEPTH_COMPONENT24 (24 bits, unsigned
normalized), 4 samples, 1080 px square; depth test LEQUAL, no polygon offset, no alpha to coverage; the shell's call
(13,428 indices, no culling) comes before the head's (30,906 indices, back faces culled); 35 draw calls. The drawer is
"ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)", a drawer in software. The camera:
near 0.05, far 60, 13.31 degrees, 1.243 m from its aim. One step of 24 bits at that distance is
z^2 (far - near) / (far near 2^24) = 0.0018 mm, so the 0.5 to 3.5 mm between wall and shell is about 270 to 1,900
steps and does NOT lie inside what the depth can tell apart. `slope.py`: the green px that have a pair of surfaces read
0.77, 0.875 and 1.37 mm between them (10th, 50th, 90th centile). `centre.py` (each triangle's depth taken at the px's
middle for all four samples) gives a shell sample in 9 of the 70 green px. The cause is still UNKNOWN. The film tier is
drawn with no multisampling (its samples are whole pictures laid over each other) and has 0 green px in the mouth's box.
`vdraws.sh <tier> <draws>` draws the far sheet with the blue body; it must carry queue 30's flags (the first run of
draw 2 lacked them and was thrown away).

## B2364: rough's cap, the hollow's run, the dotted px traced to four samples (Dec 7, 3:00 AM)

Bar 5 on rough (B2364 (2)): the cap is 900 triangles for the piece. The words that rough must not add are taken back
for a piece that meets a row P10 fails: P12's 897 is MET with 3 to spare. Nothing more goes onto the rough piece
without a cut elsewhere in it. P11 (the ring alone) is dropped on its rough number, 54 px (B2364 (1)).

The hollow on rough, the laugh from the front, pair 9b9243fd7 (`rootrow.py`'s HOLLOWROW; the bar: spread 12 or more,
the bottom third 6 or more over the top third, the mean 12 to 15):

| lot | hollowShade | blob | spread | thirds (top, middle, bottom) | mean |
| --- | --- | --- | --- | --- | --- |
| P10 | none | 7a4f1b02 | 7.1 | 17.1, 15.3, 16.9 | 18.2 |
| H0 (control) | top 0, bottom 0 | not kept | 0.9 | 0.3, 0.9, 1.2 | 2.8 |
| H1 | top 0.30, bottom 1.15, the centiles' run (-105.4 to -47.6 mm) | a249e556 | 6.5 | 13.3, 13.7, 16.9 | 16.9 |
| H2 | top 0.05, bottom 1.2, the run -88 to -68 mm | 79c4acb0 | 8.7 | 10.7, 14.1, 18.4 | 17.3 |
| H3 | top 0.08, bottom 1.42, the run -90 to -76 mm | 6532f0a0 | 14.5 | 7.0, 12.2, 19.0 | 15.9 |
| F1's copy, the same tool | | | 15.7 | 7.1, 9.3, 14.9 | 11.3 |

H0 says the hollow's lum in the picture is its point colours' (nothing else lights it: 0.3 to 1.2 with the colours at
0). `hollowpts.py <fitted glb> [shape=weight ...]` lists the hollow's points: Sal's rough hollow has 43 points of its
own, stands 58 mm tall and 100 mm deep, and the back wall that shows in the laugh from the front holds points at rest
heights -76.2, -78.9 and -88.2 mm; so `hollowShade` takes `fromMm` and `toMm` to lay its run on those heights. The
picture's lum goes about as the factor to the power 0.45 (H1: factors 0.5 to 0.72 gave 13.3 of 17.1).

H3 on rough: the spread 14.5 MET, the bottom third 12.0 over the top third MET, the mean 15.9 NOT MET by 0.9; 11,709
triangles, the piece 875, 0 points through the flesh over 13 faces; the widest speech from the front reads spread 15.5,
thirds 10.8, 17.2, 23.1, mean 17.9. `hollowShade` changes point colours alone and adds no triangle (875 before and
after). H3's log holds one line "FAILED mask rough laugh": ttrial.sh was edited while its stills were being drawn (a
slip); both mask stills were written and the plain stills the numbers come from were drawn whole. Film: not run on
the old pair.

Vince's dotted px, the cause narrowed (B2364 (4)). `depthbits.mjs --forceSamples 0` draws the same still (rough's
geometry, the probe's shell, faceLeft34, the widest speech) with every multisampled renderbuffer made with 0 samples;
the still's own rows read 0 samples on the 28 calls of the main target. MEASURED: 70 green px with 4 samples, 0 with
none. `rimline.py` and `rimline2.py` on the 4-sample still: all 70 px are a mix (g 146 to 153; the shell alone reads
221) and none whole green; 69 of the 70 lie on 7 edges inside the hollow (part 5), median 0.1 px from the edge, each
edge held by two triangles that share its two points by number and both face the eye; the 70th lies on an edge of the
upper row. From the lip's loop the px stand 4.9 px at the least and 21.5 at the median (0 within 2 px); 25 of the 70
stand within 1 px of the shell's rim, all of them on one of the 7 edges. So the px are not a seam between two meshes
at the lip: they are single samples of four along edges inside one mesh, in the software drawer's 4-sample picture,
where a surface 0.5 to 3.5 mm behind the wall is drawn over the wall. The far sheet reads 0 at the same px. Whether a
headset's drawer does the same is UNKNOWN and cannot be read on this machine.

`draws3.py` lays Vince's three draws of the far sheet with the blue body side by side: rough, 16 stills, the far sheet
over the piece 0 / 0 / 0 and the body's blue over the piece's picture 0 / 0 / 0 in every still, the three draws equal
count for count. A software drawer draws the same picture each time, so bar 1 is read from one draw a tier from here
on (B2364 (5)).

## B2364 (3), (7): the refit on Sal's reconciled pair of 402ebbc50, sheet j34 (Dec 7, 3:20 AM)

Sal's reconciled pair (branch agent/sal-k4-on-85489fb5e, commit 402ebbc50; not yet named by the lead, so this refit
stands at the risk of one refit more): film 9,321,840 B, blob 28d6c4d5, 54,528 triangles in all of which the head
51,778; rough 3,842,332 B, blob 6e07b157, 13,966 in all of which the head 12,366. Sizes and sha256 equal its builder's.

`j34r.sh <lot> <tier> <fit json> <piece dir or -> [plain]` fits one lot on that pair and draws its stills;
`chainj.sh` runs the six fits one after another; `tmask.sh`, `j34rows.sh <lot> <tier>` and `chainrows.sh` draw the
masks and read the rows afterwards. `ttrial.sh` and `tnot.sh` take SALD and SALO (another pair's fits and stills) and
NOMASK. MEASURED, each fit 0 points through the flesh over 13 faces:

| lot | what it is | film blob, triangles, piece | rough blob, triangles, piece |
| --- | --- | --- | --- |
| P10 | the base (`sal.P10.json`, the built piece) | d0b674e6, 49,288, 4,231 | b6803bf5, 11,709, 875 |
| P12 | P10's fit on the piece of `--tongueRound --tongueGroove` | d106e77c, 49,528, 4,471 | c8612c5a, 11,731, 897 |
| P12H | P12 with H3's `hollowShade` (`sal.P12H.json`) | 174dd532, 49,528, 4,471 | 0211ced8, 11,731, 897 |

The shade touches 43 points on rough and 241 on film. Bar 5: film 4,471 of 6,000, rough 897 of 900.

`j34sheet.py <out.jpg> <key.json> <lot 1> <lot 2> <head's commit>` draws a sheet by lot at full size (1 px of the
still for 1 px of the sheet), eight pairs, with a copy of F1's laughing face at the left (from a copy in /tmp); its
boxes are cut at x 80 to 920 of the 1,080 px still. `tpair.py`'s box (x 300 to 1140) ran 60 px off the still's right
edge and showed a black band on the earlier sheets: a slip, said to the lead. The first start of `chainj.sh` failed at
once (a comment had swallowed the line of `ttrial.sh` that makes the folders); mended with nothing running.

`vctl.sh` and `chainv.sh` (B2364 (5)): Vince's film control (the probe's shell on film with the piece given no area
by `pieceout.py`) and then one film draw of the far sheet with the blue body. Written, not yet run at this commit; the
rows of the three lots on 402ebbc50 are not yet read at this commit either.

The paths inside these tools (/tmp/mi, /tmp/vin33, /tmp/wt26, /tmp/wtg30) are the trial machine's; they are kept as run.

## B2393, B2396: the tongue taken down (Dec 7, 3:50 AM)

The readers of sheet j34's lot 1 took P12 over P10 in all eight pairs (weakly); P10 is dropped (B2396 (1)). Both named a
larger thing the two kinds share: a lit salmon tongue with a hard edge over a flat dark hollow, where the copy of F1
shows no tongue shape. B2396 (3)'s kind (c): at the laugh from the front the tongue's top within 15 lum of the hollow
behind it, its lightest part under 45, no step of 20 lum over 6 px, both tiers.

`ttongue.py <stills' dir> <tier> <view> <face>` is the row (it needs the plain still and the mask's still): TONGUETOP
(the top third of the tongue's px less the hollow's px straight above it), LIGHTEST (99th centile of the tongue's inner
px: those with no px of another part within 2 px) and EDGE (for each column, the tongue's first 3 px less the hollow's
last 3 px, 6 px in all; columns at 20 or more). LIGHTEST first counted every px of the tongue's mask; the px along the
lower teeth are part tooth by the game's smoothing and read 150 and more on a tongue of 44 (163.0 against 63.0 on
P12T1): a slip of the row, mended, both readings said to the lead.

What sets the tongue's lightness on Sal (P12, laugh, front; MEASURED from the piece's colours and the stills):

| | rough | film |
|---|---|---|
| the tongue's own colour, unlit (linear r, g, b; lum) | 0.190, 0.046, 0.051; 78.7 | 0.201, 0.048, 0.054; 80.9 |
| the tier's light on it (the still's linear colour over its own) | x3.33, 2.89, 1.61 | x2.21, 1.49, 0.79 |
| the still (rgb; lum) | 207, 98, 78; 128.5 | 177, 72, 56; 101.5 |
| the light's mouth box | none in merge 31 (x1.00) | none in merge 31 (x1.00) |

Rough's tongue is 27 lum lighter than film's by the tier's light and not by its colour (the colours are 2.2 lum apart).
STATED from the code (src/faces/headcast.ts, src/world/lights.ts), no control drawn: on rough the heads cast nothing
into the lamp's shadow picture and rough adds the felt's lamp bounce and the wrap on heads; on film the heads cast and
each man's top light casts. So "the game casts no shadow inside a mouth", written in fit_mouth.py and above in this
file, holds for rough alone; fit_mouth.py's comments are put right at this commit.

`fit_mouth.py` has a new knob `tongueDown {back, front[, fromMm, toMm]}` (a dict by tier is allowed): the tongue's own
colours times a number running from `back` (the 5th centile of the tongue's z) to `front` (the 95th). The older knob
`tongueShade {from, to, gain[, tint]}` is untouched. The first start of the trial failed on the fit because I had given
the new knob the older one's name (KeyError 'from'); `tt.sh` had gone on after the failed fit and is mended to stop.
Nothing of that start is used.

Trials on Sal's pair of 402ebbc50, one change each (`tt.sh <lot> <tier> <fit json>`: fit, plain stills, the laugh's
mask, the row), the laugh, rough, 0 points through the flesh over 13 faces in each:

| lot | change | blob | front: top less hollow; inner p99; columns at 20+ | seat: the same |
|---|---|---|---|---|
| P12 | as it stands | c8612c5a | +98.4; 156.8; 137 of 137 | +103.2; 160.5; 70 of 70 |
| P12T1 | tongueDown 0.03 to 0.035 alone | c934419a | +16.6; 63.0; 1 | +21.8; 66.7; 56 |
| P12T2 | the tongue's normals turned as the hollow's (oneLight parts 3: 1.0) alone | 156f9373 | +19.2; 53.2; 37 | +20.4; 55.3; 40 |
| P12T3 | P12T2 with tongueDown 0.35 to 0.5 | ceaa4828 | +0.2; 27.9; 0 | +1.0; 29.5; 0 |

P12T1 says colour alone cannot do it: with the tongue's colours at 3 hundredths the still reads rgb 60, 39, 28 (lum
44), a grey-brown that does not pass through the piece's colour (which term of the game's material it is: UNKNOWN,
not read). P12T2 says the turned normals take that away and leave the colour's own share (rgb 89, 22, 17, lum 41.6; the hollow beside it 43, 10, 7).
P12T3 has both and meets the three bars on rough from the front and from the seat.

On film (blob d63100c9, 0 points through the flesh, piece 4,471) P12T3 reads front +2.0; 30.1; 0 and seat +2.6; 31.4; 0
against P12's +71.8; 123.0; 137 of 137 and +74.2; 127.2; 70 of 70: the three bars MET on both tiers, both views. On
rough its tongue reads rgb 47, 10, 7 against the hollow's 43, 10, 7. Kind (c) by its own ruling fails the older tongue
floors (the top third at +20 or more over the dark): the two rows cannot both hold, and B2396's is the later one.

Lot 2's sheet (`j34sheet.py`, which now takes two or three lots: `<lot 1>,<lot 2>[,<lot 3>]`): P12, P12H and P12T3 by
lot in each of eight pairs, sent to the lead with its key at 3:52 AM. P12D (`sal.P12D.json`, H3 with its bottom at
1.30), named in Report 62 as the third kind, was replaced by B2396 before its film was run and is on no sheet.

Vince's tongue (`vtongue.py <glb> <trace json> <trace png>`, rough blob 70dbf49c, laugh, the bench's face view): own
colour linear 0.117, 0.027, 0.027 (lum 60.8); the still's 8,543 px lum 121.1 (rgb 200, 90, 78); the light on it x5.2,
4.3, 3.2; the hollow's shade x1.00. The readers' 183 is from another still (the light's sheet b29: its own camera and
tick, 1,280 x 720); not yet drawn here.

Other tools of this stretch: `rowsum.py <rows' log>` (the rows of `j34rows.sh` in short), `sface.sh` (bar 1 for Sal on
402ebbc50, one draw a tier; written, not yet run), `tmrow.sh`, `chain2.sh` to `chain6.sh` (the orders the jobs ran in).

## B2413, B2421: Vince's tongue on the light's view; whose mouth sheet b29 showed (Dec 7, 4:05 AM)

The readers' 183 for Vince's tongue (B2393 (3)) was read on the light's sheet b29. The light's builder gave its view
(preset hand.before-draw, seed 1987, 1,280 x 720, the seat's eye [0, 1.25, 0.898] on [-0.827, 1.26, 0], 13.3 degrees
upright, line C6.21, tick 60 of the line, the voice at its peak), its tree (338e7b936) and Vince's head blobs in it:
rough 68d887f7, film 224ba001. Read from those blobs: rough 7,442 points with 3,192 triangles of inside, film 28,273
points with 11,663: the inside the head's builder ships (the film counts are those of the pair of 85191cf93 before any
fit), not the fitted piece (WN: 6,240 points on rough, blob 70dbf49c; 24,524 on film, blob 9ccda212). So the flat
salmon slab and the folded khaki plates the readers named there are not the fitted piece's.

`proofb29.mjs` (a copy of proof.mjs kept in the scratch tree, with --w, --h, --preset and a view `cam` laid by --cam)
and `vb29.sh <tier> <head glb> <name>` draw that view over merge 31 with a head served in place of the tree's and the
face driven by the game. `maskhead.py` on the same head gives the part mask's still. `vshare.py <plain> <mask>` is the
row of B2413 (1): the tongue's mean lum as a share of the upper row's (each part less its 1 px rim).

| | tongue | upper row | hollow | tongue over upper row |
|---|---|---|---|---|
| WN rough, b29's view | 130.2 (rgb 211, 98, 85) | 167.1 | 13.9 | 0.78 |
| WN film, b29's view | 103.2 (rgb 180, 73, 57) | 170.2 | 5.4 | 0.61 |
| the light's rough frame, through WN's mask (the mouths do not lie px on px) | 182.2 | 116.4 | | |
| a copy of F2's laughing mouth, parts by colour (925 and 514 px) | 74.1 | 176.1 | 17.5 (dark inside) | 0.42 |

`fit_mouth.py`: `oneLight` takes `towardByPart {"3": [x, y, z]}`, a part's own direction in place of `toward`.
`vince.VT1.json` is WN with the tongue's normals turned toward the back of the mouth (0, 0, -1) and nothing else.
`vbench.sh` draws the same row on the bench's plain bake (faceFront, 13.3 degrees upright, --noChain).

The grey-brown that colour alone leaves on Sal's tongue (P12T1: rgb 60, 39, 28 with the colours at 3 hundredths):
STATED from the head's material and three's shading, no control drawn: the lamp's mirror-like share (specular) of the
standard material, which does not pass through the base colour; at the piece's texel (uv 0.4475, 0.4781) the
material's roughness is 0.54 and its metalness 0.02.

Rows on 402ebbc50 (`rowsum.py`), MEASURED. P12 film: straight piece 31 (front, laugh; MET against 32), 31 (widest
speech), 41 and 38 from the seat; teeth 24/24, 18/18 front and 12/12, 10/10 seat MET; hollow front laugh spread 3.4,
thirds 12.9/14.7/16.2, mean 15.5 NOT MET; step front 26, 28 against 17 and seat 16, 17 against 9 NOT MET. P12T3 rough:
as P12 rough in every row but the older tongue floors (+0.2 where +20 stood; that floor is withdrawn for Sal by
B2421 (2)); hollow front laugh spread 7.1, thirds 17.1/15.3/16.9, mean 18.2 NOT MET.
P12T3 film: as P12 film in every row but the withdrawn floors (+2.0); hollow front laugh spread 3.4, mean 15.4 NOT MET.

Bar 1 for Sal on 402ebbc50 (`sface.sh`, read in short by `sfsum.py`), P12T3 rough (blob ceaa4828), one draw, rest,
smile, laugh, widest speech from the seat, the front and both three-quarter views (16 stills): far sheet over the
piece's picture 0 px in all 16; the painted body in the piece's box 0 px in 15 and 813 px in one (left three-quarter,
widest speech), all in rows 822 to 857 of the still, under the chin and outside the lips (SEEN: the body beside the
neck; the box's lower edge there is the piece's own lowest point, not the lips'); the shell's px (far sheet inside
the head, off the piece) 29 in three stills of the left three-quarter view, at x 184 to 186, y 274 to 283. By the
letter of B2139 (4) the bar is NOT MET on that one still; said to the lead. P12, P12H and P12T3 have the same
positions on both tiers (greatest difference 0.0, MEASURED), so the draw holds for the three. Film: drawing.

## B2434 (3): the kind with P12T3's tongue and P12H's hollow (P12T3H), landed for Sal

Sheet t44 (lot 2) was answered by both readers: P12T3 nearest F1's copy in the tongue in all eight pairs, P12H nearest
it in the hollow in all eight pairs, no kind holding both. P12T3H is P12T3 with P12H's `hollowShade` and nothing else
(`sal.P12T3H.json`; one change against P12T3). The row, a half for each, at the laugh (`chain9.sh`: `tt.sh`, then
`hshare.py` and `rootrow.py`):

| kind, tier | tongue's top less the hollow behind it, front / seat (bar 15 or less) | lightest inner p99 (bar under 45) | columns with a step of 20 (bar 0) | hollow's share under lum 12, front / seat |
| --- | --- | --- | --- | --- |
| P12 rough | +98.4 / +103.2 | 156.8 / 160.5 | 137 of 137 / 70 of 70 | 0.1 / 0.0 percent |
| P12H rough | (P12's tongue) | | | 38.9 / 22.0 percent |
| P12T3 rough | +0.2 / +1.0 | 27.9 / 29.5 | 0 / 0 | 0.1 / 0.0 percent |
| P12T3H rough (blob 627d6884) | +1.4 / +2.5 | 27.9 / 29.5 | 0 / 0 | 38.9 / 22.0 percent |
| P12T3 film | +2.0 / +2.6 | 30.1 / 31.4 | 0 / 0 | 3.1 / 0.4 percent |
| P12T3H film (blob e35c97f0) | +3.8 / +4.6 | 30.1 / 31.4 | 0 / 0 | 48.8 / 32.2 percent |

The readers of t44 read 26 to 49 percent on P12H and 2 to 8 percent on the other two (66 on the copy of F1); the
tongue's place on P12T3 a climb of 3 to 16 over the dark behind it (20 to 27 on the copy). The tongue's climb grows
by 1.2 to 2.0 lum with the shade because the hollow behind it is darker, not because the tongue is lighter (its
inner p99 is the same to 0.1). The hollow's older row (B2347) at the laugh from the front: rough spread 14.2, thirds
7.0 / 12.2 / 19.0, mean 15.8 (NOT MET by 0.8 on the mean); film spread 15.2, thirds 5.8 / 12.5 / 19.3, mean 12.9
(MET). Through the flesh: 0 points over 13 faces on both tiers. Triangles of the piece: rough 897 (cap 900), film
4,471 (cap 6,000). No film still of P12H's mask was drawn, so P12H's film share is not in the table.

Landed: `fit/sal.json` is P12T3H's recipe with `pieceOptions` `--tongueRound --tongueGroove`; `build.sh` reads
`pieceOptions`, makes that man's piece into its temp folder and hands it to the fit with `--piece`, so
`built/piece.*.npz` (the piece with no option, read by the other men's fits) stays as it was (sha256 the same before
and after, MEASURED). `pipeline/mouth/build.sh sal 402ebbc50` gives the two blobs of the trial (film e35c97f0, rough
627d6884), byte for byte.

The pair it lands on. At 4:35 AM Sal's head's builder named abe087ed5 on agent/sal-k4-on-85489fb5e (film blob
28d6c4d5 as in 402ebbc50; rough blob 2544d540). `pipeline/mouth/build.sh sal abe087ed5` gives film e35c97f0 (the
same file as on 402ebbc50) and rough 80ab6563. Against the rough fitted on 402ebbc50 (`cmp.py`-style read): 6,535
points and 11,731 triangles the same, rest positions 0.0 mm apart, `_PART`, normals, uv and colours 0 differing;
only `eyeBlinkLeft` and `eyeBlinkRight` differ (1,040 point-shapes, to 3.4 mm). The rough rows above were drawn on
402ebbc50's pair; no rough still was drawn again on abe087ed5's.

Bar 7 (`gate_sal_abe.sh` on merge 31's tree b09bcdfe5, `gate_land.sh` on this branch's own tree; `gatecmp.py` sets
two runs side by side). On merge 31's tree, tsc 0 errors; the faces' tests, the mouth-drawn test and Sal's scene
tests (61 files, 304 tests): with the pair fitted on abe087ed5 7 failed, 292 passed, 5 expected to fail; with the
unfitted pair of abe087ed5 (the control) the same 7 failed with the same numbers, all on Sal's rough eyes
(faces.laugh-shapes 2, faces.laugh-squeeze 1, faces.lid-rule 2, faces.smile-scowl 2; the right eye's lid ratio 0.778
against 0.736 and the like). So the piece adds 0 failed tests there and bar 7 is NOT MET on that tree by the head's
own rows. On this branch's own tree (c5512ea09, 240 files of src and tests behind the pair's tree) with the pair
fitted on 402ebbc50: tsc 0 errors; 3 failed of 255 (faces.laugh-shapes, Sal rough laugh L 1.1538 against 1.15;
faces.smile-scowl, Donnie's scowl; scene.sal.places, head.centre 1.2205 against 1.1887); no control was run there.
The pair's own tree could not be laid out on this machine (5,401 MB against 1,886 MB free).

## B2438 (1): bar 1's box is cut at the lips

`farcount.py` drew the body's box round the piece's whole picture, whose lower edge is the piece's own lowest point
behind the chin; in the left three-quarter still of the widest speech (rough) 813 px of the body beside the neck fell
in it, under the chin and outside the lips. The box is now the bounding box of the opening between the lips (every px
of the piece's picture that no front of the skin covers, specks under 4 px left out), grown by 4 px: the game's
smoothing mixes the lip's edge over up to 2 px a side, the trace's px middles stand up to 1 px off the still's, and 4
px is the grow the piece's picture already carries in the same tool. The bar is 0 px, unchanged. The older count is
still printed (`bodyBlueInThePiecesBox`), beside the new one (`bodyBlueInTheOpeningsBox`).

Read again from the 16 rough stills and traces that stood (`sfre.sh`, no draw; Sal's pair of 402ebbc50, P12T3 rough,
blob ceaa4828): the left three-quarter still of the widest speech gives 813 px by the older box and 0 px by the box
at the lips (28,055 px of opening, box x 0 to 291, y 617 to 775); the other 15 stills 0 px by both. Far sheet over
the piece 0 px in all 16; the shell's 29 px as before.

SEEN in those stills, and it limits what the two three-quarter views say for Sal: at the seat's distance, 40 degrees
to either side of his facing, a neighbour's head stands between the eye and Sal. In the left view it covers the right
half of the still and the opening's box runs to the still's left edge (x 0); in the right view it covers nearly the
whole still, the opening's box runs to the right edge (x 1079), and at rest 0 px of the opening show. So bar 1 was
read there on a part of the mouth only. `proof.mjs` has `left34Near` and `right34Near` (from 0.6 m, the same size in
the picture) for a man with a thing of the room in the far view's line; Sal's three-quarter stills are to be drawn
with those.

## B2413 (1) / B2434 (5): Vince's tongue, the turn of its normals, and the piece laid on his head

The row (a row first, seen failing): the tongue's mean lum over the upper row's, at the laugh, 13.3 degrees upright,
in the game's room at the laugh's peak on the view of the light's sheet b29 (`vb29.sh`, `vshare.py` through the part
mask) and on the bench's plain bake (`vbench.sh`, faceFront), both tiers, against the same share on a copy of F2's
laughing mouth (0.42: tongue 74.1, upper teeth 176.1). Vince's pair of 85191cf93
(pipeline/heads/vince/tripo/built/vince-head.rough.glb blob f12b7c71, vince-head.film.glb blob 94558afb), over
merge 31. The mend is in the tongue's normals alone (`oneLight` on part 3, `towardByPart` 3: [0, 0, -1], toward the
back of the mouth); no colour and no shade of the hollow is touched; no point moves (`cmp.py`: against WN only 62
normals differ on rough, 122 on film).

| kind (share of the turn) | game's room, rough | game's room, film | bench, rough | bench, film |
| --- | --- | --- | --- | --- |
| WN (no turn; rough 70dbf49c, film 9ccda212) | 0.78 (tongue 130.2) | 0.61 (103.2) | 0.68 (123.1) | 0.56 (102.1) |
| VT2 (0.6; rough 15c0cb41, film bb8413a5) | 0.59 (98.0) | 0.54 (91.1) | 0.51 (92.4) | 0.49 (89.8) |
| VT3 (0.75; rough 7684bf7a, film 302019fd) | 0.43 (72.5) | 0.43 (73.6) | 0.38 (68.0) | 0.40 (72.8) |
| VT1 (1.0; rough 4fdb18a1, film 4eb56239) | 0.18 (29.3) | 0.24 (41.1) | 0.15 (26.4) | 0.22 (40.1) |

VT3 is the kind nearest the copy's 0.42 on both tiers (`chainv3.sh`, `chainv4.sh`, `chainvt.sh`; one change a trial:
the share of the turn). The upper row reads 167.1 rough and 170.2 film in the game's room, 180.6 and 181.7 on the
bench, the same in every kind.

Whose teeth stand one over another at the right end of Vince's lower row on b29's view (B2438 (4)): the piece's own
lower row (part 2), its back teeth seen along the arch from the seat's eye; through the part mask every px of that
stack is part 2, and the fit's report shows all 11,663 triangles of the head's shipped inside taken out.

B2483 (1): the row's bar is the tongue over the upper row at the laugh's peak in the game's room inside 0.34 to 0.50 on
both tiers: VT3 0.43 and 0.43. That the tongue's outline can be told from the hollow (`vedge.py`: per column where the
hollow stands straight above the tongue, 3 px of tongue 2 to 4 px under the edge less 3 px of hollow 2 to 4 px over
it, the median): VT3 rough 40.4 lum over 100 columns, film 70.0 over 108; VT1 rough 11.0, film 37.2; WN 91.9, 83.8.

### The landing (B2434 (5)): VT3 on the pair of 85191cf93

`fit/vince.json` is VT3's recipe with the scowl among the fit's faces (kind VT3n); `build.sh vince 85191cf93
pipeline/heads/vince/tripo/built` (`landv.sh`) gives public/assets/men/vince-head.rough.glb blob c0635363 (3,132,344 B)
and vince-head.film.glb blob 5012cb3e (8,418,816 B). None of the head's builder's files is changed. c6730e3f and
138bdecc on agent/head-vince are trials he has not named.

Three mends between the trial VT3 and what is landed, each found by bar 7 (`gate_vince.sh`, `gate_vince_one.sh`,
`gatecmp.py`: tsc and tests/faces.*.test.ts, tests/talk.mouth-drawn.test.ts, tests/scene.vince.*.test.ts on merge 31's
tree b09bcdfe5, 33 files, 188 tests; tsc 0 errors; the control is the unfitted pair of 85191cf93):

| pair | failed | passed | which |
| --- | --- | --- | --- |
| control (film 94558afb, rough f12b7c71) | 0 | 177 | |
| VT3 (film 302019fd, rough 7684bf7a) | 5 | 172 | tangents (rough); the lower lip's fold, 19 points (rough); scowl 1 point (rough); the count's own check (film, rough) |
| VT3m (film 0967911c, rough 66ccf4cd) | 3 | 174 | scowl 1 point (rough); the count's own check (film, rough) |
| VT3n, landed (film 5012cb3e, rough c0635363) | 2 | 175 | the count's own check (film, rough) |

1. The piece's tangents (`fit_mouth.py`, VT3m). Vince's rough head carries the normal picture's frame at every point; each
   new point of the piece carried a copy of one old tooth's tangent (furthest from square to its normal 0.996, 547 of
   549 points). Each now carries a unit tangent square to its own normal, hand +1 (the test prints 6,240 points,
   furthest from square 6.66e-8). The piece reads one flat texel of the normal picture (128, 128, 255).
2. The head's lists of points (`fit_mouth.py`, VT3m). The fit takes points out and numbers the rest again; the head's
   `extras.skinBehindTheLips` kept its old numbers (rough: highest 7,364 in a file of 6,240 points; film: 3 of the named
   points were hair), so the test of the lower lip's fold read other points on both tiers. The list is now numbered
   again and loses the points that went out with the old inside: rough 144 of 144 kept, film 896 of 946 (`fold19.py`;
   the test prints rough 30 points and film 144, none over 0.5 mm; the control 30 and 151).
   `samedraw.py` VT3 against VT3m: POSITION, NORMAL, COLOR_0, TEXCOORD, _PART, the triangles, the 68 shapes and their
   normals the same number for number on both tiers; TANGENT alone differs, at the piece's 549 points on rough.
3. The scowl (`fit/vince.json`, VT3n). The room-making goes through the fit's own faces, and the scowl of
   pipeline/heads/vince/presets.json (a mix) was not among them: one point of an upper tooth (man's left, x +20.5,
   y -89.6, z +43.7 mm in the scowl) lay 0.82 mm in the flesh on rough (`through.py`). With the scowl in the list the
   piece gives way in the scowl's leading shape. `shapediff.py` VT3m against VT3n: mouthShrugLower alone differs: rough
   19 points (15 of one upper tooth, 4 of gum), farthest 2.31 mm; film 3 points of gum, farthest 1.37 mm. The presets
   that use mouthShrugLower are scowl (0.8) and sideEye (0.25); rest, laugh and smile do not, so the stills and rows
   below, drawn on VT3's and WN's files, stand for the landed pair in those faces.

Bar 7 NOT MET by one row on both tiers, not mended here: "the count has its eyes open: lower teeth pushed 6 mm down
through the floor of the mouth are counted" asks more than 10 points and gets 0 (control: film 138, rough 58). The
count is not blind on the piece (`through.py`, the same count outside the test: rough 9 points at a push of 10 mm,
54 at 20 mm; film 0 to 15 mm, 83 at 20 mm); the piece's hollow lies further under its lower teeth than the head's own
inside did (straight down from the lower teeth to the nearest skin or lining: least 7.0 mm rough, 15.0 mm film; the
head's own 0.1 mm), so a push of 6 mm ends in the hollow, not in the flesh. The test is not changed here and no
hidden point is added to the piece to pass it; it is said to the faces' owner and to Vince's head's builder.

Bar 5: the piece is 4,234 triangles on film (cap 6,000) and 848 on rough (cap 900), the lip band's 122 and 46 in them.
Bar 6: the rough file is 4 draws, 1 of them casting, as the head came (the faces' test of it passes).

The body's row (bar 1 as B2139 (4) and B2438 (1) rule it: the far green sheet over the piece's picture and the painted
blue body in the box of the opening between the lips grown 4 px; `vdraws.sh`, `vsfre.sh`, `sfsum.py`; one draw a tier,
four faces by the seat and the three face views at 13.3 degrees upright, on WN's files, whose points are VT3's):

| tier | stills | far sheet over the piece | body in the opening's box | far sheet inside the head off the piece (the shell's) |
| --- | --- | --- | --- | --- |
| rough | 16 | 0 px | 0 px | 579 px: 144 or 145 px in each seat still at x 668 to 680, y 20 to 72 (a gap between strands of the rough hair), 1 px |
| film | 16 | 0 px | 0 px | 0 px |

The film control (`vctl.sh`, the probe's green shell inside the head, faceLeft34, the widest speech): with the piece
given no area 21,361 green px show through the mouth; with the piece in, 2 px, the same 2 px in both stills, on the
neck's skin at x 893, y 836 to 837.

Bar 4 NOT MET, found on these stills (`opieces.py`: the opening split into its joined pieces): from the right
three-quarter view a strip of the piece's lining (part 5) stands along the far cheek's and jaw's outline where no front
of the skin covers it: film rest 135 px (x 667 to 673, y 626 to 686), film smile 297 px (x 664 to 674, y 596 to 661),
film laugh 67 px (x 628 to 633, y 698 to 724), rough laugh 89 px (x 625 to 630, y 613 to 640); rough rest and smile
none. The fit's own count of points through flesh is 0 on these faces and does not see it. Not mended in this commit.

The lower row (B2483 (3)), a row seen failing, no mend yet (`f2rows.py`, `rowratio.py`): the lower row's seen height
over the upper row's at the laugh's peak from the seat's eye: the copy of F2 0.50 (14 px and 7 px); rough 0.96 (28 and
27 px); film 1.17 (24 and 28 px; the tallest lower column 58 px, the back teeth one over another at the right end).
`jawtravel.py`: jawOpen's mean step on the lower teeth: the head's own files rough -37.27 mm, film -37.66 mm; the fitted
pair rough -40.21 mm, film -39.21 mm: the two tiers travel alike on Vince.

`openeye.py` (B2483 (4), for the faces' owner): the opening's tallest column over the eye distance at the fit's laugh
face from the front: rough 0.39 to 0.40, film 0.35 to 0.40 (the pupils' centres are the loose end), the copy 0.28.

## B2434 (4), B2483 (3), B2566 (1): Sal's lower row on the pair of 231c197cb (Dec 7, 7:00 to 7:50 AM)

The row (`lowrow.py`): the lower teeth's strip over the upper's at the laugh's peak, bench part masks, seat 26.3 degrees
upright and front 13.3 degrees upright; the copy of F1 0.25; bar 0.15 to 0.35. Pair: commit 231c197cb,
public/assets/men/sal-head.film.glb blob 28d6c4d5, sal-head.rough.glb blob d0fa18c3. All MEASURED.

| kind | rough seat | rough front | film seat | film front |
| --- | --- | --- | --- | --- |
| P12T3H (the landed recipe) | 0.76 | 0.69 | 0.80 | 0.62 |
| L1 (`lowerRowUpAtJawOpenMm` rough 3.0 to -7.0, film 0 to -10.0) | 0.42 | 0.26 | 0.45 | 0.38 |
| L2 (rough -9.5, film -15.0) | 0.33 | 0.22 | 0.55 | 0.42 |
| L3 (L1 with `lowerRootsCutToMm` -7.0) | 0.17 | 0.11 | 0.27 | 0.16 |
| L4 (rough as L2, film as L3: `sal.L4.json`) | 0.33 | 0.22 | 0.27 | 0.16 |

L4 meets the bar at all four views; its files are L2's rough (blob a6e7b384) and L3's film (blob c01636f2) byte for
byte. Through the flesh 0 points over 13 faces on both tiers; piece 897 triangles rough, 4,471 film. Why film did not
answer the drop alone: at jawOpen 1 the lower teeth's roots met the mouth's floor and the room-making stepped each whole
tooth back up (L1 12 teeth 3.6 to 6.35 mm, L2 to 10.6 mm); `lowerRootsCutToMm` lays the roots under a height (the
piece's own mm) flat on it, so nothing of a tooth stands in the floor. A fit without the setting is byte for byte as
before. Widest speech, L4 against P12T3H: rough 0 px differ by more than 8 of 255; film 54 px (seat) and 200 px (front),
a strip at the lower teeth's foot. Not landed: sheet `sl4` (A = L4, B = P12T3H) is with the readers.

Bar 7 on this pair (`gate231.sh`, `gsum.py`; the tree of 231c197cb, 68 files, 332 rows, the browser-starting files left
out): tsc 0 errors; 3 failed with no piece, the same 3 with P12T3H and with L4, 0 rows differing. NOT MET by the letter;
it is read again at the landing on the join's scratch (B2586 (2)).

## B2566 (3), (4), B2586 (3): Vince's four rows, seen failing before any mend (Dec 7, 8:04 AM)

On the landed pair (783359e88: public/assets/men/vince-head.rough.glb blob c0635363, vince-head.film.glb blob 5012cb3e),
the laugh's peak. ROOM = the game's room on b29's view from the seat's eye, 13.3 degrees upright (`vb29.sh`, plain and
part mask); BENCH = the bench's front view, 13.3 degrees upright (`vbench.sh`). Stills by `chainvr.sh`. The copy = a
copy in /tmp of F2's laughing mouth, read the same way (`tplace.py copy`, `vlow.py copy`). All MEASURED.

| row | the copy | bar | rough ROOM | rough BENCH | film ROOM | film BENCH |
| --- | --- | --- | --- | --- | --- | --- |
| A, the tongue's top place in the gap between the rows, by lum (by mask) (`tplace.py`) | 0.65 (0.56 to 0.71) | 0.50 to 0.80 | 0.27 (0.11) NOT MET | 0.35 (0.30) NOT MET | 0.15 (0.14) NOT MET | 0.35 (0.34) NOT MET |
| B, the top edge's step, SOFT (`tplace.py`) | 0.33 (0.24 to 0.40) | 0.20 or more | 0.46 passes before any mend | 0.34 passes before any mend | 0.04 NOT MET | 0.04 NOT MET |
| C, the lower strip over the upper (`vlow.py`) | 0.50 | 0.40 to 0.60 | 0.96 NOT MET | 0.87 NOT MET | 1.17 NOT MET | 0.95 NOT MET |
| D, the stack: the lower row's tallest column over its median; columns over 1.5 times it (`vlow.py`) | 1.29; 0 | 1.5 or less and 0 columns | 1.27; 0 passes before any mend | 1.24; 0 passes before any mend | 2.07; 35 of 154 columns at 0.69 to 0.91 of the row NOT MET | 1.23; 0 passes before any mend |

Trials on these rows: `chainvl.sh <name>` (the fit `vince.<name>.json`, the stills, the rows).

## B2586 (4): Vince's trials on the four rows, one change each (Dec 7, 8:10 to 9:33 AM)

Every kind is fitted over the pair of commit 85191cf93 (agent/head-vince: pipeline/heads/vince/tripo/built/
vince-head.rough.glb blob f12b7c71, vince-head.film.glb blob 94558afb) by `chainvl.sh <name>` from
`vince.<name>.json`; no built head in the tree is changed by any of them. Cells: rough ROOM / rough BENCH / film ROOM /
film BENCH, the laugh's peak, read as in the section above. SHARE = the tongue's lum over the upper row's (`vshare.py`;
the copy's band 0.34 to 0.50, read in the room). Through the flesh 0 points over 11 faces and the piece 848 triangles
rough, 4,234 film in every kind. All MEASURED.

| kind (the one change) | A by lum, 0.50 to 0.80 | B, 0.20 or more | C, 0.40 to 0.60 | D, 1.5 or less, 0 columns | SHARE |
| --- | --- | --- | --- | --- | --- |
| VT3n, landed | 0.27 / 0.35 / 0.15 / 0.35 | 0.46 / 0.34 / 0.04 / 0.04 | 0.96 / 0.87 / 1.17 / 0.95 | 1.27 / 1.24 / 2.07 (35 of 154 columns) / 1.23 | room 0.43 / 0.43 |
| VL1: lowerRowUpAtJawOpenMm -12 | 0.26 / 0.29 / 0.14 / 0.25 | 0.41 / 0.34 / 0.04 / 0.03 | 0.71 / 0.59 / 0.67 / 0.47 | film ROOM 2.69 | not read |
| VL2: rough gets the roots' cut to -7.0; film's amount -13.5 | 0.25 / 0.28 / 0.17 / 0.24 | 0.40 / 0.34 / 0.04 / 0.03 | 0.64 / 0.51 / 0.67 / 0.44 | film ROOM 2.56 | not read |
| VL3: rough's amount -14.5; film gets lowerBackSink z -8 to -20, 6 mm | 0.25 / 0.28 / 0.17 / 0.24 | 0.40 / 0.36 / 0.04 / 0.03 | 0.62 / 0.53 / 0.58 / 0.46 | 1.22 / 1.19 / 1.29 / 1.31, 0 columns | not read |
| VT4: VL3 + the tongue's step -5.5 mm in each smile shape | 0.54 / 0.67 / 0.53 / 0.68 | 0.22 / 0.15 / 0.05 / 0.06 | as VL3 | as VL3 | 0.42 / 0.35 / 0.45 / 0.42 |
| VT5: VT4 + tongueDown 0.25 back, 1.2 front, the whole depth | 0.66 / 0.73 / 0.53 / 0.68 | 0.27 / 0.16 / 0.17 / 0.12 | as VL3 | as VL3 | 0.30 / 0.23 / 0.34 / 0.30 |
| VT6: VT4 + tongueDown 0.3 back, 1.3 front over z -33 to -6 | 0.62 / 0.73 / 0.55 / 0.69 | 0.22 / 0.16 / 0.12 / 0.11 | as VL3 | as VL3 | 0.45 / 0.37 / 0.47 / 0.43 |
| VT7: VT6 with the step -3.5 mm | 0.48 / 0.60 / 0.39 / 0.53 | 0.28 / 0.21 / 0.11 / 0.11 | as VL3 | 1.22 / 1.19 / 1.24 / 1.31 | 0.49 / 0.41 / 0.48 / 0.43 |
| VT8: VT7 with tongueDown 0.1 back, 1.4 front over z -33 to +16 (rough blob cb6f0240, film aefff408) | 0.55 / 0.64 / 0.43 / 0.57 | 0.36 / 0.26 / 0.23 / 0.18 | 0.62 / 0.53 / 0.58 / 0.46 | 1.22 / 1.19 / 1.24 / 1.31, 0 columns | 0.42 / 0.34 / 0.41 / 0.36 |

NOT MET on VT8: row A on film in the room (0.43), row B on film on the bench (0.18), row C on rough in the room (0.62).
What the trials showed: rough's room-making at jawOpen steps the lower teeth back up, so the jaw amount alone does not
lower rough's row in the room; film's stack at the right end of the lower row went with lowerBackSink; the tongue's
step lowers its top place and, past 7 mm, takes the room its shading needs; on film the lum steps at the tongue's top
edge where rough's climbs (VT7: 2 to 43 on film, 9 to 24 on rough).

Sheets by lot for the readers (`vlsheet.py`, outside the tree, the keys to the lead alone): vl (VT3n, VT4), vl2 (VT3n,
VT8). `chainsb1.sh <lot>`: Sal's bar 1 on a lot fitted over the pair of 231c197cb.

## VT9, VT10 and Sal's bar 1 on L4 (Dec 7, 9:50 to 10:10 AM)

VT9 = VT8 with one change on rough alone, `lowerRowUpMm` -0.35 mm in each smile shape (rough blob a64c83cb; film is
VT8's, blob aefff408). MEASURED, cells as above: row A 0.54 / 0.63 / 0.43 / 0.57; row B 0.36 / 0.27 / 0.23 / 0.18;
row C 0.57 / 0.46 / 0.58 / 0.46; row D 1.25 / 1.22 / 1.24 / 1.31 with 0 columns over; SHARE 0.43 / 0.35 / 0.41 / 0.36.
Rough meets rows A to D in both views. NOT MET: film's row A in the room (0.43), film's row B on the bench (0.18).
Film's tongue top (z -24 to -18 mm) stores a colour of 0.06 and under while the still reads lum over 40 there: the
shading (`tongueDown`) moves rough's place by lum and not film's. `vince.VT10.json` = VT9 with film's tongue step
-5.0 mm in each smile shape, not yet read.

Sal's views. MEASURED from the trace of the front view: Sal's upper teeth's middle stands at [-0.0003, 1.1795,
-0.6449] in the room, 0.214 m toward the table from the point `proof.mjs` aims its views at (MEN.mouth). So the far
three-quarter views (a neighbour's head in their line) and `left34Near`, `right34Near` (the eye 54 degrees to his
side, his mouth cut at the picture's edge) read part of his mouth only. `proof.mjs` and `trace30n.mjs` have two views
laid by his own face, `faceLeft34Near` and `faceRight34Near`: 40 degrees to each side of his face, 0.6 m from the aim
given with `--faceAim`, the same size in the picture as the far views; `viewang.py` reads them +40.0 and -40.2 degrees
round his up axis, 0.600 m from his upper teeth, 0 of the piece's 593 points outside the picture. They are not 3x and
not 6x. `sface2.sh`, `chainsb2.sh <lot>` draw bar 1 with them (one draw a tier: seat, front, the two near views).

Bar 1 on L4, rough (/tmp/sal231f/L4/sal-head.rough.glb blob a6e7b384 over the pair of 231c197cb; the body painted is
merge 31's), 16 stills, rest, smile, laugh, widest speech: far sheet over the piece 0 px in all 16; the painted body
in the box of the opening 0 px in all 16; the shell's px (far sheet inside the head, off the piece) 102 in the eight
near stills (3 to 22 a still, at the brow's height), 0 at the seat and the front. SEEN in the near stills at the
laugh and the widest speech: the lower row shows as a short group of teeth at the middle of the lower lip, no teeth
toward the corners; jagged red edges stand along the upper lip's inner edge and at the corners.

`redrow.py <plain> <mask> <box>` (B2566 (6)): px of the piece's gum and of its lit lining in the mouth's box, by the
part mask. At the laugh, 13.3 degrees upright (rough room / rough bench / film room / film bench): GUM, VT3n 89 / 121 /
31 / 102, VT9 295 / 121 / 31 / 102; LINING LIT, VT3n 132 / 259 / 187 / 161, VT9 144 / 279 / 205 / 202. By the mask the
red strip over the upper row's left end and the red wedge under the lower row's middle on film in the room are the
head's own skin (grey in the mask), not the piece.

Bar 1 on L4, film (/tmp/sal231f/L4/sal-head.film.glb blob c01636f2), the same draw, 16 stills: far sheet over the
piece 0 px in all 16; the painted body in the box of the opening 0 px in all 16; the shell's px 500 over the eight
near stills (45 to 82 a still, y 225 to 284), 0 at the seat and the front. So bar 1 on L4 reads 0 px and 0 px on both
tiers over seat, front and both near views laid by his face, at rest, smile, laugh and the widest speech.

The short group of lower teeth, L4 against P12T3H (`chainsb3.sh P12T3H rough`: the two near views, laugh and widest
speech, rough blob 2391382b; 4 stills, 0 px and 0 px, shell's 43 px). SEEN side by side: the lower row shows as a
short group of teeth at the middle of the lower lip in P12T3H as in L4, at the laugh and at the widest speech, from
both sides; it stands a little taller in P12T3H at the laugh. So the group is not L4's lowering. On film (L4) at the
widest speech one back tooth stands over the front lower teeth from both sides.

VT10 = VT9 with one change on film alone, the tongue's step -5.0 mm in each smile shape (film blob 0d67bd93; rough is
VT9's, blob a64c83cb). MEASURED, cells as above: row A 0.54 / 0.63 / 0.54 / 0.67, all four in 0.50 to 0.80; row B
0.36 / 0.27 / 0.20 (0.2000, at the line) / 0.16; row C 0.57 / 0.46 / 0.58 / 0.46; row D 1.25 / 1.22 / 1.29 / 1.31
with 0 columns over; SHARE 0.43 / 0.35 / 0.39 / 0.34. NOT MET: row B on film on the bench (0.16). Sheet by lot vl3
(VT3n, VT10), outside the tree, the key to the lead alone.

Film's light on the tongue, two probes on VT9's film file in the game's room (`zeropart.py`, `probelum.py`; laugh's
peak, 13.3 degrees upright). MEASURED: with the tongue's stored colour at 0 and its normals as fitted (mean
[0, -0.02, -0.96], turned to the back by `towardByPart`) the still reads lum 22.4 over the top 12 px of the tongue
(whole tongue 17.6; the hollow 5); with the stored colour at 0 and every tongue normal set to [0, 0, 1] it reads 0.0
(whole tongue 4.1). So film lays a light no stored colour takes away on a tongue whose normals face away from the eye.

VT11 = VT10 with one change on film alone: the film section carries its own `oneLight` without `towardByPart`, so
film's tongue is turned toward [0, -0.4, 1] as the lining is (film blob 57a9bb89; rough is VT9's, blob a64c83cb).
MEASURED on film, room / bench: row A 0.69 / 0.75; row B 0.25 / 0.14; row C 0.58 / 0.46; row D 1.29 / 1.31, 0
columns; SHARE 0.14 / 0.11 (the tongue reads lum 23.7 and 19.2). NOT MET: SHARE under its band 0.34 to 0.50 in both
views, row B on the bench. VT11 is dropped; VT10 stays the kind to go on from.

VT10 in the light's own tree with the light's cut (`chainvc.sh VT10`: /tmp/wtlight, agent/b2388-vince-mouth-box at
2ed3193b5, lights.ts blob 5f5b394a, b29's view, 13.3 degrees upright, rest and laugh's peak, plain and part mask).
MEASURED at the laugh, rough / film, beside the same kind over merge 31 without the cut in brackets: row A 0.48
(0.54) / 0.52 (0.54); row B 0.39 (0.36) / 0.18 (0.20); row C 0.57 (0.57) / 0.58 (0.58); row D 1.25 / 1.29 with 0
columns (the same); SHARE 0.54 (0.43) / 0.42 (0.39); tongue lum 90.8 / 73.2; hollow lum 13.8 / 13.0; gum 295 px (209
lit and red) / 31 px (4); lining lit 150 / 260 px. NOT MET with the cut: rough's row A (0.48 against 0.50 to 0.80),
rough's SHARE (0.54 against 0.34 to 0.50), film's row B (0.18 against 0.20 or more).

B2566 (6), the red pieces between the lips at rest (`restrow.py`, the same stills at rest, the box of the lips' line
x 500-790, y 452-500): bright and red px rough 3,493, film 3,010; by the part mask 3,418 and 2,859 of them are the
head's skin, 75 and 151 an edge's mix or a thing of the room, and 0 are the piece's. The piece shows 71 px (rough)
and 3 px (film) of unlit lining at rest in that box (91 and 24 in the mouth's whole box). So the row for the piece
reads 0 px at rest and was not seen failing: the bright pieces at rest are the head's skin under the light.

B2666 (4), Sal's upper row against his upper lip (`upgeo.py`, read from the file, no draw; `nolips.py`, `sal124.sh`
for the stills at F1.03 tick 124). See the mail of the day for the numbers.

B2666 (4), the stills (`sal25.sh`, `uprow.py`; proof.mjs views `faceFrontNear`, `faceFrontHighNear`, flag `--faceHigh`).
MEASURED Dec 7 on L4 (rough blob a6e7b384, film c01636f2, over Sal's pair 231c197cb), the fit's laugh with jawOpen
0.4435 baked, 0.379 mm a px. Level: the row hangs 8.3 mm (rough) and 6.4 mm (film) under the lip's edge, the same at
mouthUpperUp 0.1183 and 0.5. The eye 25 degrees above (a head pitched 25 degrees down): 0 px of the row seen on both
tiers at both weights; with the lips' skin left out a sliver 1.5 mm (rough) and 1.9 mm (film) tall comes into view and
the lip's edge stands 3.0 and 3.4 mm under the tips there. The file read of `upgeo.py` for 25 degrees (0.2 to 0.3 mm
showing) is withdrawn; the cause of the 3 mm between them was not found.

B2715, Sal's upper row at the peak of each laughing row with a sound on the join (`salpeaks.ts` run with tsx from the
tree: the tick at which the jaw's drive of the game's own laughSoundAt is highest; `salrows.sh`, `uprow1.py`). Six of
the ten rows of SAL_LAUGH_POOL_IDS have a sound file (F1.03 tick 136, F1.04 56, D1.r01 14, D1.r03 10, B2.r01 32,
G5.r01 26); F1.01, F1.02, F1.05 and D2.r02 have none. MEASURED on L4, the game's page over merge 31, view front 13.3
degrees, 0.333 mm a px, SEEN by column over the whole row: rough 10.5, 12.3, 10.7, 9.7, 13.0, 10.7 mm; film 9.7, 11.3,
9.7, 9.0, 12.0, 9.7 mm (the rows in the order above). The lowest is film D1.r03 at 9.0 mm.

B2676 (1), Vince's opening (`vopen.py`, `islands.py`; rough room / rough bench / film room / film bench). MEASURED:
VT10 OPENING OVER UPPER 2.30 / 2.36 / 2.71 / 2.66; VT12 (the floor lifted 1.0 mm) 2.21 / 2.26 / 2.58 / 2.47; VT13 (VT12
with the upper row lowered, film 1.9 mm, rough 0.9 mm by the file) 1.90 / 1.98 / 1.97 / 1.93 with LOWER OVER UPPER
0.58 / 0.49 / 0.59 / 0.45. The gum through the skin under the lower lip on rough: VT10 332 / 601 px, VT12 and VT13
605 / 1,109 px. VT14 (the floor lifted once more) is the next trial.

CORRECTIONS to the three notes above (found 12:36 PM, said in Report 86). (1) `proof.mjs` lays its own sound over every
voice file (PEAK_SOUND: 4.0 s, one burst 0.1 to 3.5 s, level30 -10 dB), so the page's stills are driven by that and not
by each row's own file. MEASURED with `peakcmp.ts` (tsx, from the tree): at each row's peak tick the page's sound gives
jaw 1.000 and hold 1.000 as the row's own sound does (D1.r03 tick 10: hold 0.926 against 1.000), so the six rows above
stand at the jaw's peak. (2) "The list" named above (SAL_LAUGH_POOL_IDS) was a misreading of "with the list read"; it is
UNKNOWN whether the proof's page reads the sound's list as the game's take does. (3) The "tick 124" stills of Sal were
at the page's constant peak (jaw 1.000); on F1.03's own sound tick 124 gives jaw 0.071 (`jawat.ts`). The readers' f124
is frame 124 at 30 fps = tick 248, where F1.03's own sound gives jaw 0.986; the proof's page cannot draw tick 248 (its
row ends at tick 240).

B2753, Sal, the join's pair beside L4 (`salpic.sh`; F1.03 tick 136; front 13.3 degrees and seat 26.3 degrees, both
tiers; the page over merge 31, not the join's tree). Heads: the join's pair of ff5c27d6, rough blob 9a9ba351, film
c3ea75cb; L4 over 231c197cb, rough a6e7b384, film c01636f2. SEEN: on the join's pair the upper teeth are one bright
unbroken band on a slant with dark faceted shards under it; on L4 separate teeth with dark lines between them, a V-gap
between two teeth at the left on rough, ragged lip edges, no lower row, the mouth open far wider than the copy of F1's.
Dry run of L4's recipe, unchanged, over the heads of 68fc84b0a on agent/sal-k6-on-ff5c27d6 (`fitsalP.sh` with SALIN and
SALFROM; in rough blob 884d7eb4, film 08b8cfbe; nothing kept in the tree): 0 FAILED lines, throughTheFlesh 0 points
over 13 faces on both tiers, the lip loop closed (66 / 71 points), the room at rest notCleared 0, the piece 875 and
4,231 triangles, primitives 5 / 7 and materials 4 / 6 as the head it was laid over; out rough blob 38299bc8, film
a6490996. No still of that pair was drawn.

B2676 (1), B2753, Vince (rough room / rough bench / film room / film bench; over merge 31, no cut). MEASURED: VT14
(rough blob 8a70c010, film 8c798609) OPENING OVER UPPER 1.84 / 1.88 / 1.86 / 1.81 (1.6 to 1.9), LOWER OVER UPPER 0.65 /
0.56 / 0.69 / 0.56 (0.5 to 0.7); FIRST LIFT 0.29 / 0.44 / 0.35 / 0.56 against 0.40 to 0.55; TONGUE ACROSS 0.65 / 1.00 /
0.62 / 0.93 with 41 / 0 / 42 / 12 columns bare at the right; the rough gum through the skin 81 / 169 px, film 0 / 0.
VT15 (rough alone: gumDepth.lower 0.55 to 0.38; rough blob 63b50e04; film is VT14's) ISLANDS 0 / 0 px on rough, the
other rows of rough as VT14's. VT16 (the tongue 7 mm forward at the laugh) is the next trial; `tgeo.py` reads the
tongue's and the lower row's reach from the file.

B2776, Sal on the game's own take with the list read (`proof.mjs --take <line> --frames <n>`: makeTake with the line on
night.later, loadTake, frame, setCamera, still; no sound of the page's replaced; `saltake.sh`). L4's recipe, unchanged,
laid over the heads of d568e754a on agent/sal-k6-on-ff5c27d6 (rough in blob c444849f, film 08b8cfbe as at 68fc84b0a):
0 FAILED lines, throughTheFlesh 0 points over 13 faces, the lip loop closed, the room at rest notCleared 0, the piece
875 / 4,231 triangles; out rough blob 88be288f, film a6490996 (kept in /tmp only). Sheet sl5 (`sl5sheet.py`): the
join's pair of ff5c27d6 beside that pair, by lot in each row, a copy of F1's laughing mouth at the left; F1.03 frame 124
(tick 248, take sha256 3c3cf0ab...) and D2.10 frame 35 (tick 70, take 4ec7295e...; frame 35 is the faces' owner's row,
D2.10's sound file carries no laugh's bursts at merge 31 and the peak was not measured), rough and film, front 13.3
degrees and the seat at 26.3 degrees (the seat's cells at twice their size); the page over merge 31, not the join's
tree. Counts on L4's cells at F1.03 frame 124 (`upcount.py` with the head painted by part, `maskhead.py`; rough front /
rough seat / film front / film seat): dark lines between teeth 8 / 8 / 6 / 6; teeth with a level foot 7 of 9 / 7 of 8 /
5 of 7 / 6 of 7; the V in the row 1 / 1 / 0 / 0, 16 and 10 columns wide, and by the paint it is the head's skin seen
from its back (the lip's inner side) hanging over the row, not a gap between teeth; turns of 3 px or more in the
lip's edge over the row 6 / 4 / 3 / 0; the lower row 0 px in all four; the tongue 0 / 88 / 47 / 197 px.

VT16 (the tongue 7 mm forward at the laugh; rough blob e0eeafb1, film 61a4027a), rough room / rough bench / film room /
film bench: TONGUE ACROSS 0.70 / 1.00 / 0.69 / 0.93 with 35 / 0 / 35 / 11 columns bare at the right (VT14/VT15: 41 / 0 /
42 / 12); FIRST LIFT 0.31 / 0.46 / 0.37 / 0.56; OPENING OVER UPPER 1.84 / 1.88 / 1.86 / 1.81; ISLANDS 0 px in all four.

VT17 to VT19 (B2676 (5), (2): the hollow's shade by height, `hollowShade`, one change against VT16; `vright.py` reads the
lower 0.4 of the gap between the rows in the columns without the tongue at the picture's right, over the same in the
tongue's columns). BARE OVER TONGUE, rough room / rough bench / film room / film bench: VT16 0.12 / no bare columns /
0.11 / 0.11, the bare run's upper / middle / lower third 11.4 / 10.8 / 12.3 lum on rough room and 4.5 / 5.8 / 7.7 on
film room. VT17 (top 0.8, bottom 8.0 over the bag's whole height, rough only): 0.62, thirds 54.9 / 57.4 / 65.7, the
hollow 119,35,28 beside the tongue's 131,45,39, one flat red. VT18 (1.0, 7.0, -146 to -112 mm, rough only): 0.29,
thirds 21.0 / 21.6 / 30.7, a dark wedge between the tongue's end and the lit far wall. VT19 (1.0, 10.0, -146 to
-100 mm; rough blob a9987f2b, film 10f74309): 0.53 / no bare columns / 0.54 / 0.48; thirds 38.2 / 43.2 / 57.1 on rough
room, 16.0 / 23.8 / 40.6 on film room, 9.1 / 15.5 / 27.5 on film bench. VT19's other rows: OPENING OVER UPPER 1.84 /
1.88 / 1.86 / 1.81; LOWER OVER UPPER 0.65 / 0.56 / 0.69 / 0.56; FIRST LIFT 0.33 / 0.48 / 0.33 / 0.44; TONGUE ACROSS
0.70 / 1.00 / 0.69 / 0.93 (the tongue's own columns do not move with a shade); ISLANDS 0 px in all four; 0 points
through the flesh in the 11 faces of each tier. Over merge 31, without the light's cut.

VT20, VT21 (B2676 (2), the tongue's top; one change against VT19, the tongue lower at the laugh). `vopen.py` carries a
new row, TONGUE TOP BY MASK (the tongue's first px down each column's gap by the part mask, as a share of the gap):
with the lining's fall of shade FIRST LIFT reads the lining's lift and no longer the tongue. By mask, rough room /
rough bench / film room / film bench: VT10 0.35 / 0.48 / 0.49 / 0.64; VT16 and VT19 0.27 / 0.42 / 0.39 / 0.58; VT20
(1.36 mm, rough only) 0.32 / 0.49; VT21 (3.2 mm on rough, 0.7 mm on film; rough blob da505135, film 6063a208) 0.41 /
0.57 / 0.43 / 0.61 against 0.40 to 0.55. The room's cells read the tongue's top 0.15 to 0.17 higher in the opening
than the bench's on rough and 0.18 to 0.19 on film, and the band is 0.15 wide: no height of the tongue stands in the
band in both views; VT21 takes the room (B2715). VT21's other rows: OPENING OVER UPPER 1.84 / 1.88 / 1.86 / 1.81; LOWER
OVER UPPER 0.65 / 0.56 / 0.69 / 0.56; TONGUE ACROSS 0.67 / 1.00 / 0.69 / 0.93 (38 / 0 / 35 / 11 bare at the right);
BARE OVER TONGUE 0.65 / no bare columns / 0.58 / 0.51; ISLANDS 0 px in all four; 0 points through the flesh over 11
faces a tier; piece 848 / 4,234 triangles. Sheet vl4 (`vlsheet.py` with VLFOOT=0: no words at the foot, the head's
commit in each cell's label): VT10 beside VT21 by lot, a copy of F2's laughing mouth at the left. The room's cells in
these sheets are b29's view from the seat's eye at 13.3 degrees upright.

### Vince VT22, VT23: the tongue's colour (knob `tongueTint`); the flake and the strip; Sal's L4d5 landed (B2831)

`tongueTint` (fit_mouth.py, after tongueDown): the tongue's vertex colour times three factors (red, green, blue), one
set a tier or one for both. VT22 (VT21 + 1.5, 3.75, 3.45; rough only): tongue's mean in the room 149,96,82, on the
bench 133,83,70. VT23 (VT21 + 1.5, 2.6, 2.45, both tiers; aim 150,80,70, saturation 0.55 or less): rough room
149,77,65, rough bench 132,66,55, film room 136,68,51, film bench 122,59,44; saturation 0.56 in the rough room and
0.63 in the film room: NOT MET on both tiers. 0 points through the flesh; piece 848 / 4,234 triangles. The branch
agent/mouth-inside (e4b339b1f, another builder's) carries a knob of the same name, written apart from this one.

The red flake under the middle of Vince's lower teeth and the strip at the left corner on film (`maskloop.py`: the
head's seam skin painted orange, the piece's parts in their mask colours): both stay grey in the paint and both stand on
the bare pair (pipeline/heads/vince/tripo/built/vince-head.film.glb, blob 94558afb at 85191cf93) with no piece in it.
They are the head's skin (B2831 (4)); nothing in the piece moves for them.

`vopen.py` prints TONGUE TOP BY MASK first and names it the read of the tongue's top since VT21 (B2831 (3)); FIRST
LIFT is printed beside it and is no longer the read.

Sal, L4d5 landed (B2831 (1)). Both readers on sheet sl5: L4 over the pair of d568e754a nearer the copy of F1 than the
join's kind (pair of ff5c27d6) in all eight rows. `landsal.sh`: fit/sal.json took trials/sal.L4.json and build.sh made
the pair again from d568e754a (agent/sal-k6-on-ff5c27d6, public/assets/men): public/assets/men/sal-head.rough.glb blob
88be288f, sal-head.film.glb blob a6490996, the trial's two files byte for byte. FOUND while landing: with
`pieceOptions` (--tongueRound --tongueGroove) as the landing of 3448253d5 carried them, build.sh gives another pair
(rough blob 2b16428e, 897 triangles in the piece; film e3f5aaec, 4,471), because the trials' tool `fitsalP.sh` hands
fit_mouth.py no --piece: every kind of the L series was fitted with the piece of no option, and the readers read that
one. fit/sal.json therefore carries an empty `pieceOptions`; the piece is 875 triangles on rough and 4,231 on film, 0
points through the flesh on both tiers. L4d5 with the rounded, grooved tongue is not drawn and not read.
The 1 px dark upright line on the cheek in the join's rough cells of sl5's rows 5 and 6 is in the join's stills (D2.10
frame 35: front x 322, y 495 to 659, darker than both neighbours by 8 lum or more in 128 of 164 rows; seat x 431, y 517
to 630, 92 of 113 rows), not in the sheet's making; L4d5's stills carry 0 and 1 such rows at the same places.
ROWS NOT MET on L4d5, by name (no test's mark is changed for them): bar 1 as a whole (the far three-quarter views are
not drawn); on rough a red-brown wedge in the tooth row and a peak of lip over the teeth (rows 1, 2, 5, 6 of sl5); on
film one tooth at the left hanging lower and the last tooth by the cigar taller and pointed (rows 3, 4, 7, 8); no
lower teeth in any cell (0 pieces of 30 pale px against the copy's strip of 885 px); the row one even tone against the
copy's fall from 186,160,142 to 111,80,70; the rough hollow's older row (15.8 against 12 to 15, read on the pair of
abe087ed5, not read again here); bars 2 and 3 UNKNOWN; bar 7 (below).
B446's line for L4d5 (`b446.sh`), MEASURED in /tmp/wt231 on the join's tip 0d91cf4e4 (agent/whole-game-scratch-next21,
the newest join pushed that was found; ff5c27d6 is under it), laid there by files (src, tests, tools, scripts, config
whole; public, kit and pipeline outside pipeline/look by the 787 files that differ from 231c197cb; every file of src,
tests, tools, scripts, config, public and kit then equal to 0d91cf4e4's blob but Sal's pair, which is L4d5's):
tsc --noEmit 0 errors (979 files of the project read). tests/table.dealjoin.test.ts 5 passed of 5, 57.57 s by vitest's
line, but the npx that started it ended with status 143 (Terminated) 52.7 s in while vitest ran on and printed its
whole report, cause UNKNOWN; run again alone with node called directly: 5 passed of 5, 60.23 s, exit 0.
tests/shop.economy-stress.test.ts 12 passed of 12, 72.23 s, exit 0 (its first 5 s ran beside the end of the first
dealjoin run). tests/hands.playthrough.test.ts 6 passed of 6, 46.33 s, exit 0. No time limit lengthened, no test
skipped, no mark changed. The faces' tests (bar 7) are NOT run on this pair: the last read is L4 over the pair of
231c197cb on merge 31's tree, 3 failed, the same three as the control, 0 rows differing; not called MET.
A newer pair of Sal's head was named at 2:34 PM MT by its builder (f89b5ffd8 on agent/sal-k6-on-ff5c27d6: rough blob
99bf4728, film 51e127a6, both files changed against d568e754a); L4 is not fitted to it here.

## B2861, B2870 (3:17 PM MT, clock read): Sal on the pair of c16ca651f; Vince VT24 to VT28

Names. VT24 = VT21 with the tongue's tint by tier (accepted as measured, B2870 (3)). VT25 and VT26 are two rough trials
of the tongue's width made before B2870 came (neither moved the bare columns in the room; kept as recipes, not carried).
What B2861 (5) called "VT24" and B2870 (3) called "VT25" is VT27 here. VT28 is the lower teeth's share.

Sal. The joiner did not lay 6d78b11c9 (no files by path, B1284; one Sal pair on the line). Sal's head's new pair
(c16ca651f on agent/sal-k6-on-ff5c27d6: rough blob 99bf4728, film 51e127a6) came to agent/whole-game-inhand at
474cb154d. `landsal.sh c16ca651f` (build.sh with fit/sal.json as it stands, pieceOptions empty) gives rough a1fe051c
(3,281,776 B), film 541fe8a3 (5,262,192 B); MEASURED by the fit: 0 points through the flesh over 13 faces on both
tiers, the piece 875 and 4,231 triangles. Those two files, fit/sal.json and built/sal.{rough,film}.json are the one
commit 044fe2afd on agent/mouth-inside-inhand, made on 474cb154d by a second index (read-tree, update-index, write-tree,
commit-tree), the only branch besides this one that B2870 (2) lets this builder push.
`fitsalP.sh` is mended (B2861 (2)): it now makes the piece from the fit's pieceOptions (or env SALPIECE) and hands it to
fit_mouth.py with --piece; until this mend it handed none, so every kind of the L series carried the plain piece.

Vince (pair 85191cf93, the game's room on b29's view over merge 31, the laugh's peak; `vbox.py`, `vopen.py`, `vright.py`).
VT27 = VT24 with the lining's fall of shade on rough 1.0 to 3.6 (10.0 before; film keeps 10.0); rough blob d55f479b.
VT28 = VT27 with the lower row's lift a smile shape rough +0.65 to -0.10 mm, film +1.10 to +0.30 mm; rough b4fade87,
film 77cad68c; 0 points through the flesh over 11 faces, 848 / 4,234 triangles.
MEASURED, cells rough room / rough bench / film room / film bench:
- UNDER THE TEETH Lum (bar 15 to 22 in the rough room): VT21 34.0 / 29.1 / 16.0 / -; VT27 17.0 / 15.0 (rough alone);
  VT28 17.3 / 15.2 / 16.6 / 12.1. BESIDE THE TONGUE VT28 rough room 64, 13, 10 Lum 27.8.
- RIM OVER TONGUE (columns with a dark line over the tongue's top): VT21 14 of 78 / 30 of 147; VT27 0 / 0; VT28 0 in all four.
- LOWER OVER GAP (bar 0.22 to 0.30): VT10 0.25 / 0.20 / 0.23 / -; VT21 0.36 / 0.30 / 0.37 / -; VT27 0.36 / 0.30;
  VT28 0.28 / 0.22 / 0.28 / 0.23. Cause by the recipes: between VT10 and VT21 the lower row was lifted at the laugh
  (rough +1.0 mm a smile shape, film +1.1; two shapes at the laugh) and the upper row brought down (rough 0.45 mm,
  film 1.0 mm); VT28 takes back 0.75 and 0.8 mm a shape of the first and leaves the second.
- Bare columns at the right end (tongue across, NOT MET): VT24 38 / 0 / 35 / 11; VT28 35 / 0 / 33 / 3.
`vrep.py` draws a named picture for a report (not a sheet for readers).

## B2890, B2897, B2914, B2935 (4:13 PM MT, clock read): Sal's upper row by the mask; Sal's head's 5e7c5e7b2

Sal's upper row at D2.10, frame 35, film, front at 13.3 degrees upright, over merge 31 (`salrow.sh`, `salrow2.sh`,
`salrow.py`; `maskhead.py` with MASKNOSKIN=1 leaves the skin out, so what the skin covers of a part is the difference).
MEASURED, join (film 28d6c4d5) / before (51e127a6) / fitted (541fe8a3, L4 on c16ca651f's pair):
upper row seen 9,605 / 9,603 / 9,378 px; with the skin left out 10,591 / - / 14,565 (the skin covers 0.09 / - / 0.36);
columns from the left corner to the cigar with 7 px or more of the row 266 of 346 / 266 / 281 of 332; at the midline
the row's lower edge 52 / - / 33 px below the lip's edge, covered 0 / - / 17 px; at the left third 25 / - / 29 px below,
covered 10 / - / 23 px; the readers' pale wedge on the join is the upper row (7,994 of 9,369 pale px; 1,334 the cigar).
The fitted row's pale px 163, 135, 105 against the join's 208, 177, 153 and F1's copy 195, 169, 148: NOT MET by 35 Lum,
paint or shade UNKNOWN (B2935 (2)). The lower row: 0 px seen on all three (it stands behind the lower lip at this frame).

Sal's head's pair moved to 5e7c5e7b2 (rough a7ea6f3f, film ff893d6b). `landsal.sh 5e7c5e7b2` = build.sh: rough 8a93a493
(3,282,820 B), film ede9e074 (5,268,096 B); 0 points through the flesh over 13 faces on both tiers; 875 / 4,231
triangles. One commit of five files on the joiner's tip 4d0d1f05b: 9795b8123 (made by a second index). Settled with
Sal's head's builder (4:10 PM): his pipeline keeps the fitted _PART 1 to 5 byte for byte on changes away from the lips;
where the lip loop's points, the skin round the lips or their moves change, the refit is the one command
`bash pipeline/mouth/build.sh sal <his commit> public/assets/men`.
Bar 7 (`gateinhand.sh`: the faces' group without browser files in /tmp/wt231 with a tip laid by files; 109 files, 481
rows): on 044fe2afd (474cb154d + L4 on c16ca651f's pair) 8 failed; the control on 4d0d1f05b with 5e7c5e7b2's unfitted
pair 3 failed (faces.laugh 1 row; faces.sal-laugh-eye-arch 2 rows "Expect test to fail"), 471 passed, 7 expected fail.
`slot.sh` takes its lock off on any exit (B2935 (4)): a stopped chain had left the lock and cost 8 minutes.
Vince, B2897 (4): the ragged pale strip along the upper lip's edge at film's left corner is the head's skin by the part
mask (130 px skin, 6 skin from behind, 1 lining). B2897 (3): VT28's upper row the readers' way, room rough 194, 169, 162
Lum 176 sat 0.16, room film 193, 167, 150 Lum 173 sat 0.22 (the copy 188, 169, 155; bar within 10 Lum, sat under 0.24).
`vlsheet.py` takes VLROWS=room,seat and `vb29s.sh` draws the seat at 26.3 degrees for the sheet VT24 against VT28.

## Vince, the hollow at the two corners (B3080 (3), B3104; Dec 7, 2026): VT33

The lead's row: "no px of part 5 with red over 50 in the two corner boxes at the laugh's still". `hollowred.py <plain still>
<part mask's still>` reads it on the game's room still at the laugh's peak (the seat's eye, 13.3 degrees upright,
1280 x 720): part 5 from the mask less its 1 px rim; picture-left box x 430 to 560, y 410 to 530 (Vince's head's
builder's), picture-right the same size ending 10 px past the opening's last column.

MEASURED on VT28 (the base), red over 50 of the hollow's px in the box: film picture-left 266 of 1,915, picture-right
1,953 of 3,618; rough 0 of 2,341 and 2,474 of 3,904. By parts (`hollowparts.py`, the same frame lit and unlit with
`unlithead.py`; `maskhollow.py` tells the lip loop's copies from the hollow's own points): every red px in the boxes is
the hollow's own points', none the lip loop's copies; their paint (unlit) is 162, 49, 47 rough and 192 to 217 red film
where the rest of the hollow's is 86 to 93 rough and 134 to 150 film; lit red over unlit red is 0.52 against 0.46
rough and 0.28 to 0.35 against 0.21 to 0.27 film. So it is the paint (hollowShade's lift and the hollow's gain, laid
for a floor that was to read lighter, B2296 (4)), seen bare at the corners where no tongue or row stands before it.

`fit_mouth.py` takes a new key `hollowSides {"fromMm", "toMm", "cap"}` (off unless a fit names it; the tool without it
writes VT28's rough file byte for byte, blob b4fade87): the hollow's own colours are brought down to `cap` (linear) from
`fromMm` across from the hollow's middle to `toMm`. VT33 = VT28 with it at 26 to 40 mm, cap 0.09, 0.0225, 0.019 rough
and 0.2, 0.05, 0.043 film. `capsides.py` lays the same on a fitted file with no fit (a preview: at 26 to 40 mm it
writes VT33's rough file byte for byte, blob e0a1cd65; at 10 to 24 mm rough reads 0 px too).

MEASURED on VT33 (rough blob e0a1cd65, film blob c7255c2f): the row reads 0 px in both boxes on both tiers; whole still
0 px rough, 505 of 8,065 film (the middle, which keeps its lift); the hollow's median 37, 5, 4 rough and 35, 5, 3 film
(VT28: 45, 7, 5 and 46, 6, 4); 0 points through the flesh over 11 faces; 848 and 4,234 triangles. px over 8 apart from
VT28: rough room 4,512, seat 1,135; film room 4,674, seat 1,150, all inside the opening. The other rows as VT28's
(`v33rows.sh VT33`). Not read by the readers yet: the sheet by lot VT28 beside VT33 is with the lead.

Also here: `toolcheck.sh`, `toolcheck2.sh`, `toolgate.sh` (B3056 (1): the trials' tool on the join's inputs; it ends
with an error on Donnie's recipe and is laid on the join beside the join's tool as `fit_mouth_first.py`, commit
9dab85513 on agent/mouth-inside-inhand-2); `lipgap.py`, `holdtarget.py`, `notchcmp.py` (Sal's V notch, B3011 (3):
fitBQ); `vaa2.sh` and `vlsheet.py` with the widest spoken shape as a row (VLROWS=room,seat,aa).

## Sal, the black wedge in the upper row by parts (B3011 (3), B3126 (4), (6); Dec 7, 2026)

The readers of m95: "a black wedge with red sides in the row of teeth ... It reads as a missing tooth." Rough, D2.10
frame 9 on the game's own take, close 13.3 degrees upright box x 425 to 448, y 520 to 566; seat's eye 26.3 degrees
upright box x 486 to 498, y 545 to 568.

MEASURED (`wedge2.sh`, `maskhead.py`): the px are the head's skin (_PART 0) seen from behind, 537 px in the close box on
the unfitted rough of 69909600a (blob c9998304) and of 5cb059149 (blob e78ed720), 538 on fitB and on the fit c5af93eaa
(blob 5912e508); with the skin left out (MASKNOSKIN=1) the upper row stands unbroken there. Not the mouth's piece.

Which triangles (`droptri.py`, `dropdraw.sh`: a /tmp copy with named rows of the index left out, one draw, the box's
dark px beside c5af93eaa's): rows 5997, 6185, 6186, 6187, 6188, 6205, 6213, 6214, 6215, 6216 of the head's index. Left
out, the box's dark px (Lum under 70) go 588 to 158 close and 199 to 115 from the seat, 606 px change, all at x 425 to
452, y 528 to 566. Their ten points lie within 5 mm of each other at rest; jawOpen takes eight of them up 8.4 to 9.7 mm
and two, 2668 and 2694, down 3.6 mm: those two are the wedge's point. `stretch.py`'s 11 triangles that grow by over
6 mm (the ones that bridge the two lips at points 85, 84, 952, 945) are not the wedge (left out: 588 stays 588).
`zerotarget.py` (named targets set to nothing in a /tmp copy): with mouthSmileLeft and mouthSmileRight off the wedge
still hangs below the lip's edge (seen), so it is not the smile's shape. The mend is the head's builder's; mailed to
him at 8:15 PM MT and again before the clock read 8:22 PM MT (the second mail's own first line says 8:24 PM: that
time was written without a clock read and is wrong).

## Sal, the lower teeth at the laugh by parts (B3126 (6); Dec 7, 2026): LT2, LT3

The readers of m117 (ka7): no lower teeth seen where R shows them (x 329 to 455, y 160 to 170 in R). MEASURED on fitB's
rough (blob a33471d6, his pair of 69909600a) at D2.10 frame 9 on the game's own take, close 13.3 degrees upright: the
lower row seen 0 px; with the skin left out (MASKNOSKIN=1 `maskhead.py`) it stands whole, 15,453 px at x 411 to 675,
y 667 to 739; its top line is at y 671 to 674 where the lower lip's upper edge is at y 659 to 663 (x 540 to 570): 11 to
13 px under the lip's edge. From the seat's eye (26.3 degrees upright): top y 613 to 614, lip's edge y 606 to 610. So
the row is in the piece and is hidden by the lip; nothing of the piece stands before it.

Why, in the fit: rough.lowerShiftMm -8.696 and rough.lowerRowUpAtJawOpenMm -9.5 (L2, B2434 (4), set on an older pair
and on the laugh's still, where the row showed too much). With -9.5 the teeth meet the mouth's floor at jawOpen and
`make_room` steps them back up 3.85 to 7.1 mm; -5.0 moves the row's top 0 to 1 px (the steps back shrink to 1.1 to
4.1 mm), so that number does little until the steps back are gone.

`ltfit.sh <name> <mm> [plain]` fits fitB with that one number changed (rough alone; fitB itself comes out byte for
byte) and `ltread.py` reads the lower row's px in the part mask:
- LT2, 2.0 (rough blob 3c9232d6): close 151 px, 55 columns, tallest 4 px; seat 65 px; no tooth stepped back.
- LT3, 5.0 (rough blob a481073d): close 921 px at x 498 to 601 (104 columns), tallest 13 px, median 10 px, lower px over
  upper px 0.10; seat 275 px, 53 columns, tallest 8 px, 0.15; 0 points through the flesh over 16 faces; 11,709 triangles,
  875 the piece's. R's strip is 126 px wide and about 10 px tall.
Not read by the readers yet: the sheet by lot fitB beside LT3 is with the lead. Not drawn: film, the laugh's still, the
other lines. The head's builder is drawing an edit of the lower lip's edge (B3127 (4)); the number is to be set again
on the head he names.

## Vince's inside against the copy's own inside (B3126 (6), B3145 (4)), 8:55 PM MT, Dec 7

Tools: `f2open.py` (the opening of a /tmp copy of F2's laughing mouth, by a hand-laid outline: the inside less the rows
and the pick, its tongue by red over 90, its dark), `openread.py <name> <plain still> <mask still>` (the same read of
ours through maskhead.py's mask), `paintread.py <label> <head.glb>` (the paint of each part as the file holds it:
COLOR_0 times the factor times the texel, linear and sRGB, no light), `v34.sh` (fit, still, read), `base85.sh` (the
pair of 85191cf93 as it stands, plain and mask). All stills: the light's b29 view (hand.before-draw, seed 1987, C6.21
tick 60, the seat's eye 0, 1.25, 0.898 on -0.827, 1.26, 0, 13.3 degrees upright, 1280 x 720) over merge 31 b09bcdfe5.

MEASURED, the copy (STATED flaw: the outline cuts the upper teeth's top third; the inside's numbers hold): inside
3,429 px, median 50, 18, 16, Lum 28, 65 % under Lum 40; tongue 891 px, 26 % of the inside, 126, 71, 60, Lum 87; dark
2,538 px, 38, 13, 12, Lum 20.

MEASURED, the paint in the files (sRGB of the linear median; rough / film where they differ):
- the pair the game draws (join tip be27df5d1: rough f12b7c71, film 94558afb; merge 31: 9d975468, b695b9d3; the mouth
  as Vince's head's builder's pipeline lays it, not a fit of this folder): upper row 240, 230, 202; tongue 198, 112, 106;
  gums 179, 95, 95; hollow 56, 22, 22 through its whole height.
- VT28 (= VT33 in these parts): upper row 156, 159, 166 / 183, 184, 185; tongue 90, 61, 59 / 106, 73, 80; gums
  143, 75, 73 / 145, 77, 73; hollow 129, 59, 56 / 157, 69, 64, its lowest third (hollowShade's lift) 231, 104, 98 /
  255, 169, 161.
- VT34 (`vince.VT34.json`; one change against VT28: tongueTint rough 0.818, 1.717, 1.639, film 1.094, 2.389, 2.709;
  rough blob 744b81bb, film 745f168a; 0 points through the flesh over 11 faces; 10,302 triangles, 848 the piece's, on
  rough; 43,171 and 4,234 on film): tongue 66, 46, 46 / 85, 61, 65.

MEASURED, lit, at the still (rough / film):
- the game's pair: inside 7,131 / 9,172 px, median 245, 138, 120 (Lum 169) / 226, 111, 88 (Lum 143), 31 / 30 % under
  Lum 40; gums 58 / 65 % of the inside at Lum 180 / 144; tongue 10 / 11 % at Lum 182 / 156; hollow 32 / 23 %.
- VT28: inside 12,151 / 11,235 px, 61, 11, 9 (Lum 26) / 62, 9, 6 (Lum 24), 65 / 64 % under Lum 40; tongue 27 % at
  166, 89, 76 (Lum 111) / 156, 83, 72 (Lum 104); gums 94 / 122 px; hollow 73 / 72 % at Lum 18.
- VT34: inside Lum 25 / 24, 68 / 65 % under Lum 40; tongue 118, 61, 51 (Lum 77) / 122, 65, 54 (Lum 81); by the
  copy's own rule (red over 90) 142, 76, 65 (Lum 95) / 134, 72, 60 (Lum 89) against the copy's 126, 71, 60 (Lum 87).
Left as it stood: 1,411 / 989 px of the hollow read red over 90 (112, 21, 19 / 104, 23, 17) at the sides.
The sheet by lot (the copy, then the game's pair, VT28 and VT34 in an order drawn by lot; rough and film, 13.3 and
26.3 degrees upright) and its key are with the lead. Not read by the readers yet. Nothing named.

## Vince's picture-right end, and the four kinds with the light (B3145 (6), B3159 (5)), 9:22 PM MT, Dec 7

`endshare.py`: what fills the last fifth of the opening's width. MEASURED: the copy 12 % of its opening, 23 % teeth, 74 %
dark at 44, 19, 15 (Lum 26), 3 % red over 90, teeth ending 6 % of the width short of the corner; the game's pair 21 %,
61 to 64 % dark at Lum 10 to 12; VT28 17 to 19 %, 42 % red (rough) and 22 % (film); VT33 2 % red, dark Lum 14 and 16;
VT35 (`vince.VT35.json`: VT34 with hollowSides' caps between VT28's none and VT33's; rough blob 8e51b0dc, film 5d8961a2)
2 to 3 % red, dark Lum 19 and 22. Ours end 4 to 8 % short of the corner; the end is larger in ours because the opening is
taller there (the lips' shape). Over merge 31's light. Not read by the readers.

`vl4.sh`, `vl4all.sh`: the four kinds (base = the game's pair, my paint = VT34, the light's trial, both) on the light's
trial tree f214057cc (branch agent/b3119-vince-mouth-trial; `?vincemouth=0` turns his switch off; proofb29.mjs there
takes `--vincemouth 0`). MEASURED at 13.3 degrees, the inside's Lum, rough / film: base 160 / 133; his light 92 / 61;
my paint 29 / 50; both 29 / 50 (every median as my paint's; 2,021 / 5,000 px over 8 apart, 1,692 / 3,947 of them the
lower lip's skin); the copy 28. On this tree the film's hollow reads 91, 20, 14 (Lum 41) where over merge 31 it read
46, 6, 4: the film's lift (hollowShade bottom 10.0) is too high for this light. NOT MET, film. The sheet by lot and its
key are with the lead.

## VT36: the film's lift lowered (B3183 (4)), read under the light's tree

`vince.VT36.json` is VT34 with one change, film alone: hollowShade bottom 10.0 -> 3.6 (rough's own number). `hollowrow.py`
is the row, seen RED first: on VT34's film, read under the light's tree f214057cc with his switch off, the inside's median
Lum 50 and 35 % under Lum 40 (the copy F2: 28 and 65 %; the row is GREEN within 8 Lum and 10 points, widths this builder's
own). On VT36's film under the same tree and switch: Lum 27, 66 %: GREEN. MEASURED (openread.py, box x 420-800, y 400-620):
tongue 125, 70, 58 (Lum 85; the copy 87), hollow 51, 8, 5 (Lum 21; the copy's dark 38, 13, 12, Lum 20), the hollow's px
with red over 90: 1,044 (9 % of the inside). Film blob 468db337; 0 points through flesh over 11 faces; 43,171 triangles,
the piece 4,234. `v36.sh` fits, draws on the light's tree and reads. `openread.py` takes OPENBOX (x0,y0,x1,y1): the mask's
colours strayed 5 px outside the mouth without it. A trial, never shipped; no sheet has been read on it.

## VT37: Vince's lower row's top line bowed with the lip (B3003 (2)); `make_piece.py --lowerEdgeY`

`make_piece.py --lowerEdgeY y1,..,y6` sets the lower row's six biting edges a side (the central first) in place of LO_TEETH's
own (1.6, 1.5, 1.7, 1.0, 1.1, 1.2) and leans each lower crown along the line through its neighbours' edges, so the tops
make one line and not a stair; the gum reads the same list. Without the option the piece is point for point as it was
(MEASURED: piece.rough.npz and piece.film.npz made without it carry built/'s sha256; made with VT31's options alone they
carry VT31's). With it, on VT31's options: lower row's points moved 154 rough / 804 film, gums 28 / 66, no other part,
greatest 1.9 mm, faces and colours the same.
`vince.VT37.json` is the working base (VT31) with `--lowerEdgeY -0.1,0.7,1.3,1.0,1.1,1.2`, one change, both tiers. Fit on
the pair of 85191cf93: rough blob 60687418 (10,302 triangles, the piece 848), film blob c691667f (43,171, the piece 4,234);
0 points through flesh over 11 faces on each. `lowline.py` reads the row's top and bottom lines from the mask's still;
`v37.sh` draws on the light's tree f214057cc with his switch off. MEASURED, rough, 13.3 degrees: base (mask over merge 31)
top line y 554 to 558 (bow -1.0 px), strip 2 to 21 px tall, median 17; VT37 top line y 557 to 566 (bow +3.5 px), strip 2
to 16 px tall, median 10, greatest step 2 px; the copy F2 scaled to our opening: 7 to 12 px tall, bow 7.7 px. vlow.py's
LOWER OVER UPPER: base 0.55, VT37 0.32, the copy 0.50. The row's width is not changed (99 columns of an opening 289 wide,
34 %; the copy 56 %): NOT MET. A trial, never shipped.

## VT34 is the working kind (B3205 (1)); VT38: the teeth's Lum down (B3205 (4), first of three)

Two readers of m142 (ka7, mo2) put the two VT34 kinds first in every row; VT34 is this branch's working kind, not named
to the joiner. `vince.VT38.json` is VT34 with teethLight 1.0 -> 0.74, one change, both tiers. `teethrow.py` is the row, seen
RED first on VT34 under the light's tree f214057cc with his switch off (13.3 degrees): upper row's median 214, 185, 168,
Lum 192 (mean 168) on rough; 215, 187, 172, Lum 194 (mean 177) on film; the copy F2's upper teeth by this builder's
reading 185, 164, 150, Lum 168 (f2open.py: 188, 163, 152, Lum 169); the readers' means of the copy 155.5 to 163. The
row is GREEN within 10 Lum of 168 (the width is this builder's own). VT38: rough 199, 171, 152, Lum 177 (mean 153): GREEN;
film 201, 172, 155, Lum 179 (mean 161): RED by 1 Lum. The lower row: Lum 179 / 180 (mean 178 / 177; ka7's copy 176).
Px over 8 apart from VT34: 9,460 rough / 9,006 film, 8,943 / 8,222 of them on the teeth. Rough blob e43ce9fe, film blob
7c12c9ba; 0 points through flesh over 11 faces; triangles as VT34's. A trial, never shipped.
`vlsheet.py` takes VLTREE (B3183 (7)): the stills are then vl4.sh's and each label names the tree they were drawn on, in
two lines. `proofb29.mjs` here takes `--vincemouth 0` (the light's trial's switch). Kept for laying again: merge 31 is
b09bcdfe5 (the tree /tmp/wt26); the sheets drawn over it are m120 and m129.

## VT39 (the hollow darker), VT40 (the upper row's lower edge), VT41 (the working kind laid together)

Each is one change on the working kind VT34, read under the light's tree f214057cc with his switch off, 13.3 degrees.
VT39 (B3205 (4), second): hollowShade bottom film 10.0 -> 3.6 (VT36's film file, blob 468db337), rough 3.6 -> 2.2 (blob
243d3be5). `hollowrow.py` (now for either tier): VT34 rough Lum 29, 62 % under Lum 40: GREEN; VT34 film 50, 35 %: RED;
VT39 rough 22, 70 %: GREEN; VT39 film 27, 66 %: GREEN (the copy 28, 65 %). The inside's mean Lum, as the readers count
it: rough 43.7 -> 39.5, film 54.7 -> 41.3 (the readers' copy 32 to 41). The hollow's px with red over 90: rough 1,629 ->
732, film 4,062 -> 1,044. The dark part's colour stays redder than the copy's (39, 6, 3 rough and 50, 8, 5 film against
38, 13, 12): NOT MET, not touched.
VT40 (B3205 (4), third): the piece made with --upperEdgeY 0,0.35,0.9,1.7,2.4,3.15 --upperCanineBlunt (VT31's arc at 0.7
of its rise). vedge.py, the bow at the picture's left / right end in cell px: VT34's shape 20 / 20 rough, 18 / 16 film;
VT31's whole arc 54 / 48, 54 / 58; VT40 40 / 46 rough, 40 / 24 film; the readers' copy 40 and 48. Rough blob 4341a56f,
film blob 50218905. The film's right end (24) is NOT MET.
VT41: VT34 with VT33's right corner (hollowSides caps; two readers of m129) and VT36's film lift: the working kind as
the lead's B3205 (1), B3214 (1) and (3) set it. Not named to the joiner.
All: 0 points through flesh over 11 faces; 10,302 / 43,171 triangles, the piece 848 / 4,234. Trials, never shipped.

## VT42: the upper row's left end (B3214 (5)(a)); `fit_mouth.py`'s `rowNormals`; VT41's rows; the red patch traced

`rowNormals {part: share | {share, from, to}}` (fit_mouth.py): the named row's outward-facing points are lit by the row's
own outward direction at their place, not by each crown's corners'; no point moves, no stored colour changes. A fit
without the knob is as it was (MEASURED: VT34 fitted again after the change carries its blobs 744b81bb / 745f168a).
`vince.VT42.json` = the working kind VT34 with rowNormals {1: share 1.0, from z -6 to -14} (behind the canine), one
change, both tiers; rough blob 6052906a (50 points turned), film blob e8dc8e88 (290). `slatrow.py`, the row (the left
third of the upper row, the dips of 40 Lum or more along its middle line = slots; under the light's tree f214057cc, his
switch off, 13.3 degrees): VT34 rough 3 slots, darkest 8, 36 % of the third's px under Lum 90; film 2, 35, 19 %: RED.
VT42 rough 1 slot, darkest 18, 30 %; film 0 slots, 41, 21 %: still RED (the copy F2: 0 slots, darkest 100; its share
under Lum 90 is 0 by its own reading, its px being those over Lum 90). Px over 8 apart from VT34: 2,248 / 1,389, of them
on the upper row 2,148 / 1,299. NOT MET: the last tooth stands near black on both tiers.
VT41 (the working kind laid together), `endshare.py`'s ENDROW (the opening's last fifth: red at most 8 %, dark's Lum
within 10 of the copy's 26): VT34 rough red 48 %, film 67 %: RED; VT41 rough red 2 %, dark Lum 21: GREEN; film red 12 %,
dark Lum 28: RED. hollowrow.py on VT41: rough Lum 20, 73 %: RED (darker than the copy's 28 by over 8); film 27, 70 %:
GREEN. Rough blob 8e51b0dc (VT35's), film blob 76bfbde2.
`redpatch.py` (B3248 (3)): the bright red px under the lower row counted by the mask's part. Film, VT34: 290 px in the
box, 191 of them the head's SKIN (x 621-659, y 569-576, lit 177, 68, 49; the head's own paint there, by the unlit
still, 202, 90, 82 where the lip 10 px under is 231, 147, 133) and 99 the hollow at the row's right end; rough 2 px.
The same 191 to 192 skin px stand in VT31, VT37 (necks 8 px lower) and VT39; with the light's switch on 151.
`heightrow.py` (B3214 (5)(b)): VT34's upper strip over the opening's width 0.107 rough, 0.102 film; the copy 0.082: RED.

## VT44: the upper teeth's height over the mouth's width (B3214 (5)(b)); VT43, the working kind laid again; `darkrow.py`

`vince.VT44.json` = the working kind VT34 with the upper row and its gum 2.1 mm (the piece's own) higher behind the lip
(upperShiftMm y rough -0.45 -> 1.65, film -1.0 -> 1.1), one change, both tiers; rough blob 12babe21, film b7901076; 0
points through the flesh over 11 faces on both tiers; triangles 10,302 / 43,171 as VT34's. `heightrow.py` under the
light's tree f214057cc, his switch off, 13.3 degrees (GREEN within 0.015 of the copy's 0.082 by the same reading):
VT34 rough 31 px over 289 = 0.107, film 29 over 284 = 0.102: RED. VT44 rough 20 over 289 = 0.069: GREEN; film 18 over
284 = 0.063: RED by 0.004 on the low side (the reader mo2 counts the copy at 0.06 his own way). The upper row's px
7,629 -> 5,346 rough, 6,683 -> 4,613 film; the gum's 306 -> 99 and 320 -> 87; the hollow's 9,725 -> 12,270 and 9,035 ->
11,414 (what the row gave up under its edge is the hollow's). Lower over upper strip 0.55 -> 0.85 / 0.89. Px over 8
apart from VT34: 6,425 rough, 4,699 film.
`vince.VT43.json`: the working kind laid again: VT41 + VT37's lower row (`--lowerEdgeY`), on VT34's own upper shape.
`darkrow.py` (B3253 (3): "the inside is a pure red, not the copy's brown-black"): the hollow's px under Lum 40, their
median colour, green over red and blue over red against the copy's 0.34 and 0.32 (38, 13, 12). Seen RED: VT34 rough
46, 7, 4 (0.15, 0.09), film 74, 15, 10 (0.20, 0.14); VT39 rough 38, 5, 3, film 49, 8, 5; VT41 rough 46, 7, 4, film
50, 8, 5. `vince.VT45.json` = VT43 with hollowTint rough [0.71, 1.90, 3.04], film [0.61, 1.65, 2.42].
VT43 fitted: rough blob 4322037f, film 5b3daa98; 0 points through the flesh on both tiers; lower over upper strip
0.32 / 0.34. VT45 (hollowTint alone) fitted: rough blob 8370d70b, film fbac8bd7; MEASURED 0 px of the rough still
differ from VT43's; film 4,350 differ (2,418 over 8) and the dark part goes 50, 8, 5 -> 48, 9, 6: NOT MET, a trial that
did not do its work: the floor and the caps hold the hollow's seen px. `insiderow.py` (the lead's B3260 (2) bars: G
over R at least 0.30, saturation at most 0.78, mean Lum 21.8 to 31.8): VT43 rough 47, 7, 5 (0.16, 0.90, 18.8), film
58, 10, 6 (0.17, 0.89, 23.6): RED. `vince.VT46.json` = VT43 with the hue [0.9, 2.7, 3.1] on tint, floor and caps.

## The hollow's hue (B3260 (2)): VT46, VT48; VT47, the working kind laid again

VT46 (the hue [0.9, 2.7, 3.1] on tint, floor and caps; rough blob f77cf6af, film 9eeafc1a) overshot: insiderow.py rough
46, 26, 18 (G over R 0.57, saturation 0.61, mean Lum 31.5), film 56, 31, 22 (0.54, 0.61, 37.3: RED, over 31.8).
`vince.VT48.json` = VT43 with the hue a tier each, rough [0.9, 1.85, 2.4], film [0.75, 1.65, 2.1], on hollowTint,
hollowFloor and hollowSides' caps (one change: the hollow's hue); rough blob 7eae384e, film b54b08ee; 0 points through
the flesh. Under the light's tree f214057cc, his switch off, 13.3 degrees: rough 45, 18, 14: G over R 0.39, saturation
0.69, mean Lum 25.4: GREEN; film 48, 19, 14: 0.39, 0.70, 27.0: GREEN (VT43: 47, 7, 5 and 58, 10, 6: RED). darkrow.py:
rough 44, 17, 13, film 40, 16, 12: GREEN. hollowrow.py: rough 28, 70 %; film 32, 60 %: GREEN. Px over 8 apart from
VT43: 7,801 / 5,665. STATED: the numbers are fitted to this tree's light with the switch off. Sheet by lot
b3260_hue_sheet.png (sha256 4d48000e...), its key with the lead.
`vince.VT47.json`, a laying (not one change): VT43 + VT40's upper edge + teethLight 0.74 on both tiers (VT38) +
rowNormals on rough alone (VT42; on film its last tooth reads darker than VT34's, 57.3 against 67.4 mean Lum over the
row's leftmost 8 %, so it waits there). Rough blob 37d8b3f1, film 9d9f5345; 0 points through the flesh; 10,302 /
43,171 triangles. Rows: teethrow.py rough upper median Lum 174: GREEN; film 179: RED by 1. slatrow.py rough 1 slot,
darkest 13, 40 % under Lum 90: RED on the share; film 2 slots, 27 %: RED. vedge.py bow 40 / 46 rough, 40 / 24 film.
hollowrow.py rough 20, 71 %; film 27, 68 %: GREEN. insiderow.py RED on both (the hue is VT48's, not laid in).
heightrow.py 0.107 / 0.102: RED (VT44's lift is not laid in). redpatch.py rough 0 px: GREEN; film 197 (skin 193).
The teeth's run from lip to edge (B3261 (1)), by the flat-light still of VT28 (the paint alone): upper row top fifth /
bottom fifth Lum 188 / 200 rough, 209 / 212 film; lit 168 / 151 and 179 / 166, alike with the light's switch on and
off: the light's, not the paint's.
Vince's head's builder's film file c (blob a748185e, outside git) with VT34's fit (out blob 6fedffcf): redpatch.py
102 px: skin 9, hollow 93 (on 94558afb: skin 191, hollow 99).

## The upper row's ends (B3261 (2), B3269 (2)): `make_piece.py --upperEdgeLean`, VT49, VT50; `stagerow.py`

`--upperEdgeLean` (make_piece.py; with `--upperEdgeY`): each upper crown leant along the line through its neighbours'
edges, as `--lowerEdgeY` leans the lower crowns. Without the option the piece is point for point as it was (MEASURED:
an option-less build's two npz files carry built/'s sha256). `stagerow.py` holds the lead's six stage bars read this
builder's own way (the readers' cuts may differ). Under the light's tree f214057cc, his switch off, 13.3 degrees
(middle height over width at most 0.12; left end's height over the middle's at most 0.60; rise to the right at least
0.06; greatest step at most 8 px at the sheet's size; last tooth's mean Lum at least 75; dark at the corner at most 10):
- VT47 (the working kind): rough 0.130, 1.03, 0.025, 10, 25, 102; film 0.140, 0.79, 0.021, 14, 58, 86: 0 of 6 GREEN.
- `vince.VT49.json` = VT47 + `--upperEdgeLean` (one change; rough blob d36c6b4e, film 24352d6e): rough 0.130, 1.03,
  0.027, 8, 25, 102; film 0.136, 0.84, 0.023, 12, 58, 84. Px over 8 apart from VT47: 536 / 514.
- `vince.VT50.json` = VT49 + the three back teeth a side higher, edge list 0, 0.35, 0.9, 2.0, 3.4, 5.0 (one change;
  rough blob 36a8f7c2, film 25a11aca): rough 0.132, 0.77, 0.023, 10, 27, 104; film 0.136, 0.58 (GREEN), 0.023, 16,
  58, 88. Px over 8 apart from VT49: 636 / 782.
All three: 0 points through the flesh over 11 faces; 10,302 / 43,171 triangles. NOT MET: the rise to the right does
not move with the back teeth (at 0.88 to 0.93 of the row's width the seat's eye sees the far side's front teeth); the
last tooth's Lum and the dark at the corner are the light on the back teeth, not their shape.

VT51 = VT50 + one change (B3269 (2), the back upper teeth's shade): rowNormals row 1, share 0.7, from -6 to -14 mm,
`toward` [0,0,1] on both tiers (the back teeth take the light as the front teeth do; replaces VT42's outward turn on
rough). `toward` is new in fit_mouth.py; without it a recipe fits as before (MEASURED: VT47's rough refits to blob
37d8b3f1). Fits: rough 2c9e76cd, film 6642b64a on Vince's pair of 85191cf93; 0 points through the flesh over 11 faces;
10,302 / 43,171 triangles. MEASURED on the light's tree f214057cc, his switch off, 13.3 degrees upright (stagerow.py,
slatrow.py, teethrow.py; VT50 -> VT51): last tooth's mean Lum rough 27 -> 99, film 58 -> 116 (bar at least 75);
slots rough 1 -> 1 (under Lum 90: 36 % -> 7 %), film 2 -> 0; dark at the corner by my own cut 104 -> 72, 88 -> 62 (bar
at most 10; my cut reads higher than the readers did); upper row's median Lum rough 176 -> 182 (copy 168, within 10:
NOT MET by 4), film 180 -> 181 (NOT MET by 3). Px over 8 apart from VT50: 2,341 rough, 1,463 film (2,214 and 1,339 on
the upper row). Sheet by lot: b3269_backteeth_sheet.png sha256 09ec84af...; key with the lead alone.

Sal LT4 (B3159 (2), the lower strip's height at the laugh) = fitB + rough.lowerRowUpAtJawOpenMm 3.8 and nothing else,
rough alone, on his head of 69909600a (no later head named to me): blob b28bd569, 0 points through the flesh over 16
faces, 11,709 triangles, piece 875. MEASURED at D2.10 frame 9 on merge 31's tree b09bcdfe5 (ltread.py), 13.3 degrees
upright: strip 564 px, 89 columns, tallest 10, median 7 px (LT3 at 5.0: 921 px, 104 columns, tallest 13, median 10;
LT2 at 2.0: 151 px, tallest 4; the reader's count on the approved sheet's copy: 160 wide, median 7). 26.3 degrees
upright: 198 px, 49 columns, median 4. NOT MET: the strip's width (89 against 160) and its seat in the lip's dip.
Sheet by lot: b3159_strip_sheet.png sha256 3e9437fd...; key with the lead alone.

VT52, VT53 = VT51 + one number (B3261 (1), the teeth's level after VT51's lit back teeth): teethLight 0.74 -> 0.71
(VT52: rough 1e15d7c0, film 957f174d) and -> 0.66 (VT53: rough 8749c006, film 24d1bc12), both tiers, nothing else.
MEASURED on the light's tree f214057cc, his switch off, 13.3 degrees upright (teethrow.py, stagerow.py, slatrow.py);
upper row's median Lum, copy 168, bar within 10: VT51 182 / 181, VT52 180 / 179, VT53 176 / 175 (rough / film; VT53
inside the bar on both tiers). VT53: last tooth's mean Lum 92 / 109 (bar at least 75); slots at the left end 1 / 0;
dark at the corner by my own cut 78 / 62. 0 points through the flesh over 11 faces; 10,302 / 43,171 triangles. Px over
8 apart from VT51: 742 rough, 649 film. Sheet by lot: b3261_level_sheet.png; key with the lead alone.
cornerparts.py (B3269 (2)): whose px make the dark between the upper row's end and the lip's corner, by the part mask,
on the lines stagerow.py reads. VT51 rough: 980 px = hollow 772 (79 %, mean Lum 14), upper row 167 (17 %, mean Lum
84), the head's skin 41 (4 %). Film: 653 px = hollow 608 (93 %, mean Lum 23), upper row 16, the head's skin 29. The
dark there is the piece's hollow seen past the row's last tooth: the row ends short of the lip's corner.
hn.sh: Vince's head's builder's upper lip trial n (film, blob c0b679e0, outside git) with VT34's fit, read as his
base c was: fitted blob b645f2f6, 0 points through the flesh over 11 faces, redpatch.py 102 px = skin 9 + hollow 93
on n as on c.

VT54, VT55, VT56 (B3269 (2), B3299 (4)): the upper row's end and the dark past it; each is VT53 + one change, drawn
on the light's tree f214057cc, his switch off, 13.3 degrees upright; 0 points through the flesh over 11 faces on all.
VT54: a second molar a side (make_piece.py --upperSecondMolar, edge 6.6 mm): rough 97893e99, film c56b4c76; 10,334 /
  43,431 triangles (piece with its band 880 / 4,494; rough's cap 900). Row's left end 486 -> 478 px; dark at the
  corner by my cut 78 / 66 (VT53 78 / 62); rough's last tooth's Lum 74 (bar 75); farthest tooth pushed back: rough
  jawOpen 3.6 mm (VT53 3.35), jawOpen1 4.7 (4.95); film jawOpen1 3.6 (4.1). The dark does not move: dropped.
VT55: archBackNarrow.by 0.16 -> 0.0: rough 511d87eb, film d8f78902. Row 235 -> 261 px wide on rough, 249 on film; dark
  at the corner 48 / 42. Farthest tooth pushed back: film 8.7 mm at the laugh, 5.6 laughGame, 5.35 jawOpen; rough 4.1
  jawOpen, 3.6 viseme_O and viseme_U (bar 3.0): dropped.
VT56: the last three teeth a side shorter toward the corner: edges 2.0, 3.4, 5.0 -> 2.6, 4.8, 7.2 mm, crowns 8.4, 7.8,
  7.4 -> 7.8, 6.4, 5.2 mm, the necks held (make_piece.py --upperCrown): rough f2f570f7, film 7fdcdd7c; 10,302 / 43,171
  triangles; the room-making's numbers as VT53's. Left end's height over the middle's 0.77 -> 0.47 rough, 0.58 -> 0.27
  film (bar at most 0.60); last tooth's Lum 83 / 111; step 10 / 18 px (bar 8); right rise 0.026 / 0.024 (bar 0.06);
  middle 0.132 / 0.137 (bar 0.12); dark at the corner 88 / 72 (bar 10); upper row's median Lum 177 / 176.
Both make_piece.py options leave the option-less piece as built (sha256 of piece.rough.npz and piece.film.npz the same).
topstrip.py (B3299 (6)): the orange-red strip over the upper row's top on film: 237 px (VT53), all the head's skin
seen from its front in the part mask, x 487-561, y 445-464, median 181, 64, 46; none of the piece's gums or hollow;
rough 0 px. On the head builder's file c none of those px is in his paint of extras.skinBehindTheLips.
Sheet by lot: b3299_end_sheet.png; key with the lead alone.

VT57, VT58 (B3261 (2), the greatest step of the upper row's edge; on VT56, one change each), drawn on the light's tree
f214057cc, his switch off, 13.3 degrees upright; 0 points through the flesh over 11 faces; 10,302 / 43,171 triangles.
VT57: the upper premolars' and molar's width at the edge 0.9 of the crown's (make_piece.py --upperBackEdge 0.9): rough
  b8d03742, film d40afabd. Step 10 -> 14 rough, 18 -> 18 film; rough's last tooth's Lum 83 -> 72.
VT58 = VT57 + their thickness at the edge 0.22 of the crown's (--upperBackEdgeDepth 0.22): rough 9a849a58, film
  a5d7ec9a. Step 14 rough, 16 film (bar 8); last tooth's Lum 106 / 112; left end over middle 0.40 / 0.23; slots 1 / 0;
  dark at the corner 66 / 73; upper row's median Lum 178 / 176; right rise 0.021 / 0.023; middle 0.131 / 0.136.
  The row's lower line by the mask, film: one run from x 486 to 516 (y 451 to 474, 1 px or less a column) where VT56
  had a stair of 7 px at x 504; one stair is left at x 516 (474 to 482; rough 472 to 478), between the second and
  the first premolar. Why the edge leant along the row still drew stairs (MEASURED on VT56's film piece, seen 46
  degrees to the side): a back tooth's edge ring is 5 to 6 mm deep and its lowest corner draws the tooth's whole
  lower line level within 1 mm, so the lean showed only as stairs of 1.3 to 2.3 mm at the gaps.
hx.sh <name> <film file> (in place of hn.sh): a film head file of Vince's head's builder with VT34's fit, read as his
base c. His p (blob a453dce3): fitted blob e90d5403, 0 points through the flesh over 11 faces, redpatch 102 px = skin 9
+ hollow 93 as on c and n; topstrip.py 0 px on p against 178 on c.
Sheet by lot: b3261_step_sheet.png; key with the lead alone.

B3333 (the last stair; the count), 1:00 to 1:53 AM MT, the light's tree f214057cc, his switch off, 13.3 degrees upright.
VT59 = VT58 + the upper teeth's edges without the piece's scatter of 0.28 mm each way (make_piece.py --upperEdgeEven;
  the scatter's numbers are still drawn, the option-less piece is byte for byte as it was): rough 5b5224f3, film
  d8df3438; 0 points through the flesh over 11 faces. Step 12 / 12 (bar 8; VT58 14 / 16); left end over middle 0.37 /
  0.23; last tooth's Lum 107 / 114; slots 1 / 0; upper row's median Lum 179 / 176 (rough 1 over the bar's edge);
  right rise 0.023 / 0.028; middle 0.133 / 0.140; dark at the corner 68 / 77. The one stair stands where it stood
  (film 475 to 482 between x 516 and 520). On the piece, seen 46 degrees to the side, each back tooth's lower line
  falls 1.3 to 2.1 mm along the tooth and drops 0.6 to 1.2 mm more at the gap: the tooth's rounded corner lifts the
  last tenth of its line. The lead takes VT59 as the base of the count's trial (B3372).
countrow.py, vteeth.sh, maskhead.py with MASKTEETH=1: the count's row. Every upper tooth but the front pair is drawn in
  a flat colour of its own; a tooth shows at 40 px or more of the 13.3 still (this builder's floor); at most 3 left of
  the front pair (B3333 (2); the readers count 2 to 3 in the copy).
  VT59: 5 / 5 RED (px on rough 176, 321, 702, 1,149, 1,147; film 120, 249, 544, 838, 1,075).
VT60 = VT59 with four side teeth a side in place of five, wider on the same arc (make_piece.py --upperSide
  lateral:8.0,canine:9.1,premolar1:9.3,molar1:11.95; the second premolar left out; its scatter still drawn, so the
  front pair and the lower row are point for point VT59's): rough ec2eeee4, film b6a75813; 0 points through the flesh
  over 11 faces; 10,266 / 42,911 triangles, piece 812 / 3,974. Count 4 / 4, RED (px on rough 237, 630, 1,202, 1,390;
  film 171, 508, 867, 1,271). Step 12 / 14; left end over middle 0.38 / 0.23; last tooth's Lum 106 / 115; slots 0 / 1;
  median Lum 179 / 174; right rise 0.029 / 0.028; middle 0.134 / 0.141; dark at the corner 67 / 77.
Sheets by lot: b3333_stair_sheet.png (VT58, VT59: not sent to readers, B3372), b3333_count_sheet.png (VT59, VT60);
keys with the lead alone.

B3333, Sal's head's pair of 093b2f614 fitted (L4, fitB; salfit.sh): film blob 06ca0cb9, rough blob d4618c54; 0 points
through the flesh over 16 faces; piece 875 / 4,231. Control: b776c2a7d's rough by today's tool gives c5af93eaa's blob
5912e508. Commit fff6b674e (parents the join's tip 6eaf8e27e, c5af93eaa, 093b2f614; fifteen files), laid by files in
/tmp/wt231 (laytree.sh). B446's line: tsc exit 0; table.dealjoin 5, shop.economy-stress 12, hands.playthrough 6
passed. The faces' files (gateinhand.sh, 111 files): 8 failed, 487 passed, 15 expected fail; the control with his
unfitted pair (gatectl.sh, the seven failing files): 6 fail there too. Two fail with the fit and pass without it:
scene.sal.lip-rim B1705 (3)(a) film 3.15 mm against 3.0 (lipedge.py: the test's box takes in 411 points of the lower
teeth and 18 of the lower gum; the one edge over is a gum's, its ends 11 mm apart) and scene.sal.sip-glass film sip.3
2.018 mm against 2.0. NOT named. His pair of 5b5c4448c fitted (salfit2.sh): film blob 668902eb, rough blob 76069b3c;
0 points through the flesh over 16 faces; by lipedge.py his unfitted pair reads 5.14 mm (14 edges over) on film and
8.19 mm (27) on rough, and the gum's edge with the fit 3.29 mm.

## B3395 (1), (2), B3411 (2): the count by parts, the dark band by parts, the piece's own edge row (Dec 8, 2:05 AM)

`vang.sh <kind> <tier> <degrees...>` draws Vince's laugh's peak with each upper tooth in its own flat colour from eyes turned about
the aim toward his left (0 = the seat's own line; the seat's eye stands 16.3 degrees to his right at rest by `viewang.py`, so 16.3 is
his face's front); `countrow.py` now also prints the row's columns, the place of the front pair's middle in the row and the row's
width in front pairs; `f2count.py` reads the same from a /tmp copy of F2 (lines between teeth = dips of the row's Lum by column).
MEASURED on pair 85191cf9's head, the light's tree f214057cc, his switch off, 13.3 degrees upright:

| | teeth left / right of the front pair | front pair's middle in the row | row in front pairs |
|---|---|---|---|
| the copy F2 | 2 / 3 by dips (the left end tooth 21 px wide holds a fainter line the reader's eye takes as a third) | 0.49 | 2.50 |
| VT58 rough, eye turned 0 (the seat) | 5 / 2 | 0.67 | 2.88 |
| VT58 rough, 8 | 5 / 3 | 0.60 | 2.66 |
| VT58 rough, 16.3 (his face's front) | 4 / 3 (the fourth 40 px, 3 columns) | 0.52 | 2.45 |
| VT58 rough, 24 | 2 / 4 (the row's left end stands on the reading box's edge x 420: the 2 is a floor) | 0.40 | 2.48 |
| VT58 film, 0 | 5 / 3 | 0.66 | 2.99 |
| VT58 film, 16.3 | 4 / 3 (the fourth 69 px, 6 columns) | 0.53 | 2.60 |
| VT59 rough, 16.3 | 3 / 3 | 0.51 | 2.42 |
| VT60 rough, 16.3 | 3 / 3 | 0.52 | 2.49 |
| VT60 film, 16.3 | 3 / 3 | 0.52 | 2.63 |

So the view's angle makes the front pair's place and the count's lean to the left: the place goes from 0.67 at the seat's eye to 0.52 at
his face's front and 0.40 at 24 degrees (0.50 lies near 17.6 degrees by a straight line between the last two); from his face's front the row is as wide in front pairs as the copy's (the opening's width does not
make it) and stands within 0.03 of the copy's place (the row's turn in the head does not make it). Sheet `b3395_angle_sheet.png`.

`bandparts.py <name> <tree> <plain> <mask>`: the px with Lum under 60 from 14 px over the upper row's top line to the row's middle,
by the part mask. MEASURED VT58 at the seat's eye, 13.3 degrees: rough 1,824 px, by column median 8 px (0.26 of the row's height),
99 percent the head's skin seen from its front (median colour 73, 31, 22), 16 px the upper row's own; film 2,045 px, median 9 px
(0.31), 98 percent the head's skin seen from its front, 0 px the row's own, 0 px gums. The band is the upper lip's own lower part
in shade, not teeth in the lip's shadow and not gum.

`pieceedge.py <head.glb>...`: this builder's row for the piece's edges at jawOpen in the lip-rim test's box (bar 3.0 mm), the whole
piece printed after it as a number. MEASURED: fff6b674e's film RED 3.15 mm (1 edge, gums, 11.3 mm long at rest, a turn of 16.0
degrees; to split 2 triangles), its rough GREEN 2.65; 5b5c4448c's fit: film RED 3.29 (2 gum edges, 10.8 and 11.3 mm long), rough
RED 6.50 (one hollow edge 8.4 mm long). The whole piece: film 355 edges over 3.0 mm (gums 185, hollow 151, tongue 19; 980
triangles to split them all), rough 197 (627 triangles: 875 to 1,502, over the cap of 900).
`siplip.py <head.glb>...`: the points the sip-glass test takes as the lower lip (moved by mouthRollLower over half the greatest
move), by part: 093b2f614's film as named 717 (skin 287, the piece it came with 430); fitted 273 (skin 258, hollow 15).
`laytree.sh` no longer writes or reads under out/, references/, node_modules/, .tools/ of the laid tree (links to the clone's).

## B3411 (2): sip-glass's nearest point; the lower gum's split (GM1, GM2); B3395 (4) by parts (Dec 8, 2:17 AM)

`sipnear.sh <dir of a pair>` runs a copy of tests/scene.sal.sip-glass.test.ts with one print added (made by hand in the laid tree, removed
after; the test file is not touched) on the laid tree's fitted pair and then on the pair of the named folder. MEASURED on fff6b674e's
tree, film, sip.3 (bar 2.0 mm): the nearest lower lip point is the same skin point on every pair (index 5875, _PART 0, at rest -5.1,
-84.2, 56.0 mm), never a point of the piece.

| pair | lower lip set | nearest rim-to-lower-lip |
|---|---|---|
| the join's tip 6eaf8e27e (the fit of 9795b812) | skin 258 + piece 15 | 1.737 mm |
| 093b2f614 as named (unfitted) | skin 287 + the older piece in it 430 | 1.895 |
| 093b2f614 fitted (fff6b674e) | skin 258 + piece 15 | 2.018 |
| 5b5c4448c fitted | skin 258 + piece 15 | 2.018 |
| 093b2f614 fitted, the piece's points without their roll moves (`noroll.py`, a print's aid, no fit) | skin 258 | 1.898 |

The 15 lower and 33 of the 35 upper points of the piece in the lips' sets are the band's rim points, each standing on a skin point of
the lip's inner rim with that point's own move (`siplip.py`, `sipmean.py`): the lips' reader (holds.tool.ts) counts those rim points
twice. They cannot be moved back without opening the band from the lip.

`--lowerGumMid <n>` (make_piece.py): n more points between the lower gum's two necks on film. MEASURED on 5b5c4448c's film by
`pieceedge.py` (the lip's box, bar 3.0 mm): no option 3.29 mm RED (2 edges); GM1 (n 1) 3.04 RED (1 edge, 6.5 mm long); GM2 (n 2)
2.83 GREEN, the piece 4,231 to 4,339 triangles, the head 49,396, 0 points through flesh over 16 faces. Rough's piece is the same
file with and without the option (sha256 f0c6d5d66c3f); without the option both tiers are built as they were (film 85ce9740a96f).
The join's tip pair reads 2.92 (film) and 2.65 (rough), GREEN; 5b5c4448c's rough fit reads 6.50 RED on one hollow edge 8.4 mm long.

`stairparts.py <name> <tree> <teeth still | copy>`: the rise of the upper row's lower edge from the front pair's middle to the left end,
by the teeth's own edges and by the steps between them. MEASURED: the copy rises 20.3 px, 2 percent of it by steps; its teeth's own
edges slope 0.10 (front tooth), 0.24 (the next), 0.60 (the third). VT58 from his face's front: front tooth 0.01, the next 0.09, the
third 0.53 (film) and 0.77 (rough), then steps back of 1.4 and 5.4 px (film), 5.0 and 12.3 px (rough).

## B3428: the count from his face's front; the approved folder's guard; links out of the scratch trees (Dec 8, 2:22 AM)

`countrow.py <name> <tree> <seat's teeth still> <face's-front teeth still>` reads the bar of 3 from his face's front and prints the
seat's count in the same row as a number with no bar. MEASURED (the light's tree f214057cc, his switch off, pair 85191cf9's head):
VT58 RED on both tiers (4 left and 3 right from his face's front, the fourth 40 px on rough and 69 on film; 5 from the seat); VT59
rough GREEN (3 and 3; 5 from the seat; film not drawn from the front); VT60 GREEN on both tiers (3 and 3; 4 from the seat). NOT MET
by name from the seat stays in the row's text until two readers have read the face's-front sheet. `vfront.sh <kind>` draws a kind
plain from his face's front (vl4.sh with VLEYE) into /tmp/mouth-proof/vl4/<kind>F_<fov>/ for vlsheet.py.

The approved folder (B3428 (3)): `approvedguard.py`, installed as usercustomize.py in this builder's Python user site folder, stops
every python3 `open` of a path that resolves under references/approved, a link included; every shell tool of this folder now stops on
its second line when an argument resolves there. The four scratch trees (/tmp/wt231, /tmp/wtL, /tmp/wt26, /tmp/wt31v) held links to
the clone's references, .tools, node_modules, audio folders, pipeline/look (three of them) and out (wt231): the references links are
removed from all four and wt231's out is now a folder of its own (the laid commit's out/ by `git archive`), so no tool of this
builder reaches references/ or out/ of the clone through a scratch tree. The page will not start without them (its startup check,
src/core/validate.ts through tools/lib/facts.mjs, asks whether each approved picture's file exists; MEASURED 2:21 AM: 8 draws
failed with "the approved picture ... is missing"), so the three trees that draw or test (wtL, wt26, wt231) now link `references`
to /tmp/aptree/references: a copy of references/approved taken from git's objects (`git archive HEAD references | tar -x`, 15 OK
against the manifest, set read-only), not from the clone's working files. Still walked through links to the clone:
node_modules and .tools (vitest, tsc, the page's server), audio, pipeline/look. Not read-only: vitest writes its results file under
the clone's node_modules/.vite through the link (MEASURED Dec 8: written that day); an ignored cache, nothing tracked.

## Sal's fit over 5429ff370; whose the rough's long edge is (Dec 8, 2:30 to 2:40 AM)

`pieceedge.py` now names an edge over the bar whose two ends both stand on skin points (within 0.05 mm at rest): the band's and the
hollow's rims carry the skin's own moves, so such an edge's parting is the skin's edge's. `ptmoves.py <head.glb> <points>` prints a
point's part, place, jawOpen move and the nearest skin point with its move. MEASURED on the fit of 5b5c4448c's rough (the same
bytes as the fit of 5429ff370's rough, blob 76069b3c): the one edge over, 6.50 mm, is the hollow's rim edge 6503 to 6504; the two
points stand on skin points 2877 and 3398 (0.0 mm) and move with them at jawOpen, 17.3 and 23.3 mm; on the fit of 093b2f614's
rough the same two moved 15.8 and 16.3 mm. So the parting is the head's skin's (its builder's lip-rim print on 5b5c4448c's rough:
8.19 mm, 27 over), not the piece's making. The film's edges over (two gum edges, 3.29 mm) have no end on a skin point: the piece's.

The fit of 5429ff370's pair (salfit2.sh, /tmp/salP): film blob 4f19af02, 5,348,960 B; rough blob 76069b3c, 3,352,736 B; 0 points
through the flesh over 16 faces on both tiers; piece 4,231 and 875 triangles. Its commit is made by plumbing on git's own merge of
the join's tip b9d9ce1dd with 5429ff370 (only the two head files did not merge): 01f118464 (tree e03be9600), with
agent/mouth-inside-fit-73f2's tip as a parent so that the branch moves forward without a forced push.

The join's bytes row (tests/pipeline.mouth.bytes.test.ts) builds Sal again with the tool his recipe names (`tool`:
fit_mouth_first.py) from the pair his record in pipeline/mouth/built/bytes.json names, with the piece as committed, and holds the
sha256 to the record and to the landed file. So a fit of Sal's for the join carries, beside the pair: this branch's fit_mouth.py
laid as fit_mouth_first.py, the record's from, readAt, in and out, and `tool` with its note in fit/sal.json. 4672595cd (tree
eec5b7a4c) is 01f118464's tree with those three files; MEASURED on it laid in /tmp/wt231: the bytes row 4 passed (Donnie's two
unchanged, Sal's two on 5429ff370's pair). A piece option (`pieceOptions`, as `--lowerGumMid 2`) is NOT built by that row (it
does not run make_piece.py and the join's make_piece.py does not know the option), so the two-split is not in 4672595cd:
`salfit3.sh` (salfit2.sh with build.sh's handling of pieceOptions) fitted it as a trial in /tmp/salQ (film blob 8e14cc1b,
5,366,456 B, pieceedge 2.83 mm GREEN, piece 4,339 triangles, 0 points through the flesh over 16 faces; rough's bytes unchanged).

`salrowsz.py <head.glb>`: each row of teeth's place behind the lips at D2.10's frame 9 (the head's builder's weights) and at the
recipe's laugh face. MEASURED on the fit of 5429ff370: film, frame 9: opening 16.5 mm, upper row 15.0 mm behind the lips' front
with 4.4 of its 17.2 mm of height inside the opening, lower row 22.6 mm behind with 0.0 mm inside (its top 5.1 mm below the lower
lip's top); rough: 15.4 mm, upper 16.0 behind with 4.8 of 16.9 inside, lower 23.8 behind, 0.0 inside.

`bytes_record.py <man> <commit> [folder]` (a copy; its place is pipeline/mouth/ on the join, new in the fit's commit): makes a
man's entry of pipeline/mouth/built/bytes.json by command, as the bytes row builds him (B3464 (2): never by hand). MEASURED in
/tmp/wt231 on the join's own bytes.json: its output for Sal from 5429ff370 is, byte for byte, the file in 4672595cd. The fit's
commit with the command in it: 1a12dbfd5 (tree e34b089be; twenty files differ from the join's tip b9d9ce1dd).

B3498 (b), the sip's glass (Dec 8, 3:40 AM MT). `mksipnear.py <tree>` writes a copy of tests/scene.sal.sip-glass.test.ts with prints (no check
changed; never committed) and `sipnear.sh <dir>` runs it on the laid tree with its own pair and then with the pair of <dir>; `sipsets.py`
prints the two lip sets of a head by part. MEASURED on the fitted pair of 5429ff370 in 395299143's tree: the row's 2.018 mm (film,
sal.action.sip.3, step 28) is skin point 5875; the piece's nearest point in the set stands 16.3 mm from the rim. The sip sets the glass
sideways by the means of two sets of the head's points (those mouthRollUpper / mouthRollLower move over half the greatest move); 35 and 15
of the hollow's rim points stood in them. fit_mouth.py's new key `lipsShapesSkinOnly` (off unless a fit names it) gives the piece's points
no step in the named shapes; fit/sal.json names the two. With it (trial S1, /tmp/salS): film 1.874, 1.876, 1.898; rough 1.125, 1.125,
1.119; rim-to-lips 5.849 and 4.519 (bar 6.0); 0 points through the flesh on 16 faces; bytes film 5,344,788, rough 3,350,508.
`salfit4.sh <dir> <commit> <recipe>` fits with a trial recipe.

B3526 (3) / B3464 (3), Sal's lower row by the knob, through the fit (Dec 8, 4:37 AM MT). Report 128's print lifted the row inside the print;
it was not a fit. MEASURED through fit_mouth.py on the pair of 8739fea96, one change each against fit/sal.json as in e07e39699
(lowerRowUpAtJawOpenMm film -10.0, rough -9.5), read by `salzbuf.py` (lower teeth px; the row's top over the opening's height at the middle
column; front depth buffer, 0.5 mm a px, the recipe's laugh):
  film:  base 0, 0.000 | +17.5 (U1) 127, 0.000 | +20 (U2) 229, 0.026 | +21.5 (UL) 304, 0.053 | +23 (U5) 385, 0.079 | +24.5 (U3) 473, 0.079 |
         +26 (U6, UH) 560, 0.105 | +27 (U4) 624, 0.132. Upper 2,094 px and gum 82 px in all.
  rough: base 0, 0.000 | +17.5 (U1) 0 | +20 (U2) 0 | +27.5 (UL) 180, 0.056 | +29.5 (U5, UH) 273, 0.083 | +31.5 (U6) 374, 0.111 |
         +32.5 (U3) 411, 0.111 | +35 (U4) 569, 0.139. Upper 2,275 px and gum 23 px in all.
0 points through the flesh on 16 faces in every one; file sizes 5,344,788 and 3,350,512 B in every one. About 0.24 mm of rise at the laugh
for each 1 mm of knob; the rough's row starts 1.3 mm lower. UH's film is U6's film and UH's rough is U5's rough, byte for byte (blobs
f14de916, aa5e04ea). Recipes: sal.U1.json to sal.U6.json, sal.UL.json, sal.UH.json. `up3sheet.py` lays the readers' sheet (a copy of F1 at
the left, three kinds by lot in every row, the key to a file alone); sheet up3 (base, UL, UH; sha256 begins 49244a7bc26df931) is outside the tree.

## B3571 (2): Sal's lower row on the game's take, counted by B2434 (4)'s bar (5:09 AM MT, Dec 8)

`up3count.py <paint.png> name=dir ...` reads the stills of `saltake.sh` (F1.03, frame 124, list read; tree b09bcdfe5, head 8739fea96) and a /tmp copy of
F1's laughing mouth by one mask and paints the mask beside each cell (white upper teeth, yellow lower teeth, blue the opening's dark). A tooth cell:
saturation under 0.40, lightness over 60, hue over 22 degrees (the lip's rim reads hue 17, the teeth 26 to 30), in a joined piece of 12 px or more
touching the opening's dark grown by 3 px, inside the dark's columns (the cigar's ring is left out). The bar: 0.15 to 0.35, the lower strip over the
upper strip, each the median px a column over the columns where both rows show. A leading `+` marks a kind that is held to the bar (exit 1 outside).
MEASURED (the copy 0.231 from 64 of its 87 upper columns); knob = film / rough mm over the base recipe's lowerRowUpAtJawOpenMm (-10.0 / -9.5):

| kind | rough front 13.3 | rough seat 26.3 | film front 13.3 | film seat 26.3 |
|---|---|---|---|---|
| base | none (0 lower px) | none (0 lower px) | 0.054 (8 columns) | 0.231 (23 columns) |
| UA +5 / +10 | 0.103 | 0.231 | 0.107 | 0.308 |
| UC +6.5 / +12 | 0.194 (55 of 241) | 0.259 (34 of 119) | 0.214 (48 of 269) | 0.400 (34 of 129) |
| UB +8.5 / +13.5 | 0.226 (69 of 241) | 0.286 (43 of 119) | 0.304 (72 of 269) | 0.462 (40 of 129) |
| UL +21.5 / +27.5 | 0.730 | 0.929 | 0.679 | 0.846 |
| UH +26 / +29.5 | 0.871 | 1.071 | 1.000 | 1.231 |

Red first: the base is outside in 3 of 4 cells. Rough is in the bar from both views by UC and UB; film by no kind drawn (UA under at the front, UC and
UB over from the seat). SEEN on the painted masks: the copy's lower strip sits under the middle of the upper row; UA, UC and UB show it at the cigar's
end only. UA, UB, UC: 0 points through flesh on 16 faces, each tier (fit logs). Recipes: sal.UA.json, sal.UB.json, sal.UC.json. Sheet up4 (base, UC,
UB; sha256 begins ad7df069c47824ad) is outside the tree.

`bakeshape.py <in.glb> <out.glb> shape=weight ...` (B3571 (3)) makes a /tmp copy of a head that shows named shapes at fixed weights whatever the page
sets: weight x the shape's steps added to the base, the shape's own steps set to 0. Only for draws to be counted, never a head to land.

`emptytri.py <in.glb> <out.glb> <triangle>` (B3532 (1)) empties one triangle of the head's skin part for a draw. MEASURED on the page over b09bcdfe5
(far_frame.mjs, rough, seed 2, tick 3,998, night.open, eye 0,1.25,0.898, 13.3 degrees, 1,280 by 720): Vince's rough as is against triangle 11914
emptied: 5 px differ (579,447; 580,458; 581,469; 581,470; 582,480), 0 at 70 degrees.

## B3589 (2), B3607 (2): the place of Sal's lower strip, and the faces' way beside the knob's (5:25 AM MT, Dec 8)

`up3count.py` also prints the PLACE: the median column of the lower row's columns less the median column of the upper row's, over the upper row's
width (+ toward the picture's right, the cigar's side). Bar (B3607 (2)): -0.167 to +0.167 from both views on both tiers; a cell with no lower row is
outside. Red first on the base by name: outside in 4 of 4 cells (exit 1). The copy of F1: -0.087 (by first and last column -0.060). (Corrected 6:15 AM MT, Dec 8:
this count of the copy drops the copy's shaded left upper teeth, so its upper row starts too far right; three blind readers put the copy's lower row's ends
at 0.28 to 0.38 and 0.81 to 0.87 of the upper row's width, a place of about +0.05 to +0.125, and by B1489 the readers decide. The bar still holds the copy.)
MEASURED, ratio; place (F00 = the faces' owner's head of 4f4bf4082 as it is, film ede9e074, rough 8a93a493; F50, F62 = that head with
mouthLowerDownLeft/Right held at 0.50 and 0.62 by `bakeshape.py`; all drawn on tree b09bcdfe5):

| kind | rough front | rough seat | film front | film seat |
|---|---|---|---|---|
| base | none; none | none; none | 0.054; +0.350 | 0.231; +0.457 |
| UA | 0.103; +0.469 | 0.231; +0.452 | 0.107; +0.480 | 0.308; +0.461 |
| UC | 0.194; +0.424 | 0.259; +0.393 | 0.214; +0.463 | 0.400; +0.422 |
| UB | 0.226; +0.398 | 0.286; +0.359 | 0.304; +0.419 | 0.462; +0.399 |
| F00 | none | none | none | none |
| F50 | 0.147; +0.115 | 0.267; +0.115 | 0.125; +0.095 | 0.200; +0.079 |
| F62 | 0.323; +0.104 | 0.480; +0.149 | 0.233; +0.096 | 0.357; +0.106 |

The knob's way is closed for Sal's lower strip (B3607 (2)): every cell of it is outside the place's bar. Upper row's px, F00 / F50 / F62: film front
7,342 / 6,152 / 5,734; film seat 1,642 / 1,361 / 1,263; rough front 6,922 / 6,013 / 5,684; rough seat 1,563 / 1,335 / 1,246. `up3sheet.py` now lays
three to six kinds; sheet up5 (UC, UB, F50, F62; sha256 begins be6d065470fa188a) is outside the tree.

`vrow.sh <name> <dir of vince-head.<tier>.glb> [tiers]` and `vwidth.py <paint.png> name=dir ...` (B3571 (4)): Vince's lower row's width over the
mouth's width at the laugh, the rows from the part mask's still, the copy of F2 by colour; the numbers follow in the next entry.

## B3607 (3), B3630: Sal at 0.54 both ways, the ends, and Vince's row by colour (6:15 AM MT, Dec 8)

All stills on tree b09bcdfe5, one draw at a time. `up3count.py` now also prints bar 3's number by its own mask (upper teeth over the opening at the middle;
the copy 0.289), the lower row's two ENDS as shares of the upper row's width, and reads another take's stills (env UP3TAKE; `saltake2.sh` names the
take's preset). `look54.sh` and `looksweep.sh` read bar 3 by the repo's own tool (`look.py`, the laugh; the sheet's own number 0.28 by `sheet_teeth.py` on a
/tmp copy of F1, bar 0.224 to 0.336) on the faces' owner's Sal head (of 4f4bf4082; film ede9e074, rough 8a93a493) with mouthLowerDownLeft/Right held at
a weight by `bakeshape.py`. Order of cells: rough front / rough seat / film front / film seat.

MEASURED, Sal at 0.54 (bake: film fe836398, rough 5e7ea382):
- F1.03 f124 (night.later): ratio 0.212 / 0.357 / 0.156 / 0.267 (3 of 4 in 0.15 to 0.35); place +0.113 / +0.115 / +0.074 / +0.079 (4 of 4 in);
  bar 3 by this mask 0.262 / 0.242 / 0.241 / 0.224 against 0.289 (3 of 4 in; film seat -22.5 percent).
- D2.10 f9 (night.first; the page's seed 1987, the faces' owner's 1988; takeSha256 a806181b...): as is: no lower strip in 4 of 4, bar 3 0.261 / 0.254 /
  0.261 / 0.242; at 0.54: ratio 0.219 / 0.333 / 0.121 / 0.188, place +0.114 / +0.150 / +0.044 / +0.041, bar 3 0.220 / 0.197 / 0.210 / 0.197 (0 of 4 in).
- `look.py`, the laugh, upper teeth over the opening, film seat / film front / rough seat / rough front: as is 0.248 / 0.261 / 0.273 / 0.290; held at
  0.00: 0.281 / 0.286 / 0.292 / 0.305; 0.10: 0.254 / 0.275 / 0.287 / 0.299; 0.20: 0.242 / 0.259 / 0.278 / 0.278; 0.30: 0.238 / 0.243 / 0.254 / 0.272;
  0.40: 0.211 / 0.234 / 0.239 / 0.259; 0.46: 0.227 / 0.230 / 0.238 / 0.253; 0.50: 0.218 / 0.224 / 0.247 / 0.251; 0.54: 0.205 / 0.224 / 0.229 / 0.242;
  0.62: 0.198 / 0.211 / 0.230 / 0.236. Lower row's px on film seat at those weights: 0, 0, 1, 16, 49, 64, 84, 100, 127. Bar 3 at 0.54: NOT MET on film.
- The two mouthLowerDown shapes of that head move no point of parts 1 to 4; on film they move 2,075 skin points, 423 of them among the 556 that
  mouthUpperUp moves, by 1.5 mm down on average within 20 mm of the middle and up to 5.3 mm at weight 1. SEEN in `look.py`'s paints at 0.00, 0.30 and
  0.54: the upper lip's edge comes down over the upper teeth as the weight rises.

MEASURED, the lower row's ends (F1.03 f124): base none / none / 0.84, 0.87 / 0.81, 1.09; UA 0.86, 1.10 / 0.84, 1.13 / 0.83, 1.10 / 0.81, 1.11;
UC 0.74, 1.12 / 0.72, 1.13 / 0.82, 1.11 / 0.73, 1.11; UB 0.70, 1.12 / 0.65, 1.13 / 0.73, 1.11 / 0.69, 1.11; UL and UH 0.02, 1.12 (the whole length);
F50 0.39, 0.89 / 0.37, 0.92 / 0.44, 0.75 / 0.39, 0.77; F54 0.38, 0.89 / 0.36, 0.94 / 0.39, 0.76 / 0.38, 0.78; F62 0.27, 0.94 / 0.25, 1.10 / 0.36, 0.85 /
0.35, 0.86. The base of sheet up3 (the pair of 8739fea96 fitted as in e07e39699; film 9347f9cd, rough 83ab2495) reads bar 3 by `look.py` at
0.295 / 0.3125 / 0.3135 / 0.334 (film seat, film front, rough seat, rough front).

Vince's row (B3571 (4), B3630 (1)): `vwidth.py` holds the row BY COLOUR on the lit still (the copy's own thresholds inside the opening the part mask
finds); the by-part line is printed second and holds no row. Stills by `vrow.sh` (VROWVIEWS="seat13:0,1.25,0.898:13.3 seat26:0,1.25,0.898:26.3" beside the
default front). Copy of F2: 0.405 (a floor; the stick covers the row's right end); bar 0.324 to 0.486. MEASURED, front / seat 13.3 / seat 26.3:
- base (4f4bf408's public Vince head; film 94558afb, rough f12b7c71) by colour: rough 0.000 / 0.094 / 0.159; film 0.000 / 0.175 / 0.049: outside in 6 of
  6, red by name (exit 1). By part: rough 0.447 / 0.410 / 0.400; film 0.537 / 0.365 / 0.357.
- VT58 by colour: rough 0.349 / 0.366 / 0.352; film 0.343 / 0.211 / 0.210 (the two seat cells outside). By part: 0.345 / 0.359 / 0.345; 0.373 / 0.361 / 0.357.
- The base's teeth do not pass the copy's colour rule: under the part mask its upper row passes at 0.26 (rough front), 0.17 (rough seat 26.3), 0.04 (film
  front), 0.02 (film seat 26.3), median saturation 0.34 to 0.47 against the rule's 0.30; VT58's passes at 0.90 to 0.95. The row is red on the base for the
  teeth's colour as much as for the row's width.
- Joined pieces of the lower row by colour: copy 1; base 0 / 1 / 1, 0 / 1 / 1; VT58 1 / 1 / 1, 2 / 1 / 1. No row is held for a count of 4 blocks: the copy
  reads 1 by its own thresholds.

`bigtris.py` (B3571 (5), the sliver) is written and not yet run.

## B3645, B3660, B3571 (5): the lower-lip-only bake, the dots' row, Vince's colour row, the lower-lip-step row (6:50 AM MT, Dec 8)

One job at a time; nothing was counted while a draw ran. Stills on tree b09bcdfe5 unless named.

Lower-lip-only (B3645 (1)): `bakeshape.py ... --hold=mouthUpperUpLeft,mouthUpperUpRight` gives the points those shapes move no step from the baked shapes
(film 964 points held, 337 and 419 of mouthLowerDownLeft's and Right's 1,298 and 1,282; rough 574, 267 and 274 of 849 and 800); with no `--hold` it gives the
whole bake's bytes again (cmp). On the faces' owner's Sal head of 4f4bf4082 (film ede9e074, rough 8a93a493). MEASURED:
- `look.py`, the laugh (bar 0.224 to 0.336), film seat / film front / rough seat / rough front, whole then lower-lip-only: 0.30: 0.238 / 0.243 / 0.254 / 0.272;
  0.219 / 0.243 / 0.270 / 0.271. 0.40: 0.211 / 0.234 / 0.239 / 0.259; 0.232 / 0.236 / 0.242 / 0.263. 0.54: 0.205 / 0.2235 / 0.229 / 0.242; 0.203 / 0.2241 /
  0.231 / 0.248. Lower teeth px on film seat 16 / 49 / 100 whole, 21 / 42 / 102 held. Film seat's two parts: 0.00: 9.7 px over 34.5; 0.54 whole 8.0 over 39.0;
  0.54 held 7.9 over 39.0.
- `up3count.py` on F1.03 f124 (`saltake.sh fol F1.03 124 L30=... L40=... L54=...`), rough front / rough seat / film front / film seat: 0.30 held: ratio none /
  0.067 / none / none, bar 3 0.294 / 0.270 / 0.270 / 0.254. 0.40 held: ratio 0.057 / 0.125 / 0.057 / 0.125, place +0.148 / +0.110 / -0.013 / +0.043, bar 3
  0.280 / 0.262 / 0.256 / 0.239. 0.54 held: ratio 0.212 / 0.333 / 0.156 / 0.267 (4 of 4 in), place +0.111 / +0.110 / +0.074 / +0.074, bar 3 0.263 / 0.242 /
  0.241 / 0.224 (film seat outside, as the whole bake's). Upper row px 6 to 8 percent more with the points held, off the middle.
- Bar 3 at 0.54 is NOT MET on film seat in either form. The cause named in the section above (the upper lip's edge coming down) is NOT borne out: within
  12 mm of the middle the two shapes move the upper lip's skin 0.41 mm down on average at weight 1 (78 points, the most 1.08 mm). The opening grows 13 percent
  taller; why the teeth's height at the middle falls 1.7 to 1.8 px with the points held is UNKNOWN.

The dots' row (B3571 (5)): `fardots.sh <name> <Man> <rough head> [x,y]` (three stills: plain, mask, nopiece), `fardots2.sh` (a fourth: the mask's head with the
piece left out), `fardots.py <paint> +v=Vince s=Sal d=Donnie`. Far frame: seed 2, tick 3,998, night.open, eye 0,1.25,0.898, 13.3 degrees, 1,280 by 720, rough.
MEASURED: by the lit pair (plain against nopiece) Vince 26 (17 of them a 1 to 2 px lit column inside the mouth's far corner: the lit count over-counts);
by the flat pair (mask against nomask; what `fardots.py` now holds where the fourth still is there) the piece shows at 4,757 px, 4,748 in the opening, 9 DOTS
OVER 0: the sliver's 5 (579,447; 580,458; 581,469; 581,470; 582,480) and 4 single px (671,443; 383,497; 654,594; 627,635; cause UNKNOWN). Red on Vince by
name (head /tmp/vsl/b09.rough.glb 9d975468, --at 768,461, line D5.08). Sal's and Donnie's mouths are shut at that tick (the piece shows at 0 px): those two
cells say nothing; an open-mouth tick for them is still to pick.

Vince's colour row (B3645 (2)): `vwidth.py` prints each row's median saturation on the lit still under the part mask and holds the upper row's against the
copy's rule of 0.30 by name (beside the width's row; exit 1 on either). MEASURED, front / seat 13.3 / seat 26.3: base upper row rough 0.339 / 0.368 / 0.367,
film 0.441 / 0.472 / 0.469 (6 of 6 over, red by name); its lower row 0.325 / 0.317 / 0.316 and 0.461 / 0.436 / 0.429. VT58 upper row 0.170 / 0.173 / 0.172
and 0.242 / 0.246 / 0.246; lower row 0.155 / 0.157 / 0.158 and 0.264 / 0.260 / 0.258 (all under).

The lower-lip-step row (B3660 (1); tests/scene.sal.lower-lip-step.browser.test.ts, Sal's head's builder's, came in with 5429ff370): read alone, one run each,
`npx vitest run --project unit <file>` on e07e39699 (its vite.config.ts does not list the file in BROWSER_TESTS, so `--project browser` finds no file) and
`--project browser` on fbc3cc5d. MEASURED, steepest 8-column fall / RMS off the curve / greatest 1-column step / steps of 3 px or more, bars about 7.9 and 1.19:
- e07e39699, its fitted pair (film 9347f9cd, rough 83ab2495): film F1.03 f124 12 / 3.31 / 5 / 2; film D2.10 f9 14 / 2.35 / 16 / 5; rough F1.03 11 / 2.87 / 5 /
  2; rough D2.10 13 / 2.31 / 11 / 2. 1 failed of 1, 150.67 s.
- e07e39699's tree with the UNFITTED pair of 8739fea96 (film 915682a6, rough 25b4b53f) in place: 10 / 3.17 / 5 / 1; 10 / 2.35 / 10 / 6; 12 / 2.56 / 7 / 1;
  13 / 2.74 / 15 / 1. 1 failed of 1, 149.02 s. The pair was put back after (blobs read).
- fbc3cc5d (the joiner's lay; same pair blobs): 10 / 3.25 / 3 / 1; 14 / 2.36 / 16 / 5; 11 / 2.88 / 5 / 2; 13 / 2.32 / 11 / 2. 1 failed of 1, 148.04 s.
The row is red without the fit (every shot outside both bars in all three reads). The fit moves it: film F1.03 10 to 12 and film D2.10 10 to 14 px on
e07e39699's own files, rough 12 to 11 and 13 to 13. Between e07e39699 and fbc3cc5d, with the same pair, only film F1.03 moves (12 to 10; its 1-column step 5
to 3). The lay's message of e07e39699 did not name this row: it had not been read there (a fault of that message).

## B3660 (2) and B3677 (2), (3): four prints on Vince, the lip-step's px (7:13 AM MT by the clock, 8 December; this heading first said 7:16, a time written without reading the clock: a fault, mended in the next commit)

Vince, ty8's four finds on m227, each a print first by `vwidth.py`'s MORE line (`VWVIEWS=front,seat13,seat26 python3 vwidth.py <paint> +base=<dir> VT58=<dir>`;
stills of `vrow.sh`, laugh, 1,080 px; nothing new drawn). Bars are my choice, the cheapest to undo: the copy's own number within 20 percent (place, pink),
at most 1.2 times the copy's (saw-line), at most 0.05 of the upper row's height (dark strip, where the copy reads 0). MEASURED, rough front / seat 13.3 /
seat 26.3, then film the same:

| print | copy of F2 | base | VT58 |
| --- | --- | --- | --- |
| lower row's middle along the mouth | 0.470 | none / 0.799 / 0.759; none / 0.746 / 0.811 | 0.518 / 0.636 / 0.641; 0.517 / 0.725 / 0.724 |
| saw-line: RMS of the upper row's lower edge off a 2nd-degree curve, of the mouth's width | 0.0067 | 0.0150 / 0.0125 / 0.0126; 0.0169 / 0.0156 / 0.0154 | 0.0156 / 0.0126 / 0.0126; 0.0146 / 0.0141 / 0.0148 |
| saw-line: greatest step between neighbour columns | 0.0432 | 0.056 / 0.052 / 0.048; 0.073 / 0.067 / 0.070 | 0.0625 / 0.041 / 0.041; 0.073 / 0.063 / 0.063 |
| pink between the dark and the lower row, of the opening | 0.096 | 0.008 / 0.023 / 0.025; 0.008 / 0.021 / 0.022 | 0.139 / 0.126 / 0.134; 0.167 / 0.149 / 0.155 |
| dark strip above the upper row, of the row's height (px) | 0 | 0.28 (7) / 0.26 (7) / 0.23 (3); 0.565 (13) / 0.50 (13) / 0.50 (6) | 0.19 (6) / 0.22 (7) / 0.19 (3); 0.41 (12) / 0.42 (13) / 0.40 (6) |

Each of the four reads outside its bar in 6 of the base's 6 cells, so each is a row, red on the base by name (`vwidth.py` ends 1 and prints
`ROWS: ... place 6; saw-line 6; pink 6; dark strip 6`). VT58 is outside too on the saw-line (6 of 6), the dark strip (6 of 6), the pink (6 of 6, over
where the base is under) and the place at the four seat cells. The dark strip: a first form of the count (a dark run standing straight on the row's top px)
read 0 everywhere, because 1 to 3 lit px of the piece lie between; the count now takes every px under Lum 60 in the 0.05 mouth-widths above the row's top.
By the column profiles the dark px are for the most part the upper lip's own skin in shade, not the piece: whose it is to mend is not settled by this print.

B3677 (3), film D2.10 f9, which px make the greatest 1-column step (the row's own run: 10 on the unfitted pair, 16 on the fitted). `llsdraw.sh` draws
Sal with `proof_seed.mjs` (proof.mjs with `--seed` and the view `rowcam`: the row's camera, the seat's eye aimed 65 mm under the eyeballs' middle, 13.3
degrees) at 480 px, the fitted pair, the unfitted pair and the fitted pair by part; `llsprint.py` (`LLSROW=1`) reads the row's own columns and rows by the
row's own rule. NOT REPRODUCED: both pairs read a greatest step of 6 px (fitted between columns 312 and 313, unfitted 311 and 312), where the lip climbs to
the stick. The bench's page is not the row's (the row opens `mode=capture&line=F1.03&dart=0` at 640 wide and takes F1.03 f124 before D2.10 on the same
page). What the stills do show: the fitted pair's part still has 0 px of the lower row in the picture; along the read columns the lowest opening px are the
hollow's (part 5) or the stick's unlit underside, and the px under them are skin. The two pairs' edges differ by at most 1 px outside columns 298 to 311,
and there by up to 9 px: the unfitted pair has tooth-coloured px of its piece lying on the lip beside the stick, the fitted pair has none.

## B3571 (5), B3677 (2): the leaving-out trial for Vince's nine dots (7:35 AM MT, Dec 8)

Tools: `vdotwho.py <head> x,y ...` (the piece's front-facing triangles behind a px of the far frame, by this file's own depth buffer, 64 points a px);
`vdiff.py <name> ...` (vrow.sh's six rough laugh stills of a trial against the base's, px by px; env VDOT for a dot's 3 by 3 in the flat pair).
Heads: the head in hand at the joiner's tip fbc3cc5d (rough blob f12b7c71) as is; E2 = it with triangle 11914 emptied; E3 = it with 11914 and the 11
triangles vdotwho.py names behind the 4 single px emptied (9767, 9768, 9756, 12197, 12622, 10957, 10959, 9870, 8862, 9876, 10570), each by
`bigtris.py --empty --only`. Draws on the page over b09bcdfe5 (/tmp/wt26), rough, one at a time, load under 4.

MEASURED. `bigtris.py --part 1 --min 8 --list`: 11914 (points 5915, 5906, 5898) is no band of the gum: it is the outer face, root to near the crown,
of one tooth of the upper row (the fourth from his left end); the upper row is 818 triangles in 16 joined teeth, the gum 525, the hollow 804.
The dots in the flat pair are single blended px on the skin's grey (208,191,191): the sliver's 5 read (221,175,175), toward the upper row's red; 671,443,
654,594 and 627,635 read (220,202,202), toward the hollow's white; 383,497 reads (220,176,201), toward the gum's colour.
vdotwho.py: at all 9 px its own depth buffer finds skin at 64 of 64 points (the piece 10 to 80 mm behind): this file does not reproduce the dots, so the
skin's gap that lets them show is UNKNOWN (the pose is the one STATED by Vince's head's builder, not read off the page).
Far frame (seed 2, tick 3,998, night.open, eye 0,1.25,0.898, 13.3 degrees, 1,280 by 720, mouth at 768,461), flat pair, the opening 5,463 px each time:
as is 9 dots (the same 9 px as on b09's own rough 9d975468); E2 4 dots (671,443; 383,497; 654,594; 627,635); E3 1 dot (654,594, still (220,202,202):
a triangle vdotwho.py does not name).
The 0 px bar (the laugh, rough, front 13.3, seat 13.3, seat 26.3; plain and mask; against /tmp/mouth-proof/vrow/base): E2 0 px differ in all six
stills; E3 362 px differ (front 149 and 149, seat13 24 and 24, seat26 8 and 8), at his right end of the upper row.
So: leaving out 11914 clears 5 of the 9 within the 0 px bar; the 4 single px are not cleared within it (E3 is over the bar and still leaves 1).
Dots on Vince: NOT MET (9 as is; 4 with 11914 left out, a trial, not a mend). Which of E3's 11 an eye sees is UNKNOWN (one trial, not eleven).

### The one more draw, 20 mm farther (7:43 AM MT, Dec 8)

`fardots.sh` and `fardots2.sh` take the eye from env FARFROM (default the seat's 0,1.25,0.898). The eye moved 20 mm away from the mouth's point along
the line from it (0.01163,1.24998,0.91427; the eye stood 1,228.9 mm from the mouth; a px at the mouth is 0.40 mm), the mouth laid on the same px 768,461.
MEASURED (flat pair, rough, the opening 5,285 px): as is 12 dots (583,455; 584,466; 584,467; 585,477; 585,478; 519,486; 390,496; 389,498; 387,506;
386,508; 589,575; 632,630); E2 (11914 left out) 7 dots (the same less the first five). The farther eye does not clear them: NOT MET at both eyes.
The five along 11914 move with the triangle (4 px) and go when it is left out; the single px stand in other places at the farther eye.
`vposecheck.py` (this file's depth buffer of the whole frame against the page's flat pair, the head in hand): this file sees the piece nearest at 4,608
px, the page shows it at 4,757 px, both 4,608, this file only 0, the page only 149 (the 9 dots and 140 px of the opening's rim): the pose is the page's.
`vseams.py`: the skin's 4,203 points stand at 3,587 places; 474 places hold doubles; 1 comes apart under the frame's shapes (2.45 mm) and no skin edge
ends at it; the 9 dots stand 4 to 70 px from the nearest open edge of the skin. So by these prints the skin is whole at the dots' px in this file's
drawing and the piece stands 10 to 80 mm behind it, while the page (rough, with its many-sample edges) shows the piece there at about one sample of the
px: why is UNKNOWN.

### B3718 (2): the skin at the 4 single px; and the open-mouth far ticks of Sal and Donnie (7:54 AM MT, Dec 8)

`vseams.py` now also prints, at each px named, the skin triangles at its middle and the nearest skin edge (how many triangles share it once the doubles
are joined, whether its ends are doubled points, whether another skin point lies on it between its ends at rest), and the T-joins of the whole skin.
MEASURED on the head in hand (f12b7c71), the seat's eye: T-joins 3 of 10,201 skin edges, none at the 4 px. 671,443: skin [755, 57, 495] faces the
eye at 1,114.7 mm; nearest skin edge 0.78 px off, shared by 2 triangles, no doubled ends, no T-join. 383,497: skin [102, 763, 171] at 1,107.9 mm; edge
1.11 px off, 2 triangles, no seam, no T-join. 654,594: skin [1865, 1690, 1695] at 1,135.0 mm; edge 0.06 px off, 2 triangles, no seam, no T-join.
627,635: skin [3, 2, 185] at 1,134.3 mm; the nearest skin edge is 3.48 px off (the px stands inside one triangle), 2 triangles, no seam, no T-join.
So by this file's reading there is no seam and no T-join at the 4 px, and one of them is not at an edge at all: the crack is NOT FOUND, and nothing
goes to Vince's head's builder on it. This file reads the file, not the page's drawing: what the page does at those samples stays UNKNOWN.
`vcentre.py` (a guess put to the numbers: a triangle of the piece that covers a sample but not the px's middle, read by its plane at the middle):
names 2 of the page's 9 at 4 by 4 points a px with 5 the page does not show, and 1 of 9 at 8 by 8 with 23 it does not show. The guess does not hold.
One thing it and E3 agree on: at 654,594 the hollow's triangle there is 9867, not the 9870 that E3 left out (E3's dot stayed).

`far_ticks.mjs --seed 2 --preset night.open --to 9000` (one page, no still): the lines spoken to tick 9,000 are Donnie E3.04 12 to 130, Sal A1.06 130 to
324, A1.10 684 to 824, A1.11 1,224 to 1,362, D5.01 2,562 to 2,785, Vince D5.08 3,985 to 4,132. `fardots.sh` and `fardots2.sh` take the tick from env
FARTICK. MEASURED (flat pair, rough, the seat's eye, 13.3 degrees, mouth's point at 640,400, each line's middle tick):
Sal, tick 227, head 83ab2495 (the head in hand at the tip, the fitted rough): the opening 3,836 px, the piece shows at 3,146 px, dots 0: MET.
Donnie, tick 71, head 51bc21b5 (this branch's fitted rough; the tip's f233a81f holds his teeth as two meshes of their own and no parts 1 and 2, which
these tools do not read): the opening 7,161 px, the piece shows at 6,189 px, dots 9 (389,348 to 389,351; 449,452; 458,454; 465,456; 467,456;
472,457): NOT MET. SEEN on the paint: the five stand in a line on his chin under the lower lip.

### The dots under the film tier's sampling: the same rough heads, eyes and ticks (8:03 AM MT, Dec 8)

`fardots.sh` and `fardots2.sh` take the tier from env FARTIER and the stills to draw from FARKINDS; the head named is handed to the page as that tier's
head, so the rough head can be drawn with the film tier's sampling. By config/showcase.json the rough tier draws 4 samples a px in one pass (the
drawer's own many-sample edges) and the film tier 16 passes, each jittered across the px, the lens and the shutter. The bench's browser draws with ANGLE
on SwiftShader (tools/lib/browser.mjs). `dotsat.py` reads a pair at px named and lists the joined pieces where it differs; `fardots_any.py` counts dots
on any pair (on Vince's rough pair it finds the same 9).
MEASURED, flat pair (mask against the mask without the piece), 1,280 by 720, 13.3 degrees, the seat's eye:
Vince, tick 3,998, rough head f12b7c71 at the film tier: at all 9 px of the rough pair's dots both stills read the skin's (208,191,191), greatest
difference in each 3 by 3: 0. The pair differs in 2 joined pieces: the opening (4,820 px, x 528 to 676, y 509 to 562) and 290 px at the picture's
bottom edge (x 348 to 382, y 707 to 719). SEEN: that second piece is the knit of his body's cloth, not the head.
Donnie, tick 71, rough head 51bc21b5 at the film tier: at all 9 px of his rough pair's dots the two stills are the same, greatest difference in each
3 by 3: 0. The pair differs in 1 joined piece, the opening (6,249 px).
So the dots stand in the rough tier's 4-sample drawing and not in the film tier's 16 jittered passes of the same heads at the same eyes and ticks
(one hit in 16 would move the skin's green from 191 to about 186; none is there). With the skin whole at those px by vseams.py ON VINCE (mended 8:17 AM MT: Donnie's 9 px were never read by
vseams.py, no pose of his is in my tools; Donnie's skin there is UNKNOWN), the dots are not found in Vince's head's file; they are made where the bench's drawer lays its 4 samples on triangles of the piece. Why it does is UNKNOWN, and whether
a headset's drawer does the same is UNKNOWN (no headset on this machine). The row as written (rough, the far frame) stays NOT MET: Vince 9, Donnie 9.

### B3742 (2), B3746 (3): what lets the dots through; Vince's far frame, rough, the flat pair (8:22 AM MT, Dec 8)
All on the page itself (/tmp/wt26, b09bcdfe5; rough; seed 2, tick 3,998, night.open, eye 0,1.25,0.898, mouth at 768,461, 13.3 degrees upright, 1,280 by
720), head f12b7c71, the flat pair (the part mask's head against the part mask's head with the piece emptied), one page at a time. All MEASURED unless
labelled.
The samples (far_samples.mjs, farsamp.sh, farsamp.py; made before B3746 took B3742 (2)'s print back, kept as a print): GL's SAMPLE_COVERAGE set on the
page's own context before the still, so that the scene's draws write only some of the tier's 4 samples. Kept 1 sample (value 0.25): 0 dots; the other
end's 1 sample (0.75 inverted): 0 dots; 2 samples (0.5): 6 dots (579,447; 580,458; 581,469; 581,470; 582,480; 383,497); the other 2 (0.5 inverted): 3
dots (671,443; 654,594; 627,635); 3 samples either way: 9. So each dot is ONE sample of the four, and always one of the two middle ones of the
drawer's order: six in the sample that 0.5 adds to 0.25, three in the sample that 0.5 inverted adds to 0.75 inverted. Which sample a value keeps is
STATED of the drawer (the first round(value x 4) of them), not measured; where those two samples sit in the px is UNKNOWN to me by measure.
The switches (far_why.mjs: three's own 'observe' events caught before the page's scripts, the program's text read from GL):
- the game's own head (plain f12b7c71): MeshStandardMaterial "clay_head": alphaToCoverage false, alphaTest 0, alphaHash false, transparent false,
  opacity 1, depthWrite true, depthTest true (less or equal), side 0 (front faces only), a map of 1,024 by 1,024 with an alpha channel, vertex
  colours; compiled: OPAQUE defined, ALPHA_TO_COVERAGE, USE_ALPHAHASH, USE_ALPHATEST and USE_ALPHAMAP not defined, no logarithmic depth. The material
  has an onBeforeCompile of its own (not read).
- the part mask's head (the flat pair's): MeshBasicMaterial "mask_head_front", the same switches, no map; its second draw "mask_head_behind" likewise.
- the tier's target is asked of GL with 4 samples (colour and depth, 1,280 by 720).
NOT PRINTED: the skin map's alpha at the texels under the px (owed; with OPAQUE compiled three writes alpha 1, STATED of three's source; and the flat
pair's head has no map at all and shows the same 9).
The three draws, one change each, the dots counted in each (farwhy.sh, farwhy.py; paint dots_why.png):
| draw | dots | the still against the unchanged one |
|---|---|---|
| as is | 9 | |
| alpha 1 written in the last line of every such material's program (compiled last line read back: gl_FragColor.a = 1.0) | 9, the same px | 0 px differ |
| the tier's samples at 0 (the page asks GL for 4, GL is given 0) | 0; 0 difference in each 3 by 3 at the nine px | 12,610 px differ (every edge) |
| the piece after the skin (pieceafter.py: the 6,795 all-skin triangles first, the other 5,851 after, each in its own order; before, the others stood from triangle 411 to the last, 6,384 skin triangles among them) | 9, the same px | 1 px differs |
So it is not the skin's alpha, not its coverage switch and not the order of the draw: it is the tier's 4 samples, one sample a dot. What in the
4-sample drawing leaves that one sample of a whole skin open is still UNKNOWN (no seam, no T-join and no crack found at the 4 single px by
vseams.py; the five in a line stand 11 rows apart, 1 px over each time, as where a nearly upright edge passes one sample's place: a guess, not a
print).

### VT58's two film seat cells (B3645 (2)): where the width by colour goes (prints of 8:05 AM MT, Dec 8)
vlowwhy.py and vlowpieces.py on /tmp/mouth-proof/vrow/VT58 (no new draw). Under the part mask the lower row's px mostly pass the copy's colour rule
on film (seat13: 1,042 px in 103 columns, 957 pass both tests, 59 Lum only, 26 neither; under half pass in 7 columns in 3 runs, x 604-606, 630-631,
654-655, median saturation 0.31 to 0.32 against the rule's 0.30). The shortfall is vwidth.py's "touches the grown dark" test, piece by piece: film
seat13 has three tooth-coloured pieces, 658 px at x 630-689 (touches the dark, counted), 253 px at x 605-629 and 87 px at x 586-604 (do not touch:
given to no row): 43 of 103 columns lost. Film seat26: 156 px kept, 78 px (x 614-634) not: 21 of 51 columns lost. Film front: pieces of 253 and 221
px kept, 263 and 209 px not: 62 of 112 columns lost. Rough seat13: one piece of 993 px, 0 columns lost. No piece holds px of both rows. So on film
the row parts between teeth (the between-teeth px are 0.01 to 0.02 over the saturation rule) and the end pieces stand 18 px (seat13) and 9 px
(seat26) from the grown dark. The cell stays NOT MET (0.211 / 0.210 against 0.324 to 0.486). No trial drawn yet; the rule is the readers' and the
lead's, I change no row.

### Donnie's skin by vseams.py, no px (8:04 AM MT, Dec 8)
/tmp/vdots/donnie.51bc21b5.rough.glb (this branch's fitted rough, not the head the join carries), with Vince's frame's shape weights (not Donnie's
own frame): 4,917 points at 4,079 places; 468 places with doubled points, 27 of them come apart (0.019 to 0.870 mm, median 0.240); 157 open edges;
115 edges shared by 3 or more triangles; 42 T-joins of 12,130 edges. His 9 dot px are not read (no pose of his in my tools). By B3742 (3) his dots
are the second mouth's to read on the join's head; far_ticks.mjs, far_frame_man.mjs, fardots.sh, fardots2.sh and fardots.py were mailed to him.

### After the three draws: an edge-on triangle of the inside at each dot's sample (8:29 AM MT, Dec 8)
No draw: vedgeon.py and vedgescan.py in vsliver.py's pose (vposecheck.py: the pose is the page's), head f12b7c71, the usual four sample places of a
4-sample drawer (STATED: 0.375,0.125; 0.875,0.375; 0.125,0.625; 0.625,0.875 in the px; the bench's own places are not measured). MEASURED:
- At each of the nine px a triangle of the inside that faces the eye and is thinner than a quarter px in the picture stands at a sample's place or
  within 0.09 px of one: 11914 (upper row; 60.5 px long, 0.237 px thin; holds sample 1's place at all five px of the line); 10720 and 10959 (gum;
  0.006 and 0.121 px thin; 0.08 px from sample 1's place at 383,497); 9768 and 9767 (hollow; 0.16 px thin; 0.03 and 0.09 px from sample 2's place
  at 671,443); 9867 (hollow; 35.6 px long, 0.005 px thin; 0.04 px from sample 2's place at 654,594); 8862 (hollow; 0.223 px thin; holds sample 0's
  place at 627,635, where the stills name one of the other pair: my pose is not exact to a quarter px).
  The six dots that the cover 0.5 keeps are the six nearest sample 1's place; of the three the inverted 0.5 keeps, two are nearest sample 2's.
- Each stands 12.7 to 53.5 mm behind the skin at its nearest point, and its depth changes by 28 to 2,466 mm for one px across the picture (it is
  seen nearly edge-on), so its plane carried on meets the skin's depth within the same px.
- 11914 by vedgescan.py: it holds 30 sample places in 30 px (8, 8, 7, 7 by sample). Where its plane's depth read at the px's corner is before the
  skin: 8 places, all sample 1's, 5 of them the stills' five dots (the other three: 580,459; 582,481; 583,490). Where it is behind the skin: 22
  places, 0 dots. At the sample's own place the plane is 15.7 to 21.4 mm behind the skin at all 30.
  The same corner reading does NOT sort the other four dots (8862's dot reads +32.0 mm at the corner, -2.4 mm at the px's middle; 9768, 9767 read
  behind at the corner; 10720 and 9867 hold no sample place in my pose). Their depth falls the other way across the picture than 11914's.
So what is seen: one sample of a px, of the two middle ones, takes a thin edge-on triangle's depth as if read up to about three quarters of a px to
the side of the sample's place, which for these triangles is 20 mm and more and brings them before the skin. Whether the drawer reads the depth at
another sample's place, at the px's corner, or errs otherwise is UNKNOWN; no print of the drawer's own rule was made. The triangles named are the
inside's as f12b7c71 holds it.

### B3746 (3), owed: the skin map's alpha (valpha.py; the file's own bytes, no draw)
f12b7c71's material clay_head: alphaMode not named (OPAQUE by the format), alphaCutoff not named, doubleSided false. Its base colour map is a JPEG,
1,024 by 1,024, RGB: no alpha channel in the file; least alpha over the whole map 255, 0 texels under 255. Texels under the px's middles (skin
triangle, uv, texel, alpha; least alpha in the 3 by 3): 671,443 (2461; 0.7233,0.1842; 740,188) 255; 383,497 (2824; 0.4555,0.4982; 466,510) 255;
654,594 (4115; 0.7021,0.0764; 718,78) 255; 627,635 (2617; 0.7129,0.0493; 730,50) 255; plain cheek 600,470 (2560; 779,172) 255; 640,500 (4028;
765,159) 255; 620,600 (1576; 737,75) 255.

### B3718 (4): Vince's dark strip parted into the lip's skin and the piece's px (vstrip.py; vrow.sh's stills, no draw)
The strip as vwidth.py counts it (Lum under 60 in the 0.05 mouth-widths straight above the upper row's top px, middle 40 percent of the row), the
row taken from the part mask; each dark px named by what the part mask's still shows there. The medians a column equal vwidth.py's in all 12 cells.
| cell | dark px a column (of the row's height) | dark px in all | of them the skin's | of them the piece's | skin's median Lum in the window / in the band above |
|---|---|---|---|---|---|
| base rough front | 7 (0.28) | 692 | 659 (0.95) | hollow 33 | 65 / 160 |
| base rough seat13 | 7 (0.26) | 673 | 649 (0.96) | hollow 17, gum 7 | 62 / 130 |
| base rough seat26 | 3 (0.23) | 156 | 153 (0.98) | hollow 3 | 63 / 128 |
| base film front | 13 (0.57) | 1,281 | 1,281 (1.00) | 0 | 19 / 113 |
| base film seat13 | 13 (0.50) | 1,224 | 1,224 (1.00) | 0 | 11 / 68 |
| base film seat26 | 6 (0.50) | 295 | 295 (1.00) | 0 | 12 / 67 |
| VT58 rough front | 6 (0.19) | 508 | 508 (1.00) | 0 | 70 / 161 |
| VT58 rough seat13 | 7 (0.22) | 594 | 592 (1.00) | 0 (2 px of part 6) | 62 / 133 |
| VT58 rough seat26 | 3 (0.19) | 135 | 135 (1.00) | 0 | 63 / 131 |
| VT58 film front | 12 (0.41) | 1,037 | 1,037 (1.00) | 0 | 21 / 116 |
| VT58 film seat13 | 13 (0.42) | 1,105 | 1,105 (1.00) | 0 | 12 / 73 |
| VT58 film seat26 | 6 (0.40) | 267 | 267 (1.00) | 0 | 13 / 72 |
So the strip is the upper lip's own skin, dark (95 to 100 percent of its dark px in every cell; the piece's are 0 to 5 percent, on the base's rough
only). Why the skin is dark there (its own turn from the light, or a shade cast on it) is not parted by this print.

A tighter count of the same strip (8:31 AM MT; vstrip.py's last figure, vstrip_paint.py's picture): the table above names each dark px by the NEAREST flat
colour of the part mask's still. Of the px so named the skin's, these are further than 12 from the skin's flat colour (px mixed at an edge, which
may hold a share of the piece): base rough 20, 13, 5; base film 22, 62, 17; VT58 rough 1, 1, 1; VT58 film 1, 62, 18 (front, seat13, seat26). With
those counted against the skin, the skin's share of the dark px is 0.92 to 1.00 in the 12 cells (least: base rough front, 639 of 692), not 0.95 to
1.00 as the line above says.

## B3762: a seventh row red on the line by e07e3969, Sal's smile's lids (8:37 AM MT, Dec 8)
RED BY NAME, beside the eight and the lip-step row: tests/faces.smile-scowl.test.ts, 'Sal smile widens mouth, lifts corners & cheeks, narrows lids,
and keeps jaw closed': "Sal film smile eye L ratio 0.808 outside [0.536, 0.736]". With it tests/faces.laugh-squeeze.test.ts, "Sal film L lid ratio
0.769 outside [0.536, 0.736]" (one of the six). Both came red onto the line with e07e3969 (the fit of Sal's head's pair of 8739fea96).

MEASURED (`npx vitest run --project unit tests/faces.smile-scowl.test.ts tests/faces.laugh-squeeze.test.ts`, 9 rows, about 4 s a run, one run
each, on a scratch tree laid with fbc3cc5d's files, NOT the line's tip f4a01da7; only Sal's two head files changed between runs; the tree's own
pair put back after, blobs 9347f9cd film and 83ab2495 rough):
| Sal's pair in the tree | failed | film smile, eye L / R (lower lid's rise L / R) | film laugh, eye L / R |
|---|---|---|---|
| the pair before on the line (ede9e074, 8a93a493: the fit of 5e7c5e7b2) | 0 | 0.538 / 0.577 (0.577 / 0.654) | 0.538 / 0.538 |
| 5429ff370's pair as its builder made it, no fit (492ce9b5, 25b4b53f) | 1 (laugh R 0.500 under 0.536) | 0.538 / 0.538 (0.577 / 0.692) | 0.538 / 0.500 |
| 8739fea96's pair as its builder made it, no fit (915682a6, 25b4b53f) | 2 | 0.808 / 0.808 (0.308 / 0.423) | 0.769 / 0.731 |
| my fit of 8739fea96's pair, e07e3969's (9347f9cd, 83ab2495) | 2 | 0.808 / 0.808 (0.308 / 0.423) | 0.769 / 0.731 |
| the pair on agent/sal-b3499-join-pair's tip 666da0a81 (d7c68fa3, 777d5409; 1028e496e's, "not for join" by its message), no fit | 2 | 0.885 / 0.885 (0.308 / 0.423) | 0.846 / 0.808 |
The smile's right eye reads 0.808 too; the row stops at the left eye's line and so names the left alone.

(1) What differs at the lids (sallids.py; the lids' points: skin points within 22 mm across and 16 mm up or down of the eye's centre and no more
than 15 mm behind it; points taken by number, the two fitted files hold the same 26,221 and 6,525 points with the same _PART):
- Film, my pair against the pair before, left eye, 816 points: rest place differs at 41 (greatest 3.978 mm); shapes that differ, 5 of 68:
  mouthSmileLeft 220 points, greatest 4.914 mm (the shape's greatest step at the lids 7.109 mm before, 3.705 mm now); cheekSquintLeft 405 points,
  3.476 mm (5.595 to 3.487); browDownLeft 600 points, 2.440 mm; eyeBlinkLeft 176 points, 1.511 mm; mouthSmileRight 2 points, 0.060 mm.
  Right eye, 820 points: rest place differs at 46 (4.650 mm); mouthSmileRight 266 points, 5.903 mm (8.443 to 4.504); browDownRight 590, 2.327 mm;
  cheekSquintRight 205, 1.848 mm; eyeBlinkRight 53, 1.545 mm; mouthSmileLeft 3, 0.132 mm. sal_laughUpperLip (new in my pair's head) moves 0 lid
  points.
- Rough, the same pair of files, left eye, 704 points: rest place differs at 17 (4.205 mm); shapes that differ, 2 of 68: browDownLeft 522 points,
  2.111 mm; eyeBlinkLeft 261 points, 0.840 mm. Right eye, 715 points: rest 24 (4.558 mm); browDownRight 528, 2.150 mm; eyeBlinkRight 50, 1.327 mm.
  mouthSmile and cheekSquint do not differ at the rough's lids (the rough smile reads 0.625 / 0.542 on my pair).
- Film, 8739fea96's head against 5429ff370's, both as their builder made them (37,534 points, by number): rest place differs at 0 points of the
  whole skin; at the left lids mouthSmileLeft 201 points, greatest 3.484 mm (7.080 to 3.705) and cheekSquintLeft 386 points, 2.204 mm (4.540 to
  3.487); at the right lids mouthSmileRight 254 points, 4.123 mm (8.443 to 4.504). No other shape differs at the lids.
(2) Does the fit move a lid's point (saltwins.py: for each skin point in the eyes' boxes, a skin point of the other file with the same rest place
and the same step in all 69 shapes, to 0.0005 mm): 8739fea96's head against my fitted pair, film: left 818 of 818 and right 823 of 823 have a
twin, both ways; rough: 704 of 704 and 715 of 715, both ways. The fit moves no lid's point on either tier. (Points of the whole skin without a
twin: film 1,296 of the head's 24,784 and 369 of the fitted's 23,855; rough 220 and 206; none of them in the eyes' boxes. Where on the skin they
lie is not printed here.)
So: the lids are not moved by the fit, and my pair was not cut from an older head than the pair before; it was cut from a newer one (8739fea96,
the one pair its builder named for the join under B3499, over 5e7c5e7b2 of the pair before). What takes the film's lower lid's rise in the smile
from 0.577 to 0.308 is in 8739fea96's own film file: the steps of mouthSmileLeft, mouthSmileRight and cheekSquintLeft at the lids, about halved
against 5429ff370's. A fit made again on 8739fea96 gives the same bytes; the newer pair on that branch reads further out (0.885). No pair is made
and none is named to the joiner: B3762 (2)'s two cases both read no, and a mend of the lids' steps is a change in Sal's head's file, not the fit's.

## Vince's corners at the laugh, by part (vcorners.py; vrow.sh's front stills, no draw; 8:42 AM MT, Dec 8)
To Vince's head's builder's question of 8:31 AM MT (two readers' words on the join's laugh: a black wedge with a lit rim at one corner; lit flaps, a
lit red slab and a black triangle at the other): which px are the inside's and which the skin's. My stills are the front view of vrow.sh (his laugh's
peak, 1,280 by 720), NOT the readers' sheet's view; the picture's left is Vince's right. A corner = the outer fifth of the opening's width, every px
between the opening's top and bottom in each column. Lum classes in the lit still: black under 5, lit 100 and over. Base = the join's pair (film
94558afb, rough f12b7c71); VT58 = my fit's trial.
| cell, corner | black px: of them the lining's | lit px by part |
|---|---|---|
| base rough, picture's left | 0 | gum 1,009; upper row 930; skin 104; lining 38 |
| base rough, picture's right | 658: 658 | upper row 841; gum 768; skin 224; the stick 221; lining 49 |
| base film, picture's left | 56: 54 (upper row 2) | gum 1,078; upper row 450; skin 83; lining 9 |
| base film, picture's right | 547: 546 (skin 1) | gum 882; upper row 658; skin 513; the stick 331; lining 55 |
| VT58 rough, picture's left | 0 | upper row 576; skin 43; lining 28 |
| VT58 rough, picture's right | 0 | upper row 520; the stick 221; skin 65; lining 54 |
| VT58 film, picture's left | 1,479: 1,479 | upper row 479; skin 49; lining 9 |
| VT58 film, picture's right | 1,061: 1,060 (skin 1) | upper row 538; skin 471; the stick 220; lining 71 |
("The stick" = px where the part mask's still equals the lit still: not the head's mesh. A few px named part 6 or 7 are px mixed at an edge.)
So in these stills: the black wedge is the inside's lining (part 5), all but 1 or 2 px; the lit red slab is the inside's gum (part 4), lit at 768 to
1,078 px a corner on the base and at 0 px on VT58 (VT58 shows no gum there); the small teeth at the ends are the upper row (part 1); the skin's lit
px inside the corners' span are 83 to 224 on the picture's left and rough, 471 to 513 at the picture's right on film (the strip beside the wedge's
outer end). VT58's film shows MORE black at the corners than the base (1,479 and 1,061 px against 56 and 547): NOT MET against the readers' copy
(a soft dark brown wedge, 1 px black), and it is the piece's.

## The dots on my fit's trial VT58 (Vince's far frame, rough), and three leave-outs, one triangle each (8:47 AM MT, Dec 8)
fardots.sh / fardots2.sh (the flat pair: the part mask's head against the same with the piece emptied; seed 2, tick 3,998, night.open, eye
0,1.25,0.898, mouth at 768,461, 13.3 degrees, 1,280 by 720; tree /tmp/wt26, b09bcdfe5), read by fardots_any.py. One page at a time, about 30 s each;
no still was read while a page drew. MEASURED:
| head (rough) | the opening | the piece shows | dots | where (the mask's colour there) |
|---|---|---|---|---|
| the join's f12b7c71 (drawn earlier, read again) | 5,663 px | 4,757 px in 9 joined pieces | 9 | as listed above |
| VT58 (9a849a58), my fit | 5,676 | 4,803 in 3 | 2 | 388,529 (220,202,202: the lining's white, one sample of four); 645,604 (196,201,178: the lower row's green, one of four) |
| Fa = VT58 with triangle 9808 (lower row) emptied | 5,676 | 4,803 in 3 | 2 | the same two |
| Fb = VT58 with triangle 9809 (lower row) emptied | 5,676 | 4,802 in 2 | 1 | 388,529 |
| Fc = VT58 with triangle 10226 (lining) emptied | 5,676 | 4,802 in 2 | 1 | 645,604 |
NOT MET on VT58: 2 dots against 0. Each dot is one triangle's: 9809 (vedgeon.py: 0.050 px thin in the picture, 14.7 px long, faces the eye, 0.071 px
from sample 1's place, 21.9 mm behind the skin at its nearest point, its depth running 131 mm a px) and 10226 (lining; vdotwho.py: it wins 6 of 64
grid points in the px, 14.9 to 16.9 mm behind the skin; vedgeon.py names it not thin within half a px of a sample's place in my pose). 9808 beside
9809 (0.068 px thin, 0.037 px from the same sample's place) is not the cause: emptied alone it changes nothing. emptytri.py's heads are for the
draw alone, never a mend; the nomask still is VT58's for all three (the piece is all empty there).

## VT58's dots at three more ticks of the same night (8:52 AM MT, Dec 8)
The same far frame and flat pair as above with the tick alone changed (FARTICK; the eye aimed so that the mouth's point falls on 768,461 at each),
one page at a time, read after the last page ended. MEASURED (fardots_any.py; picture by fardots_ticks_paint.py):
| tick | the opening | the piece shows | dots | where (the mask's colour) |
|---|---|---|---|---|
| 3,990 | 6,256 px | 5,344 px in 3 | 2 | 644,607 (lower row's green, one sample of four); 557,619 (220,176,201) |
| 3,998 | 5,676 | 4,803 in 3 | 2 | 388,529 (lining); 645,604 (lower row) |
| 4,010 | 83 | 36 in 9 | 21 | 541,516 (upper row's red, one of four); 20 px of the lining's white in one slanted column from 394,536 to 400,588 |
| 4,030 | 1,057 | 535 in 3 | 2 | 541,515 (upper row); 669,571 (220,176,201) |
NOT MET at all four ticks. The dots move with the frame: no px is a dot at two of the ticks (541,516 at tick 4,010 and 541,515 at tick 4,030 are
neighbours, as are 644,607 and 645,604); with the mouth nearly shut (tick 4,010) there are most. So leaving out the triangle behind a dot (E2's kind; Fb and Fc above) clears that frame's dot and not the next frame's:
STATED, from four frames. What the piece's make can change is how many of its triangles stand edge-on behind skin at a sample's place; what lets
one sample through (the drawer's rule) is still UNKNOWN.

## B3776: a depth offset by slope on the piece's draws alone, Vince (far_why.mjs --split; 9:04 AM MT, Dec 8)
The trial, one change: the head's one draw is parted in two by index range (piecelast.py: every triangle with no corner in _PART 1 to 5 first, then
every triangle with a corner in it; rough 9,454 + 3,192 of 12,646, film 38,937 + 11,663 of 50,600; the head's builder's parts 6 and 7 stay in the first),
the second range drawn with a copy of the head's material, and that copy's polygonOffset set on (factor 1, units 0; then factor 2). Nothing in a head file,
nothing in a material of the game: far_why.mjs does it in the page of the bench browser, tree b09bcdfe5, Vince's far frame (seed 2, night.open, tick 3,998,
eye 0,1.25,0.898, mouth's point at 768,461, 13.3 degrees upright, 1,280 by 720), head f12b7c71 (rough) and 94558afb (film), one page at a time.
As run it is a second draw on the head (bar 6 says none): a trial by number, not a thing to ship as it stands.
MEASURED (farpo.py; the nomask still is far_why.mjs's own of the same frame; picture farpo_paint.py):
| still | dots (the piece shows outside the opening) | px that differ from the base by more than 8, inside the opening | outside |
|---|---|---|---|
| rough mask, base (one draw) | 9: 671,443 579,447 580,458 581,469 581,470 582,480 383,497 654,594 627,635 | - | - |
| rough mask, parted, no offset | 9, the same nine | 0 | 0 |
| rough mask, factor 1 | 0 | 0 | 9, the nine dots, each now the skin's grey |
| rough mask, factor 2 | 0 | 6 (553,536 to 572,545, one slanted line: 3 the gum's pink grown paler toward the lining's white, 3 the lining) | 9, the nine dots |
| rough lit, parted, no offset | - | 0 (0 px differ at all) | 0 |
| rough lit, factor 1 | - | 0 | 9, the nine dots (greatest difference 36) |
| rough lit, factor 2 | - | 18 (550,534 to 578,548, the same slanted line at the lower lip's inner edge: 7 px from about 157,55,49 to about 20,2,2, the lining's dark where the gum's edge was; 11 px darker by 22 to 54 in a channel) | 9, the nine dots |
| film mask, base | on the head 0 | - | - |
| film mask, parted, no offset | on the head 0 | 0 | 0 |
| film mask, factor 1 | on the head 0 | 1 (642,523: 241,174,173 to 242,183,182) | 0 |
| film mask, factor 2 | on the head 0 | 5 (672,514 673,514 673,515 675,517 at the upper row's red edge; 642,523) | 0 |
Bars of B3776 on Vince: dots 0: MET by count at factor 1 and at factor 2 (rough 9 to 0; film 0 on the head). Inside the opening at most 20 px a still:
MET by count at factor 1 (rough 0 and 0, film mask 1) and at factor 2 (rough mask 6, rough lit 18, film mask 5). Film lit and Donnie: the next section.
By the rule's letter the film mask's stills (all four alike, the base too) have 265 px in one joined piece at the frame's lower edge, x 351 to 380, y 707 to 719,
where the mask's still is 209,164,115 and the nomask's 230,189,146: neither is a colour of the mask, the thing is 240 px under the mouth and not the head.
What it is: UNKNOWN (STATED guess: the head's shadow on the body, lighter where the nomask head has no piece). At 360,712 far_frame_man.mjs's two film stills of the same frame read the same two colours.
The five px at 440-451, 163-168 that differ between fardots.sh's nomask still and far_why.mjs's (both nomask, the same head) are the hair's edge: a difference
between two runs of the same frame, MEASURED 5 px; the nomask still used here is far_why.mjs's.
What factor 2 costs: where the gum is seen nearly edge-on at the lower lip's inner edge its own slope pushes it behind the lining (the piece's parts are offset
against one another too, each by its own slope), a line of 18 px in the lit still. Factor 1 moves 0 px inside the opening on rough.
Fault: the first ordered heads made for this trial (pieceafter.py's order) had parts 6 and 7 in the second range; none was drawn or used for a number; piecelast.py replaces it here.

## B3776, the rest: Vince's film lit, and Donnie (far_why.mjs --split; 9:15 AM MT, Dec 8)
Vince, film, lit (head 94558afb, the same frame): parted with no offset 0 px differ from the one-draw base; factor 1: 2 px differ by more than 8, both
inside the opening, greatest difference 35, outside 0; factor 2: 2 px, both inside, greatest 35, outside 0. Inside the opening at most 20: MET by count.
Donnie (the join's rough, blob f233a81f of fbc3cc5d, sha256 6d6ee6fb...; tick 71, mouth's point at 640,400, 13.3 degrees; farwhy.sh with FARMAN=Donnie
FARTICK=71 FARAT=640,400; piece's range 391 of 11,840 triangles (_PART 3, 4, 5; his teeth are nodes of their own)), tree b09bcdfe5.
The second mouth's eight px (451,350 447,355 446,356 448,358 445,362 538,465 539,465 614,465; his tree fbc3cc5d, his page with captions off) are NOT dots
in my tree's frame: at all eight the mask's still and the nomask's are equal. My frame's dots stand elsewhere, so the two frames are not the same frame px for
px: MEASURED; why (the tree, or the captions) UNKNOWN. Read on my frame (farpo.py and farpo_lit.py; the opening here = both joined parts, 2,783 and 230 px,
since his teeth cut it in two and fardots_any.py's rule of the largest part alone calls the 230 px of the right corner dots, which they are not):
| still | mask's dots outside the opening | lit against the lit no-piece head, outside the opening | px that differ from the base by more than 8 inside the opening |
|---|---|---|---|
| base (one draw) | 16: 15 in a row on the chin, x 479 to 546, y 457 to 458 (each the lining, one sample of four); 393,353 | 42: the same 15; 27 at the left corner, x 393 to 401, y 353 to 362 | - |
| parted, no offset | 16, the same | 42, the same | 0 (mask), 0 (lit) |
| factor 1 | 1: 393,353 | 26, all at the left corner | mask 9 (5 lining to the skin seen from behind, 3 skin from behind grown stronger, 1 lining; x 400 to 404, y 363 to 369); lit 4 (401,366 to 403,369, lighter by 13 to 16) |
| factor 2 | 1: 393,353 | 26, all at the left corner | mask 13 (8 lining to the skin seen from behind, 4, 1); lit 4 |
Outside the opening the lit stills differ from their base at 18 px (factor 1) and 19 (factor 2): the 15 chin px (lighter by about 12: the skin) and 3 or 4 at the left corner (by 10 to 26).
Bars on Donnie, my frame: dots 0: NOT MET by the rule's letter, 1 px (393,353) at both factors; the chin's 15 are 0 at both. Inside the opening at most 20: MET by count (9, 4; 13, 4).
The px 393,353 and the 26 lit px at the left corner are not moved by the offset: there the mask shows the skin from behind (cyan) in both of its stills, which is
to say the game, drawing the head's front faces only, shows the piece through the lip's own fold at that corner. What a reader sees there: a lit sliver left of
the opening's left corner in all three lit stills (picture po_donnie_rough.png). It is a thing of the corner's skin, not of the depth of slivers: STATED from the mask's cyan; whose it is to mend is not mine to say.
So: the offset by slope clears every dot of the edge-on kind in the three frames read (Vince rough 9 of 9, Donnie rough 15 of 15; Vince film had none), at factor 1
with 0 px moved inside Vince's rough opening; and leaves Donnie's corner as it was. Three frames, one tick a man: not a claim for any other frame.

## Sal, the readers' finds on sheet m228 as rows, read red before any mend (salfinds.py; 9:23 AM MT, Dec 8)
The stills are sheet up4's own (the game's take F1.03 frame 124, tree b09bcdfe5, bench browser; base = Sal's pair of e07e3969, rough 83ab2495, film 9347f9cd;
UC and UB the two trial kinds), no new draw for the rows; two new draws (rough, the part mask and the part mask with the skin left out, maskhead.py) to say whose two of the finds are.
`python3 salfinds.py <paint.png> +base=<dir> UC=<dir> UB=<dir>`: exit 1, 12 rows outside on base (the listing is salfinds.base.txt). MEASURED:
| row | the readers' find | the copy by the rule | base rough front / seat | base film front / seat | bar | whose (by part) |
|---|---|---|---|---|---|---|
| 1 the gap through the upper row | (3): a V 25-26 px wide at mid height, rows 1-2 | 0.065 (0.016 with the cells' saturation and Lum over 90) | 0.074 / 0.081 OUTSIDE | 0.004 / 0.000 | at most 0.020 of the row's width | the head's skin seen from behind: in the box x 188-223, y 85-129 of the front cell 497 px cyan, 512 upper row; with the skin left out 1,502 upper row, 0 cyan (seat: 115 and 93; 299 and 0). Not the piece. |
| 3 the lower strip's light over the lip's | (4): 0.97-1.005 rough, 1.09-1.135 film, copy 1.285 | 1.312 | no lower row / no lower row OUTSIDE (UC 0.975 / 0.945, UB 0.956 / 0.944) | 1.064 / 1.073 | 1.050 to 1.575 | the piece's lower row |
| 4 the lower strip's upper edge, range over width | (5): a bump 3-6 px high with a notch left of it; copy within 3 px over 117 | 0.014 (0.025 the other way) | no lower row OUTSIDE (UC 0.050 / 0.055, UB 0.045 / 0.031) | 0.125 (a strip 8 px wide) / 0.083 OUTSIDE | at most 0.031 | UNKNOWN: no mask of UC or UB drawn on this take |
| 5 the pointed piece by the stick | (h) 5: tip about x 490, y 162-165 | 0.011 | 0.141 (38 px at x 479) / 0.133 OUTSIDE | 0.170 (46 px at x 477) / 0.171 OUTSIDE | at most 0.050 of the upper row's width | the head's skin, front faces: in the box x 478-495, y 155-204 of the rough front cell the mask is skin grey at 460 px of 900, the dark 361, the lining 34, mixed edge px 45. Not the piece. |
What the rule does not do as the readers do, said plainly: row 1 read with up3count.py's colours for the copy calls the copy's shaded seam between two teeth
(7 px, darkest 122,84,63) a notch of 0.065, over the bar, where both readers call the copy's row unbroken; with the cells' saturation and Lum over 90 it reads 0.016.
The readers decide (B1489): the copy is unbroken, and the row is held on the cells only. Find (h) 8, the count of upper teeth (7-8 against 5): NO ROW: a count of
dark lines along the row's middle height reads the copy as 2 teeth where the readers count 5. Next for it: a head for the proof with each tooth of the upper row
its own flat colour, and the count of colours seen.
Rows 1 and 5 are Sal's head's builder's to mend (the same wedge as B3011 (3) / B3126 (4) on D2.10; the lip's corner by the stick); rows 3 and 4 are the piece's.
No mend made. No head file touched.

## Sal, row 4's whose and a count of the upper teeth by colour (9:31 AM MT, Dec 8; no mend, no head file touched)
Five rough pages and one film page on the game's take F1.03 frame 124 (tree b09bcdfe5, bench browser, proof.mjs, views front and seat), one at a time:
the part mask of kind UC (maskhead.py), toothhead.py's head of the base, of UC and of UB, the part mask of UB, the part mask of the base on film.
ROW 4 (the lower strip's upper edge; the readers' find (5): a bump 3 to 6 px high with a notch left of it), on kind UC, rough, the front cell
(crop 225,452,825,722 of the 1,080 px still), MEASURED: the strip's top by column runs y 204 at x 363 to 379, 206 at 386, 204 at 390, 203 at 394, 202 at 398,
203 at 402, 205 at 406, 207 from 410 to 450, 208 to 462. Under every column read (17, each 6 px) the mask's 4 px above the top are the lining; at the top itself
the mask holds the lower row's green at x 399, 423, 429, 459 and at x 369, 375 (1 and 2 px of it, the skin under), a mixed px and then the skin at x 363, and
the skin's grey for the first 1 px with the lower row under it at the other columns from 387 on; at x 381 the mask holds the skin for all 4 px (the notch: the lip covers the row there). So the bump at x 390 to 406 is the piece's
lower row standing 4 to 5 px over the row's line to its right, and the notch at x 381 is the lip's skin over the row: the bump is the piece's, the notch the
place where the row sinks under the lip. Picture m228_hump_parts.png (the lit cell beside the mask, 5 times).
THE COUNT (the readers' find (h) 8: 7 to 8 upper teeth counted against the copy's 5). In the rough head the upper row (_PART 1, 230 triangles) is 12 joined
pieces (points at one place taken as one), triangles 10, 18, 18, 23, 23, 23, 23, 23, 23, 18, 18, 10, middles x -30.1 to 31.3 mm; film 12 pieces of 110 or 132
(the lower row the same counts). toothhead.py gives each piece a flat colour; toothcount.py reads the px where the mask's still holds the upper row's red.
| head | view | upper row px | teeth with 20 px or more | px by tooth, 1 to 9 | at 5 % of the widest | at 10 % | at 20 % |
|---|---|---|---|---|---|---|---|
| base | front cell | 8,508 | 9 (teeth 1 to 9; 10 to 12 not seen) | 173, 276, 591, 343, 1,041, 1,981, 2,027, 1,094, 824 | 9 | 8 | 6 |
| base | seat (whole still) | 1,845 | 9 | 23, 54, 122, 51, 229, 417, 446, 234, 175 | 9 | 8 | 6 |
| UC | front / seat | 8,508 / 1,845 | 9 / 9 | the same px, tooth for tooth | 9 / 9 | 8 / 8 | 6 / 6 |
| UB | front / seat | 8,508 / 1,845 | 9 / 9 | the same px, tooth for tooth | 9 / 9 | 8 / 8 | 6 / 6 |
One more colour on the front cell, 28 px of 251,70,163 between teeth 6 and 7, is no stored colour's: STATED a mix at an edge. 130 (front) and 94 (seat) px
are colours under 20 px each. The colours the bench shows are not the stored ones through a plain 2.2 curve (stored 255,110,0 shows 246,185,54): the first
form of toothcount.py named teeth by the nearest stored colour and named them out of order (its own check printed it); it now names by the nine shown colours
MEASURED here, and the named teeth run 1 to 9 along x in every still.
What it says and does not: 9 upper teeth are drawn with 20 px or more, 8 with a tenth of the widest tooth's px, 6 with a fifth; the readers count 7 to 8.
The three kinds do not differ (UC and UB change the lower row only). The copy cannot be counted this way (no colours in it; it is handed to no tool beyond
its /tmp copy's crop): its count is the readers' 5. NO ROW yet: which share of the widest tooth makes a tooth "seen" as a reader sees it is a choice
(10 % gives the readers' 8; 20 % gives 6, inside 5 plus a fifth), and one sheet's count is one reading. A mend of the count would be the piece's recipe
(fewer, wider teeth, or the corners' teeth kept under the lip), which goes to the three men by lot on one sheet (B3532 (1)); not made.

## B3787 (0): Sal's head's pair of 7649f817d fitted (9:45 AM MT, Dec 8)
His commit 7649f817d (agent/sal-b3775-join-pair) is 8739fea96 with the film file alone changed (in: film sha256 78a3d3d2, 9,374,464 B; rough 0388439a, the
same bytes as 8739fea96's). The fit, in a tree of e07e39699 (/tmp/wtfit, pipeline/mouth and public/assets/men alone checked out), nothing of the fit, its
tool or its recipe changed: `bash pipeline/mouth/build.sh sal 7649f817d48a383de5c8d375863e1e8e5d64c7d4 public/assets/men` (112 s) then
`python3 pipeline/mouth/bytes_record.py sal 7649f817d48a383de5c8d375863e1e8e5d64c7d4 public/assets/men` (landed true). MEASURED: film out sha256
ff0b29915ba58eac6210257069ec234d83e31656a7a04000d8d229a9af2d049f (blob 6d8f5bd2), 5,344,788 B; rough out 4147d553f5b0... (blob 83ab2495), 3,350,508 B, the
same bytes as e07e39699's; 0 points of the piece through the flesh on 16 faces on both tiers (the fit's own count).
Fit commit 127892bc21c859b358215d82acb839526749c050 on agent/mouth-inside-fit-73f2 (parents e07e39699, 7649f817d; four files: the film head, the two fit
reports, bytes.json). The join's tip read: e568d02a5 (agent/whole-game-upper), which holds e07e39699. Scratch merge of the two, never pushed (B3599):
b8d3e54cf (the join's tree with the same four files), laid in /tmp/wt231 by files (laytree.sh: 11,947 files on disk, 0 differing by blob), fit76rows.sh:
- tsc --noEmit: exit 0, 0 errors.
- tests/table.dealjoin.test.ts 5 passed of 5, 82.17 s by vitest's line (82.7 s wall), exit 0.
- tests/shop.economy-stress.test.ts 12 passed of 12, 90.38 s (91.0 s), exit 0.
- tests/hands.playthrough.test.ts 6 passed of 6, 69.64 s (70.3 s), exit 0.
No time limit lengthened, no test skipped, no mark changed. Each ran alone; nothing drew beside them (a git push of the fit's commit ran beside the first
seconds of the faces' group, after the three).
The two groups, each alone, project `unit` (no browser file), on the scratch merge b8d3e54cf (the fit on the join's tip) and, as the control, on the
join's tip e568d02a5 itself (groups.sh; its pair is e07e39699's), 9:47 to 9:50 AM MT. MEASURED:
| group | on the join's tip e568d02a5 | with the fit 127892bc2 on it |
|---|---|---|
| tests/faces. (57 files, 237 rows) | 4 files failed, 4 rows failed, 227 passed, 6 expected fail; 87.20 s | 3 files failed, 3 rows failed, 228 passed, 6 expected fail; 88.86 s |
| tests/head. (13 files, 27 rows) | 2 files, 2 rows failed, 24 passed, 1 expected fail | 2 files, 2 rows failed, 24 passed, 1 expected fail; 3.61 s |
The rows red, by name:
- tests/faces.smile-scowl.test.ts 'Sal smile ...': tip "Sal film smile eye L ratio 0.808 outside [0.536, 0.736]"; with the fit PASSED (film smile L 0.654, R 0.654).
- tests/faces.laugh-squeeze.test.ts 'Sal (F1.03): peak lid opening ...': tip "Sal film L lid ratio 0.769"; with the fit the lids read L 0.654, R 0.577, inside, and
  the row stops at its next line: "Sal film laugh mouth opening delta 0.1672 IOD (13.81mm) < 0.176". RED.
- tests/faces.laugh-shapes.test.ts 'Sal hits B1230 (1) / B1231 (6) ...': tip "Sal film L laugh eye ratio 0.769"; with the fit lids L 0.654, R 0.615, inside, and
  "Sal film laugh mouth opening delta 0.1672 IOD < 0.176". RED. The lines after it in the row, not reached: film lip gap 0.1858 against at least 0.19; rough
  opening 0.1646 against 0.176; rough gap 0.1756 against 0.19.
- tests/faces.vince-laugh-v1.test.ts: "Vince rough laugh lip gap 0.2568 IOD > 0.25" on both (not Sal's; red on the tip).
- tests/head.sal-b2814-l75-lid-split.test.ts: tip "film R F1.03 archPx -4.040" against at least -1.0; with the fit -1.669. RED on both.
- tests/head.sal-b2960c-laugh-undereye-patches.test.ts: "film dark albedo verts (< 115 Lum): expected 12 to be 0" on both.
Whose the mouth's opening is (gatectl.sh m76u: the same tree with his UNFITTED pair of 7649f817d put in, film blob 360764c6, rough 25b4b53f, the three
faces files and the head's rows, the fitted pair put back after and checked by blob): the two laugh rows fail the same line with "0.1665 IOD (13.76mm) <
0.176"; film gap 0.1927, rough opening 0.1640, rough gap 0.1823; smile-scowl passed; lids as above. So the opening under 0.176 is in his pair before the fit
on the join's tree (the fit: +0.0007 on film, +0.0006 on rough); the lip gap is lower with the fit by 0.0069 IOD on film (0.1927 to 0.1858, 0.57 mm:
across the row's 0.19) and by 0.0067 on rough (0.1823 to 0.1756, under 0.19 on both). The same numbers stood under the lids' line on e07e39699 (the logs
rows.e07.log and gatectl.salT.log of about 4:00 AM MT by their file times: 0.1672 / 0.1858 fitted, 0.1665 / 0.1927 unfitted, his 8739fea96): hidden then,
since the row stops at its first line; this README did not name them before now (a fault of those reads). His mail STATES the three files pass on 7649f817d: that is his branch's tree, which differs from the join's tip in 67 files of
src/faces, public/faces and the two test files; which of them moves the opening is UNKNOWN. Why the fit lowers the gap by 0.57 mm is UNKNOWN, not looked into.
FAULT of laytree.sh: the test tree's audio/sfx and audio/music are links to the clone's, and the tool's skip list names only out, references, node_modules
and .tools; laying the join's tip wrote audio/sfx/cuts/rocket.launch.piece1.wav and audio/sfx/source/rocket.launch.take1.third.wav into the clone, untracked,
in no commit.

## B3787 (a): the offset by slope on the head's one material, no new draw: DROPPED at the first page (9:56 AM MT, Dec 8)
One change: every drawn thing named `head` that carries the _part mark (the three men's heads; the hands carry a _part mark too and are left alone) has its
own material's polygonOffset set on, factor 1, units 0, in the page (far_why.mjs --headpo 1); no part, no second material, no new draw. One rough page,
Vince, the join's head as shipped (/tmp/vin85/vince-head.rough.glb, f12b7c71), tree b09bcdfe5, seed 2, tick 3,998, eye 0,1.25,0.898, mouth at 768,461,
13.3 degrees and the same aim at 26.3 degrees (--also 26.3), bench browser; base and trial stills from the one page. hpboxes.py, px over 8 in a channel
against the base, each px counted once, boxes set by eye on the base still. MEASURED:
| still | whole still | eye(s), lids against ball | hairline and ear | collar's rim | lips and toothpick | outside the boxes |
|---|---|---|---|---|---|---|
| 13.3 degrees | 726 (greatest 139) | 130 (box 400,150 to 620,270; greatest 134) | 465 (0,0 to 330,560; 87) | 91 (0,640 to 520,720; 139) | 17 (420,440 to 820,640; 112) | 23 |
| 26.3 degrees | 722 (greatest 248) | 97 (480,250 to 680,330; 136) | 439 (300,40 to 640,440; 248) | 113 (380,540 to 640,580; 139) | 13 (540,420 to 740,520; 136) | 60 |
SEEN in hp_v3998.png (the px marked on the base stills): a dotted line along the hair's edge against the forehead and temple and round the ear, a run along
the upper lid over the ball, a run where the neck meets the collar, a few px at the mouth. The bar is 0 px in each box: NOT MET in every box. By B3787 (a)
the form is dropped; the other frames (Vince's three more ticks, Donnie's 71, Sal's laugh, the sip tops, film) were NOT drawn. Why, STATED not measured:
the hair, the eyes' balls and the collar are drawn things of their own with no offset, so the skin pushed back by its slope loses to them along every edge
where the skin turns away from the eye. The dots stay NOT MET by name with the cause as printed (slivers of the piece nearly edge-on at the skin); the
second draw does not land (B3807 (4)); the road is the piece's own shape.
A first page of this trial set the offset on the hands' materials too (the rule read `_part`, not the name); thrown away, redrawn, no number used.
far_ticks.mjs now prints each change of a man's action: seed 2, night.open, to tick 9,000: sips at Vince 1,104-1,272, 5,348-5,480, 6,428-6,560; Sal
4,192-4,444, 4,928-5,228, 6,332-6,564; Donnie 5,896-6,048, 7,428-7,572. No laugh line of Sal's is among the spoken lines to tick 9,000 (the six lines:
E3.04, A1.06, A1.10, A1.11, D5.01, D5.08).

## B3824 (2): Sal's head's pair of 62b89bc60 fitted (10:09 AM MT, Dec 8)
His commit 62b89bc60 (agent/sal-b3794-b2814-b2960c) is 7649f817d with the film file alone changed, two commits (in: film sha256 f0f4cd24, 9,457,388 B;
rough 0388439a, the same bytes). The fit, in /tmp/wtfit on 127892bc2's tree, nothing of the fit, its tool or its recipe changed:
`bash pipeline/mouth/build.sh sal 62b89bc604caf3f4426cc8611caf92c26fb27304 public/assets/men` (115 s) then
`python3 pipeline/mouth/bytes_record.py sal 62b89bc604caf3f4426cc8611caf92c26fb27304 public/assets/men` (landed true). MEASURED: film out sha256
31b9219782a04658c134da75f360964988bfaad2da01b32fddb533d77a1b31f7 (blob dbb6cefc), 5,375,784 B; rough out 4147d553f5b0... (blob 83ab2495), the same bytes
as before; 0 points of the piece through the flesh on 16 faces on both tiers (the fit's own count).
Fit commit b92247d4be14f730fa98ae63ecf1ddeeaeaf5852 on agent/mouth-inside-fit-73f2 (parents 127892bc2, 62b89bc60; four files). The join's newest pushed
tip: e568d02a5 still. Scratch merge, never pushed: 25161ad8c, laid by files (11,947 on disk, 0 differing by blob), fit76rows.sh m62:
- tsc --noEmit: exit 0, 0 errors.
- tests/table.dealjoin.test.ts 5 of 5, 83.46 s; tests/shop.economy-stress.test.ts 12 of 12, 93.00 s; tests/hands.playthrough.test.ts 6 of 6, 71.56 s.
- group tests/faces.: 3 failed | 228 passed | 6 expected fail (237), 88 s wall. Group tests/head.: 0 failed | 26 passed | 1 expected fail (27), 4 s
  (127892bc2's merge and the tip: 2 | 24 | 1): tests/head.sal-b2814 5 of 5 and tests/head.sal-b2960c 2 of 2 (film darkAlb=0 minAlbLum=118.6 harshNrm=0
  minNrmG=114) pass now.
The three red and every printed line of the two laugh rows:
- faces.laugh-squeeze > Sal (F1.03): "Sal film laugh mouth opening delta 0.1672 IOD (13.81mm) < 0.176". film L pic rat=0.577 low=0.423 up=0.000
  maxH/pupil=1.00@0.01D | R rat=0.538 low=0.538 up=-0.077 maxH/pupil=1.14@-0.11D | oldVertex L rat=0.602 low=0.419 up=-0.020, R rat=0.533 low=0.542
  up=-0.074 | dOpen=0.1672 IOD (13.81mm) gap=0.1858 IOD (15.35mm). rough L rat=0.583 low=0.417 up=0.000 maxH/pupil=1.07@0.10D | R rat=0.542 low=0.500
  up=-0.042 maxH/pupil=1.00@-0.14D | dOpen=0.1646 IOD (14.00mm) gap=0.1756 IOD (14.93mm).
- faces.laugh-shapes > Sal hits B1230 (1) / B1231 (6): "Sal film laugh mouth opening delta 0.1672 IOD < 0.176". film L rat=0.577 low=0.423 up=0.000
  maxH/pupil=1.07@0.05D | R rat=0.577 low=0.538 up=-0.115 maxH/pupil=1.07@-0.16D | dMouthOpen=0.1672 mouthGap=0.1858. rough L rat=0.583 low=0.417
  up=0.000 maxH/pupil=1.14@0.14D | R rat=0.542 low=0.500 up=-0.042 maxH/pupil=1.00@-0.16D | dMouthOpen=0.1646 mouthGap=0.1756.
- faces.vince-laugh-v1: "Vince rough laugh lip gap 0.2568 IOD > 0.25" (on the tip too).
Against 127892bc2 the film lids in the laugh moved (L 0.654 to 0.577; R 0.577 to 0.538 in laugh-squeeze, 0.615 to 0.577 in laugh-shapes; band 0.536
to 0.736, the right eye 0.002 over the floor in laugh-squeeze); the mouth's numbers did not. Not reached by the test and under their bars by the printed
numbers: film lip gap 0.1858 against 0.19, rough opening 0.1646 against 0.176, rough gap 0.1756 against 0.19. faces.smile-scowl 6 of 6 (film smile L
0.577, R 0.615). No browser file run (B2057). laytree.sh's list of linked folders is now read off the tree (B3824 (6)).

## B3824 (3): what in the fit takes 0.57 mm off Sal's laugh lip gap (10:11 AM MT, Dec 8; no mend, no head file touched)
`cd /tmp/wt231 && node_modules/.bin/tsx /tmp/mi/lipgap.mts unfitted_film=<his file> fitted_film=<the fitted file>` (and the rough pair): the sets of
tests/faces.sheet-reader.ts's measureMouth built by its own lines, the reader's own numbers printed beside (equal to 4 places on all four heads), the
deciding points printed. Pair of 62b89bc60, the laugh's pose of tests/faces.laugh-squeeze.test.ts (F1.03, tick 160; jawOpen 0.240). MEASURED, film:
| point (skin, the same index in both files) | his file: rest y, pose y | fitted: rest y, pose y | the fit's move at rest | left at the pose |
|---|---|---|---|---|
| 6021, the upper lip's lowest at the pose (x -7.97 mm) | -80.72, -70.36 mm | -81.26, -70.60 mm | 0.54 mm down | 0.24 mm down |
| 6443, the lower lip's highest at the pose (x 3.57 mm) | -81.52, -86.28 mm | -80.76, -85.95 mm | 0.76 mm up | 0.33 mm up |
Gap 15.92 mm (0.1927 IOD) on his file, 15.35 mm (0.1858) fitted: 0.24 + 0.33 = 0.57 mm. Rough: 15.50 mm (0.1823) to 14.93 mm (0.1756), 0.57 mm, the
upper point 2859 / 2853 at x -7.88 mm rest y -80.69 to -81.23. No point of the piece is in the sets (_PART 0 only), and the sets hold the same skin
points in both files (uFront 151 and 145 on film: which his file's 6 more are is UNKNOWN, not printed; none decides).
THE CAUSE, read in the fit's own report and code, not a guess: the fit's closing of the rest lips (fit_mouth_first.py close_rest_lips, B1383 (2) (iii):
the lips' skin about the slit moved together at rest so no slit shows the row behind; film 375 skin points moved, at most 1.0 mm; rough 211) and its
giving back in jawOpen's step (step 3b: jawOpen's delta on the moved points less the move over `giveBackClosingAtJawOpen`, 0.43 in fit/sal.json: at
jawOpen 0.43 and above the lips stand where the head's builder left them). The laugh's jawOpen is 0.240 since B3163 (3) (it was 0.45): 0.240 / 0.43 =
0.558 of the closing is given back and 0.442 is left: 0.442 x 0.54 = 0.24 mm and 0.442 x 0.76 = 0.34 mm, the two numbers MEASURED above.
What it is not: the opening line (0.1672 against 0.176) is not the fit's: his file reads 0.1665 and the fitted 0.1672 (the upper outer set stands 0.45 mm lower at rest and
0.40 mm lower at the pose, 63 points on his file and 54 fitted; the lower outer set the same 7 points, unmoved). Picture lipgap_film.png (lipgap_plot.py: the read points, x against y, rest and pose, both files).
A mend would be one number of Sal's fit (giveBackClosingAtJawOpen 0.43 to the laugh's 0.24, or lower): the lips then stand as his file's at the laugh
(film 0.1927 by his file, over 0.19; rough 0.1823 by his file, under 0.19 with or without the fit), and jawOpen's step on the moved points grows
(the report's largestAddedOpeningAtJawOpen0749Mm, 0.742 mm now, would be 2.12 mm at 0.24), which is what tests/scene.sal.lip-rim.test.ts (a) and the
sip's rows read. NOT made: nothing changes in a head file before the lead's word (B3746 (4)).

## B3824 (4): the count by dark lines between teeth: NO ROW (10:17 AM MT, Dec 8)
`toothlines.py --share s --win w [--sweep] name=<png>@x0,y0,x1,y1[:mask]`: along the lit upper row, the columns where the strip's Lum falls under the
share s of the row's own Lum (the greatest in a window of w of the strip's width), counted as dark lines; teeth = lines + 1 inside the row's ends.
Read on a /tmp copy of the approved F1 (crop 1630,470,1900,600, two masks of the row) and on m228's base cells (Sal rough and film, F1.03 f124, front and seat).
MEASURED: at share 0.96, window 0.06: the copy 5 by both masks; rough front 6, film front 7, rough seat 6, film seat 7. One step to either side the copy
reads 3 (0.95, 0.06), 4 (0.97, 0.06), 5 or 7 (0.96, 0.08), 6 or 4 (0.96, 0.10); the cells stay 6 to 7 for shares 0.80 to 0.98 at windows 0.06 to 0.08.
The two lines asked: (1) one setting gives the readers' 5 on the copy, and it is a single point: each neighbour setting gives 3, 4, 6 or 7, and what it
counts on the copy are bands 8 to 21 px wide in a strip of 92 to 125 px, the round shading of painted teeth, not seams. (2) At that setting rough reads 6,
which a bar of the copy's 5 within 20 percent (4 to 6) passes while the readers count 7 to 8 there: not red on base. So no row; the count stays the
readers' item by name. NOT MET stays as the readers have it.

## B3824 (5): film's row 4 read first (10:17 AM MT, Dec 8)
No draw: the film stills of m228's base in hand (part mask and lit, F1.03 f124). The lower row's colour of the mask (G over R and B by more than 25).
MEASURED: front cell 6 px in 1 piece, x 390 to 395, y 213 to 214 (lit there about 226,181,154); seat cell 80 px in 2 pieces (x 190 to 194, y 100 to 101,
10 px; x 197 to 223, y 100 to 102, 70 px). SEEN in the 6x picture (m228_film_row4.png, the lit cell over its mask): two pale slivers of the lower row over
the lower lip's top edge, the second at about x 427 to 445, y 215 to 216 and under the mask's threshold; the first stands where rough UC's bump stands
(x 390 to 406). So film's base shows the lower row's tops over the lip at the laugh by 1 to 3 px; rough's base shows none; UC and UB show the bump.
The mend (the lower row's tops set down in the fit, one change, bench first) is not begun.

## B3787 (b): the node row of the dots' cause, RED on base (10:18 AM MT, Dec 8)
`node pipeline/mouth/trials/edgeon_row.mjs <head.glb> pipeline/mouth/trials/far_pose.vince3998.json [--thin 0.25] [--list n]`: no browser, no page, about
2 s a head. The head's one draw is posed as the far frame has it (the pose's file: the head's world matrix, the shapes not 0, eye, aim, 13.3 degrees,
1,280 by 720) and every px's four sample places (STATED the usual four) are read by the file's own depth buffer. A triangle of the piece (_PART 1 to 5)
that faces the eye is counted at a sample place it holds if it stands behind the skin there by less than its own depth's change over one px: where a
slope-1 offset is what would keep it behind. The row's number: the counted triangles thinner than a quarter px in the picture; bar 0; exit 1 over 0.
MEASURED on the join's Vince (rough f12b7c71, film 94558afb):
| head | the piece's triangles facing the eye | counted | the row: counted and thinner than 0.25 px | by part |
|---|---|---|---|---|
| rough | 1,588 | 13 at 89 sample places | 12 at 86 sample places: RED | upper row 3, lower row 2, tongue 0, gum 3, hollow 4 |
| film | 5,636 | 31 at 69 sample places | 31 at 69 sample places: RED | upper row 3, lower row 7, tongue 1, gum 4, hollow 16 |
Rough's longest: 11914 (upper row; 60.5 px long, 0.237 px thin; 30 sample places, x 579 to 583, y 442 to 490; 15.7 to 21.4 mm behind the skin; its depth
changes 27 to 28 mm over one px), then 9770 (hollow, 9 places), 11099 (lower row, 9), 8862, 10906, 10959 (6 each), 9767, 12619 (5 each).
Beside the count, deciding nothing: of the page's nine dots at this frame (rough) 6 have a counted triangle with a sample place in the dot's own px
(the five of 11914's line, and 627,635 by 8862), 2 more within one px (671,443 by 9767; 383,497 by 10959), 1 has none (654,594).
The row and the page pull apart on film: the row counts 31 where the page's film mask shows 0 dots on the head at this frame. So the row is of what the
piece's make can change (how many of its triangles stand so), not of what one frame shows; the frame's count stays above, as ruled, and stays the bar.
What lets one sample through is still UNKNOWN. One frame, one tick, one man: Donnie's and Sal's poses are not written (no page was up to print them).

## B3824 (2), again: Sal's head's pair of f223ba58d fitted as 3bb49e61a: UNNAMED, stays where it is (10:22 AM MT, Dec 8; B3866 (1))
The same two commands on b92247d4b's tree, his f223ba58d (agent/sal-b3794-b2814-b2960c; over 62b89bc60 the rough file alone, skin points 2674 and 2700):
commit 3bb49e61a50e2b6cda8d448dbfdf582361dd6621 on agent/mouth-inside-fit-73f2 (parents b92247d4b, f223ba58d). Out: film 31b9219782a0…, 5,375,784 B
(b92247d4b's bytes); rough 1db14f4a64dc…, 3,350,536 B; 0 points through the flesh on 16 faces, both tiers.
A FAULT of mine: Report 152 said the fit "ran by the same two commands" while the second, bytes_record.py, was still running; it ended rc 0 after the
mail. The commit was made after it ended.
MEASURED on the scratch merge f5d5d850c (e568d02a5 + 3bb49e61a, unpushed): tsc 0 (4.9 s); tests/table.dealjoin 5 of 5 (84.27 s);
tests/shop.economy-stress 12 of 12 (94.88 s); tests/hands.playthrough 6 of 6 (71.13 s); the group tests/faces. 3 failed, 228 passed, 6 expected fail
(237); the group tests/head. 26 passed, 1 expected fail (27). The three red: laugh-shapes "Sal film laugh mouth opening delta 0.1672 IOD < 0.176",
laugh-squeeze "… 0.1672 IOD (13.81mm) < 0.176", vince-laugh-v1 "Vince rough laugh lip gap 0.2568 IOD > 0.25". Every "MEASURED … Sal" line equal to the
run on b92247d4b's merge. A second run on the join's next tip (0ba42e74a = c833bf2be + 3bb49e61a) was killed with the turn at tests/shop.economy-stress
(exit 143 at 21.4 s: the machine's, not a test's failure) and is not run again: the lead closed the branch (B3866 (1): 3bb49e61a unnamed, not carried;
the next fit on a new branch from 127892bc2). Its two vitest folders in /tmp were shown to be that run's (born at the two files' starts, no vitest alive)
and removed.

## What the fit moves on the head's own skin, and Sal's eyes between two head tips (fitskin.py, fitskin2.py, eyeprint.py; 10:51 AM MT, Dec 8; no draw)
`python3 pipeline/mouth/trials/fitskin.py <unfitted head.glb> <fitted head.glb>`: which of the head's own skin points the fit moves, at rest and in
every shape. `fitskin2.py <unfitted> <fitted> [eyesY mm]`: NORMAL, COLOR_0, TEXCOORD_0 and the normal's steps at the matched skin points.
`eyeprint.py <tier> <unfitted A> <fitted A> <unfitted B> <fitted B>`: the same inside the two eye boxes (the rest box of the head's points whose
eyeBlinkLeft / Right step is over a tenth of the shape's greatest, widened 3 mm), at rest and at the blink's half, between two fitted pairs, between
their two head tips, and between each tip and its fitted pair. The files are read out of git into /tmp and removed after.
Asked by the join (1415) and the lead (B3874): c70989236, the join's lay of e07e39699, turns tests/scene.sal.lid-rim.browser (blink_half eyeL),
tests/faces.sal-laugh-eye-arch (film eyeL share) and the smile row of tests/faces.smile-scowl, green on be55fc0b.
MEASURED:
- (a) be55fc0b's pair (film blob ede9e074, rough 8a93a493) is the fit 9795b8123 of Sal's head's builder's 5e7c5e7b2; e07e39699 is the fit of his
  8739fea96. Two different head tips.
- (b) between the two fitted pairs, in the eye boxes (film L: x -1.4 to 73.2, y -21.3 to 23.6, z 7.6 to 53.2 mm):

| tier | points in the boxes | differ over 0.01 mm at rest (Sal's left, right) | greatest | at the blink's half (left, right) | greatest | eyeBlinkLeft's step differs | eyeBlinkRight's | NORMAL differs | TEXCOORD_0 | COLOR_0 | images |
|---|---|---|---|---|---|---|---|---|---|---|---|
| film | 2,255 | 170 (87, 83) | 5.062 mm | 235 (115, 120) | 5.004 mm | 80 points, 1.90 mm | 80, 2.16 mm | 414 | 68 | 0 | 5 of 7 equal |
| rough | 2,040 | 53 (22, 31) | 5.737 mm | 253 (178, 75) | 5.737 mm | 178 points, 1.82 mm | 59, 2.64 mm | 407 | 15 | 0 | 5 of 7 equal |

  Materials, textures and samplers equal; both eyeballs' bytes equal. Film only: the new pair carries a normal's step, not zero at 251 to 260 points in
  the boxes, in mouthSmileLeft/Right and cheekSquintLeft/Right; the old pair none. The same comparison between the two UNFITTED tips gives the same
  numbers to the digit on both tiers.
- (c) each head tip against its own fitted pair, film and rough, both pairs: in the eye boxes 0 points differ at rest, 0 at the blink's half, 0 shapes'
  steps differ, NORMAL, COLOR_0, TEXCOORD_0 and _PART equal at every point, the eyeballs' and the cigar's bytes equal, 7 of 7 images equal, materials
  and the nodes' places equal. The same on 7649f817d against 127892bc2 over every skin point above rest y -35.6 mm (film 17,230 points, rough 3,748).
- what the fit's two commands write outside the mouth's own parts (8739fea96 -> e07e39699): skin points moved at rest, film 367, rough 203 (the
  same two counts on 7649f817d -> 127892bc2), all at the lips (x -26.9 to 33.3, y -85.4 to -75.7 mm; at most 1.000 mm), with their steps in 50 / 49 shapes and,
  at 97 / 52 of them, NORMAL and TEXCOORD_0 (y -82.4 to -78.0 mm); the head's old inside-of-mouth points dropped and the piece put in (37,534 -> 26,221
  points film; 6,975 -> 6,525 rough); one node, "mouth"; on film a zero normal's step for the 65 shapes where the head tip carries a normal's step in 4
  of 69 (those four kept equal, 0 points differ). STATED from the loader's source (three 0.185, GLTFLoader.js lines 2371 to 2374): where one shape has
  a normal's step and another has none, the loader gives the other the mesh's rest normal as its step; the zero steps are there so that it does not.
So: the two pairs stand on different head tips and the fit leaves the eyes alone; by the lead's rule (B3874) the lid-rim row and the eye-arch row are
Sal's head's builder's, on what changed between 5e7c5e7b2 and 8739fea96. UNKNOWN: which of his changes moves which row (no browser file is run here,
B2057). A pointer only: the lid-rim row's moved side by the join's read is rough's left eye (181.2 -> 189.5), and rough's left box is where the blink's
half differs most (178 of 253 points); rough carries no normal's step in either pair.

## B3866: film's row 4 on the bench: the lower teeth's tops made level (lowtops.py, lowlevel.py; 10:51 AM MT, Dec 8; /tmp only, no head file in a tree)
`python3 pipeline/mouth/trials/lowtops.py <head.glb> <shape=w,...> [--bin 2.0]`: in a pose, each lower tooth's top against the lower lip's crest seen
from straight before, and against the row's own line. No draw. `lowlevel.py <fitted.glb> <out.glb> [--over 0] [--span 3]`: a bench copy with the lower
teeth's tops pressed to the row's median top (rest places only). `salfinds_film.py`: salfinds.py with the film cells alone and no cell of the approved
copy in its picture (the copy's numbers are still read, from /tmp/apcopy).
MEASURED before any draw (lowtops, the laugh pose of lipgap.mts, 127892bc2's pair): film, 0 of 12 lower teeth stand over the lip's crest; the nearest
(tooth 9, x +16.7 mm) is 0.95 mm under it; the canines 4 and 9 stand 0.47 and 0.66 mm over the row's line (rough 1.03 and 0.95; rough's teeth 2.6 to
4.9 mm under the crest). The copy's lower strip is 69 px under an upper row of 92 (0.75 of its width); the film's 8 px under 270 (0.03).
The trial FL: film head dd4b91b2, teeth 4 to 9 pressed down 0.42, 0.17, 0.10, 0.40, 0.24, 0.83 mm (198 points). One draw, film, front and seat, F1.03
f124 (load 0.07, 6,804 MB free at its start).

| cell | row 4 before | row 4 after | bar |
|---|---|---|---|
| film front | 1 px over 8 = 0.125 | no lower row (0 px) | at most 0.031: NOT MET (nothing to read) |
| film seat | 3 px over 36 = 0.083 | 1 px over 28 = 0.036 | NOT MET by 0.005 |

Rows 1 and 5 unchanged (front notch 0.004, rise 0.170); row 3 on the front goes red with it (no lower row). Whole front frame: 35 px differ by more
than 8, all at x 612 to 622, y 663 to 666. SEEN at 6x (frame box 540,620-690,690): the pale chip on the lip's edge in the base cell is absent in the
trial's; a thin pale line near the right edge stands in both.
What it says: level tops take the sliver away and leave no lower strip. A strip as the copy's needs the row about 1 mm and more over the lip's crest
across its width: the row's height or the lip's, not its evenness. Nothing in the fit is changed; a knob for it is a recipe change by lot (B3532 (1)).

## B3866 (2): Sal's head's pair of 8988bf209 fitted as 6281d4279 on the new branch agent/mouth-inside-fit-b3852 (11:04 AM MT, Dec 8)
The same two commands, each run to its end before the commit (build.sh rc 0, then bytes_record.py rc 0), on 127892bc2's tree; nothing in the fit, its
tool or its recipe changed. Head: Sal's head's builder's 8988bf209 (agent/sal-b3846-7649-mouth; over 7649f817d, 0870edbfc the rough's two upper-lip
points for m228 row 1, then the lower lip's right-corner spike on both tiers for m228 row 5, as he states them). Commit
6281d4279aad78bb5d495d3f2ab832aa6e2f9aee, parents 127892bc2 and 8988bf209; neither b92247d4b nor 3bb49e61a among its forebears. Out: film sha256
994c2f9fc044…, 5,344,872 B; rough b473b3677c3a…, 3,350,540 B; 0 points through the flesh on 16 faces, both tiers; piece 4,231 / 875 triangles.
MEASURED on the scratch merge 2430dfe0d (the join's c833bf2be + 6281d4279, unpushed): tsc 0 (4.6 s); tests/table.dealjoin 5 of 5 (82.93 s);
tests/shop.economy-stress 12 of 12 (92.51 s); tests/hands.playthrough 6 of 6 (69.75 s); the group tests/faces. 2 failed, 229 passed, 6 expected fail
(237); the group tests/head. 2 failed, 24 passed, 1 expected fail (27). The four red: laugh-shapes and laugh-squeeze "Sal film laugh mouth opening
delta 0.1672 IOD < 0.176"; head.sal-b2814-l75-lid-split "film R F1.03 archPx: expected -1.669… to be greater than or equal to -1";
head.sal-b2960c-laugh-undereye-patches "film dark albedo verts (< 115 Lum): expected 12 to be +0". All four stood with the same numbers on 127892bc2's
merge; none of Sal's MEASURED lines (98 in faces, 30 in head) differs from that run. The two head rows are of the head's own file:
`python3 pipeline/mouth/trials/undereye_read.py <head.glb>...` (the b2960c test's own read, copied) gives darkAlb 12, minAlbLum 23.9, harshNrm 8 on the
UNFITTED film of 7649f817d and of 8988bf209 and on each fitted file. Also MEASURED, outside the groups read for a named pair: tests/scene.sal.lip-rim's
B1705 (3)(a) is red on this line's head tips themselves (greatest edge parting at jawOpen 1: film 5.14 mm, rough 8.19 on 7649f817d and 7.44 on
8988bf209, bar 3.0; the same on each fitted pair).

## B3866: the one bench trial of giveBackClosingAtJawOpen 0.43 -> 0.24 (11:10 AM MT, Dec 8; /tmp only, no head file in a branch's tree, no recipe changed)
One key of a copy of pipeline/mouth/fit/sal.json changed; `fit_mouth_first.py --fit <the copy>` on 8988bf209's pair, both tiers (film ef3b1842a30b,
5,344,872 B; rough 31f4c5067db2, 3,350,540 B). Base: 6281d4279's pair. Read by lipgap.mts (the laugh rows' own reader), the fit's count, the group
tests/faces. and tests/scene.sal.lip-rim, tests/scene.sal.sip-glass with the trial's pair laid in the scratch test tree (the base pair laid back after).

| | laugh lip gap, film (bar at least 0.19) | rough | laugh mouth opening, film (bar at least 0.176) | rough |
|---|---|---|---|---|
| the head tip unfitted (8988bf209) | 0.1927 IOD (15.92 mm) | 0.1823 (15.50 mm) | 0.1665 (13.76 mm) | 0.1640 (13.94 mm) |
| base (6281d4279, give back at 0.43) | 0.1858 (15.35 mm) | 0.1756 (14.93 mm) | 0.1672 (13.81 mm) | 0.1646 (14.00 mm) |
| trial (give back at 0.24) | 0.1927 (15.92 mm) | 0.1823 (15.50 mm) | 0.1672 (13.81 mm) | 0.1646 (14.00 mm) |

MEASURED beside it: 0 points through the flesh on 16 faces, both tiers; the group tests/faces. 2 failed, 229 passed, 6 expected fail, the same two
rows with the same line (opening 0.1672 < 0.176); tests/scene.sal.sip-glass 5 of 5; tests/scene.sal.lip-rim 2 failed, 4 passed on the trial and on
the base alike (B1705 (3)(a) film 5.14 mm, rough 7.44 mm: the head tip's own, above; the dark-between-strip-and-rim rows 0 px and the islands rows 0 on
both). Other lines that move with the trial: Sal's smile gap film 0.2016 -> 0.2085, rough 0.1907 -> 0.1974 IOD; widest spoken gap film 23.70 ->
24.28 mm (h/w 0.258 -> 0.264), rough 23.25 -> 24.08 mm (0.242 -> 0.250); A10.23 corrSpoken 0.564 -> 0.578, peak gap 19.77 -> 20.00 mm; C7.02 0.7760
-> 0.7841; C12.01 0.2019 -> 0.2089; G4.02 0.2483 -> 0.2498.
What it says: the knob gives the laugh's lip gap back to the head tip's own, to the digit (film +0.57 mm, over 0.19; rough still under 0.19 as the
head tip itself is), and does not touch the opening, which is what the two red rows fail on first and which is under 0.176 on the head tip before any
fit (0.1665 film, 0.1640 rough). So the two rows cannot go green by the fit: the opening is the head's. No draw was made; how the mouth reads in a
picture at 0.24 is UNKNOWN. Nothing is changed in the recipe: if wanted, it is a recipe change, to all three men by lot on one sheet (B3532 (1)).

## B3893 (3) / B3900 (a): Sal's head's pair of 156c8682 fitted as f7bf99f0d on agent/mouth-inside-fit-b3852 (11:17 AM MT, Dec 8; pushed, NOT named)
The same two commands, each run to its end before the commit (build.sh rc 0, then bytes_record.py rc 0), on 6281d4279's tree; nothing in the fit, its
tool or its recipe changed. Head: Sal's head's builder's 156c8682fb8e909fe679d732ea5d68415578bf25 (agent/sal-b3846-7649-mouth; over 8988bf209 the film
file alone, the texels of its colour and normal maps, as he states it; in film sha256 2477a821c91e…, 9,405,012 B; rough fe1931b2179d…, unchanged).
Commit f7bf99f0d0bc032b2acd51ad930a0fc64e81ba61, parents 6281d4279 and 156c8682; neither b92247d4b nor 3bb49e61a among its forebears. Out: film sha256
72b58e7143d8…, 5,375,420 B (blob 15bd6d77); rough b473b3677c3a…, 3,350,540 B (blob 715e45b1, 6281d4279's byte for byte); 0 points through the flesh on
16 faces, both tiers; piece 4,231 / 875 triangles. Not named to the joiner until the lid rim row's read on that tip is mailed (B3893 (3), B3900 (a)).
MEASURED on the scratch merge c868f4684 (the join's c833bf2be + f7bf99f0d, unpushed): tsc 0 (4.3 s); tests/table.dealjoin 5 of 5 (81.11 s);
tests/shop.economy-stress 12 of 12 (89.62 s); tests/hands.playthrough 6 of 6 (69.62 s); the group tests/faces. 2 failed, 229 passed, 6 expected fail
(237): the same two laugh rows with the same line, "Sal film laugh mouth opening delta 0.1672 IOD < 0.176"; the group tests/head. 1 failed, 25 passed,
1 expected fail (27): head.sal-b2814-l75-lid-split "film R F1.03 archPx: expected -1.669… >= -1" stays; head.sal-b2960c's film row (12 dark albedo
points on 6281d4279) passes on this pair. Three of Sal's scene files alone on it: lip-rim B1705 (3)(a) film 5.14 mm, rough 7.44 mm against 3.0 (red on
the head's own files unfitted, the same numbers); rough-lid-dots-and-crease (b) "rough L rim p10 lum: expected 129.6586 to be <= 98"; lid-edge-and-glint
all rows pass. lipgap.mts on it: gap film 0.1858 IOD (15.35 mm), rough 0.1756 (14.93); opening 0.1672 (13.81 mm), 0.1646 (14.00).

## B3893 (2): what raise of the lower row, or drop of the lower lip's rim, gives a lower strip at the laugh's peak (lowstrip.py; no draw; 11:26 AM MT)
`python3 pipeline/mouth/trials/lowstrip.py <head.glb> <shape=w,...> [--col 0.5] [--elev 0] [--h 0.2] [--to 6] [--plot out.png --title t]`: the lines
of the upper lip's rim, the lower lip's crest, the upper row's tips and the lower row's tops by columns of 0.5 mm, in the pose named, seen level from
before or from --elev degrees over the level; the seen strip's share of the upper row's seen width for each raise and each drop. The pose: the 22
shapes lipgap.mts prints for F1.03 tick 160 (jawOpen 0.24, smiles 0.78, frowns 0.4, shrug 0.6, sal_cigarClench 1, …). Heads: f7bf99f0d's pair.
Check of the lines: rim over crest in the middle |x| < 8 mm is 16.21 mm on film (the faces' reader's gap there 15.35), 15.68 on rough (14.93).
MEASURED, level view: film, upper row seen across 58.0 mm (x -21.2 to +36.2; the cigar's side is shut), 0.215 mm a px of the film front cell's 270;
lower tops against the crest over the open width: least -4.41, median -2.43, greatest +0.02 mm; no strip column as it stands (the cell's 8 px of 270
= 0.03). Rough: tops -5.00 / -3.86 / -2.13 mm.

| share of the upper row's width | film: raise or drop, mm | rough: raise, drop, mm |
|---|---|---|
| 0.25 | 1.05 | 3.20, 3.05 |
| 0.39 (m260's copy count; film by the table's steps) | 2.0 (0.388) | between 3.2 and 4.1 |
| 0.50 | 2.75 | 4.10, 4.05 |
| 0.75 | 3.35 (median seen height 1.1 mm; 0.862 at 3.5) | 4.70, 4.50 |

A raise and a drop of the same mm read the same to 0.05 mm on film in this view (they part only where the upper tips close the window). At rest the
rows stand 7.79 mm apart in height on film (lower tops' highest y -83.40, upper tips' lowest -75.61; nearest approach 8.72 mm), 9.18 mm on rough
(9.92); with the lower row raised 3.5 mm the nearest approach at rest is 5.43 mm on film, so the rows do not meet. Room between lower tops and upper
tips at the pose: least 13.68 mm.
How much the view's height decides (film): from 5 degrees over the level the strip already stands at 0.414 with no raise (0.75 at 1.70 mm); from 5
under, 0.75 needs 5.10 mm; at +0.5 / +1 / +1.5 / +2 degrees the share with no raise is 0.009 / 0.155 / 0.224 / 0.241. The front cell's 0.03 lies
between +0.5 and +1 degrees, so the take's head at f124 is taken to stand within about a degree of level to the front camera; its matrix was not read
(UNKNOWN). Not read here: whether a raised row or a dropped rim keeps 0 points through the flesh on the 16 faces (the fit prints that), and what the
other poses show of it (rest, speech). Nothing in the fit is changed; either is a recipe change by lot on one sheet for all three men (B3532 (1)), and
a drop of the lip's rim is the head's file (B3746 (4)). Outputs /tmp/mi/row/lowstrip.{film,rough}156.e*.txt; picture /tmp/mi/out/lowstrip_film156.png.

## B3787: one rule for the opening in farpo.py, farpo_lit.py, fardots.py and fardots_any.py (opening.py; 11:31 AM MT, Dec 8; no draw)
`opening.py`: of "the piece shows" (mask against nomask, more than 8 in a channel) every joined piece (8 ways) of 50 px or more is opening, holes
filled, grown 2 px (a 3 by 3 square, twice); a joined piece under 50 px is dots wherever it stands. It is farpo_lit.py's rule, now one function that
all four tools call; the older rule in three of them was the largest joined piece alone (and in fardots.py's flat pair, joined 4 ways and grown by a
cross). MEASURED, old tool against new on the stills still on disk (/tmp/mouth-proof/fardots; the old files kept in /tmp/mi/oldtools):

| pair | old: opening px, dots | new: pieces taken, opening px, dots |
|---|---|---|
| v (Vince rough, base) | 5,663, 9 | [4,748], 5,663, 9 |
| e2 (Vince rough) | 5,663, 4 | [4,748], 5,663, 4 |
| vt58 (Vince rough) | 5,676, 2 | [4,801], 5,676, 2 |
| samp (Vince rough, cover 0.25) | 5,520, 0 | [4,601], 5,520, 0 |
| s227 (Sal rough) | 3,959, 0 | [3,146], 3,959, 0 |
| d71 (Donnie rough, tick 71) | 7,387, 9 | [6,180], 7,387, 9 |
| dfilm (Donnie film) | 7,452, 0 | [6,249], 7,452, 0 |
| vfilm (Vince film) | 5,750, 29 | [4,820, 290], 6,199, 0 |
| why/dj (Donnie rough, far_why --split, base; farpo.py) | 3,908, 246 | [2,783, 230], 4,314, 16 |

Two counts move with the rule and both by a second part of 50 px or more that is now opening: Vince's film 29 to 0 (a joined part of 290 px), and
farpo.py's Donnie 246 to 16 (the 230 px of the right corner; 16 is what farpo_lit.py printed before). Whether Vince's 290 px part is opening as a
reader sees it is not read here: the rule says so by its size alone. fardots.py's flat pair on v, s227, d71: dots 9, 0, 9 old and new; its opening
grows (5,463 to 5,663; 3,836 to 3,959; 7,161 to 7,387 px) with the 8 ways and the square growth, and its second print by the lit stills on d71 goes
86 to 69. farpo_lit.py's print on why/dj is byte for byte the same before and after.

## B3916: the fault in the table above, prints (1) to (3), m260's five prints, and the trial raise for Sal alone (11:43 AM MT, Dec 8; no draw; nothing landed)
FAULT in the B3893 (2) table above (lowstrip.py of 874eb4ea6): its lip rule took the lips by the jaw's share and shut the mouth at x under -21 mm on
Sal's right, so the upper row read 58.0 mm wide (x -21.2 to +36.2) and the film's least raises read 1.05 / 2.75 / 3.35 mm for 0.25 / 0.50 / 0.75.
The rule is now the skin's own free gap in each column around the point half way between the rows (the file's head text says how). With it, same
pose (jaw 0.24), level: upper row 70.0 mm (x -33.2 to +36.2); film 0.25 at 1.45, 0.50 at 3.10, 0.75 at 3.50 mm. The numbers of the table above are
not to be used. New options: `--step`, `--cut x` (a thing of the room hides the mouth beyond x), `--lines file`.

(1) MEASURED, the laugh as dafddb6ae gives it (jaw 0.30, mouthLowerDown 0.08; `b3916/laugh_dafddb6ae.wts`), f7bf99f0d's pair, level, columns 0.5 mm,
seen from 0.2 mm; share of the upper row's seen width (film 70.0 mm, rough 68.0 mm) by a straight raise of the whole lower row:

| raise mm | 0 | 0.5 | 1.0 | 1.5 | 2.0 | 2.5 | 3.0 | 3.25 | 3.5 | 3.75 | 4.0 | 4.25 | 4.5 | 4.75 | 5.0 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| film | 0.014 | 0.150 | 0.236 | 0.300 | 0.336 | 0.371 | 0.436 | 0.529 | 0.721 | 0.807 | 0.857 | 0.886 | 0.900 | 0.900 | 0.907 |
| film, the cigar hiding beyond x +26 mm (upper row 59.5 mm) | 0.017 | 0.076 | 0.160 | 0.235 | 0.277 | 0.319 | 0.395 | 0.504 | 0.731 | 0.832 | 0.891 | 0.924 | 0.941 | 0.941 | 0.950 |
| rough | 0 | 0 | 0 | 0 | 0.029 | 0.176 | 0.287 | 0.324 | 0.338 | 0.360 | 0.507 | 0.588 | 0.618 | 0.713 | 0.787 |
| rough, cut at +26 (57.0 mm) | 0 | 0 | 0 | 0 | 0.035 | 0.123 | 0.237 | 0.272 | 0.281 | 0.307 | 0.482 | 0.579 | 0.614 | 0.728 | 0.816 |

Lower tops against the crest as it stands, film: least -5.68, median -2.87, greatest +0.33 mm. The +26 mm of the cut is read off a picture, not a file.

(2) MEASURED (`headpitch.mts`, the drawn man's matrix at tick 160 of F1.03 in a tree laid at 1d81c7dae): head pitch -2.00 degrees (chin up 2), yaw
0.12, roll 0; the head's mesh stands 1.55 times its file's mm in the room; the seat's eye (0, 1.25, 0.898) sees the mouth from +0.44 degree over the
head's own level, proof.mjs's front camera (0, 1.20, 0.898) from -1.38. The pitch is over 0.5 degree, so the table again at those angles, least raise
for 0.25 / 0.50 / 0.75: film +0.44: 0.90 / 3.00 / 3.40 (3.0 -> 0.507, 3.5 -> 0.807; as it stands 0.107); film -1.38: 1.70 / 3.70 / 4.05; rough
+0.44: 2.60 / 3.85 / 4.80 (4.0 -> 0.559, 4.5 -> 0.706); rough -1.38: 3.40 / 4.45 / 5.25.

(3) MEASURED on a /tmp copy of F1 (`copysliver.py`; never the file under references/approved), the laughing mouth's box 1620,460,1910,610 of the
sheet: the lower teeth's pale sliver, x 1784 to 1852: 69 columns (Lum over 150, saturation under 0.30; 65 and 60 by the two tighter rules, 78 by a
looser one), height median 3 px (2 by the tightest), greatest 5, rows 547 to 553. The upper row: its lit part alone is 83 columns (x 1781 to 1869),
which is what an earlier 0.75 to 0.83 was read against, and that read undercounted the row: teeth in the upper lip's shade run on to the left (Lum 55
to 120, saturation 0.33 to 0.40 against the lip skin's 0.42 to 0.54) and the row ends at the cigar at about x 1872. Rows 497 to 523, columns of 3 px
or more: 133 (Lum over 45, saturation under 0.40; x 1731 to 1873), 120 (60, 0.38), 114 (45 or 80, 0.36), 100 (100, 0.33); height median 13 to 14.5
px, greatest 16 to 18. Shares: width 69/133 = 0.52 to 69/114 = 0.61, middle 0.57 (65/114); height 3/14 = 0.21 (2/14.5 = 0.14 to 3/13 = 0.23). How
sure: the sliver's width to about 5 px either way; the upper row's left end is the unsure part (a shaded tooth against a shaded lip, 100 to 133
columns by rule), so the width share stands between 0.52 and 0.61 and is not known closer; the height share is 2 to 3 px over 13 to 14.5 and a px
either way moves it by a third. A rule of saturation under 0.44 joins lip skin to the sliver and is not used.

THE TRIAL'S RAISE by B3916's rule (smallest step of 0.25 mm whose share on (1)'s level table reaches the copy's): film 3.5 mm (0.721; 3.25 gives
0.529, which reaches 0.52 and not 0.57; 3.5 is the table's end), rough 4.25 mm (0.588; 4.0 gives 0.507). The recipe carries a figure per tier
(`film.lowerRowUpAtJawOpenMm`, `rough.lowerRowUpAtJawOpenMm`: mm at jawOpen 1, so a raise at the laugh's jaw 0.30 is the key's change times 0.30).
The key moves the row wherever jawOpen is weighted (the laugh 0.30, the smile 0.43, jawOpen alone), not at rest and not in the widest speech shape
(viseme_aa 0.992, no jawOpen).
Trial RU (`b3916/sal.RU.json`: film -10.0 -> 1.67, rough -9.5 -> 4.67, the nominal 3.5 and 4.25 over 0.30) did NOT carry the raise: the lower tops
rose by a median 2.28 mm film and 2.24 mm rough (least 1.45 / 0.85, greatest 7.75 / 9.65 by column), and the same reader on its pair gave film 0.357,
rough 0.145 level. As it stands the fit's room-making step had already pushed the lowered row's teeth at jawOpen (285 points, a tooth by 2.6 mm film;
108 points, 7.85 mm rough); raised, it pushes 7 and 8 points and no tooth, so part of the key's change is taken up there.
Trial RU2 (`b3916/sal.RU2.json`: film 5.74, rough 11.37; one key a tier, the same key as RU) carries it: lower tops up by a median 3.50 mm film, 4.25
mm rough (least 2.67 / 2.86, greatest 8.97 / 11.66). MEASURED on RU2's pair (in: 156c8682's pair; film 26f4be0ca912, 5,375,420 B; rough 8bc7866dbc3f,
3,350,544 B; /tmp only):

| | film | rough |
|---|---|---|
| lower strip's share at the laugh, level (as it stands 0.014 / 0) | 0.707 | 0.449 |
| the same from the seat's +0.44 degree (as it stands 0.107 / 0) | 0.800 | 0.529 |
| the same level, the cigar hiding beyond +26 mm | 0.697 | 0.388 |
| lower tops against the crest, median (as it stands -2.87 film) | +0.62 mm | +0.12 mm |
| points through the flesh on the 16 faces (bar 0) | 0 | 0 |
| the piece's triangles (6,000 / 900) | 4,231 | 875 |
| rows' nearest approach at rest (`rowsnear.py`; as it stands the same) | 8.72 mm | 9.92 mm |
| at the widest speech shape (as it stands the same) | 27.86 mm | 29.64 mm |
| at the laugh (as it stands 15.55 / 15.74) | 11.82 mm | 11.83 mm |
| at the smile (as it stands 18.57 / 18.16) | 13.20 mm | 12.67 mm |

The rough's 0.449 level is under the copy's 0.52 (the table said 0.588 for a straight raise: the row does not rise evenly in the file); from the
seat's angle it reads 0.529. The film's 0.707 is over the copy's 0.52 to 0.61. Not read: any px (no draw yet); the sheet by lot follows.

M260'S FIVE PRINTS (the faces' owner's eight frames, 640 by 480, cell px times 640/489 and 480/367; seen on the frames at 4x, no id draw, so what
each is in the mesh is UNKNOWN):
1. No lower teeth px in any close cell, film or rough, v3 or h6 (the reader of (1) says the same: 0.014 film, 0 rough as it stands).
2. A thin lip-coloured spike before the cigar's band at frame x 389 to 393, y 357 to 377, in film and rough, v3 and h6. The head pair of m260 is
   dd4b91b2 / 4147d553 (the fit of 8739fea96); 8988bf209 ("mend m228 Row 5 lower-lip right-corner spike") came after it, so whether it stands on
   f7bf99f0d's pair is not read.
3. A pointed last upper tooth beside the cigar at x 352 to 366, y 327 to 346: by the row's order the canine on Sal's left, cut by the lip and the
   cigar; its tip hangs about 1 mm lower than its neighbours' in the file.
4. Ragged red bits at the left corner, x 216 to 233, y 327 to 337, film.
5. A dark V notch between two upper teeth at x 256 to 268, y 333 to 341 in rough, and a 1 px white dot near (255, 340).

THE GAP ON dafddb6ae (scratch merge 1d81c7dae = c868f4684 + dafddb6ae, unpushed; lipgap.mts): laugh lip gap film 0.2092 IOD (17.29 mm), rough 0.1978
(16.81 mm) against at least 0.19; opening 0.1812 (14.97 mm), 0.1795 (15.26 mm) against at least 0.176. Without it: 0.1858 / 0.1756 and 0.1672 /
0.1646. The faces' group was not run again on that merge.

## B3940 / B3951: Sal's lower row on p9's pose, the trial RU3, the px shares from the drawn cells (12:20 PM MT, Dec 8; nothing landed, recipe unchanged)

B3940: the fault of Report 155's table is the builder's; RU2 stands as the trial on the pose of dafddb6ae ("k4"). B3951: Sal's laugh moves to p9 (jawOpen
0.30, mouthLowerDownLeft 0.40, mouthLowerDownRight 0.00; the faces' 791aad6e8 over dafddb6ae; its two files' diff, `git diff dafddb6ae 791aad6e8`, laid in
the scratch tree /tmp/wt231 only; not copied here). Pose for the readers: `b3916/laugh_p9.wts`.

THE TABLE ON p9 (MEASURED, no draw; f7bf99f0d's pair; `lowstrip.py <glb> "$(cat b3916/laugh_p9.wts)" --step 0.25 --to 5 --elev 0|0.44`; copy 0.52 to 0.61):

| | film level | film from the seat's +0.44 degree | rough level | rough from the seat |
|---|---|---|---|---|
| as it stands | 0.353 | 0.360 | 0.296 | 0.319 |
| 2.75 mm | 0.468 | 0.511 | | |
| 3.0 mm | 0.532 | 0.540 | | |
| 3.25 mm | 0.554 | 0.576 | | |
| 3.5 mm | 0.597 | 0.691 | | |
| 3.75 mm | 0.712 | | 0.481 | 0.511 |
| 4.0 mm | | | 0.563 | 0.622 |
| 4.25 mm | | | 0.659 | |

Taken: film 3.25 mm, rough 4.0 mm. TRIAL RU3 (`b3916/sal.RU3.json`: lowerRowUpAtJawOpenMm film 4.91, rough 10.54; one change from RU2; /tmp only; film sha256
56f2d3f60cb8…, 5,375,420 B; rough 136f696839ea…, 3,350,544 B): lower tops' rise at p9 median 3.25 / 4.00 mm (least 2.42 / 2.61, greatest 8.73 / 11.41); share
by the mm reader film 0.560 level / 0.571 seat, rough 0.486 level (under 0.52; the table said 0.563) / 0.536 seat; 0 points through the flesh on 16 faces,
both tiers; piece 4,231 / 875 triangles; rows' nearest approach rest 8.72 / 9.92 mm, widest speech 27.86 / 29.64 (unchanged), laugh p9 12.06 / 12.07 (as it
stands 15.55 / 15.74), smile 13.54 / 13.00.

PX FROM THE DRAWN CELLS (`cellshare.py <still> <box> [--rule n --mask out.png]`; tooth px by Lum over 70 and saturation under 0.44 (rule 4), joined to the
opening's dark; box 390,475,870,725 on the close cell (the seat's eye, 13.3 degrees upright) and 490,508,700,643 on the seat cell (26.3), both stopping before
the cigar's band; each mask was looked at: both rows painted, no skin painted). Take F1.03 frame 124 on night.first, seed 1987, the scratch tree at p9:

| cell | upper row columns, median height px | lower row columns, median height px | width share | height share |
|---|---|---|---|---|
| film close, as it stands | 270, 19 | 101, 10 | 0.374 | 0.53 |
| film close, RU3 | 270, 19 | 172, 21 | 0.637 | 1.11 |
| rough close, as it stands | 267, 22 | 84, 6 | 0.315 | 0.27 |
| rough close, RU3 | 267, 22 | 156, 20 | 0.584 | 0.91 |
| film seat, as it stands | 134, 10 | 51, 5 | 0.381 | 0.50 |
| film seat, RU3 | 134, 10 | 79, 11 | 0.590 | 1.10 |
| rough seat, as it stands | 136, 10 | 41, 3 | 0.301 | 0.30 |
| rough seat, RU3 | 136, 10 | 72, 10.5 | 0.529 | 1.05 |

The copy's sliver is 0.21 of its upper row's height: RU3's strip is 0.9 to 1.1 of it (at p9 the lip goes down on Sal's left alone, so the raise that widens
the strip also makes it as tall as the upper teeth beside the cigar). On the pose of dafddb6ae, close cell: as it stands film 0.15 (a 2 px sliver by the
cigar), rough 0; RU2 film 246 / 267 = 0.921, height 0.24; rough 145 / 274 = 0.529, height 0.32. The px share runs over the mm reader's (the cell sees the
mouth from the side, the reader from the front).

FAULTS: the first rest / smile / speech stills (11:55 AM to 12:05 PM) carried the caption bar of the night's first line over the mouth and are not used;
`ru2draw.sh` now asks `--nocaptions` (the page's own setCaptions(false)) of the scratch tree's proofT.mjs. cellshare.py's first thresholds (saturation under
0.20 to 0.30) found no tooth px in the night's warm light (teeth at 0.25 to 0.40, skin from 0.45 up); mended before any number here was read.

m260's PRINTS 2, 4, 5 ON f7bf99f0d's PAIR (SEEN on the take's close cells at both poses, 3x; no id draw): 2, the thin lip-coloured spike before the cigar's
band, stands (film one sliver; rough a comb of three or four shards); 4, the ragged left corner, stands (film folded bits with a bright red-brown fold; rough
a ribbed red fold); 5, rough's upper row has stepped lower edges and a dark notch between the second and third seen teeth from the left (film none; its third
tooth hangs a step lower). 3, the pointed last upper tooth by the cigar, stands on both tiers. Nothing is built for them.

TOOLS: `lowstrip.py` now takes `--half <mm>` (the columns' half width; default 45, Vince's upper row runs to -51.6 / +49.2), `--raises`, `--step`;
`ru2draw.sh` (one draw step; env RU2SET), `ru2chain.sh` / `p9chain.sh` (the chains; stop at the first FAILED), `ru2sheet.py` (the sheet by lot; env RU2ROWS,
RU2FOOT, RU2CROP6, RU2CROP3; the key goes to its own file, never on the sheet).

THE SHEETS (12:29 PM MT; to the clerk for two readers; the keys go to the clerk and the lead alone and are not written here): sheet 1 on p9's pose, 10 rows
(`RU2CROP_rest=220,580 RU2CROP_smile=200,420 RU2CROP_speechWidest=170,625 ru2sheet.py p9sheet.png key.txt <stills>/p9 stands ru3`; sha256
f616809f855e2d89…); sheet 2 on the pose of dafddb6ae, the laugh rows alone (`RU2ROWS=0,1 … <stills>/ru2 stands ru2`; sha256 e85d9b3ed06daa05…; its rest /
smile / speech stills carried the caption bar and were removed). The page's face stills (rest, smile, the baked widest speech) stand elsewhere in the frame
than the take's, so each has its own crop in ru2sheet.py. MEASURED on those stills, as it stands against RU3, px differing by over 8 in the mouth crop
(162,000 px): rest 0 / 0 (film / rough), smile 0 / 0, widest speech 202 / 0. SEEN at the smile: the upper row alone under the upper lip, no lower teeth in
either build on either tier (cellshare.py cannot split the rows there: it painted part of the upper row as lower; its smile numbers are not used).

## B3978 / B3988: the id print of m260's prints, Vince's table, and the trial RU4 (the raise by column) (12:50 PM MT, Dec 8; nothing landed, recipe unchanged)

FAULT (B3988, B3711): the keys of m271 and m272 went to the clerk in the 12:29 PM mail. A key goes to the lead alone; from the next sheet on the
clerk's mail holds no key and no key file.

ID PRINT (B3978 (3); `idchain.sh`, `idboxes.py`, `idtris.py`; f7bf99f0d's pair with maskloop.py's id colours, p9's pose, the close cell). MEASURED, px
in three boxes: by the cigar's band (830,535 to 890,595) film skin from before 1,676, skin from behind 525, lip loop 21; rough 1,762 / 304; no px of the
piece: the spike (m260's print 2) is the head's all-skin mesh seen from behind at Sal's left corner. Left corner (465,510 to 535,570): skin from before
3,024 film / 2,486 rough, hollow 932 / 1,339, from behind 42 / 30, upper row 11 / 233: the fold (print 4) is the skin's. Upper row's box (560,530 to
630,580): upper row 1,241 / 1,569 px straight against the hollow: the notch (print 5) is the piece's upper row's own outline. `idtris.py` names the
all-skin triangles within 7 mm of the open mouth's ends that face away at the seat's angle: film left end 63 of 123 (177 mm2), right end 58 of 111;
rough left end 19 of 42, right end 48 of 87. Candidates, not traced px by px. Why the lit cell shows lip colour where the id cell shows skin from
behind is UNKNOWN (the head's material is not double sided in either file).

VINCE (B3978 (4); no draw, no fit): `b3916/vince_pair_i_table.txt`, lowstrip.py `--half 55 --step 0.25` on pair i (agent/head-vince 87a7f5ee8, blobs
c7e0adac film and 9e10ad99 rough) at `b3916/laugh_vince_f4a01da7.wts`. As it stands 0.000 / 0.000 film and 0.114 / 0.195 rough (level / seat +1.02
degrees) against the copy of F2's 0.48 to 0.59. An even raise at the pose is inside on both cameras at 2.75 mm on film (0.549 / 0.550; 2.5 reads 0.464
at the level, 3.0 reads 0.600 at the seat) and from 1.25 to 2.0 mm on rough (0.490 / 0.500 to 0.570 / 0.578). The strip's height there: 0.19 / 0.21 of
the upper row's seen height on film, 0.12 to 0.22 on rough (F2's own height on the copy: not measured). Rows at rest 0.43 mm film, 1.54 mm rough.

SAL, WHY AN EVEN RAISE CANNOT MEET WIDTH AND HEIGHT AT ONCE (B3978 (2); `rowforms.py <lines of lowstrip.py>`; no draw). At p9 the lower lip's crest
falls 5.6 mm from Sal's right to his left (mouthLowerDownLeft 0.40, Right 0.00) and the lower row's tops lie level. Film even 3.0 / 3.25 / 3.5 mm:
width 0.525 / 0.561 / 0.597 with the strip 0.87 / 0.90 / 0.92 of the upper row's seen height (copy 0.21); rough even 4.0: 0.563 with 0.79.

RU4 (`b3916/sal.RU4.json`; one change over f7bf99f0d's fit; a trial, not landed). A key of the fit, off unless named, `lowerTopsByColumnIn`
(`b3916/ru4_fit_mouth_first.patch`, 7 lines, against f7bf99f0d's fit_mouth_first.py; not on the fit's branch): in a named shape at a named weight the
lower row and its gum are raised by column across the row. `heldrow.py <lines level> <lines seat> --out key.json` writes the columns: the tops (a tooth's
width's highest) held a set height over the crest's 4 mm mean from Sal's left end to a stop, falling back under the crest over 10 mm beyond; the height
and the stop searched for the width nearest 0.565 and the height nearest 0.21 at both views. Film: 1.20 mm to x -7, raise by column -1.75 to +4.10 mm;
rough: 1.30 mm to x -5, -1.02 to +4.75 mm; both in mouthLowerDownLeft at 0.40. Out: film sha 5863c642b608 (5,386,084 B), rough 524da8e800d6 (3,352,784 B).

| MEASURED | lowstrip width level / seat | lowstrip height level / seat | px close width, height | px seat width, height |
|---|---|---|---|---|
| film as it stands | 0.353 / 0.360 | 0.34 / 0.39 | 0.374, 0.53 | 0.381, 0.50 |
| film RU3 | 0.560 / 0.571 | 0.92 / 0.97 | 0.637, 1.11 | 0.590, 1.10 |
| film RU4 | 0.547 / 0.583 | 0.19 / 0.22 | 0.641, 0.26 | 0.634, 0.30 |
| rough as it stands | 0.296 / 0.319 | 0.20 / 0.25 | 0.315, 0.27 | 0.301, 0.30 |
| rough RU3 | 0.486 / 0.536 | about 0.8 | 0.584, 0.91 | 0.529, 1.05 |
| rough RU4 | 0.578 / 0.585 | 0.18 / 0.21 | 0.625, 0.23 | 0.610, 0.20 |

(px: cellshare.py rule 4 on the drawn take, F1.03 f124, night.first, seed 1987, boxes 390,475,870,725 and 490,508,700,643.) By lowstrip RU4 is inside
0.52 to 0.61 and within 20 percent of 0.21 on both tiers and both cameras. By px NOT MET: film's width (0.641 / 0.634), film's height (0.26 / 0.30; one
px of the strip is 0.05 to 0.10 of the share), rough's close width (0.625). The px reader reads 0.05 to 0.09 wider than lowstrip on the same file (on
RU3 as well); cause UNKNOWN. THE COST: the row is bent; its tops' line departs from a straight one by up to 4.50 mm (film) and 6.60 mm (rough), steepest
0.43 / 0.58 mm a mm. Also MEASURED: 0 points through the flesh on the fit's 16 faces (p9's pose is not one of them); piece 4,231 / 875 triangles; rows'
nearest approach rest 8.72 / 9.92, speechWidest 27.92 / 29.64, smile 18.57 / 18.16, laugh p9 12.53 / 11.91 mm. With the row straight, what else would
have to move is the lip's pose (the faces'): the crest slopes about 0.19 mm a mm under the seen part at p9. A stiff turn of the whole row reads inside
on paper at -6.8 degrees (film) and -11.3 (rough), the two cameras wanting different turns; not tried. `trio.py` makes the lead's picture (drawn cells
alone).

## B4002 / B4003 / B4008: tz4's rules as a tool, the stiff move RU5 for k4, and the stiff turn's table for p9 (1:20 PM MT, Dec 8; nothing landed, recipe unchanged)

RULED (B4002, B4003, B4008): RU2 does not land; RU3 is dropped; RU4 (the bent row) goes to no reader: teeth do not bend. What stands is NOT MET at k4 and
at p9. The begun bent "lens" row for k4 (`lensrow.py`, never fitted, never drawn) is kept here only as the record of a dropped form.

`tz4read.py` reads a drawn take by reader tz4's own rules, taken from his file tz4_m272.txt ("RULES USED", items 1, 2, 3, 8), on the sheet's own cells:
tooth px = G over 0.78 R, B over 0.5 R, Lum over 70, left of the cigar; upper row = joined pieces ending at or above y112; lower strip = the pieces below.
Set by the builder where his file names no number: the cigar's left edge (x490 close, x430 seat) and the least piece counted (20 px). MEASURED: with
those it prints his numbers for RU2's four cells (width 1.02 / 1.03 / 0.48 / 0.46; greatest 0.61 / 0.61 / 0.50 / 0.48; px 0.346 / 0.343 / 0.214 /
0.213) and for what stands (0.11, 0.07, none, none). Bars (B4002): width 0.50 to 0.70; greatest 0.25 to 0.40; px 0.11 to 0.20; the right end 3 px or
less with no upright cut; no thread 5 px tall left of the part.

The fit's new key (scratch, `b3916/ru5_fit_mouth_first.patch`, the whole difference of fit_mouth_first.py over f7bf99f0d's, RU4's key included):
`lowerRowTurnIn {"<shape>": {"atWeight": w, "pitchDeg": b, "axisBehindFrontMm": d, "rollDeg": a, "rollAtXMm": x, "upMm": u}}`: the lower row and its
jaw-side gum moved as one stiff thing at the shape's weight w. `lowstrip.py --turn b,d,a,x[,u]` makes the same move on a built file with no fit;
`turnone.sh` and `turnread.sh` print it; `stiffscan.py` scans it on lowstrip's lines.

k4, RU5 (`b3916/sal.RU5.json`): in jawOpen at 0.30, front teeth up 4 degrees about an axis 30 mm behind the row's front (both tiers), then 1.0 mm up
(film) / 2.75 mm (rough). MEASURED on the drawn take by tz4read.py:

| cell | width (0.50 to 0.70) | greatest (0.25 to 0.40) | px (0.11 to 0.20) | right end | thread |
|---|---|---|---|---|---|
| film close | 0.33 NOT MET | 0.29 (9 over 31) MET | 0.049 NOT MET | 2 px, no cut MET | one piece 5 px tall NOT MET |
| film seat | 0.25 NOT MET | 0.26 (8 over 31) MET | 0.040 NOT MET | 1 px, no cut MET | none MET |
| rough close | none NOT MET | none NOT MET | 0 NOT MET | - | - |
| rough seat | none NOT MET | none NOT MET | 0 NOT MET | - | - |

0 points through the flesh over 16 faces on both tiers; piece 4,231 / 875 triangles. RU5a before it (`b3916/sal.RU5a.json`: 8 degrees film, 10.5
rough, 3 degrees roll; fitted, not drawn) read 0.239 wide on film and none on rough by lowstrip: at jawOpen 1 that turn is 27 to 35 degrees and the
fit's room-making pushed single teeth up to 9.6 mm.

WHY THE NO-FIT TABLE READ HIGH (MEASURED, a print inside the fit at four places): the key's step arrives whole (rough, jawOpen at 1, the centre tops:
-25.72 mm as it stands, -10.11 with RU5, the keyed 15.6 mm). But as it stands the fit's room-making (make_room) already lifts those tops by 7.16 mm and
sets them 2.13 mm back at jawOpen 1, because the row keyed 9.5 to 10 mm down meets the mouth's floor there; with the row raised it no longer does.
So the net rise at the laugh's 0.30 is 2.53 mm, not 4.68, and what stands at the laugh is a row partly held up by room-making, tooth by tooth. A
no-fit read of a jawOpen move is therefore true only on a file where room-making does not act on the row; on RU5's own file it does not (rough) or by
1.1 mm at jawOpen 1 (film).

No stiff move of the row at k4 on film reached, by lowstrip, a width over 0.50 with no gaps and a greatest height under 0.40 of the upper teeth's:
the lip's crest stands high at the middle and dips near x -17 mm, so a wider strip either opens a broken thread on Sal's right or lifts the tall part.

p9, the stiff turn (B4003 (a); `p9turns.sh`): the lower row and its gum turned as one stiff thing in mouthLowerDownLeft at p9's 0.40 about the line of
sight through x +15 mm (Sal's left end down), the same turn on both tiers; the pivot's x is the builder's choice by scan. Each turn FITTED (f7bf99f0d's
json with the one key), then read. MEASURED (lowstrip: width share, height share; level / seat 0.44 degrees):

| turn | film level | film seat | rough level | rough seat | tops over the crest, film level: median, greatest mm | rows' nearest approach at p9 film / rough mm | through the flesh (16 faces) | room made on a tooth in mouthLowerDownLeft |
|---|---|---|---|---|---|---|---|---|
| 3 | 0.372, 0.26 | 0.399, 0.31 | 0.289, 0.10 | 0.304, 0.13 | -1.36, +2.68 | 14.12 / 14.26 | 0 / 0 | none |
| 5 | 0.360, 0.22 | 0.379, 0.27 | 0.215, 0.08 | 0.244, 0.10 | -0.37, +2.57 | 13.04 / 13.28 | 0 / 0 | none |
| 7 | 0.584, 0.18 | 0.599, 0.23 | 0.147, 0.10 | 0.162, 0.13 | +0.68, +2.45 | 11.55 / 11.91 | 0 / 0 | rough 4 points, 1.1 mm at weight 1 |
| 9 | 0.676, 0.31 | 0.764, 0.27 | 0.390, 0.10 | 0.463, 0.13 | +0.68, +2.65 | 9.94 / 10.52 | 0 / 0 | rough 6 points, 2.35 mm at weight 1 |

Piece 4,231 / 875 triangles in all four. The least turn whose height share lies inside 0.17 to 0.25 on film at both cameras is 7 degrees; 5 degrees
is outside at the seat (0.27). Rough is NOT MET at every turn (height share 0.08 to 0.13; width 0.147 to 0.463). At p9's own pose (not one of the fit's
16 faces) through.py counts 0 points through on both tiers at 7 degrees. 7 degrees DRAWN (take F1.03 f124, night.first, seed 1987), read by
cellshare.py rule 4 (boxes 390,475,870,725 and 490,508,700,643) and by tz4read.py:

| cell | cellshare width, height share | as it stands | tz4's rules: width, greatest, px | as it stands |
|---|---|---|---|---|
| film close | 0.667, 0.289 | 0.374, 0.526 | 0.97, 0.44 (12 over 27), 0.189 | 0.37, 0.52, 0.175 |
| film seat | 0.664, 0.300 | 0.381, 0.500 | 0.97, 0.44, 0.182 | 0.37, 0.52, 0.171 |
| rough close | 0.157, 0.136 | 0.315, 0.273 | 0.17, 0.21, 0.026 | 0.34, 0.28, 0.100 |
| rough seat | 0.147, 0.200 | 0.301, 0.300 | 0.13, 0.18, 0.023 | 0.33, 0.29, 0.099 |

NOT MET by name, 7 degrees drawn: film's width by cellshare (0.667 / 0.664 against 0.52 to 0.61) and its height share (0.289 / 0.300 against 0.17 to
0.25); by tz4's rules film's width (0.97: the strip's box runs the upper row's whole width, in two parts with a gap) and its greatest height (0.44);
rough's width and px at both cameras and its height at the close cell. SEEN on the drawn film cells: two pale parts with a gap between, one lying on
the lip's edge at the mouth's left, one thin at the right; rough shows one short sliver.

THE TRACE BY PART MASKS (B4002; `k4trace.py`; f7bf99f0d's pair painted by maskloop.py, k4's pose, the take's close cell, 1:38 PM MT). MEASURED, px of
the lit still's box by the id still's colour:

| thing (tz4's number) | tier | box in the still | what the px are | whose |
|---|---|---|---|---|
| ragged red flaps at the left corner (5) | film | 475,530,540,575 | red 413 px: skin from before 320, skin from behind 21, hollow 13, other 59 | the head's lips |
| dark slivers at the left corner (5) | film | same | dark 2,148 px: hollow 1,188, skin from before 841, upper row 16, other 102 | the piece's lining in the dark between the lip's flaps, and the head's lip in shade |
| the same corner | rough | 475,525,540,575 | red 171: skin from before 75, hollow 64, skin from behind 22; dark 2,280: hollow 1,510, skin from before 677 | as film |
| red and dark along the upper lip's edge (5) | film | 590,520,800,545 | dark 3,003: skin from before 2,455, skin from behind 468; red 1,364: skin from before 1,226, skin from behind 125; no px of the piece but the upper row's 405 | the head's lip (its underside in shade; 719 px where its skin faces away) |
| the same edge | rough | 590,515,800,545 | dark 3,554: skin from before 3,031, skin from behind 466; red 732: skin from before 686 | the head's lip |
| the dark red gash on the lower lip's upper edge (6) | film | 675,623,725,640 | dark 372: hollow 352; red 300: skin from before 266; lower row 0 | a dip of the head's lip crest, the piece's lining dark behind it |
| the same | rough | same | dark 245: hollow 245; red 78: skin from before 52 | as film |
| the upper row broken into pieces (7) | rough | columns x569-573 and x735-739 (cell x179-183, x345-349) | the id shows upper row there (97 and 135 px); lit they are Lum 93 to 99 with G at 0.77 of R, under his 0.78 | the piece's rough upper row: faces turned from the light. Of the rough row's 6,770 px 2,006 are not pale by his rule; film 199 of 5,335 |
| the pointed last upper tooth before the cigar | film | 775,535,815,585 | upper row 748 px, other (the cigar) 813, skin from before 329, skin from behind 110 | the piece's tooth, cut on a slant by the cigar in front of it |

Where the head's skin faces away (cyan in the id still) the game draws no skin; what shows there is what lies behind, and this trace does not say
what that is (UNKNOWN). Only the rough upper row's shaded faces are the piece's own among these; nothing was mended.

## B4038 / B4046 / B4061: the fit over 360c225c3, the trial shape sal_laughLowerRow, Vince's lower row over his trial lip (2:35 PM MT, Dec 8; nothing landed)

THE FIT OVER 360c225c3 (agent/mouth-inside-fit-b3852 at 5ad445c5e, parents f7bf99f0d and 360c225c3; pushed 1:47 PM, not named). MEASURED: film sha256
f7274fed..., 5,375,416 B; rough e0d76e8d..., 3,350,544 B; 0 points through the flesh on 16 faces on both tiers; piece 4,231 / 875 triangles. Scratch
merge with the line's e1e12ac95 (unpushed): tsc 0; table.dealjoin 5/5 in 82.24 s, shop.economy-stress 12/12 in 92.96 s, hands.playthrough 6/6 in
70.22 s. The lower strip at k4 on the new pair as on the old: film close width 0.08, greatest 0.06, px 0.007; rough none (NOT MET).

THE TRIAL sal_laughLowerRow (B4038; files in `b4038/`). A key of the fit, off unless named, `laughLowerRow` (`laughLowerRow_fit_mouth_first.patch`
against 5ad445c5e's fit_mouth_first.py; recipe `sal.laughLowerRow.json` = 5ad445c5e's plus the key on each tier): one more shape on the head's mesh, a
stiff turn of the lower row (_PART 2) and its jaw-side gum (_PART 4) about a level axis across the head behind the row's front, taken on the row as it
stands at the laugh's pose. Chosen from `stiffscan.py`'s table (no fit): 9 degrees, axis 26 mm behind the front on film, 35 mm on rough. MEASURED: film
966 points with a step (804 / 162), greatest 4.92 mm; rough 206 (154 / 52), 6.05 mm; 70 shapes, 1 primitive; 0 points through the flesh on the fit's
16 faces and at the laugh with the shape at 1; rows' nearest approach at the laugh 12.85 mm film (15.55 without), 10.99 rough (15.72).

| | as it stands (5ad445c5e) | the trial |
|---|---|---|
| no draw, `laugh_strip.py` (width / greatest share; level, seat) film | 0.014, 0.039; 0.093, 0.060 | 0.518, 0.345; 0.547, 0.373 |
| the same, rough | 0.000; 0.000 | 0.619, 0.297; 0.618, 0.331 |
| drawn, `tz4read.py`, film close: width, greatest, px, right end, thread | 0.08, 0.06, 0.007 | 0.61 MET, 0.45 NOT MET, 0.160 MET, 5 px NOT MET, 4 px MET |
| film seat | none | 0.61 MET, 0.45 NOT MET, 0.162 MET, 5 px NOT MET, 5 px NOT MET |
| rough close | none | 0.73 NOT MET, 0.37 MET, 0.231 NOT MET, 3 px MET, 5 px NOT MET |
| rough seat | none | 0.71 NOT MET, 0.38 MET, 0.223 NOT MET, 2 px MET, 4 px MET |

Seen on the stills (not judged): toward the cigar the strip stands with dark under it and does not sit on the lip.

THE DRIVER. MEASURED, read back from the page at the take F1.03 frame 124 on the scratch tree (laid at 1d81c7dae): the face carries no
sal_laughUpperLip (absent from the face's shapes), though live.ts names it 0.65 in the hold and 0.35 in the pulse; why is UNKNOWN. A driver by that
weight gave 0 and a still equal px for px to what stands. The trial's stills are drawn with `b4038_driver.patch` (src/faces/head.ts applyFace, scratch
tree only): where the face lacks sal_laughUpperLip the weight is 0.65 x mouthSmileLeft / 0.78 + 0.35 x jawOpen / 0.30, held to 0..1 (read back 0.995).

THE RED ROW (`head.sal-b4038-laugh-lower-row.test.ts`, for tests/ on the fit's branch): it reads `pipeline/mouth/built/sal.laughstrip.json`
(`laugh_strip.py <dir of the pair> <out.json>`), checks the record's sha256 against the pair that stands and holds width 0.50 to 0.70 and greatest
0.25 to 0.40 on both tiers, level and from the seat. Records: `laughstrip.stands_5ad445c5e.json` (red), `laughstrip.trial.json`.

VINCE (B4046 (3), B4061 (1)). `rowup.py <in> <out> --mm 3.5`: on a head that carries its mouth already, the one thing lowerRowUpAtJawOpenMm does
(the lower row and the jaw-side gum +mm up in jawOpen at weight 1), the shape's accessor written again at the buffer's end. On Vince's head's trial
rough 703e78d8 (agent/head-vince-trial-lower-lip 238c9acf): 441 row points and 144 of 322 gum points; out blob 21dddfa5. No draw, lowstrip at the
page's weights of f4a01da7, level / seat +1.02 degrees: the lower teeth's columns over the opening's width 0.000 / 0.000 as it stands, 0.147 / 0.192
raised (copy 0.349 to 0.409: NOT MET); greatest height over the width 0.011 / 0.013 (copy 0.032: NOT MET); with +0.5 / +1.0 / +1.5 mm more at the
pose 0.293, 0.393, 0.513 level and 0.327, 0.468, 0.526 from the seat. Rows' nearest approach: rest 1.54 mm before and after; the laugh 19.42 as it
stands, 18.16 raised; jawOpen 1 41.35, 38.28.

B4046 (1): `b4046draw.sh`, `b4046chain.sh`, `b4046sheet.py`: the line's pair (efd8ddfc) against 5ad445c5e's, rest, the smile, the laugh's peak and
the widest speech shape, close (13.3 degrees) and from the seat at 70 (view seat1, crop 200 x 90 px shown at three times its size).

`stiffscan.py`: the default of `--axes` is parsed again (it failed when the option was not given).

## B4089 / B4146 / B4159: Sal's second trial of the lower row (DROPPED), the prints by part masks (folder `b4089/`)

THE SECOND TRIAL, DROPPED (B4159 (2)). Recipe `b4089/sal.trial2.dropped.json` (the first trial's stiff turn of 9 degrees, then the turned row rolled 4 degrees
about the line of sight through x = +15 mm and let down 0.5 mm: `upMm_fit_mouth_first.patch` adds the fit's `upMm`), reports `sal.trial2.{film,rough}.report.json`,
no-draw record `laughstrip.trial2.json` (the first trial's by the same tool: `laughstrip.trial1.b4089.json`). Never committed as a pair: film sha256 528a0a2aa9aa
(5,389,708 B), rough 0f71a6221fd9 (3,353,868 B). MEASURED: its gate is NOT MET on film, 3 lower-tooth points through the flesh at the laugh with
sal_laughLowerRow 1 (points 25566 to 25568; rough 0; the first trial 0 and 0); the piece 4,231 and 875 triangles. Drawn (tz4's rules, close / seat): width over
the upper row 0.33 / 0.28 on film and 0.40 / 0.36 on rough (bar 0.50 to 0.70: NOT MET), px 0.069 / 0.067 and 0.077 / 0.074 (bar 0.11 to 0.20: NOT MET).
Sheet m297 (four rows, the copy and three kinds by lot; key with the lead alone): both readers (w1, x2) name the first trial nearest the copy in all four rows
and the pair as it stood furthest in all four; the second trial between. x2 on the first trial: slant over its upper row +9.2 / +9.4 on film and +4.9 / +4.5 on
rough (the copy +2.7); one fall of 10 to 12 px in the top line (the copy at most 4, its thinning end); the right end 66 px short of the cigar in an upright cut
(the copy 2 to 4 px, thinning); on film a tail in 4 pieces, 0.37 to 0.38 of the upper row's width (the copy 0.178). Not judged here; the readers' words.
The bars of B4089 (a) to (d) as a no-draw row: `head.sal-b4089-laugh-lower-row-bars.test.ts` over `laugh_strip.py` (this folder's copy carries the metrics);
`strip2.py`, `prof.py`, `slantread.py` are the reads that went with it; `ru3sheet.py` made the sheet.

THE PRINTS BY PART MASKS (B4146). `proofP_over_proofT.diff`: the scratch drawer's `--parts --loop <json>`: after each lit still the head's meshes are drawn again
through the same camera, unlit, one flat colour a part of the file's `_PART`, saved beside the still as `<name>.parts.png` (`scratch_head_ts_applyFace.txt`: what
the scratch tree's head.ts exposes for it; a scratch driver, not committed as a driver, B4075 (3)). `partsdraw.sh`, `partschain.sh` run it; `partsprint.py <lit>
<parts> x0,x1,y0,y1` gives each px of a box to a part and prints the counts for all px, for the readers' red rule and for px under Lum 40. MEASURED with it:
- m292 row 13's shard over the cigar (rough, the laugh close): 104 of 104 px the head's skin, the same on the head before the fit: the head's (taken by its
  builder; gone on his 5f43d7ff4: 170 of 170 px in the box are the cigar).
- m292 row 8's red at the lower right corner (film, the widest speech shape from the seat, still x 565 to 578, y 576 to 584): the mouth's inside, 21 red px on
  the fit over 360c225c3 (35 px of the inside), 15 on the line's pair (21 px), 21 over 5f43d7ff4 (32 px); rough (x 560 to 585, y 570 to 590) 58 and 61 red px.
  It is the inside's wall between the lower row's last tooth and the lip's corner under the cigar. No draw: the lower lip's edge at 42 mm to his left stands at
  y -89.6 mm on the line's pair and -97.5 to -100.1 mm on the new head at that shape. NOT MET, the mouth's.
- the pale sliver on m288 1A: the lower teeth's tops 1 to 2 px over the lip's edge, 51 px, all lower teeth.
- from the strip's right end to the cigar on the first trial (film close, still x 790 to 860, y 640 to 680): of 882 px under Lum 40 the inside 774, no lower teeth.
- (f), the strip's tone: the teeth's paint is S 0.020 to 0.029 in the file; the cream on the still is the light's (with the light's owner).

## B4171 (3): the row for the strip's right end and the top's step (folder `b4171/`)

`rodread.py <out.json> [--pair <dir>] <name>=<still>:<view> ...`: the builder's count on reader x2's masks of two things on the laugh's drawn stills, cut as the
sheets' cells: how far the strip's right end stands short of the point where the cigar meets the lip, over the upper row's width, and the top line's largest
step over the strip's height (two columns 12 or fewer apart, both inside the tall part and both 20 columns or more left of the meeting point: the copy's
thinning beside the cigar is not a step, B4188). The meeting point is found by a rule (the leftmost column of the cigar with lit lip within 8 px under it, held
in 6 of the next 8 columns); it falls 4 to 11 px left of x2's own points in the five cells he names, so the row holds the gap to 0.02 where the readers' bar is
0.05. `head.sal-b4171-laugh-lower-row-rod.test.ts` reads the record (`pipeline/mouth/built/sal.laughrod.json` when it goes to tests/ with a trial).
MEASURED, `laughrod.trial1_over_5f43d7ff4.json` (the first trial's recipe over the head pair of 5f43d7ff4, stills drawn with the faces' mend of the upper lip):

| cell | right end short of the cigar (bar 0.02) | largest step over the height (bar 0.3) |
|---|---|---|
| the copy | 0 px, 0.000 | 3 px of 11, 0.27 |
| film close | 56 px, 0.202 NOT MET | 11 of 14, 0.79 NOT MET |
| film seat | 50 px, 0.181 NOT MET | 12 of 14, 0.86 NOT MET |
| rough close | 62 px, 0.220 NOT MET | 7 of 11, 0.64 NOT MET |
| rough seat | 49 px, 0.174 NOT MET | 7 of 10, 0.70 NOT MET |

Why the strip stops short, MEASURED on the same cells: the cigar meets the lip 41 px RIGHT of the upper row's right end on film close (x 454 against 413) and
39 px right on rough, where on the copy it meets it 50 px LEFT of the upper row's end (x 458 against 508); so to reach the cigar the strip must run past the end
of its own upper row.

## B4213 (2): Vince, one fit of the recipe as it stands over his head's pair (folder `b4213/`)

The recipe taken as standing is `vince.VT59.json` (B4238). The pair is the one his head placed as b164b0f12a22 (film blob 2a386830, rough blob bccde0a3; the same
bytes at 7f5483af, `pipeline/heads/vince/tripo/trials/lower_lip/`). Nothing here is shipped.

- `fitvin4.sh <out dir> <fit json> <in dir> <from commit> <tiers>`: the fit, one tier after another, the guard read before each.
- `vparts.sh <label> <glb> <tier> <views>`: the laugh's still and its parts still from the scratch tree (no captions over the mouth).
- `vopen.py "label=still.png" ... [--paint out]`: on a still and its parts still, the opening's px by kind, the px under Lum 10 and under Lum 15 in the whole
  opening and in each corner's outer fifth, each kind's median Lum, and the piece's px that lie OUTSIDE the opening (through the skin).
- `gumthrough.py <glb> <face json> [parts]`: no draw. The piece's points and seven places on each of its triangles in a face; a place counts when the skin
  lies behind it along +z and no skin lies before it. Prints the count, the box and how far back the piece must go for 0.
- `through.py <glb> <face json>`: the fit's own count of tooth points in the flesh, at one face.
- `vince.laughNow.json`: the laugh the game draws today (src/faces/live.ts LAUGH_MIX_BY_MAN.Vince as the tree 1d81c7dae holds it).

MEASURED, Dec 8 2026, the laugh at 13.3 degrees upright, the head's pair against VT59's fit over it:

| | rough, head's pair | rough, VT59 | film, head's pair | film, VT59 |
|---|---|---|---|---|
| px under Lum 10 in the opening | 6,116 | 305 | 5,488 | 3,181 |
| right corner's outer fifth, under Lum 10 | 3,386 | 17 | 3,012 | 1,334 |
| left corner's outer fifth, under Lum 10 | 2,050 | 286 | 1,370 | 1,847 |
| lining's median Lum | 0.4 | 12.5 | 0.2 | 12.5 |
| lower row's px | 14 | 0 | 0 | 70 |
| gum's px outside the opening | 0 | 0 | 0 | 831 NOT MET |

Why the gum stood through the chin on film: the game's laugh of today (mouthStretch 0.45, jawOpen 0.36, mouthLowerDown 0.20) is not among VT59's faces, so the
room-making never saw it. `gumthrough.py` at that face: VT59 film 34 places (the farthest 0.73 mm); VT59 with the film's lower gum depth 0.55 to 0.38 (dropped,
VT61): 21 places (1.20 mm); `vince.VT62.json` (VT59 with that face added to `faces` and nothing else): rough 0 places and 0 tooth points in the flesh (VT59
rough: 2), film 8 places (the farthest 0.52 mm) and 1 point in the flesh at the recipe's own `laugh`. NOT MET on film; not drawn.

`vince.VT64.json` (B4238, Vince (1)): VT62 with `film.gumByTriangles` and nothing else. The tool's change is `gumByTriangles.patch` (flesh.py's new pass
`gum_in_by_triangles` and its call in fit_mouth.py; OFF unless a fit names it; the repo's tools are not changed, the fit ran from a copy by `fitvin5.sh` with
`VTOOL=<copy>`). Why a pass by triangles: on VT62's film no POINT of the gum stood before the skin; 8 places inside its triangles did, over the fold under the
lower lip, and the room-making counts points only. A tried way that did not hold, dropped: VT63 = VT62 with `tuckSeenOutside` on film: still 8 places, and 27
tooth points in the flesh at the game's laugh.
MEASURED, VT64 film (sha256 f0c87ae60bfe..., blob 8cb2671b, 8,460,216 B, piece 4,234 triangles): `gumthrough.py` at the game's laugh 0 places; tooth points in
the flesh there 0; the pass: 24 faces, 197 places out before, 0 after, the farthest step 4.0 mm. Drawn at 13.3 degrees upright, VT59 film to VT64 film, by
`vopen.py`: gum's px outside the opening 831 to 0; lining's px outside 231 to 9; px under Lum 10 in the opening 3,181 to 2,615; right corner 1,334 to 872; left
corner 1,847 to 1,743; lower row 70 px on both. NOT MET by count: 1 point of an upper tooth in the flesh at the recipe's own `laugh` (VT62 and VT64; VT59 0).
Rough stays VT62's (0 places, 0 points).

## B4238, Sal's (B): the lower row lifted along the crest's rise over the head pair a60d195ec (folder `b4238/`)

The head pair a60d195ec halves the lip crest's drop in `sal_cigarClench` (B4149), so in the laugh the lower lip's crest stands higher from x +6 to +39 mm (film up
to 2.05 mm, rough 2.25 mm) and trial 1's lower strip sank behind it (B4038's rows on its fit: film 0.118 and 0.134, rough 0.146 and 0.163, bar 0.25 to 0.40).
(B) is one change over trial 1 (the fit branch's 4a051640f): `laughLowerRow.alongCrestMm`, a table [[x mm, lift mm], ...]. After the turn each lower tooth goes
straight up whole (one joined lump of _PART 2; no tooth bends) by the table's lift at its own middle x, and each point of the jaw's side of the gum by the lift
at its own x. The step is in `sal_laughLowerRow` alone, so no face but the laugh moves. Nothing here is on the fit branch and nothing is named.

- `alongCrest_fit_mouth_first.patch`: the tool's change over 4a051640f's `fit_mouth_first.py`. `sal.B.json`: the recipe (4a051640f's with the two tables and a note).
- `runB.sh`: the fit (build.sh's own steps, one tier after another). `sheetB.sh`: the eight stills (partsdraw.sh of `b4089/`), then `b4089/ru3sheet.py` with
  `RU2ROWS=0,1` lays the sheet by lot; the key is never committed.
- `lines.*.txt`: lowstrip.py's lines at the laugh's peak, level (x, rim, crest, upper tips, lower tops, mm) on the two fits before and on (B)'s; the table is
  `lines.a60d195ec` crest less `lines.80da47003` crest, the mean of each 2 mm of x.
- `sal.B.{film,rough}.report.json`: the fit's reports (0 points through the flesh on 16 faces; 4,231 and 875 triangles; `laughLowerRow.teethUp` = each tooth's lift).

MEASURED, Dec 8 2026:

| | film level | film seat | rough level | rough seat |
|---|---|---|---|---|
| B4038 greatest share, trial 1 over 80da47003 | 0.269 | 0.294 | 0.215 NOT MET | 0.224 NOT MET |
| trial 1 over a60d195ec | 0.118 NOT MET | 0.134 NOT MET | 0.146 NOT MET | 0.163 NOT MET |
| (B) over a60d195ec | 0.261 | 0.285 | 0.207 NOT MET | 0.226 NOT MET |

Tops over the crest (mm), 80da47003 fit / (B): film x +8 to +12 1.74 / 1.84, x +18 to +22 1.69 / 1.60, x +26 to +32 -0.69 / -0.62; rough 1.71 / 1.83, 0.98 / 0.80,
-2.67 / -2.56. Drawn at the laugh's peak, the lower row's px over the upper row's (bar 0.11 to 0.20), 80da47003 fit / (B): film 13.3 degrees 0.104 / 0.104, film
26.3 degrees 0.097 / 0.096, rough 13.3 degrees 0.108 / 0.107, rough 26.3 degrees 0.100 / 0.097: NOT MET on both alike. Neighbouring teeth differ in lift by up to
1.10 mm (film) and 1.15 mm (rough) where the crest climbs. One sheet by lot of the two went to the readers (B4238).
