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
- `room-005` | View: `v1` (seat view, Call 250 M159 pt 4; M167 Call 257; M171 Call 264; M179 Call 272; M183 Call 276) | Place: ceiling fan | Kind: colour / placement / silhouette | Weight: minor | Picture: `pipeline/look/bench/m179_fan_final/fan_v1_proof_sheet_5x.png` | State: open — M179 final form pass on C2 (`fan.hub = [-0.797, 1.916, -0.9]`, `across = 0.90 m`, level, not moved) on `main` with M178 walls fix, plus M183 pre-join fixes. Measured on clean-commit `074e4b89` V1 sharp still (`?fanAngle=70`, 2720x1530, lit walls): flat drum side rows 30..59 (`(805,36)-(865,56)` med `[205,166,152]`, Y 176.1 vs V1 drum `(810,52)-(875,78)` `[186,144,124]`, Y 154.3), vented band wall rows 62..80 (`(800,66)-(850,76)` med `[99,66,55]`, Y 74.6 vs V1 band `(810,88)-(875,114)` `[74,50,45]`, Y 56.6; ring underside rows 83..95 `(805,83)-(865,94)` is `[63,41,34]`, Y 46.8), downward-narrowing rounded-under switch housing rows 95..140 (`(816,100)-(852,134)` med `[111,78,65]`, Y 86.4 vs V1 `(828,124)-(860,148)` `[128,89,77]`, Y 99.1), narrow metal blade irons leaving under the vented band and curving to blade root (M179 LR arm itself: 42 lit px > 110 at x 865..880, med `[177,126,99]` — box `(855,118)-(906,148)` had 83 px > 110 total, of which 41 were the LR blade's lit edge at x 894..906, rows 124..127 — vs V1 LR arm `(874,124)-(934,136)` 195 lit px > 110, med `[195,126,98]`; LL arm dark in `hubShadow`; M183 pt 2 shallowed the iron bow to `y = -0.0285 m` so it reads as V1's near-level line into the blade's edge while staying distinct in open air), gently tapered round-tip satin red-brown wood blades (UR underside `(955,52)-(1015,64)` `[97,63,53]` vs V1 `(965,74)-(1030,90)` `[95,60,53]`; LR underside+edge `(945,162)-(995,178)` `[96,63,52]`, p95 `[203,146,122]` vs V1 `(955,148)-(1020,166)` `[91,57,50]`; LL blade face `(650,116)-(730,132)` `[85,54,47]` vs V1 LL blade underside `(655,144)-(705,153)` `[77,49,40]`), stationary pull-chain stud on the switch housing's left flank (`y = -0.052 m`, stud top `-0.0486 m`, strictly below the irons' lowest sweep across a full 360-deg turn, M183 pt 1) + dark oxblood-red tassel kept at `(792,195)-(804,219)` (13x25 px, centre 27.5 px left of rod matching V1 27.5 px; med `[110,59,47]` vs V1 `[121,61,52]`), smooth film shutter blur at 45 turns/min, 0 pink neon px at `?lamp=0`. Typed lights / shader lighting on blade irons (M179 pt 5 / M183 pt 3): lights' places and colours are unchanged, and five iron-level shader/material changes in `src/scenes/room/fan.ts` stand for curved-metal lamp gleam — (1) iron specular (`074e4b89` line 742, now 777): `pow(max(dot(nV, halfLamp), 0.0), 18.0) * 0.65 + pow(max(dot(nV, halfBounce), 0.0), 10.0) * 0.22` -> `pow(max(dot(nV, halfLamp), 0.0), 14.0) * 1.35 + pow(max(dot(nV, halfBounce), 0.0), 10.0) * 0.35`, why: lift and broaden the warm lamp/bounce gleam on the narrow curved metal arm from the fan's light; (2) iron fresnel share (`074e4b89` line 744, now 779): `0.10` -> `0.14`, why: give the curved grazing edge of the metal arm a clearer specular rim; (3) new `hubShadow` ray-sphere term (`074e4b89` lines 739..741, now 774..776) multiplying iron diffuse wrap and direct specular, why: keep the far-side (lower-left) arm dark when the hub/switch housing blocks the lamp; (4) iron `roughnessFactor` (`074e4b89` line 688, now 723): `0.23` -> `0.19`, why: tighten curved-metal specular on polished bronze; (5) iron `metalnessFactor` (`074e4b89` line 699, now 734): `0.70` -> `0.78`, why: strengthen metallic specular tint on the bronze/copper arm. Clearances: lowest blade sweep `1.8841 m` (`+0.0841 m` over `seat.vinceStandingM` 1.80 m; tassel bottom `1.7245 m` lower by design, printed not gated per M179 pt 6), min shade-to-blade gap `0.0617 m` (`>= 0.05 m` gate), pull-chain stud/chain top strictly below irons' lowest sweep across a full turn. Left open per M171 pt 12 / rule 42 pending manager join ruling on joined-commit stills; old baked corner shadow deferred to M163 pt 7 and fan's own light / `?lamp=0` cut-out deferred to the light pass (Call 261).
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
