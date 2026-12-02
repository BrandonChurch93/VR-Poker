# The room (unit `room`), Phase 2 blockout

Stand-ins only. The layout, the sizes and the timing are real; the look is `src/world`'s, in Phase 3.

| File | What it holds |
| --- | --- |
| `layout.ts` | The one data file: every place, size and timing, each with how it was read (MEASURED on picture T, READ ROUGHLY from V1 to V3, or a STATED real size), and the list of where the pictures disagree. |
| `room.ts` | The system's logic, no three.js: `initRoom`, `stepRoom`, the lamp, fan, beads, neon and radio as a function of the tick, the seed and what was done; the places sounds come from. |
| `solids.ts` | The floor, walls, ceiling and big things as boxes; `stopAtSolids`, `restUnder`, `solidAt`. |
| `views.ts` | V1, V2, V3 as named cameras, `stillViews` (`room.v1` to `room.v3`), `seenIn`. |
| `build.ts` | The shapes (three.js), every one flagged as a stand-in of a part of `parts/PARTS.json`, and the plain stand-in light. Loaded only inside `system.build()`. |
| `index.ts` | What other folders import; `system` for `src/core/systems.ts`. |

## What other folders read

- Light groups (Phase 3): `lampState(world.room)` gives `level` 0 to 1, `light` (`on`, `dimming`, `off`, `brightening`), and the bulb's place; `world.room.neon.level` is the neon's. Both move over ticks, never in one frame.
- Sound: one writer for each row. `system` (the one to register beside the sound system) writes only what the room alone sees happen: `lamp.chain`, `lamp.swing`, `beads.click`, `neon.flicker`, each with its place. The sound system (`src/sound/system.ts`) derives the rest from `world.room`: the beds, `fan.tick` from `fan.angle` (kept inside one turn; `fan.turns` counts them), the level of `bed.neon` from `lamp.on`, the radio's piece from `radio.pieceId` and `radio.since`. `radio.since` is the tick the piece's first sample sounded, or would have: the first piece of the night began before tick 0, so `tick - since` is always the place in the piece (`radioPlaceInPiece`). `systemAlone` is the same room writing those three kinds itself (`fan.tick`; a `set` on key `bed.neon` at each pull; the radio's `play` and `stop` with key `radio`, source `radio`, kind `music`), for a build with no sound system and for the room's own tests of them; never register it beside the sound system. `soundPlace(id)` gives where a bed sounds from (`bed.fan_motor` the fan, `bed.neon` the neon, `bed.street` the outside wall, `bed.radio_static` the radio; `bed.room_tone` has no place); `bedGain("bed.neon", world.room)` is the room's own reading of the hum's level, which rises as the lamp goes out.
- Hands: a hand that holds the pull chain sets `holds` to `lamp.chain` (`CHAIN_THING`); until then the room takes a pinch within `timing.lamp.grabM` of the handle. `stopAtSolids(p, radius)` keeps a hand out of the walls.
- Table and loose things: `stopAtSolids`, `restUnder` and `solids`. A thing passes through the beads (kind `curtain`) and stops in the alcove; the lamp's shade (kind `hanging`) gives way and swings.
- Scripts and tests: the presses `lamp.chain`, `lamp.knock`, `beads.pass` (`PRESS`).
- Stills: `views.V1`, `views.V2`, `views.V3` from `eye`; `stillViews` under the frame interface's names.

## The second job: the shapes from Blender (begun Dec 2, 2026; every part still a stand-in)

- `shapes.ts` reads `public/models/room/room.<set>.glb` (made by `pipeline/blender/room/build_room.py`, see its README) and draws it in one plain stand-in material, lit by the plain stand-in light from where the bulb hangs now and from the neon. No scene lights, no final material, no texture.
- `index.ts` builds the shapes; if the file cannot be read it warns and draws the blockout's boxes of `build.ts`.
- Every part keeps its stand-in flag. A part is marked built only when its own checks of kit/03-METHOD.md pass and a fresh reviewer has judged it; never by the room builder alone.
- `PROPOSED_SHARE` in `shapes.ts` (40,000 triangles, 20 draw calls of the rough budget) is the room builder's proposal, accepted by the lead "for now" (Dec 2, 2026, 1:55 AM MT); not yet a number of the config.
- Where a thing stands: V1 is the master (Decision B25). `DISAGREEMENTS.md` lists where the pictures disagree with each other and with themselves, with V1's place in degrees and what the room does. The places in `layout.ts` whose `read` begins MEASURED were read on a grid over a copy of V1 with the camera of `views.V1`; the others are READ ROUGHLY.
- After any change of `layout.ts`: `ROOM_WRITE_LAYOUT=1 npx vitest run tests/room.pipeline.test.ts` writes `pipeline/blender/room/room.layout.json`, then both sets are built again (commands in `pipeline/blender/room/README.md`); `tests/room.pipeline.test.ts` fails if that JSON is not the layout's, and `tests/room.shapes.test.ts` fails if the built files no longer have the shell, the fan, the lamp, the door, the neon, the keg and crate stacks, the dartboard, the phone and the radio where the layout has them (the other things are not checked).
- The alcove behind the beads is wider than the door to the right and higher than its head (V1: the neon runs on behind the frame); `solids.ts` holds it as a third box of air.
- The side table and the seat-height crate of picture T are the table's rows, not the room's.

## The third job: views fitted, the room placed again, the light map (second owner, Dec 2, 2026, 3:04 to 5:00 AM MT)

- `fit.ts`: the landmarks measured on copies of V1, V2 and V3, the rule, the fitted yaw and pitch (`FITTED`), and
  what is left over for each landmark. `views` in `layout.ts` takes its directions from it. The angle is checked in
  `tests/room.views.test.ts` against `eyesFovDegrees` of `src/capture/views.ts` (decision B29); `layout.ts` cannot
  import that file, because it imports the room's `stillViews` (a circle of modules), so the room still works the
  angle out from `formats.seatFovDegrees` itself. STATED to the lead.
- The room was placed again by sending V1's pixels back through the fitted V1 (decision B25); what V1 does not show
  was placed by V2. `DISAGREEMENTS.md` has every number, what cannot be true at once, and the list of every thing in
  the pictures with "modelled", "stand-in" or "not yet".
- The light: `pipeline/blender/room/bake_light.py` bakes the three groups (lamp, neon, fill) into one picture a set,
  `shapes.ts` adds them (`LIGHT_MAP`, `addGroups`, the material `room.stand-in.baked`). Reached: the groups, not the
  fallback. Bytes and seconds: `pipeline/blender/room/README.md`. If the picture or its record cannot be read, the
  plain stand-in light of the second job is drawn and the page says so.
- A look of the room: `npm run still -- --view room.v1 --preset hand.before-draw --format preview --tier film --out <png>`
  (the default preset draws the Phase 0 test scene, which has no `room.v2` and `room.v3`). MEASURED Dec 2, 2026: the
  png is written and the tool then fails on its record ("Cannot read properties of undefined (reading 'triangles')");
  told to the lead, the tool is not the room's.
- Every part is still a stand-in and flags itself. No final material.
