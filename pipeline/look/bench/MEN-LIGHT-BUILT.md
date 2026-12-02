# The men's light on built heads (M46, B157, B167)

Written Dec 2 2026 by the fourth builder of the look, for the lead and the manager. Tree: `agent/world` on
`be2f8d04` with this work on top. Nothing here is judged: no line says a face or a light is good or finished.
Every number is MEASURED on the builder's machine (4 cores, software drawing, film tier) unless it says STATED or
UNKNOWN. Times are Mountain Time.

## What is in the game now

- `config/look.json`, `lightGroups.lamp.wide`: strength 3.0, angle 89 degrees, softness 0.1, decay 0 (it does not
  fall with distance). `lightGroups.lamp.bounce.strength`: 4.0 -> 1.0. Both numbers went in on the lead's word
  (B167, 10:27 AM). `lightGroups.fill.live` stays 1.5 (M46: not raised).
- `src/world/lights.ts`: a second spot, `world.light.lamp-wide`, at the lamp's place and aim, with no shadow. Its
  strength is the lamp's level times the key, so it dims and goes out with the lamp. The lamp's own spot keeps its
  one shadow. No second live shadow was built.
- `tests/world.lights.test.ts` (5 tests): the key is read; no shadow on the wide light; strength 0 at lamp level 0;
  it follows the lamp's place; the bounce is read from the file. `tests/world.bench.test.ts` (4 tests): the game's
  own address builds no bench and hides nothing; the bench word `men` builds no card and hides nothing.

## How the heads were stood and read

- The head's file: `out/work/sal-head.film.glb` (sha256 c625a318...28d0, given by the lead, never committed).
  The same file stands at all three places.
- The bench word `men` (`src/world/bench/men.mjs`, the lead's ruling B157): the game's own room, table and men
  stay drawn; no grey card. For a still the stand-in heads are hidden and the built head stands on each one's
  middle, turned to the table's middle. The cigar is hidden at Vince and Donnie.
- Eye heights, with their source: Sal 1.302 m (STATED by the lead). Vince 1.368 m and Donnie 1.305 m: MEASURED as
  the stand-in head's middle (1.348, 1.285) plus 0.020 m; the lead's 1.370 and 1.310 are these to the nearest
  5 mm (ruling 2 of 10:08 AM).
- Stood at (room metres): Sal -0.0009, 1.302, -0.8141, turn 0.07 degrees; Vince -0.7913, 1.3682, 0.0048, turn
  90.35; Donnie 0.7715, 1.3046, -0.0100, turn -89.25. The bulb: 0.005, 1.61, -0.007. So the bulb is 0.25 to 0.31 m
  above the eyes and 0.83 to 0.87 m away: its light reaches a face 17 to 21 degrees above level.
- Stills: close, 1280 x 1280, from the seat (0, 1.2, 0.9), aimed at the head's middle, 0.30 m tall; and the seat's
  V1 at 2720 x 1530. From the seat Sal is seen from the front, Vince from his right, Donnie from his left.
- Boxes (points on the head's file, in metres from its origin, drawn through the still's camera): forehead
  (0, 0.055, 0.016) 18 mm; cheek (+-0.062, -0.032, 0.027) 16 mm; under the brow (+-0.04, 0.014, 0.027) 10 mm;
  under the nose (0, -0.061, 0.05) 10 mm, moved 11 mm to the seen side in a side view; under the chin
  (0, -0.158, 0.012) 14 mm; the eye (+-0.04, 0, 0.014) 26 x 10 mm. The wall box is a share of the still beside
  the head. L* a* b* is the mean of the box in linear light under D65 (`src/world/bench/boxes.py`).

## The same boxes on the copies of the approved pictures (my boxes, set by eye on grids)

| picture | man | forehead | cheek to the lamp | wall | under brow | under nose | under chin |
| --- | --- | --- | --- | --- | --- | --- | --- |
| V1 | Sal | 75.0 | 61.2 | 55.6 | 42.2 | 39.5 | 28.6 |
| V1 | Vince | 69.3 | 70.4 | 49.9 | 41.3 | 19.7 | not read |
| V1 | Donnie | 60.5 | 71.4 | 55.6 | 31.3 | not read | not read |
| F1 | Sal | 77.8 | 52.3 (66.2 on the cigar's side) | not read | 42.1 | 58.7 | 34.7 |

The pictures were copied to `out/work/world/refs/` first; nothing inside `references/approved/` was opened by a tool.

## The tries, lamp on (L* of each box; 0 pixels at 255 in the skin's boxes in every row)

In every table of this record "at 255" and "0 pixels at 255" count the SKIN boxes only. The eye boxes do hold
pixels at 255 with the lamp on: see "Added 10:58 AM: WORSE FIRST, the eyes" below.

A try's name: `d0` the wide light does not fall with distance, `d2` it falls as a plain bulb's does (the number is
then candela); the number after it is the wide light's strength; `b25` and `b50` the bounce at a quarter and a half
of 4.0 (1.0 and 2.0). `base` is the game before this work. `up05` is the fact below. Stills: `m46/tries.heads.lamp-on.jpg`.

| try | man | forehead | cheek to the lamp | wall behind | under brow | under nose | under chin | eye box | at 255 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| base | sal | 32.8 | 49.9 | 60.8 | 43.1 | 53.1 | 50.2 | 42.2 | 0 |
| base | vince | 37.1 | 39.4 | 28.4 | 42.6 | 44.1 | 49.7 | 42.4 | 0 |
| base | donnie | 35.6 | 56.9 | 52.9 | 47.0 | 61.3 | 47.0 | 46.3 | 0 |
| d0-0.764-b25 | sal | 37.6 | 51.8 | 60.8 | 40.2 | 51.3 | 28.1 | 33.5 | 0 |
| d0-0.764-b25 | vince | 41.3 | 39.5 | 28.4 | 38.9 | 40.6 | 35.1 | 32.2 | 0 |
| d0-0.764-b25 | donnie | 40.4 | 56.8 | 52.9 | 43.6 | 59.7 | 31.0 | 36.8 | 0 |
| d0-1.528-b50 | sal | 54.7 | 62.9 | 60.8 | 56.0 | 59.3 | 39.2 | 44.6 | 0 |
| d0-1.528-b50 | vince | 55.9 | 55.0 | 28.4 | 55.1 | 51.8 | 43.8 | 45.6 | 0 |
| d0-1.528-b50 | donnie | 56.0 | 66.1 | 52.9 | 57.7 | 66.0 | 38.3 | 47.5 | 0 |
| d0-1.528-b25 | sal | 52.0 | 60.9 | 60.8 | 52.2 | 57.1 | 30.3 | 40.6 | 0 |
| d0-1.528-b25 | vince | 53.6 | 51.8 | 28.4 | 51.1 | 48.7 | 38.0 | 40.9 | 0 |
| d0-1.528-b25 | donnie | 53.6 | 64.1 | 52.9 | 54.1 | 64.2 | 32.2 | 43.3 | 0 |
| d0-2.3-b50 | sal | 63.5 | 69.0 | 60.8 | 63.4 | 63.5 | 40.8 | 48.7 | 0 |
| d0-2.3-b50 | vince | 63.6 | 62.8 | 28.4 | 62.7 | 57.4 | 46.0 | 50.5 | 0 |
| d0-2.3-b50 | donnie | 64.2 | 71.0 | 52.9 | 64.4 | 69.4 | 39.3 | 51.6 | 0 |
| d0-2.3-b25 | sal | 61.6 | 67.5 | 60.8 | 60.6 | 61.7 | 32.3 | 45.5 | 0 |
| d0-2.3-b25 | vince | 62.0 | 60.5 | 28.4 | 59.8 | 54.9 | 40.7 | 46.9 | 0 |
| d0-2.3-b25 | donnie | 62.5 | 69.5 | 52.9 | 61.7 | 67.9 | 33.5 | 48.1 | 0 |
| d0-3.0-b50 | sal | 69.1 | 73.1 | 60.8 | 68.4 | 66.7 | 42.1 | 51.6 | 0 |
| d0-3.0-b50 | vince | 68.7 | 68.0 | 28.4 | 67.8 | 61.5 | 47.9 | 53.9 | 0 |
| d0-3.0-b50 | donnie | 69.5 | 74.5 | 52.9 | 69.0 | 71.9 | 40.2 | 54.4 | 0 |
| d0-3.0-b25 | sal | 67.7 | 72.0 | 60.8 | 66.2 | 65.1 | 34.1 | 48.9 | 0 |
| d0-3.0-b25 | vince | 67.5 | 66.2 | 28.4 | 65.5 | 59.4 | 42.9 | 50.9 | 0 |
| d0-3.0-b25 | donnie | 68.2 | 73.3 | 52.9 | 66.9 | 70.6 | 34.5 | 51.5 | 0 |
| d2-1.15-b25 | sal | 53.4 | 60.9 | 60.8 | 53.3 | 57.5 | 29.7 | 40.8 | 0 |
| d2-1.15-b25 | vince | 56.8 | 54.1 | 28.4 | 54.5 | 51.0 | 37.8 | 42.6 | 0 |
| d2-1.15-b25 | donnie | 57.2 | 65.4 | 52.9 | 57.0 | 65.4 | 32.1 | 44.6 | 0 |
| d2-1.75-b50 | sal | 65.1 | 69.1 | 60.8 | 64.6 | 64.1 | 40.1 | 49.0 | 0 |
| d2-1.75-b50 | vince | 67.0 | 65.2 | 28.4 | 66.0 | 59.9 | 45.9 | 52.2 | 0 |
| d2-1.75-b50 | donnie | 67.8 | 72.5 | 52.9 | 67.3 | 70.8 | 39.2 | 52.9 | 0 |
| d2-1.75-b25 | sal | 63.3 | 67.6 | 60.8 | 62.1 | 62.4 | 31.5 | 45.9 | 0 |
| d2-1.75-b25 | vince | 65.6 | 63.2 | 28.4 | 63.5 | 57.7 | 40.5 | 48.9 | 0 |
| d2-1.75-b25 | donnie | 66.4 | 71.1 | 52.9 | 65.0 | 69.4 | 33.3 | 49.7 | 0 |
| d2-2.25-b50 | sal | 70.4 | 73.0 | 60.8 | 69.4 | 67.2 | 41.3 | 51.8 | 0 |
| d2-2.25-b50 | vince | 71.7 | 70.2 | 28.4 | 70.9 | 63.9 | 47.6 | 55.5 | 0 |
| d2-2.25-b50 | donnie | 72.7 | 75.8 | 52.9 | 71.7 | 73.3 | 40.0 | 55.7 | 0 |
| d2-2.25-b25 | sal | 69.1 | 71.8 | 60.8 | 67.4 | 65.7 | 33.0 | 49.1 | 0 |
| d2-2.25-b25 | vince | 70.7 | 68.6 | 28.4 | 69.0 | 62.1 | 42.5 | 52.7 | 0 |
| d2-2.25-b25 | donnie | 71.7 | 74.7 | 52.9 | 69.9 | 72.1 | 34.2 | 53.0 | 0 |
| d0-2.6-b25 | sal | 64.4 | 69.6 | 60.8 | 63.2 | 63.3 | 33.1 | 47.1 | 0 |
| d0-2.6-b25 | vince | 64.5 | 63.1 | 28.4 | 62.4 | 57.0 | 41.7 | 48.7 | 0 |
| d0-2.6-b25 | donnie | 65.2 | 71.2 | 52.9 | 64.1 | 69.1 | 33.9 | 49.7 | 0 |
| up05-d0-2.3-b25 | sal | 61.8 | 68.0 | 60.8 | 52.7 | 59.7 | 25.8 | 38.5 | 0 |
| up05-d0-2.3-b25 | vince | 62.1 | 58.9 | 28.4 | 50.7 | 51.4 | 31.8 | 37.2 | 0 |
| up05-d0-2.3-b25 | donnie | 62.1 | 68.2 | 52.9 | 53.3 | 65.7 | 29.7 | 40.2 | 0 |
| up05-d0-3.0-b25 | sal | 68.0 | 72.4 | 60.8 | 58.0 | 62.7 | 25.8 | 41.2 | 0 |
| up05-d0-3.0-b25 | vince | 67.7 | 64.6 | 28.4 | 56.0 | 55.3 | 31.8 | 40.4 | 0 |
| up05-d0-3.0-b25 | donnie | 67.9 | 71.9 | 52.9 | 58.0 | 68.0 | 29.7 | 42.6 | 0 |

What the table says:

- Today (base) every forehead is under its cheek and under the boxes below it: the faces are lit from below. The
  box under the chin is 47 to 50 and greenish (a* +3 to +8).
- Sal's forehead first stands above his wall at 2.3 (by 0.8 L*). At 3.0 it is 6.9 above. At twice the bench's
  amount (1.528) it is 8.8 under.
- At 3.0 the foreheads are 67.5 to 68.2; V1's copy has them at 75.0, 69.3 and 60.5.
- With the bounce at 1.0 the box under the chin is 32 to 43 with a* +9 to +16; at 2.0 it is 39 to 48.
- All three heads are 0.83 to 0.87 m from the bulb, so a light that falls with distance gives the same within 2 to
  4 L* at about 0.7 times the number. The key is the plain one: one strength, no fall.

## WORSE FIRST: one line of M46 that no try holds

M46 asks for the boxes under the brow, the nose and the chin to be darker than the lit boxes. In every try only the
box under the chin is. At 3.0 the box under the brow is within 2 L* of the forehead (Sal 66.2 against 67.7, Vince
65.5 against 67.5, Donnie 66.9 against 68.2); the box under the nose is 2.6 and 8.1 under at Sal and Vince and 2.4
above at Donnie. MEASURED cause: the light reaches a face only 17 to 21 degrees above level (the places above), and
the wide light has no shadow, so the brow and the nose keep nothing off the skin below them. The lamp's own spot
(72 degrees, with the shadow) ends about where the foreheads sit.

A FACT ONLY, outside M46's words (M46 puts the wide light at the bulb), not built and not proposed: the same wide
light 0.5 m above the bulb, strength 3.0, bounce 1.0 (rows `up05`): forehead unchanged (68.0, 67.7, 67.9), under the
brow 58.0, 56.0, 58.0 (about 10 under the forehead), under the chin 25.8, 31.8, 29.7. Still:
`m46/fact.light-0.5m-higher.jpg`. Whether the light's place may move is the manager's call (the lead took it to him
at 10:27 AM).

## Lamp off

- Before and after are the same picture to the pixel (largest difference of a pixel 0, close stills and V1): the
  wide light and the bounce go out with the lamp.
- Head against the wall behind it: Sal forehead 3.7, cheek 4.7, wall 17.5; Donnie 7.1, 3.8, wall 11.6; Vince cheek
  7.0, wall 11.9; Vince's forehead box is 14.8 with a* +32: that box lies on the pink edge.
- The eyes: the lightest twentieth of the eye's box is L* 5.8 at Sal (the skin round it 2.4), 12.0 at Vince (4.6),
  6.6 at Donnie (2.7). M46 gives no number for "found", so this record does not say the eyes are found. The still
  (`m46/tries.heads.lamp-off.jpg`) went to the lead for the manager's reading at 10:25 AM. If he says they are not
  found, M46 says it is mended at the eyes (the head's builder), not by a room fill.

## In the game: the built heads with the two numbers in (not a try on the page)

The stills `built.on.*.png` and `built.off.*.png` are drawn with the page's own lights (`--trials` with
`"built": true`). MEASURED: each is the same picture to the pixel as the try at 3.0 with the bounce at 1.0
(largest difference of a pixel 0), so the rows `d0-3.0-b25` above are the game's rows. Stills:
`m46/built.heads.jpg` (lamp on above lamp off) and `m46/built.v1.jpg`.

## The seat stills V1 to V3 of the game (the stand-in men), before and after

`node tools/still.mjs --view room.vN --preset hand.before-draw --format 2720x1530 --tier film`, then
`node tools/measure.mjs patches --frame STILL --picture out/work/world/refs/VN.png --view room.vN` (the copies, not
the approved files). Lower is nearer the picture. Before is `be2f8d04` (look 9: the same three means as the third
builder's record).

| still | mean before | mean after | patches that moved by more than 0.5 (distance before -> after; the frame's L* before -> after; the picture's L*) |
| --- | --- | --- | --- |
| V1 | 14.686 | 16.053 | r1c1 15.6 -> 26.9 (39.3 -> 58.9; 36.3). r1c5 12.0 -> 18.4 (40.3 -> 55.2; 41.9). r2c3 8.1 -> 11.4 (52.7 -> 57.4; 47.6). r2c5 18.9 -> 23.9 (20.6 -> 13.2; 36.6). r2c1 18.5 -> 17.4. r3c1 31.4 -> 29.8. r3c5 24.5 -> 21.6. |
| V2 | 15.333 | 15.873 | r1c2 8.3 -> 15.7 (59.3 -> 68.4; 54.3). r2c2 10.8 -> 11.6. |
| V3 | 18.859 | 19.145 | r1c4 16.8 -> 19.3 (40.7 -> 31.0; 49.6). r2c4 9.3 -> 11.1. |

WORSE FIRST: all three means rose. Why (SEEN on the stills with the patches drawn, `out/work/world/m46/game/patches-sheet.jpg`):
every patch that rose lies on a stand-in man, and no patch of the room moved (the room's light is baked; the wide
light and the bounce are live and reach only what moves). V1 r1c1 lies on Vince's stand-in head and r1c5 on
Donnie's: a pale clay ball much larger than a head, now lit from the bulb (M46 names these two). V1 r2c3 lies on
Sal's stand-in arms and hands over the table. V2 r1c2 lies on Donnie's stand-in head. V1 r2c5 and V3 r1c4 lie on a stand-in's dark side
turned from the bulb, which got darker because the bounce from below is lower. M46 says the amounts are set on a
built head from the seat, not on the stand-ins and not by V1's mean.

The same measure on the bench's V1 with the built head at the three places (the stand-in heads hidden, the rest
of the men still stand-ins; `base.on.v1.png` against `built.on.v1.png`): the mean FELL, 14.032 -> 13.761. r1c1
(Vince's head) 11.5 -> 8.7 (the frame's L* 27.3 -> 42.1; the picture 36.3). r1c5 (Donnie's head) 8.8 -> 12.5
(46.3 -> 51.2; the picture 41.9): this one rose. r2c3 8.1 -> 11.4, r2c1 17.9 -> 15.5, r2c5 16.9 -> 15.5, r3c1 and
r3c5 as in the game. What the patches read with whole built men is UNKNOWN until the men are built.

## The frame's cost, before and after (`node src/world/bench/cost.mjs`, room.v1 at 1280 x 720, software drawing, 4 cores)

| still | samples | draws a sample | triangles a sample | textures | programs | drawn in, before (10:28 AM) | drawn in, after (10:39 AM, alone) | after, first run (10:32 AM, not alone) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| film | 16 | 638 | 391606 | 18 | 17 | 12.51 s | 12.44 s | 12.93 s |
| preview | 4 | 638 | 391606 | 18 | 17 | 4.42 s | not drawn again | 4.41 s (alone) |
| rough, first | 1 | 638 | 55291 | 18 | 17 | 1.92 s | 2.03 s | 2.16 s |
| rough, second | 1 | 638 | 55291 | 18 | 17 | 1.93 s | 1.88 s | 2.24 s |

Draws, triangles, textures and programs are the same before and after on every tier (one more light draws
nothing by itself; it adds work to each lit pixel). The seconds, drawn alone: film 12.51 -> 12.44 s, preview 4.42
-> 4.41 s, rough 1.92 and 1.93 -> 2.03 and 1.88 s. The two rough stills of one run differ by 0.15 s, so no
change is read from these numbers. The first run after the change was not alone (a small copy and a short Python
script ran beside it) and is kept here only so that nothing is hidden. A headset's cost is UNKNOWN (no headset has
run the game). No second shadow was built, so M46's line on a second live shadow's cost does not come up.

## kit/03's check "a man's shadow falling on the table and the wall": what falls today

Asked by the lead: a still of what falls today from the lamp's own shadow with the head there; no second shadow
built. Two stills of V1 from the seat, lamp on, the game's lights: the built head at the three places
(`built.on.v1.png`) and no head at all (`built.on.v1.nohead.png`, `--heads 0`). Sheet: `m46/shadow.v1.jpg`.

MEASURED: 6.28 % of the still's pixels change by more than 2 of 255, and every one of them lies in three
clusters that are the three heads themselves (x 9 to 474, 1292 to 1428, 2199 to 2641 of 2720). Outside the heads
no pixel changes: the head throws NO shadow on the table or on the wall in this still. The room does take the
shadow of what moves (`src/scenes/room/shapes.ts`, `receiveShadow` on what wears the light map), and the bench's
head does cast one (`castShadow`). Why none falls, from the numbers: the lamp's spot is 72 degrees wide and its
shadow picture covers 0.7 of that (`shadowFocus`), about 50 degrees from straight down; the heads sit about 71
degrees from straight down, at the cone's edge, where the lamp's own light is near nothing. NOT MEASURED: the
shadow of a man's body, arms or hands (the stand-ins' shadows are in both stills alike), and V2 and V3.

So kit/03's check is not met by a head today, and M46 (4) says the wide light has no shadow. A second live shadow
is not built; its cost on each tier is UNKNOWN.

## The head's own dark block by the ear

SEEN in every still, before and after: a dark block on the side of the head by the ear. The head builder's answer
through the lead (10:40 AM, STATED from `pipeline/blender/sal/sal.json`, `sculpt.reliefs`): it is the relief named
"fringe", the clay hair at the sides and back. It is the head's, not the light's: not lit for, not hidden, and no
box of this record lies on it.

## SEEN, cause UNKNOWN, not this folder's

In V1 with the lamp off the table's stand-in things (the felt, the chips, the cards, the papers) stay light.

Added 11:04 AM, READ in the code, not proven by a still: `src/scenes/table/draw.ts` draws the table's stand-in
things with `THREE.MeshBasicMaterial` (lines 38 to 42 and 290), and no file under `src/scenes/table/` names
`worldMaterial`. STATED from three.js's own description: that material takes no light. So the likely cause is
that these things do not wear the look's material yet (kit/REQUESTS.md row 5 asks it of their owners). It is
the table's owner's; nothing of it was changed here.

## Added 10:58 AM: WORSE FIRST, the eyes with the lamp on (pixels at 255)

The tables above count pixels at 255 in the SKIN boxes only (0 in every row). The eye boxes were not counted
there. MEASURED on the close film stills (1280 x 1280, about 0.23 mm a pixel), lamp on, each eye box as above:

| man, eye | before: at 255 | before: over L* 90 | before: lightest hundredth | 3.0 / 1.0: at 255 | 3.0 / 1.0: over L* 90 | 3.0 / 1.0: lightest hundredth |
| --- | --- | --- | --- | --- | --- | --- |
| Sal, his left | 0 of 5,220 | 4 | 70.8 | 4 | 26 | 89.9 |
| Sal, his right | 0 of 5,220 | 5 | 71.1 | 4 | 23 | 89.3 |
| Vince, the seen eye | 5 of 5,428 | 4 | 65.1 | 12 | 19 | 87.3 |
| Donnie, the seen eye | 16 of 5,474 | 11 | 77.0 | 13 | 11 | 86.5 |

SEEN on the sheet `m46/eyes.lamp-on.jpg` (left column before, right column 3.0 / 1.0; rows Sal's two eyes, Vince,
Donnie): on Sal a white spot at the top edge of each iris, there before and larger after; on Vince and Donnie a
pink spot in the pupil before and after (the neon's colour), and on Vince a white spot more after. Whether a
spot of a light in an eye counts under M46's "nothing clipping" is UNKNOWN here: it is the manager's reading.
No number was changed for it. In V1 (2720 x 1530) the eyes are far smaller; the spot was not read there.

The first owner's step 4 asked: "check the lamp's highlight from a seat once Sal sits under the lamp". This is
that check for the built head at Sal's place: seen from the seat, numbers above.

## Added 10:58 AM: the same stills on the merged tree

After the push the branch held main's c5438246 (tip adf7c048). `bash pipeline/look/bench/m46/game.sh merged`
(10:42 AM, 2 min 40 s): V1, V2 and V3 are the same as "after" pixel for pixel (0 of 4,161,600 pixels differ in
each), the patches the same (16.053, 15.873, 19.145). The cost moved by main's work on the table's draws, not by
the light: draws a sample 638 -> 234, triangles 391,606 -> 391,986 (film) and 55,291 -> 55,671 (rough), programs
17 -> 18, geometries 132 -> 107; drawn in: film 12.35 s, rough 2.07 and 1.97 s. The three close stills of the
built heads are also the same as before the merges, pixel for pixel.

## The fifth builder's rows (Dec 2 2026, 11:42 AM to 12:16 PM MT): the height of the wide light, and a shadow on it

All on the lead's head files stood at the three men's places (`src/world/bench/men.mjs`), close film stills 1280 px
a side, lamp on, L*; Sal, Vince, Donnie. Lit boxes: forehead, cheek. Shadow boxes: under the brow, the nose, the
chin. The lead's line for a pick (12:01 PM): every shadow box under every lit box for all three men; no shadow box
under L* 20; no lit box more than 2 L* under today's; nothing at 255 on skin; of the rows that hold, the lowest.

WORSE FIRST: no row without a shadow holds the line. Donnie's box under the nose stands over his forehead at every
height. From 0.625 m up Vince's cheek is more than 2 L* under today's.

| the wide light (strength 3, decay 0) | forehead | cheek | under brow | under nose | under chin | shadows under lit | draws a sample |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today: at the bulb, no shadow | 67.7, 67.5, 68.2 | 72.0, 66.2, 73.3 | 66.2, 65.5, 66.9 | 65.1, 59.4, 70.6 | 34.1, 42.9, 34.5 | yes, yes, NO | 234 |
| at the bulb, a shadow (trial A) | - | - | 65.4, 64.4, 64.8 | 64.2, 58.8, 70.4 | 25.8, 32.2, 29.7 | yes, yes, NO | 272 |
| 0.5 m up, no shadow | 68.0, 67.7, 67.9 | 72.4, 64.6, 71.9 | 58.0, 56.0, 58.0 | 62.7, 55.3, 68.0 | 25.8, 31.8, 29.7 | yes, yes, NO | 234 |
| 0.625 m up, no shadow | 67.7, 67.3, 67.4 | 72.3, 63.8, 71.4 | 55.8, 53.5, 55.7 | 62.3, 54.7, 67.5 | same | yes, yes, NO | 234 |
| 0.75 m up, no shadow | 67.2, 66.8, 66.9 | 72.1, 63.1, 70.9 | 53.7, 51.0, 53.6 | 62.0, 54.1, 67.2 | same | yes, yes, NO | 234 |
| 0.875 m up, no shadow | 66.7, 66.4, 66.4 | 71.9, 62.4, 70.4 | 51.8, 48.7, 51.7 | 61.7, 53.7, 66.9 | same | yes, yes, NO | 234 |
| 1.0 m up, no shadow | 66.3, 65.9, 66.0 | 71.7, 61.7, 70.0 | 50.0, 46.7, 50.0 | 61.4, 53.3, 66.7 | same | yes, yes, NO | 234 |
| 1.25 m up, no shadow | 65.3, 65.0, 65.1 | 71.2, 60.5, 69.2 | 46.9, 43.3, 47.3 | 61.0, 52.6, 66.3 | same | yes, yes, NO | 234 |
| 0.5 m up, a shadow cut to the heads' height (trial B) | 68.0, 67.7, 67.9 | 72.4, 64.6, 71.9 | 50.9, 48.7, 51.2 | 51.5, 46.3, 62.8 | 25.8, 31.8, 29.7 | yes, yes, yes | 260 |

- The bulb is 1.61 m up and the ceiling 2.6 m: 1.0 m up is 0.01 m over the ceiling. The wide light has no body, so
  nothing is seen of that, but say it if a height over 0.99 m is ever asked.
- The wall boxes do not move in any row (60.8, 28.4, 52.9): the wall's light is baked. 0 pixels at 255 on skin in
  every row. No shadow box under L* 20 (lowest 25.8). The chin's box does not move with the height.
- A shadow with the lamp's own bias numbers (-0.002, 0.012) changed no box of a face. The numbers that do:
  bias -0.0005, normal bias 0.003.
- kit/03's check "a man's shadow on the table and the wall": with trial A (the room's baked light reads the wide
  light's shadow too) the head's shadow falls on the wall behind Sal's neck (rows 1065 to 1218 of 1280 in his close
  still); none on the table.

The frame's cost (`node src/world/bench/cost.mjs`, room.v1 at 1280x720; the preview still by hand with the same
call, as the lead allowed):

| tree | draws a sample | triangles film / rough | textures | film | preview | rough, first / second |
| --- | --- | --- | --- | --- | --- | --- |
| today | 234 | 391,986 / 55,671 | 18 | 13.37 s | 4.54 s | 2.04 / 1.98 s |
| trial A: a shadow as deep as the lamp's reach | 272 | 394,398 / 58,083 | 20 | 15.09 s | 5.12 s | 2.09 / 2.08 s |
| trial B: 0.5 m up, the shadow's box 0.58 to 1.05 m | 260 | 393,318 / 57,003 | 20 | 13.51 s | 4.85 s | 2.89 / 2.18 s |

Trial B's 26 more draws are 1,332 triangles: which 26 things they are I did not list (UNKNOWN).

How a light's casters can be cut (reading of `node_modules/three/src/renderers/webgl/WebGLShadowMap.js`): line 511
tests a caster against the VIEW camera's layers, not the shadow camera's, so layers cannot cut one light's casters.
Line 515 draws a caster only if it meets the shadow camera's box. So the cut is the shadow camera's own near and
far: with the light 2.11 m up, near 0.58 m and far 1.05 m keep the band from 1.53 m (the shade's rim) down to
1.06 m (crowns stand at most 1.48 m up, chins at least 1.12 m, the felt at 0.74 m).

The trial trees, line for line (never pushed):
- Trial A, `src/world/lights.ts`: in place of `wide.castShadow = false;`: `wide.castShadow = true;`,
  `wide.shadow.mapSize.set(g.lamp.shadowMapPx, g.lamp.shadowMapPx);`, `wide.shadow.bias = -0.0005;`,
  `wide.shadow.normalBias = 0.003;`, `wide.shadow.focus = 0.9;`, `wide.shadow.radius = g.lamp.shadowRadius;`,
  `wide.shadow.camera.near = 0.1;`, `wide.shadow.camera.far = g.lamp.reachM;`; and after
  `wide.intensity = live.wide;`: `wide.castShadow = live.wide > 0;`. In `src/world/materials.ts` the baked
  material's shade became `min(shade, getShadow(spotShadowMap[1] ...))` so that the walls take the shadow.
- Trial B: trial A's lines in `lights.ts` with near 0.58 and far 1.05, and `wide.position.y += 0.5;` after
  `wide.position.copy(lamp.position);`. `materials.ts` not touched.

The seat's still room.v1 with the built heads stood (film, 2720x1530, lamp on), V1's 15 patches against the copy:

| row | mean | r2c5 (at Donnie's place) | r2c1 (at Vince's place) | r1c5 | r2c3 | r3c1 | r3c5 | r1c1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 13.761 | 15.464 | 15.506 | 12.542 | 11.417 | 29.841 | 21.593 | 8.719 |
| 0.5 m up, no shadow | 13.914 | 17.304 | 16.726 | 14.209 | 10.238 | 29.266 | 21.345 | 8.301 |
| 0.5 m up, the cut shadow | 14.094 | 19.350 | 17.759 | 14.209 | 10.238 | 29.266 | 21.345 | 7.917 |

WORSE: the mean and the patches r2c5, r2c1 and r1c5 stand farther from the copy with both. In r2c5 the frame's L* is
21.7, 19.8, 17.6 against the copy's 36.6; in r2c1 26.1, 24.9, 23.8 against 41.5. The men in this still are stand-in
bodies with built heads.

Lamp off (room.v1 at 1360x765, film): the height alone against today 0 of 1,040,400 pixels differ; trial B against
today 0 differ. Both go out with the lamp.

Eyes at 255 on the seat's still: Vince R 2 with both (today 4); Donnie L 5 and R 3 (the same as today); Sal 0.

A body that reaches into the band (by reading; not drawn): nothing on the wall (its light is baked and reads the
lamp's shadow only); a hand lifted to a face shades that man's own face where it stands between the light and the
face; another man's face only if the hand stands on the line from the light (over the table's middle, 2.11 m up) to
that face; what is under 1.06 m casts none in this light and takes none.

### After the two commits (the fifth builder, 12:28 to 12:50 PM; all MEASURED)

- What is walked into the cut shadow's picture: 26 things with the three stand-ins, 18 of them not heads, 6 of them
  (the lower arms) wholly under the band; mended in `efdd7c55` (a thing's own box against the picture's box): 20
  things, draws a sample 260 to 254, the four stills byte for byte the same.
- Skin at 255 in the page's own drawing: none, on film, preview and rough, under main's light and the tip's.
- THE BAND'S FLOOR IS SEEN AS A STEP ON A BUILT BODY: the head's shade on Sal's back ends level at 1.06 m (9 steps
  of 255 in 8 rows from behind; 9 to 12 steps in 4 to 6 rows from his right; nothing on his chest from the seat).
  Not mended. The numbers, the cameras and the ways to measure are in `src/world/HANDOVER.md`, the fifth owner's
  part, "The band's floor on a built body" and step 1 of its last list.
