# The eyes' point: one try (M85)

Made December 2, 2026, 7:04 to 7:20 PM MT, by the eighth builder of the look. THE TRY IS ON HEAD T1, not on the
head a join takes today. Every number is MEASURED on the builder's machine (4 cores, software drawing) unless a
line says STATED or UNKNOWN. Nothing here says how an eye looks. NOTHING OF THE TRY IS IN THE CONFIG: the key in
`config/look.json` is as it was (`cornea` 0.1, `roughness` 0.1).

## The try

`lightGroups.lamp.wide.eyesPoint`: `cornea` 0.6, `roughness` 0 (0 leaves the eye's own roughness, 0.06: the key is
a least roughness and cannot go under the material's own). Two numbers of the key the shader has. No draw, light
or pass more: with the try written into a scratch tree's config, `node src/world/bench/drawlist.mjs --tier rough`
on the game's page with the built Sal reads what it read with today's setting (268 draws, 134,042 triangles, 22
textures, 29 programs; the wide light's pass 31 draws).

The sheet: `eyes-point.jpg` (1272 by 1562; the PNG went to the lead). Top: a copy of F1's rest panel's eyes at the
same size. Then at rest, in the smile and in the laugh's face: today's setting above, the try below.

## What it was built from

- A scratch tree, never pushed: `agent/world` f3f8da40 with `origin/agent/scene-sal` 56b85fa9 merged.
- The head: T1, `agent/blender-look` f16b0dc0, film sha256 16c94a2b9aded27cb7c8ff1a45096a34d383e5b01c27e7ca3295fb2f2c593a30.
- The body: `agent/blender-sal` 7e61b511, film sha256 8ae228428391c9f24ad9ad21b1b6dda074fe9360aaa07ec1dbe2db9822f06626
  (built on the head of eb597495; T1 was put on it as a file, the body was not built again on T1).
- The page: the scene's bench page in the seventh builder's scratch copy (`../m70/scratch/bench7.*.patch`, both
  still apply), `bench7.html?files=out/work&still=1&tier=film`, the lamp on.
- The camera: the player's eye (0, 1.2, 0.898), aimed between his eyeballs, 10.42 degrees, 1280 by 1280, 1.573 m
  from the eyes. A pixel is 0.2241 mm at the eyes (the eye's box, 116 by 45 pixels, is 26 by 10 mm).
- The faces: rest is the bench's. The smile is the seventh builder's (mouthSmile 1 and 1, cheekSquint 0.9). The
  laugh's face and the scowl are the presets "open laugh" and "scowl" of T1's `pipeline/blender/sal/sal.json`,
  every shape of the preset set and the rest face's other shapes at 0. The laugh mix is the laugh with eyeWide 0,
  eyeSquint 0.2 and cheekSquint 1. The turn: the bench's `lookAt(-0.859, 1.2, 0)` (Vince's place).
- How a number is read: `point.py` (its top says each one). The pupil and the iris are found by the page's ids
  picture. The pupil's middle is the middle of its widest seen row; its radius reads 4.48 mm. "Up" is up in the
  picture. In the laugh mix the lower lid covers the pupil's lower part and the pupil's middle reads about 0.5 mm
  high, so "up" reads about 0.5 mm small there.

## The numbers (a worse number first)

1. HEAD TURNED TO VINCE'S PLACE, the try: NO POINT. 0 pixels at 255 on the iris or the pupil of either eye; the
   lightest pixel there is 115 and 92 of 255. With today's setting the same still holds 5 and 5 pixels at 255 on
   the pupil, outside the eye's own box (0 and 0 in the box, as the seventh builder STATED). Where the try's point
   went was not traced: UNKNOWN (the pupil's widest seen row there is 2.47 mm in radius: the lids and the turn
   cover the rest).
2. IN THE SCOWL, the try: the point stands ON the upper lid's edge. 4 pixels at 255 in each eye's box, 2 of them
   on the pupil (0.00 mm under the pupil's highest seen row), the other 2 on the lid's edge row. With today's
   setting the point is whole in the scowl: 6 and 6 pixels, 3.14 mm under the pupil's highest seen row. So the
   fault STATED for the scowl (the upper lid hides the point) does not read on T1 with today's setting, and reads
   in part with the try.
3. IN THE LAUGH MIX (eyeSquint 0.2, cheekSquint 1): the point is seen with both settings: today's 6 and 6 pixels,
   the try 4 and 4. The lower lid does not hide it on T1 from the player's eye. The STATED fault does not read.
4. IN THE LAUGH'S FACE AND IN THE LAUGH MIX, WITH BOTH SETTINGS, A SECOND POINT SHOWS: 3 pixels at 255 in each eye,
   6.2 to 6.3 mm up of the pupil's middle, on the iris. The lifted upper lid uncovers it. It is not the key's
   point (the key moves only the wide light's mirror term) and it does not move with the key. Which light draws
   it was not traced: UNKNOWN. With the try the two points stand 2.3 mm apart; with today's setting 5.5 mm.
5. AT REST AND IN THE SMILE the try reads the same: 4 pixels at 255 in each eye (2 by 2; today's 6, 2 by 3), the
   point 3.92 and 4.03 mm up of the pupil's middle (today's 0.67 and 0.78) and 0.22 mm to the side (today's 0.00),
   0.34 mm under the pupil's highest seen row (today's 3.59). The pupil's own upper edge is 4.48 mm up; the upper
   lid covers the pupil above 4.26 mm.
6. F1's COPY (the rest panel, measured on the copy and scaled so that its pupils stand as far apart as the
   stills'): the point is 4.1 mm right and 3.1 mm up of the pupil's middle in the picture's left eye, 2.8 mm
   right and 2.7 mm up in the picture's right eye; 7 pixels of 235 and more in each, about 1.3 mm across. The try
   puts the point 3.9 to 4.0 mm up and 0.2 mm to the side; its 2 by 2 pixels are about 0.45 mm across.

| face | setting | eye | at 255 in the eye's box | the point: pixels at 255 on the iris or pupil | its middle from the pupil's middle, mm | mm under the pupil's highest seen row | a second point |
|---|---|---|---:|---|---|---:|---|
| at rest | today's | picture's left | 6 | 6 px, 2 by 3 | 0.00 right, 0.78 up | 3.59 | none |
| at rest | today's | picture's right | 6 | 6 px, 2 by 3 | 0.00 right, 0.67 up | 3.59 | none |
| at rest | the try | picture's left | 4 | 4 px, 2 by 2 | 0.22 right, 4.03 up | 0.34 | none |
| at rest | the try | picture's right | 4 | 4 px, 2 by 2 | 0.22 left, 3.92 up | 0.34 | none |
| in the smile | today's | picture's left | 6 | 6 px, 2 by 3 | 0.00 right, 0.78 up | 3.59 | none |
| in the smile | today's | picture's right | 6 | 6 px, 2 by 3 | 0.00 right, 0.67 up | 3.59 | none |
| in the smile | the try | picture's left | 4 | 4 px, 2 by 2 | 0.22 right, 4.03 up | 0.34 | none |
| in the smile | the try | picture's right | 4 | 4 px, 2 by 2 | 0.22 left, 3.92 up | 0.34 | none |
| in the laugh's face | today's | picture's left | 6 | 6 px, 2 by 3 | 0.00 right, 0.78 up | 3.59 | 3 px, 6.3 up |
| in the laugh's face | today's | picture's right | 6 | 6 px, 2 by 3 | 0.00 right, 0.67 up | 3.59 | 3 px, 6.2 up |
| in the laugh's face | the try | picture's left | 4 | 4 px, 2 by 2 | 0.22 right, 4.03 up | 0.34 | 3 px, 6.3 up |
| in the laugh's face | the try | picture's right | 4 | 4 px, 2 by 2 | 0.22 left, 3.92 up | 0.34 | 3 px, 6.2 up |
| head turned to Vince's place | today's | picture's left | 0 | 5 px, 2 by 3 | 1.99 right, 1.17 up | 2.87 | none |
| head turned to Vince's place | today's | picture's right | 0 | 5 px, 2 by 3 | 1.99 right, 1.39 up | 2.87 | none |
| head turned to Vince's place | the try | picture's left | 0 | none (lightest 115 of 255) | | | |
| head turned to Vince's place | the try | picture's right | 0 | none (lightest 92 of 255) | | | |
| in the scowl | today's | picture's left | 6 | 6 px, 2 by 3 | 0.00 right, 0.78 up | 3.14 | none |
| in the scowl | today's | picture's right | 6 | 6 px, 2 by 3 | 0.00 right, 0.67 up | 3.14 | none |
| in the scowl | the try | picture's left | 4 | 2 px, 2 by 1 | 0.22 right, 3.92 up | 0.00 | none |
| in the scowl | the try | picture's right | 4 | 2 px, 2 by 1 | 0.22 left, 3.81 up | 0.00 | none |
| in the laugh mix (eyeSquint 0.2, cheekSquint 1, eyeWide 0) | today's | picture's left | 6 | 6 px, 2 by 3 | 0.00 right, 0.34 up | 3.59 | 3 px, 5.9 up |
| in the laugh mix (eyeSquint 0.2, cheekSquint 1, eyeWide 0) | today's | picture's right | 6 | 6 px, 2 by 3 | 0.00 right, 0.11 up | 3.59 | 3 px, 5.6 up |
| in the laugh mix (eyeSquint 0.2, cheekSquint 1, eyeWide 0) | the try | picture's left | 4 | 4 px, 2 by 2 | 0.22 right, 3.59 up | 0.34 | 3 px, 5.9 up |
| in the laugh mix (eyeSquint 0.2, cheekSquint 1, eyeWide 0) | the try | picture's right | 4 | 4 px, 2 by 2 | 0.22 left, 3.36 up | 0.34 | 3 px, 5.6 up |

"At 255 in the eye's box": all three channels at 255, anywhere in the box of 116 by 45 pixels. "A second point":
another group of pixels at 255 on the iris, with its height over the pupil's middle in mm.

## How the one setting was taken (rest only; the same camera)

| cornea (roughness 0) | at 255, picture's left / right eye | the point up of the pupil's middle, mm | mm under the pupil's highest seen row |
|---:|---|---|---|
| 0.1 | 4 / 4 | 0.67 / 0.56 | 3.70 / 3.70 |
| 0.2 | 3 / 3 | 1.38 / 1.27 | 2.99 / 2.99 |
| 0.3 | 3 / 3 | 2.05 / 1.94 | 2.32 / 2.32 |
| 0.4 | 3 / 3 | 2.73 / 2.61 | 1.64 / 1.64 |
| 0.5 | 4 / 3 | 3.36 / 3.29 | 1.01 / 0.97 |
| 0.6 | 4 / 4 | 4.03 / 3.92 | 0.34 / 0.34 |

MEASURED: the point rises 0.67 mm for every 0.1 of `cornea`. With `roughness` 0 it is 3 or 4 pixels at 255 at every
share (with 0.1: 6). 0.6 is the share whose point stands nearest the pupil's upper edge and is still whole under
the upper lid at rest. 0.5 was shot in the same five faces and is not on the sheet: at rest 3.29 and 3.36 mm up,
0.97 and 1.01 mm under the pupil's highest seen row; in the scowl whole (3 and 4 pixels, 0.52 and 0.56 mm under);
head turned to Vince's place: no point either (lightest 115 and 92).

## What moving the point to the picture's right would cost (words and numbers only; NOT built)

The key cannot do it. The bulb (0, 1.61, 0), Sal's eyes and the player's eye stand in one upright plane, so the
bulb's mirror point on any dome about the eyeball's middle stands on the upright line through the pupil: `cornea`
moves it up and down that line and `roughness` sets its width. MEASURED: over `cornea` 0.1 to 0.6 the point moved
3.4 mm up and 0.22 mm to the side.

F1's point is 2.8 to 4.1 mm to the right (above). Three ways, none built:

1. A NEW NUMBER IN THE KEY, no second light. Say `eyesPoint.aside`, in degrees: the dome's normal leans that much
   to the picture's right for the wide light's mirror term on a built eye, and for nothing else. STATED from the
   rule (not shot): at `cornea` 0.6 the dome's radius is 15.6 mm (0.6 of the ball's 25.96), so 3 mm to the right is
   a lean of 11 degrees (asin(3 / 15.6)), and 4 mm is 15 degrees. Cost: lines in `src/world/lights.ts`, one number
   in `config/look.json`, one test. No draw, light or pass more. Nothing else in the room would change: only a
   material that says the eyes' word and not the world's own reads the key (the stand-in men do not). What it
   changes in kind: the point would no longer stand where the lamp puts it. It would stand to the picture's
   right for every man and every turn of the head, the bulb being wherever it is. In a headset the two eyes of
   the player would each see it leaned the same way. Whether the lid covers it at each face would have to be
   measured again.
2. A SECOND LIGHT to the right of the bulb. The manager's M85 says no light more. STATED from the rule: to put the
   point 3 mm right on that dome the light must stand about 22 degrees to the right of the bulb as Sal's eyes see
   it, about 0.29 m at the bulb's distance of 0.725 m. If it lit the room, everything in the room would take its
   light and every lit material's program would be compiled with one light more on every tier; if it lit the eyes
   only, it is way 1 with a light's name. No draw more unless it casts. The headset's cost: UNKNOWN.
3. MOVING THE BULB 0.29 m to the side. Every shadow in the room, the pool on the table, the men's faces, the cut
   shadow and the lamp-off and lamp-on measures against V1 would change. Not a look's number; not proposed.

## The commands, with their minutes

```
# in the scratch tree of the scene (never pushed), with T1's head in out/work/look/ict_facekit/ and the body in out/work/sal/
cp pipeline/look/bench/m70/scratch/shoot.mjs pipeline/look/bench/m85/scratch/trials.mjs out/work/eyes8/
SAL_JSON=<T1's tree>/pipeline/blender/sal/sal.json node out/work/eyes8/shoot.mjs --to out/work/eyes8/scan --shots "today:1:rest_c0.1r0.1,c60:1:rest_c0.6r0"    # 18 to 30 s a still; it starts its own vite (port 5207) and its own browser and closes that browser by its handle
python3 pipeline/look/bench/m85/point.py RUN_DIR ... > numbers.json        # 5 s
python3 pipeline/look/bench/m85/sheet.py numbers.json F1_COPY.png OUT "today's words" "the try's words" "At rest=today,c60" ...   # 2 s
```

`numbers.json` here holds every still's numbers (the stills' paths in it are the scratch tree's). `eyes-point.f1.json`
holds F1's copy's numbers.
