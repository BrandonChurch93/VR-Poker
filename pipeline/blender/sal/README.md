# Sal from the neck down

Sal's body, clothes, skeleton and first actions, built by Blender scripts from text and numbers, exported as glTF.
Nothing is sculpted by hand and nothing is downloaded. The built files are not committed: the recipe is.

Owner of this folder: the body builder. One file here is NOT the body's: `sal.json` is the head builder's
(decision B16). The body reads it and never writes it.

## One command

```
bash pipeline/blender/install.sh            # Blender with no window, once
bash pipeline/blender/sal/make_body.sh      # everything: both levels, stills, action strips, sheets
bash pipeline/blender/sal/make_body.sh quick   # the two files and the checks only, no pictures
npm run sal:body                            # the same as the second line
```

It writes `out/work/sal/` (git-ignored):

| File | What |
| --- | --- |
| `sal-body.film.glb`, `sal-body.rough.glb` | the body at the two levels, with the skeleton and every action |
| `record.seated.film.json`, `record.seated.rough.json`, `record.standing.film.json` | every MEASURED number of a build |
| `outline.json`, `eyes_v1.json`, `frame_v1.json` | the outline against P1, the head's place in the view room.v1, sizes in the frame beside V1 |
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
| `eyes_v1.py` | where his head lands in the view room.v1 for two seat numbers, beside V1 |
| `frame_v1.py` | how big he and the table stand in V1 and in the build from V1's camera (shares of the frame) |
| `make_sheets.py` | the sheets (copies of P1 and V1 beside the build; the strips of each action) |
| `make_body.sh` | the one command |
| `results.py` | writes `RESULTS.md` from the records of the last build (no number is typed by hand) |
| `RESULTS.md`, `HANDOVER.md` | what was measured; what is next |

## Names (for the helper who puts the look's materials on by name)

One material slot per mesh. The colours in the file are plain preview colours only.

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
| `sal_head_mount` | bone `head` | the head's file hangs here: midway between the eyes, with the head's own axes |
| `sal_hold_L`, `sal_hold_R` | bones `hand_L`, `hand_R` | where a held thing sits: 0.07 m along the fingers, 0.03 m out of the palm from the wrist |

The cards, the chips, the glass and the deck are the table's things: the browser hangs them from a hold node while
he holds them. The cigar is the head's child; for "takes the cigar out" the browser hangs it from `sal_hold_R`.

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
