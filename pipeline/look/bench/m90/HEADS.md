# The three heads' sheets (M90)

Made December 2, 2026, by the eighth builder of the look. Every number here is MEASURED on the builder's machine
(4 cores, software drawing, no headset) unless a line says STATED or UNKNOWN. Nothing here says how a face looks.

## What was drawn

One built head stood at each man's place by the bench (`src/world/bench/men.mjs`, `--views close`: the camera 0.6 m
in front of the face on the line from the player's seat's eye). Two trees: `main` at 7c7f3f10 and `agent/world` at
c1025bbc (which holds the wide light's shadow pass). Two tiers: film and rough. 3 places x 2 trees x 2 tiers = 12
stills of 1280 by 1280 pixels a head. A film still uses the film head file, a rough still the rough head file. The
lamp is on. The frame is the bench's own.

Two heads, two sheets. They are NOT one head and neither is the scene's head:

| sheet | head | film file sha256 | rough file sha256 |
|---|---|---|---|
| `heads-1` | built by `rebuild_all.sh --only=ict_facekit` from main's tree 7c7f3f10 (the faces' owner's tables name it "main's (2a7f5f47)") | 2a7f5f47e8a26047007afa1bed854e9159efd3ca450e0a8a02a05c70ae9d2c07 | a4c2103eea3e7c26a0e40e9623dd2c9f1b94d651ae3e0d00b68527d0553193ad |
| `heads-2` | T1, built the same way from `agent/blender-look` f16b0dc0 (the lids at rest opened) | 16c94a2b9aded27cb7c8ff1a45096a34d383e5b01c27e7ca3295fb2f2c593a30 | 37c0516d8a115a9024d33bb5321a43a020f3290d94d0566aacbe6b01cbf7d696 |
| neither | the scene's head at eb597495 of the look's branch (STATED by the seventh builder: 8a8b33f7...) | not built here | not built here |

No head file is committed on any branch; each was built on this machine and its sha256 read.

The eyes: the bench puts the world's own eye material on the head's eyeballs (`src/world/bench.ts`, `addHead`),
not the head file's. On `agent/world` the config says `eyesFromBulb: true`, so that material says
`W_EYE_FROM_BULB` and `W_EYE_OWN_POINT`: the eye keeps its own point, and `lightGroups.lamp.wide.eyesPoint.cornea`
does not act on these stills. `main` at 7c7f3f10 has neither key (`grep -c eyesFromBulb config/look.json` prints 0
there). So the two trees differ in the 12 stills by all that `agent/world` holds over `main` in `config/look.json`,
`src/world/lights.ts` and `src/world/materials.ts`: the wide light's shadow pass and the eyes lit from the bulb,
together. Which of the two darkens which box was not taken apart here: UNKNOWN.

## What was hidden at Sal's place, and the one pair with nothing hidden

At Sal's place four things of the stand-in stood between the camera and the built head's face. `men.mjs
--clear-face 1` hides, for the still only, a stand-in thing whose box's middle is 0.05 m or more nearer the camera
than the head's middle and whose middle or a corner is within 0.12 m of the line from the camera to the head's
middle. The room is not changed. Hidden at Sal's place (none at Vince's or Donnie's):

| thing | kind | middle, m | from the line, m |
|---|---|---|---:|
| `sal.cigar` | BoxGeometry | 0.142, 1.227, -0.791 | 0.106 |
| `sal.body` | CylinderGeometry | -0.077, 1.093, -0.734 | 0.051 |
| `sal.body` | SphereGeometry | -0.029, 1.242, -0.728 | 0.023 |
| `sal.body` | BoxGeometry | -0.029, 1.272, -0.728 | 0.005 |

The stand-in's cigar's other parts are still drawn; they cross the lower part of the face's box at Sal's place on
every still, so the face's box at Sal's place holds some cigar. The eyes' boxes and the boxes under the brow hold
none.

Page 7 (`heads-1-nothing-hidden.plain.7.jpg`, `.coded.7.jpg`) is the one pair at Sal's place with nothing hidden
(`CLEAR=0`), head `heads-1`, both tiers. Its numbers:

| place | tier | box | main, mean luma | branch, mean luma | branch less main | at 255: main | at 255: branch |
|---|---|---|---:|---:|---:|---:|---:|
| Sal's | rough | under the brow, picture's left | 155.81 | 101.86 | -53.95 | 0 | 0 |
| Sal's | film | under the brow, picture's left | 156.64 | 111.40 | -45.24 | 0 | 0 |
| Sal's | film | under the brow, picture's right | 158.04 | 114.52 | -43.52 | 0 | 0 |
| Sal's | rough | under the brow, picture's right | 157.15 | 117.79 | -39.36 | 0 | 0 |
| Sal's | film | the face's box | 154.93 | 138.57 | -16.36 | 8 | 8 |
| Sal's | rough | the face's box | 154.54 | 138.27 | -16.27 | 4 | 4 |
| Sal's | film | the eye at the picture's right | 86.21 | 72.19 | -14.02 | 4 | 4 |
| Sal's | film | the eye at the picture's left | 85.84 | 72.07 | -13.77 | 4 | 4 |
| Sal's | rough | the eye at the picture's right | 82.69 | 69.28 | -13.41 | 2 | 2 |
| Sal's | rough | the eye at the picture's left | 82.21 | 69.18 | -13.03 | 2 | 2 |

The wide light's pass on `agent/world`, both ways, a sample:

| | rough: draws, triangles | film: draws, triangles |
|---|---|---|
| nothing hidden | 40, 49,523 | 40, 106,460 |
| the four things hidden (the 12 stills) | 38, 49,323 | 38, 106,260 |
| of it the three built heads (8 draws a head) | 24, 48,975 (`heads-2`: 48,951) | 24, 105,912 |
| the room with no built head (`drawlist.mjs`, rough) | 22, 1,340 | not read |

On `main` the wide light casts nothing: no such pass. The bench hides the stand-in's head where a built head stands,
so these counts are the bench's, not the room's as a join takes it.

## Sheet `heads-1`: the numbers, the largest difference first

Mean luma is 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit pixels (0 to 255). The boxes are the bench's
(`.boxes.json`): the face's box; each eye's box, 26 by 10 mm; the box under each brow, 10 mm square. "Picture's
right" and "picture's left" are as the still shows them. "At 255": the pixels of the box with all three channels at
255. The codes are the coded form's; the key is in `key/`.

On `agent/world` every eye's box, every box under the brow and every face's box reads darker than on `main`, at
all three places, on both tiers. The largest difference is at Sal's place on the rough tier, under the brow at the
picture's left: 155.81 on `main`, 101.86 on `agent/world`, 53.95 less. The pixels at 255 in the eyes' boxes are the
same on both trees in every still. The light is not changed by this work.

| place | tier | box | main, mean luma | branch, mean luma | branch less main | at 255: main | at 255: branch |
|---|---|---|---:|---:|---:|---:|---:|
| Sal's | rough | under the brow, picture's left | 155.81 | 101.86 | -53.95 | 0 | 0 |
| Vince's | rough | under the brow, picture's left | 155.14 | 101.93 | -53.21 | 0 | 0 |
| Vince's | film | under the brow, picture's left | 155.90 | 106.43 | -49.47 | 0 | 0 |
| Donnie's | film | under the brow, picture's right | 159.71 | 114.28 | -45.43 | 0 | 0 |
| Sal's | film | under the brow, picture's left | 156.64 | 111.40 | -45.24 | 0 | 0 |
| Sal's | film | under the brow, picture's right | 158.04 | 114.52 | -43.52 | 0 | 0 |
| Donnie's | rough | under the brow, picture's right | 158.92 | 117.73 | -41.19 | 0 | 0 |
| Sal's | rough | under the brow, picture's right | 157.15 | 117.79 | -39.36 | 0 | 0 |
| Vince's | film | under the brow, picture's right | 121.07 | 87.55 | -33.52 | 0 | 0 |
| Vince's | rough | under the brow, picture's right | 122.11 | 90.14 | -31.97 | 0 | 0 |
| Donnie's | rough | under the brow, picture's left | 109.89 | 80.34 | -29.55 | 0 | 0 |
| Donnie's | film | under the brow, picture's left | 110.69 | 82.19 | -28.50 | 0 | 0 |
| Vince's | film | the eye at the picture's left | 94.83 | 67.89 | -26.94 | 12 | 12 |
| Vince's | rough | the eye at the picture's left | 93.27 | 66.50 | -26.77 | 4 | 4 |
| Donnie's | film | the eye at the picture's right | 96.12 | 72.95 | -23.17 | 13 | 13 |
| Donnie's | rough | the eye at the picture's right | 94.84 | 71.77 | -23.07 | 8 | 8 |
| Vince's | film | the face's box | 139.95 | 120.64 | -19.31 | 5 | 5 |
| Vince's | rough | the face's box | 139.87 | 120.80 | -19.07 | 2 | 2 |
| Sal's | film | the face's box | 150.45 | 131.97 | -18.48 | 8 | 8 |
| Sal's | rough | the face's box | 150.15 | 131.93 | -18.22 | 4 | 4 |
| Vince's | film | the eye at the picture's right | 75.81 | 58.33 | -17.48 | 0 | 0 |
| Vince's | rough | the eye at the picture's right | 75.08 | 57.66 | -17.42 | 0 | 0 |
| Donnie's | rough | the eye at the picture's left | 96.25 | 79.86 | -16.39 | 3 | 3 |
| Donnie's | film | the eye at the picture's left | 96.68 | 80.39 | -16.29 | 5 | 5 |
| Donnie's | rough | the face's box | 157.21 | 142.26 | -14.95 | 11 | 11 |
| Donnie's | film | the face's box | 157.27 | 142.50 | -14.77 | 18 | 18 |
| Sal's | film | the eye at the picture's right | 86.21 | 72.19 | -14.02 | 4 | 4 |
| Sal's | film | the eye at the picture's left | 85.84 | 72.07 | -13.77 | 4 | 4 |
| Sal's | rough | the eye at the picture's right | 82.69 | 69.28 | -13.41 | 2 | 2 |
| Sal's | rough | the eye at the picture's left | 82.21 | 69.18 | -13.03 | 2 | 2 |

| place | tier | tree | code | view: draws, triangles | lamp's shadow pass | wide light's pass | of it the head's | textures |
|---|---|---|---|---|---|---|---|---:|
| Sal's | film | main | 1A | 97, 405,246 | 29.375, 47,844 | none | none | 20 |
| Sal's | film | branch | 1B | 97, 405,246 | 29.375, 47,844 | 38, 106,260 | 24, 105,912 | 23 |
| Sal's | rough | main | 2A | 97, 56,101 | 29, 16,197 | none | none | 20 |
| Sal's | rough | branch | 2B | 97, 56,101 | 29, 16,197 | 38, 49,323 | 24, 48,975 | 23 |
| Vince's | film | main | 3B | 80, 398,358 | 29.375, 47,844 | none | none | 21 |
| Vince's | film | branch | 3A | 80, 398,358 | 29.375, 47,844 | 38, 106,260 | 24, 105,912 | 23 |
| Vince's | rough | main | 4B | 80, 54,253 | 29, 16,197 | none | none | 21 |
| Vince's | rough | branch | 4A | 80, 54,253 | 29, 16,197 | 38, 49,323 | 24, 48,975 | 23 |
| Donnie's | film | main | 5A | 82, 398,422 | 29.375, 47,844 | none | none | 21 |
| Donnie's | film | branch | 5B | 82, 398,422 | 29.375, 47,844 | 38, 106,260 | 24, 105,912 | 23 |
| Donnie's | rough | main | 6A | 82, 54,317 | 29, 16,197 | none | none | 21 |
| Donnie's | rough | branch | 6B | 82, 54,317 | 29, 16,197 | 38, 49,323 | 24, 48,975 | 23 |

On the film tier the counts are means over the still's 16 samples (so 29.375 draws for the lamp's pass is a mean,
not one frame's count).

## Sheet `heads-2` (T1): the numbers, the largest difference first

On `agent/world` every eye's box, every box under the brow and every face's box reads darker than on `main` with
this head too. The largest difference is at Vince's place on the rough tier, under the brow at the picture's left:
151.43 on `main`, 111.89 on `agent/world`, 39.54 less.

| place | tier | box | main, mean luma | branch, mean luma | branch less main | at 255: main | at 255: branch |
|---|---|---|---:|---:|---:|---:|---:|
| Vince's | rough | under the brow, picture's left | 151.43 | 111.89 | -39.54 | 0 | 0 |
| Vince's | film | under the brow, picture's left | 152.51 | 113.66 | -38.85 | 0 | 0 |
| Donnie's | rough | under the brow, picture's right | 155.19 | 117.44 | -37.75 | 0 | 0 |
| Donnie's | film | under the brow, picture's right | 155.95 | 119.73 | -36.22 | 0 | 0 |
| Sal's | rough | under the brow, picture's right | 154.52 | 118.72 | -35.80 | 0 | 0 |
| Sal's | rough | under the brow, picture's left | 152.93 | 118.15 | -34.78 | 0 | 0 |
| Sal's | film | under the brow, picture's left | 153.46 | 118.72 | -34.74 | 0 | 0 |
| Sal's | film | under the brow, picture's right | 155.06 | 121.49 | -33.57 | 0 | 0 |
| Vince's | rough | under the brow, picture's right | 157.45 | 126.76 | -30.69 | 0 | 0 |
| Vince's | film | under the brow, picture's right | 158.46 | 128.54 | -29.92 | 0 | 0 |
| Donnie's | rough | under the brow, picture's left | 156.98 | 127.15 | -29.83 | 0 | 0 |
| Donnie's | film | under the brow, picture's left | 158.21 | 128.62 | -29.59 | 0 | 0 |
| Vince's | film | the eye at the picture's left | 97.36 | 79.41 | -17.95 | 12 | 12 |
| Vince's | rough | the eye at the picture's left | 95.92 | 78.24 | -17.68 | 4 | 4 |
| Vince's | film | the face's box | 144.63 | 127.45 | -17.18 | 11 | 11 |
| Vince's | rough | the face's box | 144.76 | 127.65 | -17.11 | 6 | 6 |
| Sal's | film | the face's box | 154.94 | 138.88 | -16.06 | 17 | 17 |
| Sal's | rough | the face's box | 154.76 | 138.96 | -15.80 | 7 | 7 |
| Donnie's | film | the eye at the picture's right | 98.64 | 83.21 | -15.43 | 24 | 24 |
| Donnie's | rough | the eye at the picture's right | 96.71 | 81.98 | -14.73 | 19 | 19 |
| Donnie's | rough | the face's box | 162.99 | 149.67 | -13.32 | 33 | 33 |
| Donnie's | film | the face's box | 162.81 | 149.81 | -13.00 | 40 | 40 |
| Donnie's | film | the eye at the picture's left | 96.07 | 86.25 | -9.82 | 21 | 21 |
| Donnie's | rough | the eye at the picture's left | 95.26 | 85.63 | -9.63 | 18 | 18 |
| Vince's | film | the eye at the picture's right | 72.35 | 62.84 | -9.51 | 6 | 6 |
| Vince's | rough | the eye at the picture's right | 71.10 | 62.10 | -9.00 | 4 | 4 |
| Sal's | film | the eye at the picture's left | 87.51 | 83.17 | -4.34 | 8 | 8 |
| Sal's | film | the eye at the picture's right | 87.40 | 83.23 | -4.17 | 9 | 9 |
| Sal's | rough | the eye at the picture's left | 83.71 | 79.64 | -4.07 | 3 | 3 |
| Sal's | rough | the eye at the picture's right | 83.75 | 79.73 | -4.02 | 4 | 4 |

| place | tier | tree | code | view: draws, triangles | lamp's shadow pass | wide light's pass | of it the head's | textures |
|---|---|---|---|---|---|---|---|---:|
| Sal's | film | main | 7A | 97, 405,246 | 29.375, 47,844 | none | none | 20 |
| Sal's | film | branch | 7B | 97, 405,246 | 29.375, 47,844 | 38, 106,260 | 24, 105,912 | 23 |
| Sal's | rough | main | 8A | 97, 56,093 | 29, 16,189 | none | none | 20 |
| Sal's | rough | branch | 8B | 97, 56,093 | 29, 16,189 | 38, 49,299 | 24, 48,951 | 23 |
| Vince's | film | main | 9A | 80, 398,358 | 29.375, 47,844 | none | none | 21 |
| Vince's | film | branch | 9B | 80, 398,358 | 29.375, 47,844 | 38, 106,260 | 24, 105,912 | 23 |
| Vince's | rough | main | 10B | 80, 54,245 | 29, 16,189 | none | none | 21 |
| Vince's | rough | branch | 10A | 80, 54,245 | 29, 16,189 | 38, 49,299 | 24, 48,951 | 23 |
| Donnie's | film | main | 11B | 82, 398,422 | 29.375, 47,844 | none | none | 21 |
| Donnie's | film | branch | 11A | 82, 398,422 | 29.375, 47,844 | 38, 106,260 | 24, 105,912 | 23 |
| Donnie's | rough | main | 12B | 82, 54,309 | 29, 16,189 | none | none | 21 |
| Donnie's | rough | branch | 12A | 82, 54,309 | 29, 16,189 | 38, 49,299 | 24, 48,951 | 23 |

## The files

- `heads-1.plain.{1,2,3}.jpg`, `heads-2.plain.{4,5,6}.jpg`, `heads-1-nothing-hidden.plain.7.jpg`: the form with
  plain labels (place, tree, tier). A page a place: two trees across, two tiers down.
- `heads-1.coded.{1,2,3}.jpg`, `heads-2.coded.{4,5,6}.jpg`, `heads-1-nothing-hidden.coded.7.jpg`: the form with
  letters and numbers only. Which tree stands left is drawn again for every row.
- `heads-refs.jpg`: copies of F1's rest panel and of V1's three faces, at their own size.
- `key/*.key.json`: what every code is. Kept apart from the coded form.
- `heads-*.numbers.json`: every box and every count.
- Every cut is 720 by 720 pixels of the 1280 by 1280 still about the middle of the face's box. No still is scaled.
  Every page is 1488 by 1550 pixels (the copies' page 1504 by 1486). The PNG pages were sent to the lead and are
  not committed (2 MB a page); the JPEG pages hold the same pixels at quality 92, 4:4:4.

## The commands, with their minutes

```
bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit        # in each head's tree: about 4 minutes
bash pipeline/look/bench/m90/shoot.sh TREE HEADS OUT                 # 6 stills: film 108 to 116 s, rough 12 to 14 s
CLEAR=0 bash pipeline/look/bench/m90/shoot.sh TREE HEADS OUT         # the same with nothing hidden
python3 pipeline/look/bench/m90/measure.py OUT.json TREE.TIER.MAN=STILL ...   # under 10 s
python3 pipeline/look/bench/m90/sheet.py NUMBERS.json OUT_DIR NAME "HEAD'S WORDS" SEED   # about 10 s
python3 pipeline/look/bench/m90/table.py NUMBERS.json KEY.json > TABLE.md
python3 pipeline/look/bench/m90/refs.py F1_COPY.png V1_COPY.png OUT   # copies under out/work/ only
```

`TREE` for `main` is a scratch tree (`git worktree add out/work/main8 origin/main`, never pushed) with this
branch's `src/world/bench/men.mjs`, `drawlist.mjs`, `trial.mjs` and `trial.d.mts` copied in: scripts only.
