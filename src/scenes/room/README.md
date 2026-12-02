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
- Sound: every sound of the room is a row of the sound log with its place. `soundPlace(id)` gives where a bed sounds from (`bed.fan_motor` the fan, `bed.neon` the neon, `bed.street` the outside wall, `bed.radio_static` the radio; `bed.room_tone` has no place). The radio's pieces are `play` and `stop` rows with key `radio` (`RADIO_KEY`, the same key the engine's sound stand-in uses), source `radio`, kind `music`. `bedGain("bed.neon", world.room)` rises as the lamp goes out; a `set` row on key `bed.neon` is logged at each pull.
- Hands: a hand that holds the pull chain sets `holds` to `lamp.chain` (`CHAIN_THING`); until then the room takes a pinch within `timing.lamp.grabM` of the handle. `stopAtSolids(p, radius)` keeps a hand out of the walls.
- Table and loose things: `stopAtSolids`, `restUnder` and `solids`. A thing passes through the beads (kind `curtain`) and stops in the alcove; the lamp's shade (kind `hanging`) gives way and swings.
- Scripts and tests: the presses `lamp.chain`, `lamp.knock`, `beads.pass` (`PRESS`).
- Stills: `views.V1`, `views.V2`, `views.V3` from `eye`; `stillViews` under the frame interface's names.
