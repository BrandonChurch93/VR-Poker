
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
