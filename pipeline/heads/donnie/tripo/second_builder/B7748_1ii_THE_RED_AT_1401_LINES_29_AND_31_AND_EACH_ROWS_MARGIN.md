# B7748 1 (ii): THE RED AT 1.401 AND THE MOUTH-TONE TEST'S LINES 29 AND 31

Reads, named first: tests/scene.donnie.mouth-tone.test.ts in my tree
(0743e0b4e), lines 20 to 50; pipeline/mouth/paint_tone.py; the two head
glbs, public/assets/men/donnie-head.rough.glb and .film.glb; my kept log of
the test's own prints, /dev/shm/s1/b7724/vitest.log. No test run, nothing
started, no line typed. Tool b7748.neck.py, pushed 8572e7c0a before it ran;
its output is b7748_neck.reads.json.

## The two lines as they stand

Line 29:

  const spec = MEN_SKIN_GRADE?.donnie;

Line 31 (one line in the file; folded here at 74):

    const out = execFileSync("python3", ["pipeline/mouth/paint_tone.py", `pu
  blic/assets/men/donnie-head.${tier}.glb`, ...spec.grade.map(String), ...sp
  ec.mouthBox.map(String)], { encoding: "utf8" });

Line 29 reads the row MEN_SKIN_GRADE.donnie; line 30 throws if there is no
row. Line 31 hands that row's grade (three numbers) and mouthBox (six) to
paint_tone.py with the tier's head glb, and nothing else of the light's:
not the reach (lights.ts l.890), not the strength (l.160).

## What is asserted on what line 31 brings back (lines 45 to 48)

  l.45  the chin's points over 8
  l.46  the teeth's points over 20
  l.47  the grade's share on the chin over 0.9
  l.48  each teeth row's picture lum over the chin's, 0.96 or more

## Each row's margin to RED, by sum

On line 29: every row here holds MEN_SKIN_GRADE.donnie, so no row is RED
at line 30. It is not a number; it is there or it is not.

On lines 45 to 47, the same for every row, since no grade moves a point or
the mask: chin points 16 rough, 77 film (over 8); the grade's share 1.0 on
both tiers by my sum, and "grade's share 1" in the test's own kept prints:
0.1 over the 0.9. The teeth's point counts are not in my sum.

On line 48, the margin is the ratio less 0.96. A minus is RED.

  row                    rough    rough    film     film
                         upper    lower    upper    lower
  the page               +0.010   +0.059   +0.039   +0.091
  the reach              +0.010   +0.059   +0.039   +0.091
  X2                     +0.005   +0.054   +0.033   +0.085
  X1 (CLOSED)            -0.015   +0.033   +0.013   +0.063
  the red at 1.401       +0.010   +0.059   +0.040   +0.092

The ratios under them (teeth over chin), same order: the page 0.970,
1.019, 0.999, 1.051; X2 0.965, 1.014, 0.993, 1.045; X1 0.945, 0.993, 0.973,
1.023; the red at 1.401: 0.970, 1.019, 1.000, 1.052. The chin's picture
lum: the page 232.5 on both tiers (the test's own kept prints say 232.5 on
both); X2 233.8; X1 238.7; the red at 1.401: 232.5 rough, 232.3 film.

## What these sums say and do not say

1. The reach's row is the page's row to the last place: lines 29 and 31
do not read l.890. The test cannot tell the reach from the page.

2. The red at 1.401 leaves all four margins where the page's stand (film
+0.001). The chin's drawn red is cut at 1 for any grade's red down to about
1.40, so this test reads no difference between a red of 1.92 and of 1.401.
GREEN there is not a reading that the red is right; it is a reading that
the test does not see it.

3. X2's thinnest margin is +0.005 (rough, upper row), from lums printed
to one place. It stands, thinly.

4. These are my sums of paint_tone.py's own lines, checked against the
test's kept prints for the page only. The test was not run this turn.

Nothing is chosen, named, offered or laid by this paper. No bar MET.
