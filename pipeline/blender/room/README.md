# The room's shapes (unit `room`)

The recipe for `public/models/room/room.rough.glb` and `room.film.glb`: one Blender script, run with no window.

```
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- \
  pipeline/blender/room/room.layout.json public/models/room/room.rough.glb --set rough
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- \
  pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film
```

Blender is installed by `pipeline/blender/install.sh` (5.3.0). Each run prints one line, `ROOM <set> {...}`, with the triangles of every object.

- `room.layout.json` is written from `src/scenes/room/layout.ts` by `tests/room.pipeline.test.ts` (`ROOM_WRITE_LAYOUT=1 npx vitest run tests/room.pipeline.test.ts`). No place is typed twice: change `layout.ts`, write the file again, run the script again. The test fails when the two differ.
- `build_room.py` makes every shape by hand-shaped rules, not by ruler: each edge and face is moved by a smooth noise of where it is. No clock and no unseeded random number: the same file in gives the same bytes out (MEASURED Dec 2, 2026: three runs of the rough set, one sha256). `mathutils.noise.noise_vector` is not used: it was MEASURED to give different numbers on different runs of Blender 5.3.0.
- The file holds shapes only: no material, no texture, no light. The clay, the lamp's light and the smoke are the Look lock's (Phase 3). Until then `src/scenes/room/shapes.ts` draws every shape in one plain stand-in material, and every part flags itself as a stand-in.
- The objects are named by the part they stand in for (`room.walls`, `room.floor`, ...). What moves is made about the point it turns on: `room.fan.rotor` (the hub), `room.lamp` and `room.lamp.bulb` (the pivot at the ceiling), `room.lamp-chain` (the middle of the pull handle), `room.beads.strand` (one strand, from its top; drawn `beads.strands` times).
- The rough set is the smaller one (live play and tests); the film set is drawn by the preview and film tiers.
