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
