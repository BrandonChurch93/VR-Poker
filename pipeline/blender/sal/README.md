# Sal from the neck down

Sal's body, clothes, skeleton and first actions, built by Blender scripts from text and numbers, exported as glTF.
Nothing is sculpted by hand and nothing is downloaded. The built files are not committed: the recipe is.

Owner of this folder: the body builder. One file here is NOT the body's: `sal.json` is the head builder's
(decision B16). The body reads it and never writes it.

## One command

B2344 (2), Dec 7: this recipe no longer makes the game's body. The two files in `public/assets/men` are the committed files mended in place (`scripts/mend-sal-shirt-facing.mts`, then `scripts/add-sal-collar-yield.mts`, then `npm run sal:roughcloth`); nobody runs `make_body.sh` to make a game file.

```
bash pipeline/blender/install.sh            # Blender with no window, once
bash pipeline/blender/look/fetch_templates.sh   # the head's starting file, once on a fresh clone (step 0 runs it when missing)
bash pipeline/blender/sal/make_body.sh      # everything: both levels, stills, action strips, sheets (about 5 min 40 s)
bash pipeline/blender/sal/make_body.sh quick   # the two files and the checks only, no pictures (about 1 min 10 s)
npm run sal:body                            # the same as the second line
```

It writes `out/work/sal/` (git-ignored):

| File | What |
| --- | --- |
| `sal-body.film.glb`, `sal-body.rough.glb` | the body at the two levels, with the skeleton and every action |
| `record.seated.film.json`, `record.seated.rough.json`, `record.standing.film.json` | every MEASURED number of a build |
| `outline.json`, `eyes_v1.json`, `frame_v1.json` | the outline against P1, the head's place in the view room.v1, sizes in the frame beside V1 |
| `shares.json`, `shares.txt` | his proportions as shares, the copy of P1 against the standing front still |
| `stills/`, `sheets/` | pictures for the reviewers |
| `same.json` | the sha256 of the film file built twice from the same input |

## The files here

| File | What |
| --- | --- |
| `body.json` | every number of the body and the clothes, each with where it was read |
| `build_body.py` | builds the meshes, the skeleton and the skin weights; draws the stills; exports |
| `actions.json` | every pose and every performance, as text |
| `actions.py` | poses the puppet from `actions.json`, runs the checks, writes the actions into the glb as step keys |
| `outline.py` | the silhouette of the build against a copy of P1, at each twentieth of the height |
| `shares.py` | his proportions as shares, like for like: head, shoulders and hand on the copy of P1 and on the build |
| `eyes_v1.py` | where his head lands in the view room.v1 for two seat numbers, beside V1 |
| `frame_v1.py` | how big he and the table stand in V1 and in the build from V1's camera (shares of the frame) |
| `make_sheets.py` | the sheets (copies of P1 and V1 beside the build; the strips of each action) |
| `make_body.sh` | the one command |
| `results.py` | writes `RESULTS.md` from the records of the last build (no number is typed by hand) |
| `answer_strips.py` | one strip from the player's eye and one from his right side for each different move among the rows `sal.answer*` (or for the rows named), with `KEY.md` (number, row ids, the row's words) and `CHECKS.md` (the checks, a worse number first) |
| `RESULTS.md`, `HANDOVER.md` | what was measured; what is next |

## Names (for the helper who puts the look's materials on by name)

One material slot per mesh. `body.json` holds each colour as screen values (0 to 1). `build_body.py` (`to_linear`) turns
them to linear light before they are written, because glTF reads `baseColorFactor` as linear light (the lead, B209).
`tests/blender.sal.test.ts` holds the 8 colours of the built file against `body.json` to 0.002. THE SKIN HAS ONE NUMBER
(the lead, B236, Dec 2, 2026): `sal_clay_skin` is read from `config/look.json`, `materials.clay.colourA`, at build time
(`build_body.py`, `look_colour`), `body.json` keeps no number for it, and the test holds the built file against that
key. It changes the preview only: MEASURED, 114 of the 129 older moves kept their `moveSha` and the other 15 were
changed on purpose in the same build. The stand-ins of the
stills (table, seat, card, marks) are in no built file and keep their numbers. The pinstripe itself is the look's.

| Mesh | Material slot | What it is |
| --- | --- | --- |
| `sal_body` | `sal_clay_skin` | clay skin: his hands, wrists and the neck inside the collar |
| `sal_shirt` | `sal_cloth_shirt` | cream cotton shirt: front, collar band, two collar leaves, two cuffs |
| `sal_tie` | `sal_cloth_tie` | wine-red tie: knot and blade |
| `sal_waistcoat` | `sal_cloth_pinstripe` | purple-grey pinstripe wool |
| `sal_jacket` | `sal_cloth_pinstripe` | purple-grey pinstripe wool: shell, sleeves, lapels, collar, flaps, pocket welt, seams |
| `sal_trousers` | `sal_cloth_pinstripe` | purple-grey pinstripe wool: seat and two legs with hems |
| `sal_buttons` | `sal_button` | dark horn buttons: 6 on the waistcoat, 2 on the jacket front, 3 on each sleeve |
| `sal_pocket_square` | `sal_cloth_square` | white cotton pocket square |
| `sal_shoes` | `sal_leather_shoe` | black leather shoes with their soles, and the socks |
| `sal_ring` | `sal_metal_ring` | gold ring on his right ring finger |

There is clay only where clay shows. Under the clothes there is no body, so nothing can poke through from below.
The pinstripe is not modelled: it belongs to the material `sal_cloth_pinstripe`.

## Nodes the browser uses

| Node | Hangs from | For |
| --- | --- | --- |
| `sal_head_mount` | bone `head` | the head's file hangs here: at the head file's own origin (midway between the eyes), with the head file's axes: +x his left, +y up, +z the way he faces. Read back from the glb at every build (`RESULTS.md` section 5) |
| `sal_hold_L`, `sal_hold_R` | bones `hand_L`, `hand_R` | where a held thing sits: 0.07 m along the fingers, 0.03 m out of the palm from the wrist |

The cards, the chips, the glass and the deck are the table's things: the browser hangs them from a hold node while
he holds them. The cigar is the head's child; for "takes the cigar out" the browser hangs it from `sal_hold_R`, and
the cigar keeps the place and the turn it has at that frame (the hold node is the middle of the grip, not the cigar's
mouth end; the distance is in `RESULTS.md` section 5).

A place on his head (`@cigar`, `@cigarEnd`, `@mouth` in `actions.json`) rides the head: a hand sent there goes to where
the head is in that pose's lean. The cigar's place is read from the head's file at build time, never from a number.

The dealt cards (Decision B97): the record `record.seated.film.json` gives, for each deal performance, the list
`actions.performances[].cardLeaves`: card (from 0), step on the grid, seconds, node `sal_hold_R`, the seat by the
engine's name, and `dealsToSeats`. No place is written there; the place is the node's at that step.

## Bones (51)

`root`, `hips`, `spine_1`, `spine_2`, `chest`, `neck`, `head`; on each side (`_L` is his own left, `_R` his right):
`shoulder`, `upper_arm`, `forearm`, `hand`, `thumb_1..3`, `index_1..3`, `middle_1..3`, `ring_1..3`, `little_1..3`,
`thigh`, `shin`, `foot`.

No action has a key on `neck` or `head`: where he looks is aimed live by the engine.

## Frames

In Blender: X is his own left, he faces -Y, Z is up, metres, the origin is on the floor under the middle of his hips.
In the glb: +Y up, he faces +Z. From the room's frame to his: X = room x, y = -(room z + 0.859), z = room y.

## Actions

Names in the file: `<id>.<n>`, for example `sal.action.push-a-bet.1`. Every channel is a rotation with STEP keys
on a grid of 1 / `clock.puppetStepHz` seconds. A beat is: a quick change, one step a little past the pose, the pose,
held. `RESULTS.md` has the full list with what is built and what is not.

Rules of the solver (`actions.json` `rules`): the rail holds his belly (the two lower joints of the spine turn at most
`railHoldsBellyDeg`); a reach uses the shoulder (`fwd`), a turn of the trunk (`twist`) and the lean, and no place of the
table moves for his arm; the sleeves stay out of the trunk (`sleeveOutOfTrunk`: the elbow swings round the line from
shoulder to wrist; if that is not enough the wrist moves and the record says by how much).

## Numbers that are copied, not read from the config

| Number | Where it comes from | Why copied |
| --- | --- | --- |
| Vince standing 1.8 m | `src/scenes/sal/puppet/picture.ts` `NOT_IN_CONFIG.vinceStandingM` | no config key |
| seat height 0.45 m | `src/scenes/table/layout.ts` `SEAT_HEIGHT_M` | no config key |
| his seat's place, the table's places | `src/scenes/table/layout.ts` `SEATS`, `PLACES` | Blender cannot read TypeScript |
| tilt of the view room.v1, 10.1 degrees down | `src/scenes/room/fit.ts` `FITTED.V1.pitch` | no config key |

Read at build time from `config/showcase.json`: `seat.heightsRelativeToVince.Sal`, `seat.tableHeightM`,
`seat.tableDiameterM`, `seat.eyeHeightM`, `formats.seatFovDegrees`, `formats.seatStill`, `clock.puppetStepHz`,
`acting.frequentActions`, `acting.actionVariantsMin`, `budgets.rough`. The neck's numbers are measured on the head's
file at build time (or read from `sal.json` when that file is missing); they are never copied into `body.json`.

## His reach (the lead, B108)

`python3 pipeline/blender/sal/reach_measure.py` writes `REACH.md`: how far both hands stop short of the pile's far edge, of
its middle from above and of the player's money; how far the hips would have to move; what the lean alone gives. It runs
the pose check on copies in `out/work/sal_reach/`, builds nothing and moves no target. Under 50 s.

`python3 pipeline/blender/sal/make_sheets.py out/work/sal seat_p1` draws Sal from the seat beside the copy of P1's front
figure at the same picture height (`sheets/sal-seat-beside-P1`). `make_body.sh` runs it.

## The reach roads (added Dec 2, 2026, 8:40 AM MT, the third builder; the manager's call M43)

```
python3 pipeline/blender/sal/reach_measure.py            # REACH.md (a) to (c), about 44 s; it drops (d) to (g)
python3 pipeline/blender/sal/reach_roads.py              # the six roads, the stills, REACH.md (d) to (g): about 4 min
python3 pipeline/blender/sal/reach_roads.py nostills     # the measure and the text only: about 1 min 45 s
python3 pipeline/blender/sal/reach_roads.py fromlogs onlytext   # the text and the copies again from the last run: seconds
```

- A pose may carry `"hips": [forward m, up m, pelvis tip degrees]`. The hips bone moves and tips, and `actions.py` `_legs`
  solves the legs again one of three ways: feet on the floor, knees on the seat's top, feet on the seat's top.
- It is for PICTURES ONLY. `actions.py` stops the build if a performance holds a pose with a hip move (the lead, B108).
  The film file is the same with it in the code: MEASURED 8:35 AM MT, `make_body.sh quick`, sha256 3ed10d77... both times,
  the same as before the change.
- `build_body.py --reachStills=<list.json>` draws named poses from the player's eye of room.v1 at 1568 wide with flat
  marks on the table, and a side view of each.
- The stills and their key are copied to `pipeline/blender/sal/reach/` so they can be read at a commit. The lines that
  begin SEEN in the key are the builder's words about those pictures (`reach_roads.py` SEEN): write them again when a
  pose changes.

## A hand before his face, one row alone, one step alone (added Dec 2, 2026, 9:06 AM MT, the third builder)

- The measure (`actions.py`, `_face_setup` and `_measure_face`; the lead's job 1 and B134). From the player's eye of
  room.v1, a point of a hand stands before his face when it is within the head's half width of his middle line, more
  than 0.002 m over his chin's line and under the line of the top of his head. The chin, the top and the width are read
  on the head builder's file at build time. Each performance's record carries `handOverChinLineM`, `handBeforeFaceM`
  and `handBeforeFaceSteps` for the left and the right hand; `RESULTS.md` shows them in the last column of the table.
  Since Dec 2, 2026 (the reviewers' A1 and A6) it also carries `handCoversFaceShare` (the share of the face's box, the
  head's width by chin to top, inside the outline round all the hand's points: the most it can be) and
  `handOverMouthLineM` (how far the hand's highest point before his face stands over the line of his mouth, the middle
  of the cigar), each also at the first step of every held pose (`handCoversFaceAtHeld`, `handOverMouthLineAtHeld`).
- The key `cigar` (the four rows that take the cigar out): `close` and `back` are the SECOND step of the held pose at
  the mouth, so his trunk and head have stood still one step when the cigar changes hands (the scene's owner's test).
- Strips: `--stripFov=<degrees>` and `--stripSideM=<metres>` widen the two views so the whole of him is in the picture;
  `--only` takes several ids with commas; a strip shows each different pose once, in order, 6 at most.
- `answer_strips.py --names=<performance>,... --one`: strips of any rows by name, one sheet for each strip (the eye's
  row over the side's row); its KEY.md says for each row which thing of the table it waits for.
- `read_built.py --mouth`: the share of the mouth's own box each hand covers at a step, read on the built files.
- `neck_gap.py` (a measure, no build): on the built files, the gap between the neck's skin and the shirt collar's rim by 10 degrees, cloth points inside the head (`inhead`), what a ray from the eye, the front and his two sides meets between jowl and collar (`between`, `widths`, `map=`), and the same with the head turned live (`turn=`, `seen`); its words are at the file's top.
- `neck_read.py` (a measure on a picture): the same six numbers at the same places on a built neck still and on P1's copy (the dark band N1 to N3, the rim, and C and D: the cream and the dark between the neck's skin and the jacket, in px and as a share of the neck's width W).
- `neck_turns.sh [<built folder>] [<out folder>]`: `neck_gap.py` at 46 live turns of the head at the home pose (`inhead`, `seen`), then the table by `neck_turns_sum.py` (which also takes two folders, A beside B); about 1 minute.
- `neck_steps.sh [<built folder>] [<out folder>] [<part of a row's name>]`: `neck_gap.py` with `inhead` at every step of every row, four runs side by side, and one line of sums; about 8 minutes for all rows.
- `neck_sheet.py <A neck stills> <B neck stills> out/work/sal/ref/P1.png <out.png>`: one sheet of the neck close (the eye, the front, his right, his left, at rest and at two turns) of two builds beside the same cuts of P1's copy; codes only on the picture, the key in a file apart.
- `--only=<part of an id>` builds and measures only the performances whose id holds that text (a quick run of one row;
  `make_body.sh` never uses it). With `--stills --strips` it draws that row's held poses from the player's eye.
- `--stepStills=<performance>:<step, deep or moved>[,...]` (with `--stills --strips`) draws one step larger: room.v1's
  own frame and a near one. `deep` is the step at which the upper sleeve stands deepest in the trunk
  (`upperSleeveDeepestStep` in the record); `moved` is the step at which the trunk rule moved a wrist the most, with the
  step before and the step after (`wristMovedSteps` in the record).
- `--poses` prints one line of checks for every pose held on its own, and now ends with `before his face L R`.
- The deal's round (`round` in the record of the three `sal.action.deal` performances, beside `cardLeaves`, whose shape
  is not changed): `firstStep`, `endStep`, `steps`, `seconds`, `times` (5). The steps `firstStep` to `endStep - 1` are
  one round of four cards; the pose at `endStep` is the pose at `firstStep`, and the build STOPS if it is not.
- `job1/` and `job2/` hold the stills sent to the lead on Dec 2: the frames of C6.20 and E8.06 before and after, G5.04
  at the step its upper sleeve is deepest in the trunk, and the steps of G5.07 and G5.13 at which the trunk rule moved a
  wrist (before those two were given a way up round the outside).
- The 33 answers (`sal.answer.*`, the rows of `script/shop_events.json`) were added on Dec 2, 2026, 9:21 AM MT, in one
  pass; no reviewer has seen them. Four small poses carry the flinches: `ans_flinch`, `ans_flinch_big`,
  `ans_flinch_side`, `ans_duck`. What each row is and which rows share a move: `HANDOVER.md`, section 2, point 1.
- A hold (a performance whose every beat holds the home pose) is counted and named apart in `RESULTS.md` (the lead,
  B143). What a hold is in the file: `HANDOVER.md`, section 5.

## The answers move by move, and a hand inside his head (added Dec 2, 2026, 10:56 AM MT, the fourth builder)

Which rows share a move is read from the record, not judged by eye: each performance's record carries `moveSha`, the
first 12 signs of a sha256 over the numbers of every step. Two performances with the same `moveSha` are one move.

The draw command takes two more switches: `--side` draws each pose a second time from his right side, level, with no
depth (the camera of the seated side still; file `side.NNN.png`, key `side` in `stills/actions/index.json`), and
`--stripSize=<pixels>` sets the side of each pose picture (300 without it).

```
.tools/blender/blender --background --factory-startup --python pipeline/blender/sal/build_body.py -- config/showcase.json pipeline/blender/sal/body.json out/work/ans --pose=seated --level=film --actions=pipeline/blender/sal/actions.json --only=sal.answer --stills --strips --side --stripSize=448 --samples=12
python3 pipeline/blender/sal/answer_strips.py out/work/ans out/work/ans/strips
python3 pipeline/blender/sal/answer_strips.py out/work/ans out/work/ans/changed --ids=hands.slap.sal,use.ball.head.sal --first=22
```

The first line draws every answer (3 min 16 s to 3 min 33 s, MEASURED). The second makes `strip-NN-eye` and
`strip-NN-side`, each as `.png` (full size) and `.jpg` (at most 1568 pixels wide), `KEY.md` and `CHECKS.md`. The third
makes them for the rows named only, numbered from 22. No file name and no label on a picture says who made it or what
anyone thinks of it.

A hand inside his head, in depth (step 5 of the third builder's hand-over). At every step each point of the clay hands and the ring
is measured against the mesh `head` of the head's file: a point is inside when a line from it crosses the skin an odd
number of times (three lines, up and to the sides, because the mesh is open at the neck; two of three decide), and its
depth is its distance to the nearest skin. The record of each performance carries `handInHeadM`, `handInHeadPoints` and
`handInHeadSteps` for each hand; `RESULTS.md` section 5 names the performances. The build stops if the measure fails on
two points whose answer is known (one in the skull, one over the head). The head stands as the chest carries it,
looking straight ahead: where he looks is aimed live by the game and is not in this measure. The cigar and the
eyeballs are not in it. It is not a count of the Counts line.

## One part in another, in depth; `apart` and `lift`; the wrist (added Dec 2, 2026, the fourth builder)

One part in another (`actions.py`, `_measure_touch`). At every step of every performance the build counts the points of
one hand that stand inside the other hand, and the points of the shirt that stand inside the head (the mesh `head` of
the head file the build reads, looking straight ahead, mouth shut; the cigar and the eyeballs are not in it). A point
counts when it is deeper than 0.002 m. Each row of the record carries `touch`: for `hand L in hand R`, `hand R in hand
L` and `shirt in head` a list: the deepest point in metres, the most points deeper than 0.002 m at one step, the most
crossing faces at one step, the step of the deepest, and the count of steps with either. Before
anything is measured the build tries the measure on 6 cases with a known answer (`touchTried` in the record: a point
in the palm, a point off the palm, a card laid through the pocket square, a card over it, a point behind a face of the
pocket square, a point before it) and stops if one fails. `RESULTS.md` section 5, "One part in another, in depth".

`apart` and `lift` (a pose of `actions.json`). `apart: 0.05` moves each wrist 0.05 m outward (the left to his left,
the right to his right) after the pose is worked out; `lift: 0.05` raises the right wrist 0.05 m. They are the pose's
own: a pose that names this one as its `base` does not take them. The trial command with `--poses --spread` prints,
for each pose with a hand in a hand over 0.002 m, the smallest `apart` and the smallest `lift` that clears it
(`grep "^SPREAD"`).

A beat's fourth number. A beat is `[pose, steps of change, steps held]`. After the change the timeline adds one step
that stands past the pose by `rules.overshootShare` of the way. A fourth number sets that share for the beat; 0 puts
that step on the pose itself. The step count does not change.

The wrist. Each row of the record carries `wristBendDeg` (the largest angle between the forearm and the hand, each
hand) and `forearmTurnDeg` (the smallest and the largest turn of the hand about the forearm's own line, each hand). No
limit is ruled and the build stops on neither.

Draw flags (the trial command): `--side` draws each strip from his right side too; `--stripSize=448` sets the size of
one picture of a strip; `answer_strips.py <out> <out>/strips [part of an id] --first=<number>` writes the strips with
`KEY.md` and `CHECKS.md` (a worse number first). The cards he lays down: `cardsDown` and `cardsUp` in a row of the
record (`step`, `seconds`, `node`, `pose`).
