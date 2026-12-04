# Faults

One fault list for each unit, carried from round to round and never started again from nothing (`kit/shared/quality-bar.md`, rules 38 to 45; `kit/07-QUALITY-BAR.md`). A unit here is what the shared rules call a scene.

How a row is written:

- Number: the unit and a count, for example `sal-003`. A number is never used twice.
- View: the judged view it was found in (`kit/07-QUALITY-BAR.md`, Judged views), and the time in the clip if it is a clip.
- Place: where in the frame, in plain words.
- Kind: one of the kinds in rule 40, or one this project adds in `kit/07-QUALITY-BAR.md`.
- Weight: severe, major or minor (rule 41). Every note Brandon writes about the picture is severe and is written in his words (rule 43).
- Picture: the path of the cropped picture.
- State: open, fixed or declined. Only a fresh reviewer with the before and the after closes a fault (rule 42). A declined fault has its reason beside it (rule 45).

## sal

none

## room

- `room-001` | View: `v1` (seat view, Call 237 L6 / Call 250 M159) | Place: overhead lamp at top of frame | Kind: shape / surface / bulb (M151 pt 7, M159 pt 2) | Weight: major | Picture: `pipeline/look/bench/room_faults/raw/after_film.png` (on `agent/room-unit` `d029cc45`) | State: open — M159 rejects 10.9 deg tilt at rest; shade must hang level (test 1.48, 1.49, 1.50 m beside V1), shallow bowl with rounded shoulders and rolled lip, glossy enamel surface, warm glowing inside, bulb > 1.0 before grade from config, remove hot pink sliver at right lip tip; bloom (`kit/04` line 62) owned by `world` (look/sampler unit, not room).
- `room-002` | View: `v1` (seat view, Call 237 L6 / Call 250 M159) | Place: dartboard on back wall behind Sal | Kind: size / tone (M151 pt 7, M159 pt 3) | Weight: major | Picture: `pipeline/look/bench/room_faults/raw/after_film.png` (on `agent/room-unit` `d029cc45`) | State: open — face taken; width 179.4 px vs V1 201.4 px (gate: left & right edges on centre row each within 3 px of V1, round, centre kept); tone under haze deferred until smoke stands (`room-003`).
- `room-003` | View: `v1` (seat view, Call 250 M159 pt 3(b)) | Place: dartboard tone behind room haze | Kind: tone / haze | Weight: minor | Picture: `pipeline/look/bench/room_faults/raw/after_film.png` (`d029cc45`) | State: open — built dark sector L 16.8, number ring 5.6, red ring 31.8 vs V1 28.2, 22.1, 45.1; read when smoke stands.
- `room-004` | View: `v1` (seat view, Call 250 M159 pt 4) | Place: lamp pull cord and handle | Kind: shape / colour | Weight: minor | Picture: `pipeline/look/bench/room_faults/raw/after_film.png` (`d029cc45`) | State: open — V1 twisted cord of dark red and cream with dark cone handle; built grey ball beads and pale skittle.
- `room-005` | View: `v1` (seat view, Call 250 M159 pt 4; M167 Call 257) | Place: ceiling fan | Kind: colour / placement / silhouette | Weight: minor | Picture: `pipeline/look/bench/m163_p6_fan/fan_v1_comparison_sheet.png` | State: fixed (pending manager review) — V1 hub rod bright edge at x 831 (correcting earlier "about x885"), flat drum 140 px wide (rows 50–88), darker vented band (to row 110), flat-bottom switch housing (rows 112–150), curved copper irons, red-brown wood blades with lit copper edge, small red tassel left of rod at (805, 209), zero pink neon on fan. Moved `fan.hub` to C2 `[-0.797, 1.916, -0.9]` (`across` 0.90 m) in `layout.ts`, removed `FAN_RENDER_SHIFT`/`FAN_ROTOR_SCALE`, clamped 2D lamp swing `hypot(swing, swingZ) <= 0.6` (`room.ts`, >= 0.05 m clearance), rebuilt fan rod/cup/rotor/tassel procedurally in `fan.ts` (live-lit, out of lightmap, dropping `world.light.neon`). Old baked corner soft shadow deferred to M163 pt 7.
- `room-006` | View: `v1` (seat view, Call 250 M159 pt 4) | Place: room walls | Kind: colour / texture | Weight: major | Picture: `pipeline/look/bench/room_faults/raw/after_film.png` (`d029cc45`) | State: open — V1 olive-ochre plaster, warm by lamp and grey-olive away from it (right of doorway 55.9, 8.0, 23.3; above board 59.6, 14.3, 29.1); built peach with brown blotches (54.3, 12.3, 25.7 / 60.5, 9.3, 24.1; `a` 18.2 under G3). Judged under `main`'s light and grade after Join 37.
- `room-007` | View: `v1` (seat view, Call 250 M159 pt 4) | Place: doorway frame | Kind: shape / colour | Weight: minor | Picture: `pipeline/look/bench/room_faults/raw/after_film.png` (`d029cc45`) | State: open — V1 dark moulded frame ([163,107,96] jamb, [108,71,71] head); built pale orange planks ([139,84,44], [132,80,49]).
- `room-008` | View: `v1` (seat view, Call 250 M159 pt 4) | Place: wall phone | Kind: colour / shape | Weight: minor | Picture: `pipeline/look/bench/room_faults/raw/after_film.png` (`d029cc45`) | State: open — V1 dark with black handset and coiled cord; built beige throughout.
- `room-009` | View: `v1` (seat view, Call 250 M159 pt 4) | Place: keg at left | Kind: colour / surface | Weight: minor | Picture: `pipeline/look/bench/room_faults/raw/after_film.png` (`d029cc45`) | State: open — V1 steel with yellow band; built dark drum with bright streak.

## table

none

## hands

none

## vince

none

## donnie

none

## shop

none

## The whole game

Faults found in `whole.hand` and `men.lineup` that belong to no single unit.

none
