# What casts the band across the bridge of the nose (M99 point 3, ask 1)

Made December 2, 2026, 7:36 to 7:55 PM MT, by the eighth builder of the look. Every number is MEASURED on the
builder's machine (4 cores, software drawing, no headset) unless a line says STATED or UNKNOWN. Nothing here says
how a face looks. The light is not changed by this work: nothing in `config/look.json` or `src/world/lights.ts`.

## The answer, a worse thing first

NOTHING CASTS THE BAND. It is not a shadow. It is not the brows' own shapes, not the skull's ridge over the nose
and not a part of Sal's stand-in. With every caster switched off, one at a time and all at once, and with both
lights' shadow pictures weighing nothing, the brow gap moves by 0.78 of 255 at the most on rough (67.36 to 68.14)
and by 0.05 on film (63.22 to 63.27). On `main` the same box reads 133.44 (rough) and 131.90 (film).

WHAT MOVES IT IS THE WIDE LIGHT'S HEIGHT (`lightGroups.lamp.wide.upM`, 0.5 on `agent/world`; `main` has no such
key: its wide light is at the bulb). The bench's own wide light, stood in the page's place with NO shadow picture:

| the wide light, no shadow picture | brow gap, rough | brow gap, film |
|---|---:|---:|
| 0.5 m over the bulb (the branch's height) | 68.14 | 63.27 |
| 0.25 m over the bulb | 103.49 | 100.14 |
| at the bulb (main's height) | 133.44 | 131.90 |
| `main` itself, the same camera and head | 133.44 | 131.90 |

At the bulb the try reads what `main` reads, to the hundredth, in every box. STATED from the room's numbers, not
measured: from Sal's eyes the bulb stands 21 degrees above level and the wide light at 0.5 m over it 45 degrees.
Which way the skin between the brows faces was not measured; that it faces away from a light that high is my
reading of these numbers, STATED. MEASURED is only this: with no shadow picture at all the gap follows the height.

What the wide light's shadow picture DOES do at the brows (rough; film in the table): the two boxes under the
brow. Picture's left: 130.40 with no shadow, 101.86 with it; it is the head's skin at his right brow that casts it
(try 05: 130.40 again). Picture's right: 132.09 and 117.79; his left brow (try 04). The band from brow to brow
(280 by 20 pixels) moves 41.40 to 43.97 with every caster off, and to 95.96 with the light at the bulb.

Not measured: Vince's and Donnie's places (the reviewer found the band there too; the same light stands 0.5 m
higher for them as well: STATED). The scene's built Sal with his body. Whether a lower `upM` keeps what the lead's
ruling of 12:07 PM chose 0.5 for (the under-brow against the forehead): the under-brow boxes are in the table.

## How it was measured

- `agent/world` at `421d0365`, the bench `src/world/bench/men.mjs`, main's head (`7c7f3f10`; film sha256
  `2a7f5f47...`, rough `a4c2103e...`; HEADS.md has them whole) stood at the three places, the lamp on, the close
  camera on Sal's place from the seat's eye (0, 1.2, 0.9), 1280 by 1280. Rough head on rough, film head on film.
- New in `men.mjs` (bench only; nothing of the game): `--casters 1`, `--men sal`, and in a try `noCast` (things by
  name cast nothing; they are still drawn in the view), `noCastBoxes` (the triangles of one mesh whose middle lies
  in a box cast nothing: the head is ONE mesh, so "the brows" and "the ridge" are boxes of its skin, below),
  `noShadow` (a light's shadow picture weighs nothing: `shadow.intensity` 0).
- The brow gap's box: 40 by 40 pixels (9 by 9 mm), its middle half way between the two eyes' boxes and 57 pixels
  (12.8 mm) above their middle line: x 620 to 660, y 380 to 420 of the still. The value is the mean luma (0.2126 R
  + 0.7152 G + 0.0722 B, 0 to 255). `gap.py` says the other boxes.
- The boxes of the head's skin, metres in the head's file (x his left, y up, z forward, 0 between the eyes): his
  left brow x 0.012 to 0.075, y 0.008 to 0.035 (368 triangles on rough); his right brow the mirror (357); the
  ridge over the nose x -0.012 to 0.012, y 0 to 0.035 (90); the forehead y 0.035 to 0.11 (448); the nose x -0.02
  to 0.02, y -0.065 to 0 (1,415); the rest (12,123).
- Tries 00 to 27: the four stand-in things in front of Sal's face hidden (`--clear-face 1`: hidden things are in no
  shadow picture). Tries n00 to n12: nothing hidden (`--clear-face 0`), every stand-in thing of Sal's that casts
  switched off one at a time (11 things), then all.
- In try 23 (every caster off) one draw of 12 triangles (`sal.cigar`) stayed in the wide light's pass and the
  lamp's pass was empty; try 24 (both shadow pictures at weight 0) reads the same to the hundredth.
- The passes' draws each try: in `gap.*.json` (`passes`). Base: lamp's pass 29 draws, wide pass 38 (40 with
  nothing hidden).

## The table (main's head; the tries by how far the brow gap moves on rough, largest first)

| try | what is switched off | brow gap: rough | less the first row | brow gap: film | less the first row | band brow to brow: rough, film | under the brow, picture's left: rough, film | under the brow, picture's right: rough, film | pixels of 38,400 that differ from the first row: rough, film |
|---|---|---:|---:|---:|---:|---|---|---|---|
| main | main, the same camera and head (no try) | 133.44 | +66.08 | 131.90 | +68.68 | 95.96, 99.35 | 155.81, 156.64 | 157.15, 158.04 | 36019, 36803 |
| 27 | NOT A CASTER: the bench's own wide light in the page's place, with NO shadow picture, at the bulb (main's height) | 133.44 | +66.08 | 131.90 | +68.68 | 95.96, 99.35 | 155.81, 156.64 | 157.15, 158.04 | 36028, 36827 |
| 26 | NOT A CASTER: the bench's own wide light in the page's place, with NO shadow picture, 0.25 m over the bulb | 103.49 | +36.13 | 100.14 | +36.92 | 65.12, 64.68 | 143.92, 145.36 | 145.44, 147.03 | 31872, 33311 |
| 01 | the wide light's shadow picture weighs nothing (the lamp's still does) | 68.14 | +0.78 | 63.27 | +0.05 | 43.97, 43.51 | 130.40, 132.44 | 132.09, 134.38 | 8583, 7882 |
| 03 | Sal's head's mesh, all of it (skin, brows, mouth: one mesh) | 68.14 | +0.78 | 63.27 | +0.05 | 43.97, 43.51 | 130.40, 132.44 | 132.09, 134.38 | 8583, 7882 |
| 23 | every caster of the list | 68.14 | +0.78 | 63.27 | +0.05 | 43.97, 43.51 | 130.40, 132.44 | 132.09, 134.38 | 8583, 7882 |
| 24 | neither light's shadow picture weighs anything | 68.14 | +0.78 | 63.27 | +0.05 | 43.97, 43.51 | 130.40, 132.44 | 132.09, 134.38 | 8583, 7882 |
| 25 | NOT A CASTER: the bench's own wide light in the page's place, with NO shadow picture, 0.5 m over the bulb (the branch's height) | 68.14 | +0.78 | 63.27 | +0.05 | 43.97, 43.51 | 130.40, 132.44 | 132.09, 134.38 | 8583, 7882 |
| 07 | the head's skin between the brows (the ridge over the nose) | 68.13 | +0.77 | 63.27 | +0.05 | 41.45, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 2568, 796 |
| 04 | the head's skin at the brow, his left (picture's right) | 67.37 | +0.01 | 63.22 | +0.00 | 42.86, 42.17 | 101.86, 111.40 | 132.09, 134.38 | 3543, 3859 |
| 06 | the head's skin at both brows | 67.37 | +0.01 | 63.22 | +0.00 | 43.92, 43.51 | 130.40, 132.44 | 132.09, 134.38 | 6704, 7550 |
| 00 | the branch as it is: nothing switched off (four stand-in things hidden in front of the face) | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 02 | the lamp's shadow picture weighs nothing (the wide light's still does) | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 05 | the head's skin at the brow, his right (picture's left) | 67.36 | +0.00 | 63.22 | +0.00 | 42.46, 41.97 | 130.40, 132.44 | 117.79, 114.52 | 3161, 3691 |
| 08 | the head's skin above the brows (forehead, front of the skull) | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 09 | the head's skin at the nose | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 10 | the rest of the head's mesh (all but brows, ridge, forehead, nose) | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 898, 2198 |
| 11 | Sal's head's two eyeballs | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 12 | Sal's head's cigar | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 13 | Sal's stand-in: standin/sal.body/BoxGeometry/1 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 14 | Sal's stand-in: standin/sal.body/BoxGeometry/2 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 15 | Sal's stand-in: standin/sal.body/CylinderGeometry/1 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 16 | Sal's stand-in: standin/sal.body/CylinderGeometry/2 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 17 | Sal's stand-in: standin/sal.body/CylinderGeometry/3 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 18 | Sal's stand-in: standin/sal.body/CylinderGeometry/4 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 19 | Sal's stand-in: standin/sal.body/SphereGeometry/1 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 20 | Sal's stand-in: standin/sal.body/BoxGeometry/3 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 21 | all of Sal's stand-in things still drawn | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| 22 | everything of Vince's and Donnie's places (stand-ins and heads) | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |

Nothing hidden in front of the face, Sal's stand-in things one at a time:

| try | what is switched off | brow gap: rough | less the first row | brow gap: film | less the first row | band brow to brow: rough, film | under the brow, picture's left: rough, film | under the brow, picture's right: rough, film | pixels of 38,400 that differ from the first row: rough, film |
|---|---|---:|---:|---:|---:|---|---|---|---|
| n00 | nothing hidden, nothing switched off | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n01 | Sal's stand-in: standin/sal.body/BoxGeometry/1 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n02 | Sal's stand-in: standin/sal.body/BoxGeometry/2 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n03 | Sal's stand-in: standin/sal.body/CylinderGeometry/1 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n04 | Sal's stand-in: standin/sal.cigar/BoxGeometry/1 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n05 | Sal's stand-in: standin/sal.body/CylinderGeometry/2 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n06 | Sal's stand-in: standin/sal.body/CylinderGeometry/3 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n07 | Sal's stand-in: standin/sal.body/CylinderGeometry/4 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n08 | Sal's stand-in: standin/sal.body/CylinderGeometry/5 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n09 | Sal's stand-in: standin/sal.body/SphereGeometry/1 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n10 | Sal's stand-in: standin/sal.body/SphereGeometry/2 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n11 | Sal's stand-in: standin/sal.body/BoxGeometry/3 | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |
| n12 | all of Sal's stand-in things | 67.36 | +0.00 | 63.22 | +0.00 | 41.40, 40.64 | 101.86, 111.40 | 117.79, 114.52 | 0, 0 |

"Pixels that differ": of the 320 by 120 pixels about the gap's middle, those that differ from the first row of
the run (try 00, or n00) by more than 2 of 255 in any channel.

Head T1 (`f16b0dc0`), rough only, the same tries in short:

| try (head T1, rough only) | brow gap | band brow to brow | under the brow, picture's left | picture's right |
|---|---:|---:|---:|---:|
| main: main, the same camera and head (no try) | 137.41 | 120.56 | 152.93 | 154.52 |
| 27: NOT A CASTER: the bench's own wide light in the page's place, with NO shadow picture, at the bulb (main's height) | 137.41 | 120.56 | 152.93 | 154.52 |
| 26: NOT A CASTER: the bench's own wide light in the page's place, with NO shadow picture, 0.25 m over the bulb | 107.77 | 78.69 | 137.23 | 139.48 |
| 25: NOT A CASTER: the bench's own wide light in the page's place, with NO shadow picture, 0.5 m over the bulb (the branch's height) | 72.14 | 54.27 | 121.24 | 123.22 |
| 00: the branch as it is: nothing switched off (four stand-in things hidden in front of the face) | 71.96 | 53.64 | 118.15 | 118.72 |
| 01: the wide light's shadow picture weighs nothing (the lamp's still does) | 72.14 | 54.27 | 121.24 | 123.22 |
| 03: Sal's head's mesh, all of it (skin, brows, mouth: one mesh) | 72.14 | 54.27 | 121.24 | 123.22 |
| 06: the head's skin at both brows | 71.96 | 54.25 | 121.24 | 123.22 |
| 07: the head's skin between the brows (the ridge over the nose) | 72.14 | 53.66 | 118.15 | 118.72 |

## The strip

`casters-strip.jpg` (1318 by 3842; the PNG went to the lead). A tile a try and a tier, 320 by 120 pixels about the
gap's middle, NOT scaled; rough left of film; main's row and the three heights first.

## The commands, with their minutes

```
H=out/work/heads/main   # sal-head.rough.glb, sal-head.film.glb (HEADS.md says how they are built: 3 to 4 min each)
node src/world/bench/men.mjs --head $H/sal-head.rough.glb --trials pipeline/look/bench/m99/casters.trials.json --lamp 1 --views close --tier rough --passes 1 --clear-face 1 --casters 1 --men sal --out out/work/m99/branch/rough2   # 28 stills, 45 s
node src/world/bench/men.mjs --head $H/sal-head.film.glb  ... --tier film --out out/work/m99/branch/film       # 28 stills, 5 to 9 min (10 to 35 s a still)
node src/world/bench/men.mjs --head $H/sal-head.rough.glb --trials pipeline/look/bench/m99/standin.trials.json ... --clear-face 0 --out out/work/m99/nothing-hidden/rough   # 13 stills, 40 s; film 3 to 4 min
python3 pipeline/look/bench/m99/gap.py --main MAIN_STILL.png TRIALS.json RUN_DIR > gap.json    # 3 s; MAIN_STILL: m90's still of main at Sal's place
python3 pipeline/look/bench/m99/table.py gap.rough.json gap.film.json > table.md              # 1 s
python3 pipeline/look/bench/m99/strip.py OUT TITLE gap.rough.json gap.film.json gap0.rough.json gap0.film.json   # 3 s
```

A fault of mine, said here: the first film run was started before `noShadow` was mended (the page sets a light's
`castShadow` anew every frame, so the first form did nothing). Its tries 01 and 02 were shot again with the mended
form, with 24 to 27; the film table's rows 01, 02 and 24 to 27 are from that second run, the others from the first.
The rough tries were all shot again in one run with the final file.

## Ask 2: one picture from the seat at the player's own size (7:57 PM)

`seat-25px-per-degree.jpg` here is a SCALED copy (1568 wide, 0.218 of size; its label says so). The picture itself
is a PNG of 7180 by 4328 (13 MB, not committed; it went to the lead): four stills of 3566 by 2006, pasted as drawn,
not cut and not scaled. A left, B right; rough above, film below. The key: `seat-25px-per-degree.key.txt`.

- STATED: `readingPixelsPerDegree` 25 in `config/showcase.json` (Quest 3); the seat's still room.v1 is 70 degrees
  upright. MEASURED by sum: 2006 pixels at 70 degrees is 25.0 pixels a degree at the picture's middle.
- Drawn by the bench with main's head at the three places, lamp on, frame 33, nothing hidden (Sal's stand-in hand
  stands in front of his mouth).

| box at Sal's place, seat size (mean luma of 255) | B rough | B film | A rough | A film |
|---|---|---|---|---|
| the gap between the brows, 8 by 8 px at x 1778 to 1786, y 640 to 648 | 86.88 | 83.16 | 140.42 | 139.40 |
| the forehead, 8 by 8 px, 30 px above it | 162.88 | 162.91 | 163.24 | 162.65 |

The box was placed by eye on a crop and then looked at on the crop; it was not placed by a sum. Sal's head is about
155 px across in this picture and Vince's and Donnie's about 600 px, by my reading of a crop (no program measured
it). The grain and the stepped edges were not measured at this size.

```
node src/world/bench/men.mjs --head out/work/heads/main/sal-head.TIER.glb --trials out/work/m99/base.json --lamp 1 --views v1 --format 3566x2006 --tier TIER --out out/work/m99/seat/TREE-TIER
#   base.json: [{"name":"base","built":true}]. Rough 16 s a still; film 138 to 143 s. Main: the same command in a worktree of main
#   with the branch's src/world/bench/men.mjs, trial.mjs, trial.d.mts copied in (never committed there).
python3 pipeline/look/bench/m99/seat.py out/work/m99/seat/main out/work/m99/seat/branch OUT_STEM "LABEL LINE"    # under a minute; not timed by a clock
```

## Ask 3: the one setting that moves the dotted grain (8:03 PM; MEASURED; a worse number first)

The same close still of main's head at Sal's place (1280 by 1280, lamp on), the same region between the brows
(320 by 120 px). One number of one light's shadow picture is changed in a try (`shadowOf` in a try of `men.mjs`:
bench only, the page's numbers are put back before every try). The measures (`grain.py`): "dots on the shadow
alone" is the count of pixels more than 0.03 away from the median of their 3 by 3 neighbours, read on the try's
luma divided by the luma of the try with the wide light's shadow at weight 0 (so the skin's own spots divide
out); "dots (skin and all)" is the same count on the luma itself, more than 4 of 255 away; "shadow px" is how
many pixels of the region the shadow darkens by more than a tenth.

| try | the wide light's shadow: map px, bias, normalBias, radius | dots on the shadow alone, rough | film | shadow px, rough | film | dots (skin and all), rough | film |
|---|---|---|---|---|---|---|---|
| g09-wide-radius-4 | 2048, -0.0005, 0.003, 4 | 6130 | 5423 | 4982 | 4907 | 4364 | 2186 |
| g02-wide-map-1024 | 1024, -0.0005, 0.003, 1.5 | 3664 | 1627 | 5547 | 5602 | 2423 | 427 |
| g04-wide-bias-0 | 2048, 0, 0.003, 1.5 | 2950 | 1662 | 5530 | 6193 | 2198 | 501 |
| g00-base | 2048, -0.0005, 0.003, 1.5 | 2855 | 1595 | 5517 | 6186 | 2195 | 501 |
| g10-lamp-map-4096 | 2048, -0.0005, 0.003, 1.5 | 2855 | 1595 | 5517 | 6186 | 2195 | 501 |
| g11-no-lamp-shadow (weight 0) | 2048, -0.0005, 0.003, 1.5 | 2855 | 1595 | 5517 | 6186 | 2195 | 501 |
| g05-wide-bias-lamps | 2048, -0.002, 0.003, 1.5 | 2679 | 1455 | 5494 | 6173 | 2212 | 492 |
| g06-wide-normalbias-0 | 2048, -0.0005, 0, 1.5 | 2435 | 1391 | 5182 | 5409 | 2461 | 413 |
| g03-wide-map-4096 | 4096, -0.0005, 0.003, 1.5 | 1586 | 557 | 5385 | 6289 | 1473 | 174 |
| g07-wide-normalbias-lamps | 2048, -0.0005, 0.012, 1.5 | 1566 | 977 | 2465 | 2524 | 2517 | 420 |
| g08-wide-radius-0 | 2048, -0.0005, 0.003, 0 | 1110 | 236 | 5503 | 6250 | 1135 | 40 |
| g01-no-wide-shadow (weight 0) | 2048, -0.0005, 0.003, 1.5 | 0 | 0 | 0 | 0 | 2184 | 58 |

- THE GRAIN IS OF THE WIDE LIGHT'S SHADOW PICTURE (`world.light.lamp-wide`). On film the region has 58 dots with
  that shadow at weight 0 and 501 with it; on rough the skin's own detail hides this in the plain count (2,184
  against 2,195), and the count on the shadow alone shows it (0 against 2,855).
- THE SETTING THAT MOVES IT MOST IS THE FILTER'S RADIUS (`shadow.radius`, 1.5 on the page): at 0 the dots on the
  shadow alone are 1,110 on rough and 236 on film (2,855 and 1,595 at 1.5); at 4 they are 6,130 and 5,423. The
  shadow's size stays (5,503 against 5,517 px on rough).
- THE MAP'S SIZE MOVES IT TOO: 4,096 px gives 1,586 and 557; 1,024 px gives 3,664 and 1,627.
- THE BIAS MOVES IT LITTLE: 0 gives 2,950 and 1,662; the lamp's own -0.002 gives 2,679 and 1,455.
- THE NORMAL BIAS MOVES THE SHADOW ITSELF: at the lamp's own 0.012 the shadow is 2,465 px on rough against 5,517
  (less than half), so its 1,566 dots are of a smaller shadow; at 0 the dots are 2,435 and 1,391.
- The lamp's own shadow picture does nothing here: its map at 4,096 px and its weight at 0 give the base's numbers
  to the pixel.
- NOT measured: the stepped edges (teeth) by a number; a 4,096 px map's cost in time or memory on any machine; the
  headset. No number of the page was changed.
- The strip: `grain-strip.jpg` (840 by 2,992; rough above film; a tile a try, 320 by 120 px, NOT scaled, its
  numbers beside it). The PNG went to the lead.

```
node src/world/bench/men.mjs --head out/work/heads/main/sal-head.TIER.glb --trials pipeline/look/bench/m99/grain.trials.json --lamp 1 --views close --tier TIER --passes 1 --clear-face 1 --men sal --out out/work/m99/grain/TIER
#   12 stills: rough 19 s; film 173 s
python3 pipeline/look/bench/m99/grain.py pipeline/look/bench/m99/grain.trials.json out/work/m99/grain/TIER --strip OUT.png TIER > grain.TIER.json   # 2 s
python3 pipeline/look/bench/m99/grain_table.py grain.rough.json grain.film.json    # 1 s
```
