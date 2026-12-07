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

The paths inside these tools (/tmp/mi, /tmp/vin33, /tmp/wt26, /tmp/wtg30) are the trial machine's; they are kept as run.
