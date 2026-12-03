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
