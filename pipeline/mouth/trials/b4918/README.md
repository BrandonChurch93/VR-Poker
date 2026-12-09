# VT82's gate on the join's tip (B4918 (3)): NOT MET, 4 rows red on VT82 that the standing pair reads green. Not named.

`vt82gate.sh`, one thing at a time, project `unit` (no browser file), no test file touched. Two commits laid by files in the gate's tree:
- j0 = the join's tip 0c9c5c51d63e (agent/whole-game-upper). Its Vince pair is the head's pair x, unfitted (film blob c7ad6fb5, rough 83483fad): the
  standing pair. `pipeline/mouth/built/bytes.json` there holds no row for Vince.
- j1 = scratch 34d4d3a15d22 (never pushed, B3599) = j0 with VT82's pair in the two head files' place (film blob 8b41c265, sha256 ce3c006e29a8...; rough
  blob 4f9b07b9, sha256 410213fea1b0...), nothing else.

MEASURED (`gate.out`, `gsum.txt`, `rows.j0.txt`, `rows.j1.txt`):

| | j0, the standing pair | j1, VT82 |
|---|---|---|
| tsc | 0 errors | 0 errors |
| table.dealjoin / shop.economy-stress / hands.playthrough | 5 of 5 / 12 of 12 / 6 of 6 | 5 of 5 / 12 of 12 / 6 of 6 |
| tests/faces. (272 rows) | 266 passed, 6 failed | 262 passed, 10 failed |
| tests/head. (44 rows) | 41 passed, 3 failed | 41 passed, 3 failed (the same 3) |
| scene.vince., world.vince., talk.mouth, pipeline.mouth.bytes (47 rows) | 41 passed, 1 failed, 5 pending | the same |

Red on VT82 and green on the standing pair, all in `tests/faces.head.vince.test.ts`, film and rough each:
1. "every shape but the ones the mend names moves every point, showing and hidden, as the pair before moved it (lead's B1855 (4)(a))": `points of the
   head's draw, not under the pair before's: expected 24524 to be greater than or equal to 28273` (rough: 6240 against 7405). The fitted file keeps the
   head's generator string (`fit_head.py`), so the row is asked of it; the fit takes the head's own mouth points out of the head's one draw and puts the
   piece's in (film: parts 1 to 5 hold 5,978 points unfitted, 2,369 fitted), so the draw holds fewer points than the pinned count.
2. "the count has its eyes open: lower teeth pushed 6 mm down through the floor of the mouth are counted": `expected 0 to be greater than 10` (0 points
   through on both tiers; the standing pair counts over 10). Why the counter sees none on the fitted piece: UNKNOWN, no trace made.

The same two rows on both tiers read red on the trial pair of Dec 8 (b4432/vgate.txt, vg1). The 6 faces rows red on both are the toothpick's three rows on
each tier; the 3 head rows are Sal's (b2814 film R archPx, rough level, rough seat); the 1 other is world.vince.sockets (feltStrength 0.419 against 0.161).

Found before the run: the gate's tree held a scratch `src/faces/head.ts` left for the draws; the first start was stopped after 20 s, each commit's own
head.ts is laid (blob c577502a, `j0.lay`, `j1.lay`), and the draws' tree was laid back after (`back.lay`).

## The trace of row 2 (no mend, no draw): why the push of 6 mm counts 0 on VT82

`floorunder.py` -> `floorunder.txt`, read from the files alone at rest, my own reader with one ray straight down (the row's own counter also asks two
tilted rays and poses the rest face). MEASURED. The counter's soft surface is the skin and `mouth_interior`; `gums` is not in it.
- Pair x, unfitted: the head's own floor (`mouth_interior`) lies within 6 mm straight under 112 of 1,263 lower-teeth points on film (least 0.15 mm) and
  46 of 441 on rough; pushed 6 mm down, 112 and 47 points stand with an odd count of soft triangles under them.
- VT82: the piece's `mouth_interior` lies at least 7.92 mm straight under every lower-teeth point on film (median 24.68 mm) and 8.46 mm on rough (median
  24.13); within 6 mm: 0 and 0. What lies within 6 mm under them is the piece's lower gum (`gums`: 165 of 804 points on film, 53 of 154 on rough).
  Pushed 6 mm: 0 and 0 points odd. Pushed 12 mm: 54 and 13. Pushed 20 mm: 280 and 49.
So on VT82 the row's 6 mm push ends in the lower gum, which the counter does not count, above the hollow's floor; the same counter reads points through at
12 mm. Whether the row's 6 mm or the counter's soft parts are to be re-asked of a fitted piece is the row's owner's and the lead's; nothing was changed.

## The readers' five finds on m393 (B4918 (4)), each by the part that draws it: a print, no mend, no draw

On VT82's film laugh at 13.3 degrees (my still of the fit's draw, lit, and the flat part colours beside it). `finds.py` -> `finds.vt82.seat6.txt`;
`cornerbox.py` -> `cornerbox.vt82.seat6.txt`. MEASURED; px are my still's, not the readers' cells'.

| the readers' find | what draws it | whose |
|---|---|---|
| slivers with slits at the left corner | box x 206..240, y 528..572: 11 rows of px hold a dark run of 1 to 6 px between lighter px; all 37 px of those runs carry the SKIN's paint; the box holds skin 1,343 px, hollow 226 | the head's skin |
| the corner shapes | the outline is where the SKIN's paint ends against the hollow's; in the box x 216..297, y 541..621 the px under Lum 40 are the hollow's 2,209 and the skin's 707 | the outline the head's skin, the dark inside it the piece's hollow; which of the two the readers mean UNKNOWN |
| the lower teeth as blocks parted by dark lines, darker than the upper | lower row's median Lum 161.4 against the upper row's 175.7 (0.919); dark lines at x 440..441 (Lum 145), x 479..480 (139) and at the right end x 568..569 (67), every px of them the LOWER ROW's own paint; 3 lines in the row by this rule where 4 blocks want 3 between them and the end's is a fourth, so one line the readers see is not caught at 8 percent | the piece's lower row |
| a red strip under the lower teeth | one bright red piece (R 150 or more, G and B 80 or less) of 454 px, x 419..510, y 692..702, mean (163, 69, 51), under the lower row: 454 of 454 px carry the SKIN's paint | the head's skin (the lower lip's inside) |
| a flat bright red shape inside the lip at lower left | one bright red piece of 856 px, x 216..297, y 541..621, mean (171, 65, 49): 848 px the SKIN's, 6 mixed, 2 the hollow's; two smaller pieces left of the lower row (21 px at x 357..371, 17 px at x 382..394) are the SKIN's also; which piece the readers mean UNKNOWN | the head's skin, whichever is meant |

Bright red px in the mouth's box: 1,534, of them skin 1,479, hollow 16, mixed 39. Pictures: stills/mouth1,
`b4918_vince_vt82_film_laugh_13deg_the_readers_finds_by_part_4x.png` and `b4918_vince_vt82_film_laugh_13deg_left_corner_lit_and_parts_8x.png`.

The still is the one the sheet's row 1 was cut from (sha256 begins 6eae2fb598bfbc60, crop (170, 485, 770, 755)). The same print on the row's other
cell, VT81 (sha256 begins bba48ddfa68ed12d; `finds.vt81.seat6.txt`, `cornerbox.vt81.seat6.txt`): the lower and upper rows' numbers and the three
dark lines the same to the px; bright red 1,541 px (skin 1,481, hollow 20, mixed 40), the piece at the left 859 px (850 the skin's), the strip under
the lower row 454 of 454 the skin's; the slit runs 37 px, all the skin's. On the head's unfitted pair x at this view no px carries the lower row's paint.
NOT MEASURED: the copy; any other view; the rough.
