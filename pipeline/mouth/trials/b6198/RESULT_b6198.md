# RESULT, B6198: the two edges of the red lip-rim row on Sal's film head (Dec 11)

By file alone; no build, no lay, no draw of the room; nothing written to root but these commits.
Prints: `rim_edges.out` (one run), `pic_edges.1.out`, `pic_edges.2.out`, `pic_edges.out` (three runs of a diagram by sum, one change each).

## Expectations of WORDS_b6198.md
- WRONG: "one row riding the jaw fully and one eased toward the lip's skin". MEASURED: all four rows ride the jaw whole (steps 24.069, 24.421, 24.273, 24.514 mm); the steps differ in direction, over edges 11.27 and 10.79 mm long at rest.
- HELD: his count; the excesses 0.195 and 0.178 mm.
- WRONG (the diagram's first run): its label said the face's front is at the bottom; by the sum it is at the top. Mended in the second run. The second run's left label lay over a gums dot; moved in the third.

## MEASURED (rim_edges.out)
- 0743e0b4e (tip of agent/whole-game-upper), public/assets/men/sal-head.film.glb: git blob b0697561, sha256 a461f884fc73ff3e, 5,451,236 B; 26,221 rows, 49,288 triangles; rows 23855..26220 are the mouth's piece (parts 1..5); the file's own record: by pipeline/mouth/fit_mouth.py, triangles 4231, points 2366.
- The test's rule (a) (tests/scene.sal.lip-rim.test.ts, blob 05686a62) reads rows of EVERY part in its box; rules (b) and (c) read part 0 alone.
- In the box: 585 rows (skin 128, lower teeth 411, tongue 13, gums 18, hollow 15); 1,466 edges; longest 3.195 mm; over 3.0 mm: 2.
- skin to skin: 271 edges, longest 2.762 mm, 0 over. gums to gums: 28 edges, longest 3.195, 2 over.
- The two: 25699 to 25706 at 3.195 mm; 25687 to 25694 at 3.178 mm. All four rows are part 4 (gums), piece rows 1844, 1851, 1832, 1839. Third longest gums edge: 25711 to 25718 at 2.756 mm.
- The rough of the same tip (blob f7e0655d): longest 2.750 mm, 0 over.
- So: his count holds, and the two edges are in the mouth's piece (mine).

## MEASURED (pic_edges.out)
- The two edges at rest: 11.27 and 10.79 mm. The box's 28 gums edges at rest: least 2.78, middle 7.54, greatest 11.54 mm; 14 over 10 mm.

## On record (trials/README.md, B3411 (2), Dec 8; MEASURED then, on another head pair, 5b5c4448c's)
- The same thing was read then by `pieceedge.py`: no option 3.29 mm RED (2 edges); `--lowerGumMid 1` 3.04 RED (1 edge); `--lowerGumMid 2` 2.83 GREEN, the piece 4,231 to 4,339 triangles, 0 points through the flesh over 16 faces; rough's piece the same file with and without.
- The option is in make_piece.py on agent/mouth-inside-trials (blob 16041610) and NOT in the joined line's (blob 01a0c0df); Sal's recipe on the joined tip has `pieceOptions: []`; the landed file's record says 4231 triangles: the option was never laid on the joined line.

## BY SUM (nothing changed; rim_edges.out)
- Easing ONE row's stored jawOpen step toward its partner's: 25694 by 0.428 mm gives 2.750 mm on its edge (its other neighbours' longest 4.264 to 3.928); 25706 by 0.445 mm gives 2.750 (3.981 to 3.628). 0 over 3.0 mm after; third edge stays 2.756.

## NOT MET
- The lip-rim row (a) on Sal's film head: 3.195 against 3.0 mm, 2 edges. No mend made, no build; no bar moved.

## UNKNOWN
- Whether either mend shows from the seat (no lay, no draw). Whether the joined line's build.sh (blob f77fa2ca) builds a recipe's pieceOptions (not read). What `--lowerGumMid 2` reads on the present head pair (7396dda5).

## Picture
stills/mouth1/b6198_edges_diagram_at_rest_by_sum.png: 1136x484, 10 px a mm, drawn at size, no filter; a diagram by sum, nothing posed.
