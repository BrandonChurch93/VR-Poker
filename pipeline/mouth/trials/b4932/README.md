# B4932 (b): VT82's recipe fitted over the head's pair n (5c7a3ad2). Scratch; carried, not placed, not named.

Pair n: `agent/head-vince` 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b, film blob 72111dd2 (9,989,532 B, sha256 2eae7bc5e0e8...), rough blob b8de1b3f
(3,539,896 B, sha256 cf2fda54cd23...). Read from the head's commit; the join's tip 0c9c5c51 still held pair x when the fit was made (the joiner had not
laid pair n), so the fit was made over the commit's blobs and not over a lay of his. All below MEASURED unless marked.

## Whether a lip point changed, pair x -> pair n (`lipsame.py`, the files alone)

| | film | rough |
|---|---|---|
| rows whose POSITION differs | 177, all part 0, y -158.0..-119.2 mm, greatest move 2.345 mm | 71, all part 0, y -160.1..-119.2 mm, 2.191 mm |
| rows whose NORMAL differs | 251, all part 0, y -168.4..-116.2 mm, greatest turn 13.05 degrees | 109, all part 0, y -166.9..-115.7 mm, 11.08 degrees |
| uv, colour, _PART, triangles, the 68 shapes' deltas | the same row for row | the same row for row |
| the lips' edge (skin points in a triangle with a point of parts 1 to 5) | 127 points at 74 places (the fit's loop: 74), y -114.4..-102.4 mm: 0 differ | 32 points: 0 differ |
| the lips (skin within 6 mm of the edge) | 1,202 points: 1 moved (0.005 mm), 9 with the normal turned (0.01 to 2.82 degrees), the nearest 2.66 mm from the edge | 177 points: 0 differ |
| picture his_normal | 8,707 texels differ; 0 of the 1,789 skin triangles holding a point of the lips cover one | 1,205 texels; 0 of 275 |

No point of the lips' edge changed. The fit also reads the skin that rides the jaw (`jaw.pointsRiding` 963 on film), and the chin's rows are among what moved.

## The fit (`vt82n.sh`: fitvin5.sh with /tmp/vtool, recipe `../vince.VT82.json` unchanged)

Out (scratch /tmp/vinB/VT82n): film sha256 4e5f56707d4c..., blob 63c6845b, 8,458,108 B; rough sha256 346744ff3286..., blob 5ff68464, 3,142,148 B.
Triangles and points as VT82's (film 43,171 / 24,524; the piece 4,234).

Against VT82 over pair x (`glbsame.vt82_vt82n.*.txt`, the reports): the fit's result is NOT the same in the mouth's parts. Film: 36 accessors differ; the
rest place of 13 rows of parts 4 and 5; jawOpen's deltas on 1,436 rows of parts 1 to 5; the visemes' on about 1,215 rows each. Report: `jaw.turnDegreesAtJawOpen1`
10.39 -> 10.4, `jaw.fitRmsMm` 7.891 -> 7.882, `roomRounds` 3 -> 2, `throughTheFlesh.laugh.points` 1 -> 2 (both part 1), 115 keys differ in all (film),
51 (rough).

## The bars of VT82 read on the refit (the base's still = VT82 over pair x; `hbars.vt82n.*.txt`, `cheekpx.vt82n.txt`, `stillsby.vt82_vt82n.txt`)

| bar | read | |
|---|---|---|
| (h1) the files against the base's | 36 (film) and 30 (rough) accessors differ, parts 1 to 5 among them | NOT MET by its letter |
| (h2) the reports' keys | 115 (film), 51 (rough) differ | NOT MET by its letter |
| (h3) laugh 13.3, the corner boxes' median red | 54 and 54 (VT82: 54 and 54) | MET |
| (h4) neighbour steps over 20, each no more than 39 | left 41, right 22 (VT82: 41 and 22) | left NOT MET (41 against 39), right MET |
| (h5) px outside the hollow differing by over 8 from the base's still | laugh 13.3: 14,153; 26.3: 3,560; from the seat: 410; spoken 13.3: 14,230; 26.3: 3,559. By the trial's part at laugh 13.3: skin 13,890 (y 705..833, under the lower lip), tongue 188, mixed 72, hollow 33, lower row 8, upper row 3 | NOT MET by its letter; the skin's px are the head's change |
| (h6) the parts stills against the base's | px whose part differs: laugh 13.3 233 (lower row -> tongue 73, lower row -> mixed 73, mixed -> tongue 68, hollow -> mixed 9, ...), 26.3 69, from the seat 9, spoken 13.3 41, 26.3 8 | NOT MET by its letter |
| (h7) the spoken frame's red over 70; the hollow's paint outside the opening | 187 and 58 (VT82: 187 and 58); 0 px in the four views | MET |

Laugh 13.3 (`finds.vt82n.seat6.txt`): lower row 2,698 px (VT82 2,840), median Lum 161.7; upper row 14,113 px, 175.7; lower over upper 0.920 (0.919).
Dark lines at x 441 (Lum 146), x 479..481 (136, 137, 147), x 568..569 (67).

Picture: stills/mouth1, `b4932_vince_vt82_over_pairx_and_over_pairn_film_laugh_13deg_2x.png`.

## (c) The ONE film trial on the lower row's light: VT83 (carried, not placed, not named)

Recipe `pipeline/mouth/trials/vince.VT83.json` = `vince.VT82.json` with ONE change, film alone: `film.lowerRowLight 1.2`
(the lower row's own colours, part 2, times 1.2, after teethLight, teethLift and teethBackShade). The knob is new:
`vt83/lowerRowLight.patch` (18 lines on `pipeline/mouth/fit_mouth.py` as it stood for VT82; off unless a fit names it).
Fitted over pair n (Vince's head's 5c7a3ad2; film blob 72111dd2, rough b8de1b3f) by `vt83/vt83.sh`; print `vt83/vt83.out.txt`.

MEASURED before the trial's own fit: the patched tool without the knob gives VT82n's film byte for byte (the guard).
MEASURED: VT83's rough is byte for byte VT82n's (sha256 346744ff3286…). VT83's film: sha256 7d5f79fe5d20…, blob 1babebbe, 8,458,108 B.

Why 1.2 (reckoned before the draw, not drawn): earlier teethLight readings on film's upper row (1.0 -> Lum 194, 0.74 -> 179/181,
0.66 -> 175) give a still's Lum of about gain to the power 0.27..0.29; 0.92 to 0.95..1.00 asks a gain of 1.12..1.33.

The three bars (the lead's B4932 (c), said before the draw), film, laugh, 13.3 degrees (26.3 where said), against VT82n:

| bar | MEASURED | |
|---|---|---|
| (c1) lower over upper median Lum 0.95 to 1.00 | 0.988 (lower 173.7, upper 175.7; VT82n 0.920, lower 161.7) | MET |
| (c2) the dark lines at x 440 and x 479 no deeper than 8 percent under their neighbours | x 440..441: 6.4 and 7.0 percent under the median of the columns within 8 px (VT82n 7.4 and 8.2); x 479..481: 13.6, 13.2 and 7.5 percent under (VT82n 15.5, 15.0 and 8.7). With the line's own columns left out of the neighbours: x 441 7.4 (8.7); x 479 13.9 (15.7) | x 440 MET; x 479 NOT MET (13.6 against 8) |
| (c3) no other part's px changed | In the file (`vt83/colrows…`, `vt83/glbsame…`): 1 accessor differs, mesh 3's COLOR_0; 804 rows differ, all of _PART 2; 0 rows of another part. Parts' stills: 0 px differ at both angles. Lit stills, px differing AT ALL by the trial's part (`vt83/anypx…`): 13.3: lower row 2,698, mixed 417, tongue 133 (greatest step 8), skin 40 (greatest step 6); 26.3: lower row 637, mixed 162, tongue 37 (greatest step 9), skin 13 (greatest step 6). Differing by over 8: 13.3 lower row 2,698 and mixed 283, no other part; 26.3 lower row 637, mixed 116, tongue 1 (step 9) | In the file MET; on the still NOT MET by its letter: 173 px (13.3) and 50 px (26.3) of the tongue's and the skin's paint changed, all within x 400..580, y 667..698 (13.3), the lower row's own box |

Why px of the tongue's and the skin's paint change when no colour of theirs does is UNKNOWN (84 of the 133 tongue px and 3 of
the 40 skin px touch a px of the lower row's paint; the rest do not). Not traced here.

The line at x 479 keeps: the knob is one gain over the whole row, so a line that is in the row's stored colours stays in
proportion (0.845 -> 0.864 by the rule; the still's curve lifts the dark a little more than the light). The row's end at
x 568..569 reads Lum 76 (VT82n 67).

SEEN in the picture (stills/mouth1, `b4932_vince_vt82n_and_vt83_lower_row_light_film_laugh_13deg_3x.png`): the lower row a shade
lighter in the lower panel; the lines between the lower teeth stand in both panels; the red strip under the lower row, the
lips and the upper row are the same in both.

One trial, as ruled; no second. VT83 is carried, not placed, not named.
