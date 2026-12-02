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

## The lamp's group in parts (third owner, Dec 2, 2026)

Why: `request.bake.txt` of the room's look. Under the first bake the wall beside the door, at head height, was darker
than the strip of wall at the top (0.116 against 0.128, MEASURED on the frame of V1, linear light), where V1's copy
has 0.272 against 0.080. The look's lamp is a cone 72 degrees wide that is soft from 32.4 degrees; the wall beside
the door is 84 degrees from straight down as the bulb sees it, so the cone never reached it and the wall had only
what came back off grey 0.5 things. The approved pictures win over a true bulb (kit/04; lead, Dec 2, 6:43 and 7:01
AM MT), so the lamp's group is now four parts that are mixed:

```
lamp = cone x coneDirect + wide x wideDirect + back x (cone x coneBack + wide x wideBack)
```

- `cone`: the look's lamp as before (`lightGroups.lamp.angleDegrees`, `softness`).
- `wide`: a light at the bulb, full up to `fullToDegrees` (4) above level and gone by `goneByDegrees` (24) above
  level, a smooth step between. FITTED to a column of V1's copy on the back wall right of the door (x 1.40 to 1.54 m,
  under the fitted V1), linear light by height: 0.60 m 0.122; 0.81 m 0.139; 1.01 m 0.192; 1.21 m 0.276; 1.41 m 0.267;
  1.59 m 0.257; 1.78 m 0.251; 1.96 m 0.232; 2.14 m 0.151; 2.31 m 0.120; 2.45 m 0.084. The wall is as light at 1.8 m
  as at 1.2 m and fades above 1.96 m: 1.96 m is 8 degrees above the bulb as it sees that wall, 2.45 m is 19 degrees.
  The shade throws no shadow of the lamp's own light in the lamp's passes (a true shade, closed above, would cut
  the light off 0.84 m up that wall; V1 has it lit to 1.96 m).
- `evenAtM` (2.5): the wide light does not fall with distance; everywhere it is as strong as a plain bulb's light is
  2.5 m away. MEASURED on the copies: V3's left wall, 1.3 m from the lamp, reads 0.11 to 0.18; V1's back wall, 2.5 m
  from it, reads 0.25 to 0.27. With a plain bulb the frame's left wall read 0.48 to 0.52 (the first bake of the
  parts).
- direct and back: each light is baked twice, what falls straight on a surface and what comes back off others.
  `back` weighs what comes back. What comes back is traced on greys read from the look's own colours
  (`bake.lamp.greys`: the walls 0.41, the floor 0.04, wood 0.12, steel 0.08, the table's slab 0.1, the rest 0.38), not
  on 0.5 everywhere. A surface's own colour is still not baked in: the app multiplies by it.
- The neon and the fill are as they were, on grey 0.5: `--light-groups lamp` keeps their channels byte for byte
  (MEASURED: equal). The UVs of all twelve still objects are the same as before (MEASURED: equal), so the new
  picture fits the shapes that were there.
- The bulb: `lamp.bulbAboveRim` 0.04 -> 0.08 m in `src/scenes/room/layout.ts`, so that the bulb's lowest point is
  above the rim (V1 hides the bulb). Only `room.lamp.bulb` moved in the shapes files.

- `doorCover` (0.9): the bead curtain as the lamp meets it. In the lamp's passes only, a sheet stands across the
  doorway at the row of the beads (the layout's place `beads`, z -2.02) and stops that share of the lamp's light; the
  rest goes through. Why: V1's alcove is dark and pink behind a close curtain (the crop `door's pink` reads 0.134 on
  V1's copy), and with thin strands alone the alcove was as light as the wall (0.331). MEASURED on the parts: the
  lamp's light on the alcove's floor 0.2408 -> 0.0202; on the wall beside the door 0.1838 -> 0.1836.
- A fault that was mended on the way (Dec 2, 2026, 7:22 AM MT): the bake's copies of the bead strand hung at the
  strand's own place, which is the middle of the room with its top at the floor, so under the floor. No bake before
  this one had a curtain in the doorway. The copies (and the sheet) now hang where the app hangs the strands. The
  neon's and the fill's groups were NOT baked again (their channels are kept byte for byte), so they are still as
  they were with no curtain: a new bake of the neon's group (233 s, film set) is a next step.

- `sides` (`left` 0.55, `right` 0.78, `power` 4): the wide light is weaker towards the left wall and the right wall
  than towards the back wall. Its weight follows the level direction it shines in:
  1 - (1 - left) x l^power - (1 - right) x r^power, where l and r say how far that direction points left and right
  (0 to 1). MEASURED on a test of small planes level with such a light (`out/work/room-bake/test_sides.py`, local):
  left 0.551, right 0.780, back 1.000, the wall beside the door 0.973, the right wall at z 0.65 0.808, the left wall
  at z 0.56 0.680 of the back's. Why (the lead's B93, road (a) of 7:51 AM MT): each wall follows the approved picture
  that shows it most fully, and with one even wide light the left wall stood 2 to 3 times lighter than V3's and the
  right wall 1.3 times lighter than V2's. The two numbers are those pictures' walls over the frame's, rounded
  towards 1; they are a first try, not fitted twice.
- The pull chain throws no shadow in the wide light's two parts. It hangs 0.14 m from the bulb and the wide light
  is a point, so its shadow was a sharp dotted line about 2 m long up the left wall (SEEN in the stills of look 5;
  no approved picture has it). In the cone's parts it throws its shadow as before.

The four parts are kept as numbers in `out/work/room-bake/<set>.parts.npz` (about 14 MB a set, not in the repo). The
three weights (`cone`, `wide`, `back`) need no new bake:

```
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- \
  public/models/room/room.film.light.png --set film          (5.2 s, MEASURED)
```

The angles, `evenAtM`, `doorCover`, `sides` and the greys need a new bake of the lamp's group (add `--lamp-lights wide` to bake the wide
light's two parts only and keep the cone's from the parts file):

```
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- \
  pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film \
  --light public/models/room/room.film.light.png --light-groups lamp [--lamp-lights wide]
```

Without the parts file (a fresh clone) `mix_light.py` cannot run: bake the lamp's group once first.

### What was baked and measured (Dec 2, 2026)

The mix in both sets: `cone` 1.0, `wide` 0.5, `back` 0.5; `lightGroups.lamp.baked` 2.4 (was 2.8).

| | film set | rough set |
|---|---|---|
| the lamp's group, four parts (MEASURED) | 413.2 s (86.7, 114.4, 88.6, 123.5) | 523.8 s (98.6, 155.7, 115.1, 154.4), with stills being drawn beside it |
| the whole run with `--light-groups lamp` | 7 min 3 s | 8 min 51 s |
| the lamp's group before (one part, grey 0.5) | 164.1 s | 215.7 s |
| the wide light's two parts again with `sides` (look 6) | 3 min 45 s (92.6, 123.6 s) | 4 min 50 s (123.4, 159.7 s), three stills beside it |
| the light picture, bytes | 2,103,138 -> 1,968,893 -> 1,964,802 (look 6) | 2,051,421 -> 1,892,991 -> 1,887,683 (look 6) |
| the shapes file, bytes | 6,946,868 -> 6,946,868 | 1,070,256 -> 1,070,256 (the same size; the bulb moved) |

Against `budgets` (config/showcase.json): every file is under `site.largestFileMb` 10; the light picture is 2048 by
2048 in three channels as before, so what it holds of `rough.textureMb` 256 is unchanged. The neon's and the fill's
channels are equal byte for byte before and after in both sets (MEASURED).

The four crops of V1, linear light (boxes as parts of the width and height: wall beside the door 0.70,0.30 to
0.715,0.40; back wall, top strip 0.62,0.01 to 0.75,0.04, which the request called "ceiling": under the fitted V1 it
is the back wall from 2.38 to 2.56 m up; wall upper right 0.80,0.03 to 0.93,0.12; door's pink 0.56,0.30 to
0.60,0.40). All MEASURED:

| crop | V1's copy | before (8cbfbbd) | look 5 | look 6 (`sides`) |
|---|---|---|---|---|
| wall beside the door | 0.272 | 0.116 | 0.262 | 0.255 |
| back wall, top strip | 0.080 | 0.128 | 0.080 | 0.078 |
| wall upper right | 0.097 | 0.065 | 0.136 | 0.123 |
| door's pink | 0.134 | 0.174 | 0.130 | 0.130 |
| wall beside the door over top strip (the pass line) | 3.39 | 0.91 | 3.27 | 3.28 |

Not fitted, with numbers (MEASURED on the frames of the mix before the door's sheet, "mix3"): the side walls are
lighter than their pictures. Left wall on V3: 0.30 and 0.21 against the picture's 0.106 and 0.183. Right wall on V2:
0.33 to 0.34 against 0.25 to 0.27. Back wall, upper right, on V1: 0.136 against 0.097. The wide light is the same
all round the bulb; the pictures are not (each picture was made on its own). A weight for the wide light by the
compass direction it shines in (left 0.55, right 0.78, back 1.0 are the ratios above) was built and baked as look 6
(`sides`, above). MEASURED after it: the patch means came down a little (V1 18.862 -> 18.777, V2 16.785 -> 16.385,
V3 25.197 -> 24.298); V3's three wall patches read L 56 to 59 against the picture's 36 to 39 (58 to 65 before). MEASURED
on the kept parts, the lamp's mixed light before -> after: left wall 1.5 m up at z 0.56 0.2214 -> 0.1585 (0.72), at
z -0.6 0.1011 -> 0.0703 (0.70); right wall 1.4 m up at z 0.65 0.2203 -> 0.1811 (0.82); the wall beside the door
0.1836 -> 0.1777 (0.97). So the lamp's baked light on the left wall fell by 28 to 30 percent, but V3's wall patches
fell by only 8 to 20 percent in linear light: a part of that wall's light in the frame is not the lamp's baked
group (the fill, the neon, the live lights). Which is UNKNOWN: a still of V3 with the lamp off says it
(`node src/world/bench/still.mjs --view room.v3 --lamp 0 ...`) and comes before the next number is changed.

That still was made (Dec 2 2026). MEASURED on V3's left wall, L* of r1c1/r1c2/r1c3: look 6 56.1/57.1/59.0; lamp
off 19.4/22.3/24.4; the fill alone 16.0/18.6/19.7; the picture 36.2/38.8/38.0. The lamp's baked group holds that
wall up, and in it the wide light. Looks 7 and 8 lowered it in the bake: `sides.left` 0.55 -> 0.1 -> 0.0, with
`sides.leftPower` (new; the power of the fall towards the left wall alone, `power` when it is absent) 1.5 -> 1.0.
Look 8 reads 40.7/39.4/40.5. Patch means look 6 -> 7 -> 8: V1 18.777 -> 18.293 -> 18.012, V2 16.385 -> 16.363 ->
16.355, V3 24.298 -> 21.576 -> 20.573. The four crops at look 8: wall beside the door 0.252, top strip 0.075, wall
upper right 0.122, door's pink 0.130, the pass line 3.345. Minutes, MEASURED: the lamp's group whole, film 481 s
(stills beside it), rough 524 s; the wide light's two parts alone (`--lamp-lights wide`), film 230 s.

Where two approved pictures disagree (written down, nothing built for it):

- The painted band. V1 shows a band on the back wall (top edge 1.01 m up) and on the left wall (1.09 m). V2 shows
  none on the right wall. V3 shows no sharp band on the left wall. Ruled (lead, B93): each wall follows the picture
  that shows it most fully. Built: `materials.plaster.bandOff` (ends on the right wall at z -0.5) and `bandOffLeft`
  (ends on the left wall at z -0.2). The other road, "one room, one paint job", is not built.
- The side table. T draws it 0.459 by 0.457 m, square to the room (pixels x 1054 to 1310, y 1126 to 1381 at 558
  pixels a metre); the build has it so (x 0.469 to 0.925, z 0.58 to 1.033 m, top 0.74 m). V2's copy shows a table
  top at least 1.2 m along its far edge and turned about 45 degrees (far-left corner at u 0.53 v 0.62, far edge
  leaving the frame at u 1.0 v 0.585, near-left corner at u 0.55 v 1.0). T wins for where things are (kit/00-README).

The room from nothing, one command: `bash pipeline/blender/room/make_room.sh` (Blender if it is missing, the layout
file, both sets with their light maps, the room's tests): about 17 minutes on 4 cores, 1 more the first time for
Blender. STATED: the script was written at the end of the second owner's time and was not run end to end; each of
its lines was run by hand in this round.

Not done: KTX2; bounce light stored per group for the things that move (kit/03); the fallback (not needed); more
samples for the neon's group (its grain shows as blotches on the walls from a gain of 3 up).
