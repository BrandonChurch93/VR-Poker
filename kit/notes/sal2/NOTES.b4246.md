# Sal's collar wings beside the jaw in depth (B4210 (2), B4246): the bench in Node and what it read

Written Dec 8, 6:16 PM MT. Every number here is MEASURED with the bench named below unless it says otherwise.
Nothing of this is in src; no form lands without a sheet by lot and the lead's word.

## The tools (kit/notes/sal2/scratch)

- `b4246.zz.wingbench.test.ts.txt`: the bench. Copy it to `tests/zz.wingbench.test.ts` (never committed there) and run
  `FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men FORMS='[...]' TIERS=rough,film EYES=... PIC=close npx vitest run tests/zz.wingbench.test.ts --project unit`
  (about 8 s for a few forms on both tiers). It builds Sal alone in Node at tick 0 (night.later, seed 1987, line D2.10),
  takes the cloth's attributes as a state, applies a form to the state, poses the wings' points and draws a depth
  picture from each of 13 eyes; it prints the count (wing px over face px at or over head-file height 0.436), the
  readers' upright run, the wings' breadth W, and how many wing px lie under the rest and under the head.
  `GEOM=<form name>` writes the whole cloth state to `geom.<form>.<tier>.json`; `SECT=1` the head's sections by height;
  `EDGE=close` the jaw's edge against the rest by image row; `NAMES=1` the drawn meshes.
- `b4246.run.sh`, `b4246.kind.py` (a `.kind` map to a picture), `b4246.w3.json` (the form first found).
- `tests/scene.sal.collar-wing-eyes.test.ts` (on agent/sal2-collar-wing-eyes-row) is the same reading with no form:
  the row. Its numbers on the tree as it stands are the bench's "A" numbers to the last digit.

## Bench against the browser (first trial's form)

run: rough close 0.410 / 0.284 both; seat 0.412 / 0.298 both; film close 0.435 / 0.317 against 0.432 / 0.317.
count: bench 0.130 / 0.137 rough, 0.161 / 0.167 film against the browser's 0.122 / 0.129, 0.150 / 0.157 (about 7% higher).

## What was read

- As it stands (A): count 0.0006 to 0.0011 rough, 0.0024 to 0.0033 film; run 0.122 to 0.157 rough, 0.170 to 0.202 film
  (bars 0.30 W left, 0.24 W right): red on the run from all 13 eyes.
- First trial (raise dx 0.031, dy 0.071, y 0.9395 to 1.04, |x| 0.05 to 0.115): run 0.38 to 0.45 / 0.28 to 0.46;
  count 0.12 to 0.17: red on the count from all 13 eyes.
- Forms that only move the raised cloth sideways off the face (by rows, clamped, from all eyes): count about 0.001,
  but a gap of the rest shows between jaw and collar and the run falls to 0.14. Set aside.
- From the close eye the jaw's edge stands 1.57 to 1.60 m off (rows 388 to 500); the rest just outside it is behind
  it on rows 388 to 430, level with it on rows 436 to 470, 4 to 5 cm before it on rows 476 to 500.
- The form in depth: the first trial's raise; then each raised point is set to the jaw edge's distance from the close
  eye on its image row plus `deep`, fading in by file height `ya` to `yb`; then a point with the rest nearer than it
  from any of the eyes comes forward to 4 mm before the rest. The jaw's own outline hides the wing; nothing is cut.
  Normals of the wings are made again from the moved cloth.

  | form | split | triangles | count, worst of 13 eyes | run close | run seat | least run of 13 |
  | --- | --- | --- | --- | --- | --- | --- |
  | rough p4 (edge 8 mm x2 over y 0.985, deep 8 mm) | +983 points | 4,228 (was 2,646) | 0.0101 (x0.15_y1.1) | 0.418 / 0.280 | 0.419 / 0.287 | 0.398 / 0.270 |
  | rough n12 (no split, deep 12 mm) | none | 2,646 | 0.0203 (x0.15_y1.1) | 0.414 / 0.291 | 0.419 / 0.295 | 0.394 / 0.291 |
  | rough w3 (edge 4 mm x3 everywhere, deep 4 mm) | +4,399 | 10,324 | 0.0098 | 0.422 / 0.280 | 0.419 / 0.287 | |
  | film n12 (no split, deep 12 mm) | none | 11,688 | 0.0175 (x0_y1.1) | 0.435 / 0.309 | 0.423 / 0.315 | 0.410 / 0.295 |
  | film p4 | +8,724 | 28,642 | 0.0192 | 0.437 / 0.489 | 0.423 / 0.315 | 0.407 / 0.294 |
  | film w3 | +37,867 | 85,758 | 0.0181 | 0.433 / 0.485 | 0.423 / 0.315 | |

  The right run jumps between about 0.30 and 0.48 where one more column of the top edge comes within 0.03 W of the
  head; it is a property of the run's reading, not of the form.
- UNKNOWN: the look (no light and no paint in a depth picture); ticks other than 0 (the head moves through a wing
  that stands still: tick 124 and the laughs); the browser's own count.
