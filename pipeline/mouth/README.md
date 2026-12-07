# The mouth's inside: how it is fitted, and the lower row's knobs

This folder authors one piece (upper teeth, lower teeth, tongue, gums, hollow) and fits it into a man's
head file on both tiers. This page says how to build, what a fit file is, and what the knobs added for
Donnie's lower row do. Every number here is labelled MEASURED (with the command), STATED (with who said
it) or UNKNOWN. It judges no look.

## Build

    pipeline/mouth/build.sh <man> <commit that holds the head pair to fit to> [folder of the pair]

`build.sh` reads the head pair out of git at the named commit, authors the piece (`make_piece.py`), runs
`fit_mouth.py` for film and rough with `pipeline/mouth/fit/<man>.json`, and, where the fit names
`teethNodes`, lays the two rows of teeth out as draws of their own (`teeth_nodes.py`: `teeth_upper`,
`teeth_lower`). The pair goes to `public/assets/men/`, the fit's own numbers to `pipeline/mouth/built/`.

One tier by hand, to a place outside the tree (a trial lands nothing):

    python3 pipeline/mouth/fit_mouth.py --man donnie --tier rough --in <head.rough.glb> \
        --out /tmp/x.fit.glb --report /tmp/x.json --fit <fit.json> --from <commit of the head pair>
    python3 pipeline/mouth/teeth_nodes.py /tmp/x.fit.glb /tmp/x.glb

## The fit file

`pipeline/mouth/fit/<man>.json` is one flat list of knobs. A knob named inside `"rough": {...}` or
`"film": {...}` holds for that tier alone. A knob the fit does not name is off (or at the default the
tool's own comment gives), and a fit without it builds the same bytes as before the knob was written.
The comment over each `fit.get("...")` in `fit_mouth.py` is the knob's own account; this page repeats
only the lower row's.

Donnie's parts in the piece: 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 hollow. In the head's
own frame -x is his right, which is the picture's left from the seat and from in front.

## The lower row's knobs

| Knob | What it does |
| --- | --- |
| `lowerRowUpAtJawOpenMm` | At jawOpen 1 the lower row and its gum stand this many mm higher than the jaw carries them. |
| `lowerFollowsLip`, `lowerFollowsLipIn {"shape": share}` | Row, tongue and floor go with the lower lip's middle, as one piece. |
| `lowerRowBowsWithLipIn {"shape": share}` | In the named shape the row and its gum alone step with the lip point by point across the mouth: each point by `share` of what the lip's edge does beyond the jaw at that place across. The tongue and the floor stay. |
| `lowerRowBowLessTheEnds` | The step is what the lip does at a point less what it does at the row's two ends (a straight line between them), and only downward: the two ends stay. |
| `lowerRowBowEase p` | With `LessTheEnds`: the step is eased toward the two ends by sin(pi w) to the power p. |
| `lowerRowBowFlatSide {"x": -1, 1 or 0, "share": s}` | On that side of the row's middle a point steps down no less than s times the middle's step. `"x": 0` is both sides: the whole row steps at least s times the middle's step, the same to his left and his right. |
| `tongueStepIn {"shape": [x, y, z]}` | The tongue alone, whole, steps by these mm in the named shape. |
| `makeRoom` (on unless a fit says false) | `flesh.py`: where a shape at its largest weight carries the lips or cheeks into a tooth, the tongue or a gum, the piece gives way: the point (a whole tooth together) steps toward the hollow's middle until it is clear, and the step is added to the piece's own move in that face's leading shape. The skin is never moved. |

## What is measured on these knobs

Rows (unit project; none of them is a browser file):

- `tests/scene.donnie.mouth-inside.test.ts`: tongue no less than 0.20 of the opening; lower row no more
  than 0.58 as tall as the upper; top shade no more than 0.68; no two tooth tops of the lower row a tooth
  apart more than 4 px apart in height; the top of the lower row at his left end within 1.5 mm of the top
  at his right end (read from `teeth_lower` in the file).
- `tests/scene.donnie.mouth-rows.test.ts`: the lower row's centre within 3 px of the upper row's with
  the eye straight on his face, the copy of F3's own view (STATED by the lead, B2595 (2); until then it
  was read from the seat); from the seat, seen no less than 0.52 as wide.
  A second row (STATED by the lead, B2601 (4): a place bar across the mouth): with the eye straight on
  his face, the middle of the lower row's own points, seen or hidden by his lips, within 3 px of the
  upper row's. MEASURED (`npx vitest run --project unit tests/scene.donnie.mouth-rows.test.ts` in a tree
  at 8551f1a85 with the file laid in): on the committed pair -0.3 px rough, -0.2 px film, 4 passed of 4;
  on a copy built from the committed fit with `lowerShiftMm` x 5 (rough 5bd45d2100c3, film 8be485a86c51,
  never landed) +10.3 px rough, +10.4 px film, the row fails on both tiers. The bar of 3 px is carried
  over from the centres' row; it is the lead's to rule.
- `tests/scene.donnie.mouth-rim.test.ts`, `mouth-tone`, `mouth-neck`, `tests/faces.donnie-laugh-mouth.test.ts`.

MEASURED on Dec 7, 2026 (`npx vitest run --project unit` on those six files, trial pairs laid into a
scratch merge of this branch with the join's tip 2e3f4fe7c; the trial pairs stand in /tmp and land
nothing):

- A bow on one side only (`lowerRowBowFlatSide` with x -1, trial b5) leaves the row lopsided: his left
  end 11.4 mm over his right end on film, 10.3 mm on rough, by the row above.
- A bow the same on both sides (share 1.45, `LessTheEnds`, ease 1, `FlatSide` x 0 share 0.85, and
  `makeRoom` false on rough; trial n85 on the head pair of 3304148b): left less right 0.5 mm film, 0.8
  rough; tooth tops' step 4 px film, 3 px rough; lower over upper 0.55 film, 0.44 rough; tongue 0.299
  and 0.333. NOT MET on it: the rows' centres stand -11.5 px (film) and -14.0 px (rough) apart against
  3; the top shade row on both tiers. Its step across the row is near level (-9.4 to -10.3 mm film,
  -10.2 to -11.4 rough): the row drops with the lip almost as one piece.
- `makeRoom` bends rough's row at his right end: with it, jawOpen's step down of the row's top points in
  his right two eighths runs from -19.1 to -15.0 mm; with it off, -19.1 to -18.3. With it on, rough's
  tooth tops' step reads 6 px against 4. With it off, the fit's report holds no `roomMade` pass and counts
  more points through the flesh at the laugh (27 against 21 on the head pair of 3a673d341). UNKNOWN what
  of that is seen in the game; the gate's 270 unit tests showed no new failing row with it off.
- No trial meets every bar together. No bar was moved.

STATED by the lead (B2504 (iii), B2532 (1), B2557 (2)): the bow is a trial; nothing of it lands before
the readers' answers; no bar moves before the readers.

## What the committed fit holds

STATED by the lead (B2580 (2)): on the line's heads (Donnie's pair of 3304148b, brought in by the merge
b74669470 of the join's tip 2e3f4fe7c) the trial n85's fit lands, since it fails the fewest of the rows
there; the rows it fails stay failing by name, and no row is marked or moved.

`pipeline/mouth/fit/donnie.json` now names the bow on both sides (`lowerRowBowsWithLipIn` 1.45,
`lowerRowBowLessTheEnds`, `lowerRowBowEase` 1, `lowerRowBowFlatSide` x 0 share 0.85), `tongueStepIn`,
`normalsUp`, `teethLift`, the upper row's shift of -0.5 mm and, on rough, `makeRoom` false.

MEASURED (`pipeline/mouth/build.sh donnie 3304148b57c0cf70b13e25ef9ce30968404528e8`, then `sha256sum`,
run twice): film c4916407f905..., 7,717,048 B; rough 823fe2e03572..., 3,465,960 B.

MEASURED (`bash /tmp/don/gate_donnie.sh` in a tree at b74669470 with this commit's seven files laid in:
`npx tsc --noEmit`, then `npx vitest run --project unit tests/faces.*.test.ts
tests/talk.mouth-drawn.test.ts tests/scene.donnie.*.test.ts tests/scene.men.*.test.ts`): tsc exit 0;
270 tests, 8 failed. Of the 27 rows of the six files above, 23 pass and 4 fail. NOT MET, by name:

- `scene.donnie.mouth-rows`, "his lower row's centre stands within 3 px of his upper row's", read from
  the seat as the row stood at 37c23a803: -11.5 px on film, -14.0 px on rough. Read at the copy's own
  view after B2595 (2), MEASURED on the same pair (`npx vitest run --project unit` on the six files):
  +0.5 px on film, -1.5 px on rough, and the row passes; 25 of the 27 rows pass, the two of the top
  shade fail.
- MEASURED on a trial pair with the lower row moved 5 mm to one side (`lowerShiftMm` x 5, rough, never
  landed): the centres at the copy's view read -2.5 px and pass, since the two ends of the seen row are
  the lower lip's and not the row's own; from the seat that pair reads -10.0 px and 0.509 as wide.
- `scene.donnie.mouth-inside`, "the paint of the first 4 px rows of his upper teeth under his lip is no
  more than 0.68 of the paint at the row's middle": 0.935 on film, 0.935 on rough.
  The tool holds a knob for it that the committed fit does not use: `teethTopShade` {"from", "to",
  "gain"} (per tier or one for both), the upper row's colours times `gain` toward the gum, in the piece's
  own millimetres (0 at the tips, 12.6 at the roots). MEASURED with the knob in the tool and none in the
  fit (`build.sh`'s tool on the head pair of 3304148b): the pair's bytes are the landed ones. MEASURED on
  a trial pair never landed (film 5.5 to 9.0 gain 0.3, rough 4.0 to 11.0 gain 0.12; the 27 rows at
  3cb4d7f61): the shade reads 0.548 on film and 0.664 on rough and passes; 26 pass and 1 fails, the
  rough upper row's tone at 0.958 of his chin's skin against 0.96 (0.960 without the shade).
- `scene.men.holds`, Donnie's `holds.measured.json` and `lips.measured.json`: both fail on
  "Donnie rough"; the records are the joiner's to write; whether they pass on the join's own tip is
  UNKNOWN (not run here).
- `faces.sal-whole-blink`, film and rough (3.12 mm and 4.00 mm against 0.5): STATED by the lead
  (B2580 (5)) to be named beforehand by the joiner on that tip and Sal's head's.

### The top shade on the pair (B2601 (2))

STATED by the lead (B2601 (2)): the shade may land on this branch's tip before the readers are in, if
every row of these files passes with no bar moved and the shade's row was seen failing first.

The shade's row failed on 37c23a803, 3cb4d7f61 and 4d2d39fb2 (0.935 on film, 0.935 on rough against
0.68). The first trial shade missed the tone's bar on rough: 0.958 of his chin's skin against 0.96.
MEASURED why (python over the rough file's `teeth_upper` draw): the tone's row reads the median of the
38 points of the row's front 6 mm; the shade darkens the upper ones of them and the median steps from
0.8105 to the next point's colour, 0.8058, under each of four shades tried. The one step that brings
both rows inside, with no bar moved: the rough upper row's `teethLift` from 2.5 to 2.7.

`fit/donnie.json` now names `teethTopShade` (film 5.5 to 9.0 gain 0.3; rough 5.0 to 11.0 gain 0.05) and
`teethLift` by tier (film 1: 2.5, 2: 4; rough 1: 2.7, 2: 4).

MEASURED (`pipeline/mouth/build.sh donnie 3304148b57c0cf70b13e25ef9ce30968404528e8`, twice): film
0acab09cc2d1..., 7,717,048 B; rough 0845d67f0edb..., 3,465,960 B. MEASURED on that pair by bytes in a
tree at 3cb4d7f61 (`npx vitest run --project unit` on the six files): 27 passed of 27; shade 0.548 film,
0.638 rough; upper row's tone 1.022 film (1.034 before), 0.970 rough (0.960 before); lower row's tone
1.051 film, 1.019 rough. MEASURED (`bash /tmp/don/gate_donnie.sh` in a tree at 4d2d39fb2 with the pair
laid in): tsc exit 0; 270 tests, 4 failed: the two of `scene.men.holds` on "Donnie rough" and the two
of `faces.sal-whole-blink`, neither this builder's (STATED by the lead, B2595 (6)).

NOT MET: no reader has seen the shade. In the lit stills from the seat the copy of F3's upper row is
not read against it by any row; what the row reads is the paint before any lamp.

The pair landed before, at 4f416593e, was built on the head pair of 3a673d341 (film e70918780ea4...,
7,689,264 B; rough 8ee54a9a74dc..., 3,341,872 B) and is no longer in the tree.
