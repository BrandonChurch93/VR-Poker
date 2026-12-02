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
- `build_room.py` makes every shape by hand-shaped rules, not by ruler: each edge and face is moved by a smooth noise of where it is. No clock and no unseeded random number: the same file in gives the same bytes out. MEASURED Dec 2, 2026, 2:23 AM MT: three runs of the film set gave one sha256 and two runs of the rough set gave one. Two things had to be mended for that: `mathutils.noise.noise_vector` gave other numbers from run to run and is not used (`noise3` instead), and the bevel leaves its faces in an order that differs from run to run, so `in_one_order` lays every object's faces down sorted before they are cut into triangles. To check after a change: build a set twice into `out/work/` and compare `sha256sum`.
- The file holds shapes only: no material, no texture, no light. The clay, the lamp's light and the smoke are the Look lock's (Phase 3). Until then `src/scenes/room/shapes.ts` draws every shape in one plain stand-in material, and every part flags itself as a stand-in.
- The objects are named by the part they stand in for (`room.walls`, `room.floor`, ...). What moves is made about the point it turns on: `room.fan.rotor` (the hub), `room.lamp` and `room.lamp.bulb` (the pivot at the ceiling), `room.lamp-chain` (the middle of the pull handle), `room.beads.strand` (one strand, from its top; drawn `beads.strands` times).
- The rough set is the smaller one (live play and tests); the film set is drawn by the preview and film tiers.

## The light map (second owner, Dec 2, 2026; reached: the three groups, not the fallback)

The method of `kit/03-METHOD.md` (The room and its light): the room's light is path-traced once, by Cycles on the
processor, into one picture beside each set, and the app adds the groups. `bake_light.py` is called by `build_room.py`
when `--light` is given:

```
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- \
  pipeline/blender/room/room.layout.json public/models/room/room.rough.glb --set rough \
  --light public/models/room/room.rough.light.png
... the same with room.film.glb, --set film, room.film.light.png
```

- One picture, three groups (config `look.lightGroups`), one in each channel: red the lamp, green the neon, blue the
  fill. A channel holds sqrt(value / top); the tops are in the `.json` beside it. Each group is white light of strength
  1 on plain grey shapes (grey 0.5): no colour and no material is baked in, since none is final before the Look lock.
  The lamp is the look's lamp (`config/look.json`, `lightGroups.lamp`): a cone straight down from where the bulb
  hangs, its half angle `angleDegrees` and its soft edge `softness` read from that file, 100 of Blender's watts
  (STATED: 4 pi of them are one candela of a three.js light). The first bake had a bare point light there and lit
  the left wall much more than V3 shows; it was replaced. The neon is the tube's own glow, behind the beads;
  the fill is Cycles' ambient occlusion within 1.5 m (the room is closed: no sky reaches it).
- `src/scenes/room/shapes.ts` draws the objects that stand still with it: colour times (lamp colour x lamp level x
  lamp + neon colour x neon level x neon + fill colour x fill), the colours from `config/look.json`, the levels from
  `world.room`. So the lamp dims and goes out by its group alone. The gains in `LIGHT_MAP` are the room owner's
  starting numbers, not a look.
- What moves (the lamp's shade and bulb, the pull chain, the fan's blades, the beads) throws its shadow from where it
  rests and carries no map; the app lights it by the plain stand-in rule. The table is not the room's: a plain round
  slab of the config's size stands in the bake so that the floor under the table is in shadow; it is not written. The
  men are not in the bake.
- With `--light` the still objects get the map's UVs (TEXCOORD_0; the shapes have no other). Without it the file is
  written as before, with no UVs, and the app draws the plain stand-in light.

- The picture is a PNG (kit/06-ASSETS.md names KTX2 first, PNG as the logged fallback: no KTX2 writer was set up in
  this round). 8 bits a channel; the square root keeps the dark corners from banding: the darkest step is
  (1/255) squared of the top, 0.0000154. The path tracer's grain is smoothed over 2 texels (a bell curve) among the
  texels that hold a piece of the room, so two pieces that lie within about 5 texels of each other in the picture
  take a little of each other's light. Bounced paths are held to a top of 3 (Cycles' indirect clamp), so the bounce
  is a little darker than an unclamped trace. STATED, not measured against one.
- kit/05-ARCHITECTURE.md gives the light bake's scripts to `pipeline/blender/look/` (the quality team). This one is
  here because the lead gave the room's owner the room's light before the Look lock; it bakes no colour and no
  material, so the Look lock can take it over or replace it.

MEASURED on this machine (4 cores, Intel Xeon 2.9 GHz, no graphics card used by Cycles), seconds for each group.
The rough set's seconds were taken while the test suite ran beside the bake, so they are long; the earlier bake of
the same set with the point light, alone on the machine, took 161.2, 217.2 and 74.6 s (7 min 40 s in all):

| Set | Picture | Samples | Lamp (s) | Neon (s) | Fill (s) | Picture (bytes) | Shapes with UVs (bytes) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| rough | 2048 by 2048 | 48 | 215.7 | 346.4 | 76.5 | 2,051,421 | 1,070,256 |
| film | 2048 by 2048 | 48 | 164.1 | 233.4 | 79.2 | 2,103,138 | 6,946,868 |

Each whole run (shapes, unwrap, three groups, picture, file) took 8 min 6 s for the film set, alone on the machine,
and 10 min 46 s for the rough set beside the test suite (MEASURED, `time`). The covered share of the picture is 0.45
(rough) and 0.42 (film). Both pictures and both shape files are under `repo.hostedFileMaxMb` (10 MB); the film
shapes grew from 5,718,332 to 6,946,868 bytes with the UVs. MEASURED: a second build writes the same shapes file
byte for byte (sha256 equal for both sets), so the UVs do not move between bakes. An earlier trial at 1024 by 1024
and 64 samples took 156 s in all and gave a 1,112,824-byte picture with about 30 texels to the metre and white specks
high on the walls; it was not kept.

The room from nothing, one command: `bash pipeline/blender/room/make_room.sh` (Blender if it is missing, the layout
file, both sets with their light maps, the room's tests): about 17 minutes on 4 cores, 1 more the first time for
Blender. STATED: the script was written at the end of the second owner's time and was not run end to end; each of
its lines was run by hand in this round.

Not done: KTX2; bounce light stored per group for the things that move (kit/03); the fallback (not needed); more
samples for the neon's group (its grain shows as blotches on the walls from a gain of 3 up).
