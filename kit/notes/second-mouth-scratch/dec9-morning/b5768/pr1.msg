SCRATCH TRIAL pr1 (B5800 (b)): Donnie's rough head with the hold pit's px lifted; the ONE rough build

Named to no one, never offered, laid on nothing. One file changed against bcbbbe7c:
public/assets/men/donnie-head.rough.glb, sha256 258d258c, 3,624,572 B (was 695d329a, 3,489,212 B).

Not written by the tree's tool alone: a scratch step (pit_split.py, on
scratch/mouth_builder_second-tools under kit/notes/second-mouth-scratch/dec9-morning/b5768)
stands between fit_mouth.py and teeth_nodes.py. So the rows that hold the landed file's bytes
(tests/pipeline.mouth.bytes, the record rows of tests/scene.men.holds) are not read on this
commit and are expected red on it. Film is untouched (1b847a62).

What the step does: the hollow's wall triangles are cut small (8 by 8, then 8 by 8) where the
19 pit px of the hold's close still lie (259 points added on old triangles, no old point
moved, open cut edges 0, triangles 12,300 to 12,818), and the colour 9824, 5096, 6675 of
65535 and the hollow's own normal are written on the 55 points of the triangles that cover
those px. Against ps1 two things differ: the tier and the cuts.

MEASURED against the bars pushed before the build (3dc899c8, b5768/pr1.words.txt; said
again before the build at 443e8a3b, b5768/pr1.build.txt):
R1 the rough page's hold pit row 0 px in the box (base 18). R2 px differing by more than
Lum 8 on the hold's close still: outside the box 10 (bar 30), in all 31 (bar 60). R3 0 px
farther than 60 px; at the right corner 0 px differ at all. R4 part and depth as base at
9,600 px a window, 0.00000 head-file mm; old points moved 0. R5 rough page 9 failed |
6 passed | 16 skipped (base 10 | 5 | 16), no row that passed on the base fails. R6 the gate
on 5647fb28 with this file laid: tsc 0, 13 failed | 354 passed | 14 expected fail of 381,
0 rows differ from that tree's own gate; mouth-inside 1 | 15, row A 16 columns. R7 fardots
rough 6 failed | 2 passed | 12 skipped as base; the prints differ by triangle numbers alone.
R8 film not built; the chain without the step writes 695d329a.

MEASURED beside the bars, and it speaks against this trial (b5768/pr1.beside.out):
the lifted px draw at Lum 41.3 to 127.2 (median 89.3) beside a wall at 31 to 32, and
5 px just outside the page's box draw under Lum 25 where the base holds none there
(13.3, 18.8, 21.8, 24.2 and 0.6 against 30.4 to 31.6). At the laugh's peak, close: 34 px
differ, 6 px newly under Lum 25 (least 0.9). At 70 degrees: 5 px at the hold (most Lum
158.8), 6 at the peak. The spoken frame: 0.
UNKNOWN: why px beside the lifted ones fall; what a reader sees. No reader has seen it.
No second build (B5800 (b)).

Co-authored-by: Perplexity <noreply@perplexity.ai>
