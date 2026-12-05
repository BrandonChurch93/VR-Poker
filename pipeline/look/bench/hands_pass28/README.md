# The hands, pass 28: the sleeve's end (B417 2a), the elbow by the seat (B417 3, B440, B450 6), the cards held (B417 2c), B373 on the merge

Branch `agent/blender-hands`. Every picture here is a clean render: its `.record.json` names the full commit with no
changes. Nothing is written on a picture; which is which is below, in `six/key.json` and in `measures.json`.
Each claim is MEASURED (run here, the number read), STATED or UNKNOWN. Nothing here says a look is good.

## Commits

- `56a8e7ea8cc494b64556dc5adcfa05195075f90e` the sleeve 520 mm from the wrist (285 before), the elbow by the seat
  for every pose, the playthrough's mend.
- `f6ea603469581673d7c53bf584f6ba3fdcabb59f` the card fan's own hold (thumb pad on the top card's face, fingers
  behind), the look and show poses for it.
- `929519e882465a193a7d9f10c25f4f88d9e2738c` the look pose turned 15 degrees away from the men, the leans; the code
  commit every picture of the hands' bench here is drawn from (the frames in `before/` are the same commit with the
  old files and the straight sleeve asked for: `--handsDir <the files of 4e4fddc0's parent> --sleeve straight`).
- `1495864da73a864b640240e0d0a0125d150f63b8` the merge of the join's tip `6cfe8b18` into the hands.
- `83ab85073a1aa90b3a78e7e9739ea78c226e5d49` tool only (`blind_pack.py`: the key names each tile's camera).
- Tools only between: `a7523f39` (`hold_fit.ts`), `3252e1c7` (the bench hides the page's own hands), `87cd15b5`
  (`mask_measure.py`).

## Cameras (B450, 7)

| picture | camera | below the level | lens (degrees high) |
|---|---|---|---|
| `end_rest`, `end_knock`, `end_pot`, `end_watch` | the page's own aim from the seat (`room.v1`) | 10.1 | 70 |
| `end_rest_wide` | the same aim | 10.1 | 100 |
| `end_low_knock`, `end_low_pot` | from the seat's place, looking lower | in each record | 70 |
| `end_arm_out` | from the eye, looking down the stretched right forearm | 48 (to the sleeve's cap) | 100 |
| `end_watch_x3` | `end_watch`'s aim on the watch, three times the size | in its record | in its record |
| `seat`, `fan`; `seat_x3_right`, `fan_close` their middles three times larger | the bench's steeper view (`SEAT_CAM`) | 21.8 | 70 |
| `pack_rest` | from the seat's place, 1.5 times `SEAT_CAM`'s size, the lens on the hand | 38.5 | 46.67 |
| `pack_play` | the same, on the fist and the fan | 36.0 | 46.67 |
| `pack_studio` | the bench's studio (no room) | 0 | 13.42 |

`six/key.json` holds the same for each tile (`right.view`).

## What is here

- `<view>_rough.png`, `<view>_film.png`: the fifteen views and `seat_x3_right`, both tiers.
- `before/`: six rough views with the old 285 mm straight sleeve; `pairs/<view>_rough_pair.png`: before on the
  left, after on the right.
- `mask/`: `<view>_<tier>.mask.png` is the view drawn again with each hand flat-coloured (left skin magenta, right
  skin yellow, the rest of a hand's file cyan; the rough hand is one mesh, all cyan). A film mask stands beside its
  own frame (film frames differ by noise between two runs); a rough mask's frame is the same-named picture one
  folder up (byte for byte the same; not kept twice). Measured by `hands_tools/mask_measure.py`.
- `six/1.png` to `6.png`, `key.json`: the six pair tiles made by `hands_tools/blind_pack.py`, a copy of the approved
  picture's tile on the left and the build on the right. They are for measure; they are NOT the next pack of B417
  (8): tile 2 still holds the bench's plain plates, not the table's printed cards, and 5 is not cut clear.
- `extra/fan_five_beside.png`: H5's left hand (a copy, box 0,800 to 1200,1530) beside `fan_close_film.png` (box
  0,380 to 1958,1530 at 0.613 of its size).
- `extra/seat_film_beside.png`: the whole of a copy of H5 beside `seat_film.png`, both at half size.
- `extra/watch_cuff_beside.png`: left to right, a copy of H3's first hand at its cuff (box 120,760 to 560,1240), a
  copy of H5's right cuff (box 1958,1100 to 2720,1530), and `end_watch_x3_film.png`, all at 900 px high (B450, 6).
- `b373/`: see below.
- `broken/`: the checks broken on purpose once each (the test's own output).
- `measures.json`: every number below.

## Checks (MEASURED)

- On `929519e8`: `npx tsc --noEmit` 0; the hands' unit files and `tests/table.port.test.ts`: 31 of 31 files, 270
  of 270 tests, 84.8 s.
- On the merge `1495864d`: tsc 0; the hands' files with `tests/table.port`, `join.hands`, `game.hands`,
  `table.hands`, `emulator.hands`: 35 of 35 files, 317 of 317 tests, 266.0 s (two film renders beside it).
  Alone on a quiet machine, on `83ab8507` (no `src/`, `tests/` or `config/` file differs from `1495864d`):
  `tests/table.dealjoin.test.ts` 5 of 5, 92.1 s; `tests/shop.economy-stress.test.ts` 4 of 4, 110.8 s.
  The whole test on this merge: NOT run (UNKNOWN). The last whole test was on the scratch merge `e1981da6`.
- `references/approved`: `git status --short` empty and 15 of 15 OK before every commit.
- Broken on purpose (`broken/`): with the old files the sleeve-end test fails with 36 caps that show
  (`broken_old_files.txt`); with the elbow rule taken off the watch the wrist bends 40.5 degrees sideways against
  20 (`broken_elbow_rule.txt`); with the left five-card row curled further the index is 3.80 mm (rough) and 3.97 mm
  (film) in the backs (`broken_fan.txt`).

## (2a) the sleeve's end, and (3) the elbow

- The sleeve is 520 mm from the wrist (285 before); its 224 triangles a hand stay inside the rough share (see B373).
- `tests/hands.sleeve-end.test.ts`, at 4:3, 16:9 and 21:9, both hands, both tiers: the nearest a sleeve's cap comes
  to the frame is -0.265 of the frame's half (film left, a chip carried over the pot, 4:3); 0 is the edge. By pose:
  at rest, the fan held up to look, a glass over the felt: never in view; the fan to the men -1.195; the farthest
  knock raised -0.389, struck -0.489; a chip over the pot -0.265; the watch -0.447.
- At rest in the page's own frame (16:9), film: all of each hand's skin is inside the frame (left 8,228 px, right
  8,734 px of `end_rest_wide`), 3.6 % of the cloth is.
- The watch pose on the hands' branch: elbow (-0.312, 0.947, 0.638), swivel 65.0 degrees, the wrist 20.0 degrees
  sideways, forearm 19.7 degrees from the level. On the merge, with the words' 12 degree tilt: elbow (-0.310,
  0.941, 0.639), swivel 63.3, sideways 20.0, forearm 21.1. The watch's face, place and lean are not changed.
- The fan's elbows (B450, 6): held up to look, left wrist (-0.311, 0.961, 0.580), elbow (-0.462, 0.942, 0.791),
  swivel 76.0 degrees, the wrist's whole bend 20.0; right wrist (0.334, 0.964, 0.590), elbow (0.471, 0.947, 0.811),
  swivel 77.0, 20.0. Turned to the men: left elbow (-0.080, 0.895, 0.666), swivel -42.1, whole bend 41.3; right
  (0.088, 0.868, 0.681), -35.4, 49.1 (the old show pose bent about 71).

### The headset: what a player sees who looks down his own forearm (`end_arm_out_rough.png`, `_film.png`)

With the right arm stretched out over the pot the sleeve's cap is at (0.209, 0.838, 0.656), 0.484 m from the eye,
48.4 degrees below the level and 40.5 degrees to the right; at the farthest knock it is 54.3 degrees below. A flat
page never looks there; a headset does as soon as the player drops his chin, and he then sees the sleeve stop in
the air as a closed stump 520 mm from his wrist, with nothing between it and his shoulder (the picture). Proposed,
not built: a second piece of sleeve for the upper arm, hinged at the elbow the pose already reckons and ending at
a shoulder point fixed under the head (about 0.19 m to the side of the eye and 0.22 m below it), so the cloth runs
out of sight under the chin at every pose; about 120 more triangles a hand on the rough tier, which the rough
share does not hold today (29,826 of 30,000), so it needs either the share or a coarser cuff. No rule is asked for
the flat page.

## (2c) the cards held

What "the cards float" was: in the old grip no clay touched a card (the thumb over no card; index, middle and ring
3.4, 3.7 and 3.9 mm off the backs).

Now, mm in the cards (rough / film), `tests/hands.fan-hold.test.ts` and `hands_tools/hold_fit.ts`:

| | left, 1 to 5 cards | right |
|---|---|---|
| thumb's pad in the top card's face | 0.21 / 0.28 | 0.23 / 0.28 |
| index in the backs | 0.19 to 0.22 / 0.28 to 0.29 | 0.20 to 0.22 / 0.27 to 0.29 |
| middle in the backs | 0.16 / 0.33 | 0.22 / 0.27 at five cards; off the cards for fewer (-0.72 / -0.56 at four, -4.36 / -4.03 at three, over no card at one and two) |
| ring, little | curled (0.75, 0.80), not on the cards | the same |
| the thumb's root clear of the cards | 1.25 / 1.07 (five cards) | |
| the palm clear | 2.20 / 2.05 | |

Held up to look, the faces are toward the player's eyes (0.80 to 0.87, 1 is square on) and away from the men: by
the table's own measure (`fanShownTo` calls above 0.2 shown) the left fan is at -0.418 to Sal, -0.247 to Vince,
0.066 to Donnie; the right -0.485, 0.066, -0.343.

## The seat's view against H5 (B417 3; MEASURED on `mask/seat_film.png`, the bench's 21.8 degree view)

| | the build | H5 (the reviewers' numbers, STATED) |
|---|---|---|
| left hand's centre, of the frame | (0.251, 0.659) | (0.23, 0.81) |
| right hand's centre | (0.595, 0.748) | (0.65, 0.85) |
| left skin's long axis over the frame's width | 0.134 | |
| right skin's long axis over the frame's width | 0.080 | 0.185 |
| left cloth's long axis above the level | 32.0 degrees, in by the LEFT edge | 20 to 35 (A), 15 to 25 (B), from the lower left corner |
| right cloth's long axis | 26.2 degrees, in by the BOTTOM edge | within 5 degrees of the level, from the right edge |
| left skin median | (138, 75, 49) | (160, 100, 85) |
| right skin median | (231, 167, 129) | (201, 137, 112) |
| left over right, median brightness | 0.487 | 0.76; the aim is 0.7 or more |
| cloth median | (24, 27, 38) | (94, 100, 121) |

In the page's own view (`room.v1`, 16:9) the left hand's joints have their centre at (0.23, 0.82) and the right
hand's (holding a fan up) at (0.80, 0.82), reckoned from the joints, not read off a picture.

## Why the same sleeve and skin differ between the rest frame and the play frame (B424 B, 1)

MEASURED inside the boxes of tiles 1 and 4 with the film masks: the right skin's median is (229, 161, 123) at
rest and (244, 184, 150) at the fist; the right cloth's is (35, 37, 49) at rest and (70, 75, 89) at the fist.
The cause is the lamp's live cone, not the files: the cone is 38 degrees from straight down with its soft edge
starting at 29.6 (`config/look.json`, `lightGroups.lamp.liveAngleDegrees` and `liveSoftness`). The right wrist is
34.5 degrees off the lamp's axis at rest and 31.0 at the fist; the cuff, 40 mm further back, is at 36.6 and 33.6.
RECKONED from those angles with the renderer's own curve: the cone gives the wrist 0.42 of its light at rest and
0.94 at the fist, the cuff 0.09 and 0.58. The left wrist holding the fan up to look is at 45.4 degrees, outside
the cone altogether, which is why that hand reads at 0.487 of the right one. The cone is not the hands' to change
(rule 9).

## B373 on the merge (`b373/`)

`node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough` (1280 x 720, hand.before-draw, frame 33):

| | the join's `6cfe8b18` alone | the merge `83ab8507` |
|---|---|---|
| hands | 22 draws of 6; 194,448 triangles of 30,000 | 5 of 6; 29,826 of 30,000 |
| the whole frame | 141 draws; 347,791 triangles | 124 of 100; 183,169 of 200,000 |

The command still exits 1 on the merge: room, table, Sal, shop and the whole frame's draws are over, none of them
the hands'.

Stills by the join's own `capture.mjs --tier rough --only v1,hands`: `v1_rough_before.png`, `_after.png` (the
seat, 1280 x 720) and `hands_rough_before.png`, `_after.png` (its close camera).
`seat_own_size.png`: a copy of H5 at 1280 x 720, before, after. `hands_three_times.png`: a copy of H3's open hand
(box 90,380 to 650,1240 at 0.558), a copy of H5's right hand (box 1390,1050 to 2720,1530 at 0.5), then the
hands' part of the seat's frame (360,560 to 920,720) before and after, each pixel three times. `hands_close.png`:
the close camera before, after.

- The outline from the seat: above the cuffs (y < 650) 87 pixels in 37 specks differ by more than 24 levels; all
  but one speck are 1 to 3 pixels, on fingertips and the thumb's tip; the one larger is 44 pixels at x 463 to 484,
  y 646 to 650, the left wrist where the watch meets the cuff's rim. The skin's median difference is 1 level.
- Below that the cuffs and sleeves differ over 8,139 pixels, up to 18 px thick: that is the 520 mm sleeve aimed at
  the elbow by the seat against the straight 285 mm one, not the one-mesh hand.
- Forms a viewer would miss at the player's own size: none that the difference picture shows; a nail is 2 to 3
  pixels wide there in both. At three times the size the nails read as paler tips in both halves, no knuckle crease
  reads in either, and a single dark pixel sits on the thumb's tip and on one fingertip of the right hand in both.

## What still differs from the approved pictures, worst first (MEASURED unless said)

1. The left hand holding the fan is at 0.487 of the right hand's brightness (H5 0.76): its wrist is outside the
   lamp's cone (above).
2. The cloth's median is (24, 27, 38) against H5's (94, 100, 121); at rest the cuff takes 0.09 of the cone.
3. The right hand is 0.080 of the frame's width long where H5's is 0.185, and its sleeve comes in by the bottom
   edge at 26 degrees, not level from the right edge.
4. The fan's cards are the bench's plain plates and stand turned about 35 to 40 degrees clockwise from H5's
   upright fan (read off `extra/fan_five_beside.png` by eye, not measured); index and middle lie straight behind
   the cards where H5's fingers wrap the lower edge; on the right hand the middle finger is off the cards for
   fewer than five.
5. The dark band between the left hand and its cuff, with a red spot in it (B417 2b), is unchanged.
6. In `seat` the right hand resting on the banded stack is 3.0 mm inside it (the record's `inside`); that grip is
   not yet remade.
7. The fan has two places in the hand (flat under a level palm; up when the wrist is off the level); whether a
   card passes through clay between the two is UNKNOWN (not measured).
8. The watch's cuff (`extra/watch_cuff_beside.png`): the cuff's rim stands off the wrist with the strap's dark
   band showing, where H3's wrist runs straight into the cuff.
