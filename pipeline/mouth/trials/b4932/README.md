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
