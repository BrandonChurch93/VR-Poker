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

## The upper row reaches across the opening (B2790 (1), B2823 (1) and (2), B2847 (1), lead, Dec 7, 2026)

Rows first: `tests/scene.donnie.mouth-reach.test.ts` at b51c3ceb0, 8 rows, of which 5 fail on e4b339b1f
(reach 0.726, 0.684, 0.671, 0.665 against the bar 0.74 to 0.80; 140 px of skin with the old inside's
colour at rough's right corner).

Three knobs in `fit_mouth.py`, each named by Donnie's fit alone, each leaving a fit that does not name
it byte for byte as it was (`tests/pipeline.mouth.bytes.test.ts`):

- `upperRow` {x, y, z, upMm}: the upper row and its gum scaled about the front teeth's biting edge.
- `upperRowWideIn` {shape: k}, by tier if named so: in the named shape the row stands k times as far
  from the middle line on the shape's own side.
- `tongueEdge` {from, pow, gain}: the tongue's colours fall to the hollow's floor toward its sides.

`fit/donnie.json` now names: `hollowFloor` by tier (film 0.062, 0.018, 0.025; rough 0.0275, 0.0035,
0.0074), `tongueWide` 1.5, `tongueShade`, `tongueTint` by tier, `tongueEdge`, `upperRow` y 1.4,
`upperRowWideIn` 1.19 at both sides. This is the kind carried as uw5 (B2810, B2823 (2), B2847 (1)).
No reader has seen it: on s53 and s54 the readers saw its neighbours tx5 (the row not widened) and
uw1 (1.35), and s55 with uw5 did not go to them.

The fit stands on the head pair of 3304148b57c0cf70b13e25ef9ce30968404528e8 (film in 657a61c8cad6...,
rough in 90406a6d2282...), the same bytes this branch holds at dbbcddf7d. It does not stand on the
head builder's newer files.

MEASURED (`pipeline/mouth/build.sh donnie 3304148b57c0cf70b13e25ef9ce30968404528e8`): film
7b568c6ac155..., 7,731,296 B; rough c884412afb39..., 3,469,412 B.

MEASURED on that pair by bytes in a tree at e4b339b1f with the rows' file of b51c3ceb0 laid in
(`npx vitest run --project unit tests/scene.donnie.mouth-reach.test.ts`): 5 passed, 3 failed, the three
on rough. By parts: film seat reach 0.796 (dark 0.108 at the picture's left, 0.096 right), film face
0.792 (0.098, 0.110). Steps 14 to 220 of F1.33: the row 132 to 134 px on rough, 131 to 133 on film,
largest change 2 px on both, 0 of 206 pairs at 3 px or more.

NOT MET (B2847), run as expected failures with the px they read (`it.fails`, by the lead's word of
2:35 PM MT; no bar moved):

- rough from the seat: reach 0.822, dark at the picture's right 0.049 (8 px of 163).
- rough from the face: reach 0.813, dark at the picture's right 0.070 (12 px of 171).
- rough's right corner: 139 px in the cell whose skin holds a point of the old inside's near black;
  on the page's still from the seat 104 px at 0,0,0 (x 250 to 264, y 54 to 76 of the box
  617,475,937,693). Traced: 5 skin points (2867, 2868, 2869, 6362, 6396) that the cut of the old
  inside leaves with colours 0.011 to 0.024.

MEASURED the readers' way on the page's stills (scratch `reach_rd.py`: px over lum 105 in the tooth
band, the opening read off the still by its dark columns): rough seat 0.78 (dark 0.12, 0.10), rough
front 0.79 (0.11, 0.10), film seat 0.79 (0.11, 0.10), film front 0.79 (0.10, 0.11). On rough that
count takes the black wedge for opening, which is why it stands inside the bar where the count by
parts does not. MEASURED on the page's take of F1.33 with painted heads (scratch `take_stills.mjs`,
`take_row.py`): rough steps 14 to 220, row 122 to 130 px, largest change 2 px, 0 of 206; film steps 64
to 103, row 122 to 129 px, largest change 2 px, 0 of 39.

NOT MET and red with no mark (found by the gate on this kind at 2:44 PM MT, after the lead's word;
`bash gate_donnie.sh`: tsc, `tests/faces.*`, `tests/talk.mouth-drawn`, `tests/scene.donnie.*`,
`tests/scene.men.*`, unit project). Three older rows of this piece that passed on the kind before
(tt3, gate of 82f) fail on this one:

- `scene.donnie.mouth-inside`, film: the top 4 px rows of his upper teeth are painted 0.866 of the
  row's middle (bar 0.68 at most).
- `scene.donnie.mouth-inside`, rough: the same, 0.779.
- `scene.donnie.mouth-rows`, rough: his lower row is seen 0.515 as wide as his upper row (bar 0.52 at
  least).

They carry no expected-failure mark: the lead's word of 2:35 PM MT was given for the three rows above.

NOT MET besides, by name: the dark band between the upper lip and the teeth (median 6 px rough, 4
film; the copy 0); four dark slits between rough's end teeth; the end teeth as tall as the middle ones
(the copy's end eighth 0.51 and 0.64 of its middle's height); the tongue (B2790 (2)(c)).

## The rows that were red on 2fd851bbc (B2847 (3), B2872 (1) and (4), lead, Dec 7, 2026)

Rows first: all of these fail on 2fd851bbc. Three in `tests/scene.donnie.mouth-reach.test.ts` ran there
as expected failures by the lead's word; three older ones were red with no mark.

Traced one knob at a time (the kind of 2fd851bbc with one knob taken out, the two older files' rows):

| taken out | top 4 px rows, film | top 4 px rows, rough | lower row over upper, rough |
| --- | --- | --- | --- |
| nothing | 0.866 | 0.779 | 0.515 (69 of 134 columns) |
| `upperRow` | 0.555 | 0.636 | 0.515 |
| `upperRowWideIn` | 0.867 | 0.779 | 0.605 (69 of 114) |
| `tongueEdge` | 0.866 | 0.779 | 0.515 |

So the top rows answer to `upperRow` and the lower row's share to `upperRowWideIn`.

- Top rows, film: `teethTopShade`'s heights are the piece's own, read before `upperRow`'s scale, so with the
  row 1.4 times as tall the lip's edge stood below the shade. The fit divides the two heights by 1.4
  (5.5 and 9.0 become 3.93 and 6.43): 0.515 (bar 0.68 at most; the copy 0.54).
- Top rows, rough: the shade does not reach them at any value (four trials of `from` and `to` down to 1.0
  and 6.0: 0.783 to 0.786). Rough's upper row has points at 0 to 3 mm above the biting edge (90), at 5 to
  6 mm (10) and from 9 mm up (54); the lip's edge shows the straight fall between the last pale points and
  the roots, and the roots stood 1.4 times as far off. New knob `upperRow.rootsByTier` {tier: {fromMm, k}}:
  on that tier the heights over `fromMm` grow k times instead of `y` times. Rough, 3.0 and 0.8: 0.605
  (k 1.0: 0.684, still red). A fit that does not name it, or a tier it does not name, is byte for byte
  as it was.
- Lower row over upper, rough, and rough's right side: `upperRowWideIn` by tier, rough 1.06 at his left
  and 1.15 at his right (film 1.19 at both). Trials on rough: 1.07 and 1.19 met the reach rows and set
  the upper row's middle 3.3 px from the lower row's (bar 3); 1.09 and 1.19 left 0.080 dark at the
  picture's right from the seat (bar 0.09); 1.07 and 1.15 left 0.086. With 1.06 and 1.15: reach 0.767 from
  the seat (dark 0.135 at the picture's left, 0.098 right), 0.754 from the face (0.135, 0.111); lower over
  upper 0.552; the rows' middles 2.4 px apart; steps 14 to 220 of F1.33 124 to 125 px, largest change 1.
  The copy of F3's laughing mouth, read again on a /tmp copy: lower row over upper 0.71 (83 of 117 px,
  teeth by green >= 0.74 red, red 95 to 250, blue >= 0.45 red) and 0.73 (72 of 99 px by a stricter rule);
  the bar 0.52 stands.
- The black corner on rough: new knob `oldInsideColourOff` {under}: skin points left by the cut of the
  head's old inside with every channel of COLOR_0 under `under` are set to 1. Donnie's fit names 0.05:
  5 points (2867, 2868, 2869, 6362, 6396); 139 px in the cell become 0. Film has no such point and its
  bytes do not answer to the knob.

MEASURED (`pipeline/mouth/build.sh donnie 3304148b57c0cf70b13e25ef9ce30968404528e8`): film
db9ba1f1825a..., 7,731,296 B; rough df17e536cded..., 3,469,396 B. With the tool as it stands here and the
fit of 2fd851bbc the build gives 2fd851bbc's two files again (7b568c6ac155..., c884412afb39...).

The head pair is still that of 3304148b. The head's builder names a newer pair (rough b4aebe5a, sha256
22389dbb; film to come); the fit and the open-mouth reads on it are owed (B2872 (3)).

NOT MET, by name: no upper teeth are seen at the widest speech shape on either tier (the lead's look at
s56, 3:00 PM MT); the dark band between the upper lip and the teeth; the slits between rough's end teeth;
the end teeth as tall as the middle ones; the tongue. No reader has seen this kind.

## Dec 8, 2026: the fit on Donnie's second's film ecafd11e (the lead's B4128)

The fit as it stood at 9fb3d6fd1 (no value of `fit/donnie.json` changed, no line of the tool) is built on the head
pair of agent/head-donnie-second 47ee8bddd2060d87542e61af85031f98cf38040c (film in ecafd11e3a5d..., 9,909,776 B, his
carry w7F; rough in 0ede6f9a0444..., 3,550,244 B).

MEASURED (`pipeline/mouth/build.sh donnie 47ee8bddd2060d87542e61af85031f98cf38040c`, then `sha256sum`, Dec 8,
3:15 to 3:16 PM MT): film cfd90922a0a3..., 7,732,912 B; rough e1c79833fd57..., 3,489,212 B. `built/bytes.json`
names them, with `from` and `readAt` at 47ee8bddd, which is not in this branch's own history.

STATED by Donnie's second (his mail of 2:51 PM MT): the join's fit on the same film gives 2da45963, 7,733,064 B. That
is the join's fit, not this one: this one carries edgeBack at film's right corner (m4) and rough's wallsIn.

Every number in this file above this paragraph was read on the pair of 3304148b and is not read again here.

## Dec 8, 2026: a CANDIDATE, not read by a reader: film's upper row 2.25 mm lower and film's lower row rising 11 mm at jawOpen (the lead's B4219 (1), (3), B4248)

Why. On the film head of 47ee8bddd the upper lip's lower edge lies 4 px lower over the upper row at the laugh's
peak (STATED by Donnie's second head, 4:37 PM MT: meant, his step w7). And on the joined line the look's pitch
takes Donnie's 0.8 of src/faces/live.ts (line 621 with line 431; STATED by the faces' owner, 4:55 PM MT: meant):
his head stands 2.2 degrees lower at a look on You and the seat sees one px more of the lower row, one px less of
the upper (MEASURED, /tmp/s75/pose.sh: the rows stand at the same mm in his head's own axes on both trees).

What changes, film alone: `upperShiftMmByTier` {"film": [0, -2.25, 0]} and `lowerRowUpAtJawOpenMmByTier`
{"film": 11.0} (12.0 stays for rough). Built on 47ee8bddd (film in ecafd11e, rough in 0ede6f9a): film 5a0f4a69,
7,732,964 B; rough e1c79833, the bytes 265a96688 holds.

MEASURED on the scratch merge a88a13b1 (08faf816b with the line's c003eb87, never pushed), this film laid
(bash /tmp/s75/rows2.sh l1, 5:18 PM MT): tests/scene.donnie.mouth-inside and tests/scene.donnie.mouth-rows, 1
failed | 23 passed of 24, the one rough's lit-columns row that stands red by name. Film, the 640 x 480 cell: the
lower row 11 px over the upper row's 20, 0.55 (bar 0.58; 265a96688's pair 12 over 15, 0.80); the paint of the
first 4 px rows of the upper teeth 0.502 (bar 0.68; 265a's 0.694); the upper row's tallest column over the
opening's, close 21 of 63, 0.333, from the seat 7 of 21, 0.333 (bar 0.27 to 0.35). Rough beside: 9 over 19, 0.47.
Beside it, not taken: 10.5 mm reads 10 over 20, 0.50; -2.5 mm of the upper row alone turns the two B2899 rows red
(0.355 and 0.381).

NOT MET and UNKNOWN: no reader has seen this film; no far frame and no page row is read on it. It is not the
page's pair to lay before two readers and the lead's word (B3314).

## Dec 8, 2026: a knob in the tool, `teethEndsShade`: the upper row's colours darken toward its ends by the row's width (the lead's B4301 (2), B4335 (2))

`teethEndsShade` {tier: {"left": [[x, gain], ...], "right": [[x, gain], ...]}} in a man's fit. x is the piece's own
millimetres from its middle line (the rough row's last points stand near 27); "left" is where the piece's x is
under 0 (the picture's left). Each list is stops with x rising: the colours of the upper row's points are
multiplied by the gain read evenly from stop to stop, the first stop's gain inward of it and the last stop's
beyond it. Upper row only; a side not named is left alone. The built record prints, per side, the stops, the
points shaded of the points at that side and the least gain.

Why a knob by width where `teethBackShade` already darkens by depth: the gaps between two teeth lie deeper than
the teeth's fronts beside them, so a shade by depth darkens the gaps first, and the page's corners row, which
finds the row as lit by a flood of px over Lum 100 from the row's middle, then stops at the gap before the last
tooth (the trials r2, r3, r6, r7, r8 of `teethBackShade` on rough: the end bands' row passes and the corners'
row turns red, 0.115 and 0.008 against 0.097 and 0.168).

A fit without the knob, or a tier it does not name, comes out byte for byte as before. MEASURED (bash
/tmp/pit/b2.sh r0 rough with this tool and the fit of 762f91195, 6:32 PM MT Dec 8): rough e1c79833, the bytes
762f91195 holds. Sal's fit names another tool (fit_mouth_first.py) and is not read by this one.

## Dec 8, 2026: a CANDIDATE, not read by a reader: rough's upper row shaded toward its ends by `teethEndsShade` (the lead's B4301 (2), B4335 (2))

Why. On the page's rough rows the candidate of 762f91195 stood lighter at the upper row's end bands than the
joined line's pair (0.883 and 0.826 of the middle third against bars 0.84 and 0.72; the line's pair 0.685 and
0.679), and B4301 (2) holds the naming until that row passes with the corners' row kept.

What changes, rough alone: `teethEndsShade` {"rough": {"left": [[16, 1], [19, 0.85], [27, 0.6]], "right":
[[14, 1], [18, 0.7], [24, 0.7], [26.5, 0.3]]}}. The record: 37 of 77 upper points shaded at the left, least gain
0.6; 45 of 77 at the right, least gain 0.3. No point moves; no other value changes. Built on 47ee8bddd: rough
695d329a, 3,489,212 B; film 5a0f4a69, the bytes 762f91195 holds.

MEASURED on the scratch merge 49c11525 (762f91195 with the line's ee6cb9797, never pushed), each trial head
handed to the page's rough rows by DONNIE_MOUTHPAGE_ROUGH (bash /tmp/s75/q118.sh and q119.sh, 6:33 to 6:38 PM
MT; the left stops the same in all):

| trial | right stops | end bands (bars 0.84, 0.72) | corners (0.097, 0.168 within 0.04), row (0.735) | slits | the page |
|---|---|---|---|---|---|
| 762f91195 | none | 0.883, 0.826 red | 0.093, 0.154, 0.753 | 8 | 10 red of 13 |
| w2 | 18: 0.74, 24: 0.74, 26.5: 0.3 | 0.801, 0.724 red | 0.093, 0.160, 0.747 | 9 | 10 red |
| w3 | 18: 0.78, 24: 0.78, 25.5: 0.15 | passes | red: 0.119, 0.007, 0.874 | | 10 red |
| w4, this commit | 18: 0.70, 24: 0.70, 26.5: 0.3 | 0.801, 0.712 | 0.093, 0.160, 0.747 | 10 | 9 red |
| w5 | 18: 0.66, 24: 0.66, 26.5: 0.3 | 0.801, 0.700 | 0.093, 0.160, 0.747 | 11 | 9 red |

On w4 beside 762f91195: the dark over the tooth tops 137 px against 131 and the slits 10 columns against 8
(both red on both, farther off on w4); the row's light 186.9 against 193.8 (bar 140 to 155, red on both); the
end tenths 0.821 and 0.771 against 0.882 and 0.86 (red on both); the fall into the corners 0.539 and 0.432
(bars 0.78 and 0.75, passes on both).

NOT MET and UNKNOWN: no reader has seen this rough; the gate, the three and the far frames are not read on this
commit. The end bands pass at the right by 0.008. It is not the page's pair to lay before the lead's word.
