# The built Sal's eyes: the point of light (the manager's M70)

The seventh look builder, Dec 2, 2026. Every number below is MEASURED by me on this machine unless it says STATED
or UNKNOWN. Software drawing (SwiftShader); a headset is UNKNOWN.

## What was built from

- The world: `agent/world` at `2b63de73` (d5a56da0 with main 9012fed4 merged) for "before"; the same with this
  commit's `src/world/lights.ts`, `src/world/materials.ts` and `config/look.json` for "after".
- The built head: `agent/blender-look` at `36f82adc`, `sal-head.film.glb`, sha256
  `8a8b33f72827393eacb78afc350d5ee8e60432fc1a6d65c67add4f2410d6cae0`, 7,223,336 bytes.
- The built body: `agent/blender-sal` at `8f5a3509`, the film body.
- The scene: `agent/scene-sal` at `6e11de5e`, with the world merged into a scratch tree that is never pushed.
- The page: the scene's bench page, in a scratch copy that also hands out the lamp's level
  (`scratch/bench7.page.ts.patch`), `bench7.html?files=out/work&still=1&tier=film`, performance `rest`.
- The camera: the player's eye (0, 1.2, 0.898), aimed between his eyeballs, 10.42 degrees high, 1280 by 1280,
  1.573 m from the eyes. These are `bench.shots.mjs --only eyes`'s own camera and boxes.
- The boxes: 116 by 45 (5,220 pixels), his left at 794,618 and his right at 370,618.
- Made by `node out/work/eyes7/shoot.mjs --to DIR --shots "on:1:,off:0:"` in the scratch tree (`scratch/shoot.mjs`;
  75 s for two stills; it starts its own vite on port 5207 and its own browser and closes that browser by its handle).

## The cause

| what | number |
| --- | --- |
| the eyeball's radius | 22.0 mm in the file, 25.96 mm in the room (scale 1.18); it is a ball, with no cornea |
| the bulb | at (0, 1.61, 0): 26.4 degrees above level from the eyes, 0.725 m away |
| the bulb's mirror point on the ball, from the player's eye | 6.54 mm above the ball's middle (the ball's normal leans 14.49 degrees) |
| the open eye, from the player's eye | from 11.5 mm under the ball's middle to 2.0 mm over it (the upper lid's edge at 2.5) |
| what is in front of the mirror point | 14.4 mm of the head's skin (a ray from the camera to the point) |
| the pupil | 3.8 mm in radius in the file, 4.5 in the room; the iris 9.4 / 11.1 |
| the file's normals on the ball | a ball's, but for the pupil's pole: its 24 points lean 2.52 degrees |

So the lamp's point is drawn on the ball where the upper lid covers it. The eyes' word (`eyesFromBulb`) was on
and worked: the point was in the wrong place for this head, not missing from the light.

## The mend: one key, no light, no draw, no pass more

`config/look.json`, `lightGroups.lamp.wide.eyesPoint`: `{ "cornea": 0.1, "roughness": 0.1 }`, read only while
`eyesFromBulb` is on. In `src/world/lights.ts`, for a material that says the eyes' word and not the world's own
stand-in word (`W_EYE_OWN_POINT`), the wide light's mirror term alone is worked out with the normal of a dome whose
radius is 0.1 of the ball's: the point keeps the ball's size and takes the place a cornea would give it, 0.67 mm
over the ball's middle. The ball's own normal there comes from the pixel's place and the node's middle, not from
the file's normals (a point at the pole drawn with the file's normals was a wedge). `roughness` is the least
roughness of that one term (the eye's own is 0.06). Everything else on the eye is lit as it was. The world's own
stand-in men say `W_EYE_OWN_POINT` and keep three.js's own lines.

It is a stand-in for a cornea in the file. The head's owner has the numbers for a lid or a cornea that would bring
the true point into the open eye (sent Dec 2, 4:03 PM MT).

## The measure

`eyes.sheet.png`: both eyes, before and after, lamp on and lamp off; the band of the still at 2 times and each
box at 4 times, nearest pixel (`sheet.py`). `eyes.*.band.png`: the same four bands, lossless, 620 by 120 from
330,580. Counts by `point.py` and by `src/world/bench/eyes.py box`.

| still | eye | pixels at 255, any channel | at 255, all three | the point's spot at 255 | its spot of L* 90 and more | share of the box's width | lightest L* |
| --- | --- | --- | --- | --- | --- | --- | --- |
| before, lamp on | his left | 0 | 0 | none | none (the white of the eye is 255 px, 14 by 25) | 0 | 91.8 |
| before, lamp on | his right | 0 | 0 | none | none (the white: 259 px, 15 by 25) | 0 | 91.8 |
| before, lamp off | his left | 0 | 0 | none | none | 0 | 9.1 |
| before, lamp off | his right | 0 | 0 | none | none | 0 | 10.9 |
| after, lamp on | his left | 9 | 6 | 9 (3 by 3), middle at 852,636 | 37 (7 by 7) | 0.060 | 100.0 |
| after, lamp on | his right | 9 | 6 | 9 (3 by 3), middle at 427,636 | 37 (7 by 7) | 0.060 | 100.0 |
| after, lamp off | his left | 0 | 0 | none | none | 0 | 9.1 |
| after, lamp off | his right | 0 | 0 | none | none | 0 | 10.9 |

The test asked: at least one pixel at 255, about 0.06 of the eye's width, no more than 20 pixels at 255. Lamp on:
9 pixels, 0.060, in each eye. With the file's own materials (`--eyes file`, no word) before: 0 pixels at 255,
lightest L* 86.9 / 86.2.

The numbers tried (lamp on, left / right):

| cornea | roughness | pixels at 255 | share of the box's width |
| --- | --- | --- | --- |
| 0.08 | the eye's own | 5 / 5 | 0.043 / 0.034 |
| 0.1 | the eye's own | 5 / 5 | 0.043 / 0.043 |
| 0.12 | the eye's own | 6 / 6 | 0.043 / 0.043 |
| 0.15 | the eye's own | 5 / 6 | 0.043 / 0.043 |
| 0.2 | the eye's own | 6 / 6 | 0.034 / 0.034 |
| 0.1 | 0.065 | 6 / 6 | 0.043 / 0.043 |
| 0.1 | 0.075 | 7 / 8 | 0.043 / 0.043 |
| 0.1 | 0.09 | 9 / 9 | 0.060 / 0.052 |
| 0.1 | 0.1 (kept) | 9 / 9 | 0.060 / 0.060 |
| 0.1 | 0.12 | 9 / 9 | 0.060 / 0.069 |

## What it costs: the three tiers, before and after

The room from the first seat, frame 33 of `hand.before-draw`, 1280 by 720
(`node src/world/bench/still.mjs --view room.v1 --lamp 1 --format 1280x720 --tier TIER --out FILE`, 15 s a still).

| tier | samples | draws a sample, before / after | triangles a sample, before / after | textures | programs | geometries |
| --- | --- | --- | --- | --- | --- | --- |
| film | 16 | 255 / 255 | 393,158 / 393,158 | 20 / 20 | 18 / 18 | 107 / 107 |
| preview | 4 | 255 / 255 | 393,158 / 393,158 | 20 / 20 | 18 / 18 | 107 / 107 |
| rough | 1 | 255 / 255 | 56,843 / 56,843 | 20 / 20 | 18 / 18 | 107 / 107 |

`v1.tiers.jpg` (`v1.py`): each tier's still before and after beside a COPY of the approved V1
(`out/work/world/refs/V1.png`). Pixels that differ between before and after: film 0, preview 0, rough 0 of
921,600, because the room's men are the world's stand-ins and say `W_EYE_OWN_POINT`.

The three means (`bash pipeline/look/bench/m46/game.sh NAME`, film, 2720 by 1530, 15 patches against the copies of
the approved pictures), before / after: V1 16.285 / 16.285, V2 15.591 / 15.591, V3 19.519 / 19.519.

On the bench page with the built Sal the mend adds no thing to the scene: it changes the text of two of three.js's
shared pieces. Programs 13 and textures 11 after the still, before and after. The page's count of draws is of its
last pass only (1 draw), so the built Sal's own draws a frame are not in this file: UNKNOWN here.

## Three more stills: the smile, the eyes turned, the head turned (the lead's word of 4:16 PM MT)

The same page, camera and light, world `ca031f94`, one run:
`node out/work/eyes7/shoot.mjs --to DIR --shots "rest:1:,smile:1:smile,eyes22:1:eyes22,sm1:1:sm1,sm1n:1:sm1n,look:1:lookVince"`
(`scratch/trials.mjs` says what each sets). `eyes.more.sheet.png` (`sheet.py`); the rows by `inside.py`, which also
reads a second picture of the same frame with every mesh in a colour of its own, to say what is under the point.

SAID FIRST: with the head turned the point is not in the eye's own box (the box stands about the ball's middle and
the pupil has turned out of it). The point is still drawn, on the pupil; with the box moved over the pupil it reads
as the last row. No still has more than 9 pixels at 255.

| still | pixels at 255, his left / right | share of the box's width | the point's middle, px | under the middle | pixels of the eyeball above the middle before the skin, left / right |
| --- | --- | --- | --- | --- | --- |
| rest again | 9 / 9 | 0.060 / 0.060 | 852,636 / 427,636 | the pupil's mesh | 7 / 7 |
| the smile at full (mouthSmileLeft and Right 1, cheekSquintLeft and Right 0.9, set over rest) | 9 / 9 | 0.060 / 0.060 | 852,636 / 427,636 | the pupil's mesh | 14 / 14 (13 / 13 below) |
| the eyes alone, 22 degrees to the player's left (`eyeComfortDegrees.yaw`) | 8 / 8 | 0.052 / 0.052 | 812,636 / 388,636 | the pupil's mesh | 2 / 5 |
| the head turned: he looks at Vince's place (-0.859, 1.2, 0); head 26.7 degrees, eyes 19.9 more, shoulders 7.8 | 0 / 0 in the eye's own boxes (446,639 and 109,650), lightest L* 93.2 / 90.7 | 0 / 0 | none in the box | - | - |
| the same still, the boxes moved over the pupils (336,639 and 51,650) | 8 / 9 | 0.060 / 0.060 | 417,666 / 84,678 | the pupil's mesh | 3 / 3 |

A pixel is 0.224 mm at the eyes on these stills (116 pixels to 26 mm). STATED: Vince's place was taken as the
furthest he looks to that side in a night; no larger look was found in the config. STATED by the head's builder
(4:20 PM MT, its measure): from the player's eye the point is hidden by the upper lid in the scowl and seen in
rest, the smile and face C. The scowl and face C were not shot here.

## Where the point sits, against a COPY of F1

On `out/work/world/refs/F1.png` (a copy; the first panel, rest): the point's middle is at 511.7,340.8 in the eye on
the picture's left and at 697.9,338.2 in the eye on the picture's right, each 11 pixels (5 by 3) of L* 90 and more,
lightest L* 99.9 / 98.2. In both it is up and to the picture's right of the pupil's middle, about on the pupil's
edge: 5 to 8 pixels across and 4 to 7 up against a pupil of 7 to 9 pixels in radius (0.7 to 1.2 radii). The
pupil's edge is soft in the copy and under the lid's shade: its middle is known to about 2 pixels (read from rows of
L* through each pupil, by hand). On the built Sal at rest the point is inside the pupil on its centre line: 0
pixels across and 4 up against a pupil of 20 pixels in radius (0.2 radii). With the head turned it sits up and to
the camera's side of the pupil. STATED: `cornea` moves the point up only (about 6.7 mm times the share).

## The lid's edge: two numbers side by side

Mine, +2.0 (the last seen) to +2.5 (the first hidden), is in room mm (the file's times 1.18: 1.7 to 2.1 file mm),
read from the player's eye by rays from the camera in steps of 0.5 mm up the picture's own up, in the column
through the ball's middle, with the head as the page poses it at rest (pitched 5.7 degrees down). The head
builder's +1.6 is in file mm at scale 1, read from the front along the eye's own forward, in the column through
the pupil's middle (STATED by it).

## What is not known

- The point in the scowl, in face C, in a blink's half way, with the head turned the other way or tipped: not measured.
- The point from V1's seat on the built Sal in the room: the built Sal is not in the room's page yet.
- The built Vince and Donnie: not built yet.
