# For the hands' builder (B6318 (4) (a)): the listed places of the flare, the quarters and the darts

By file and by sum; no run. Scratch paper; nothing here is offered or laid. Headset: UNKNOWN.
The lists are src/scenes/table/serve-places.json on e6404835 (the same blob as on the joined line 0743e0b4,
MEASURED by its hash) and on the scratch trial 30f88308 (its set-right ab9cb03c makes the same list byte
for byte, MEASURED). At play a bought thing takes the FIRST place of its
list that is clear on the tick it begins to slide (bought.ts `orderChoice`, landing.ts `firstClear`).

## The frame

- Metres in the files, millimetres here. x to the player's right, z toward the player; the table's middle
  is (0, 0). The player's hands at rest are held as boxes x 70 to 210 either side, z 300 to 620.
- A turn of T degrees about the upright axis, as landing.ts `boxPoly` turns a box: the thing's own +x points
  along (cos T, -sin T) in (x, z). So at turn 0 the long way of the flare lies along x, its striking end
  toward +x; at turn 90 it lies along z, its striking end toward -z (away from the player).

## The standing things, as the maker holds them (layout.ts, set by `setPictureT`; kinds.ts)

| thing | middle (x, z) | across | high | file |
|---|---|---|---|---|
| whiskey bottle (`whiskey_bottle`) | (328, 199) | 92 (radius 46) | 280 | layout.ts 202 to 204; kinds.ts 45 |
| the player's glass (`glass.You`) | (238, 328) | 78 (radius 39) | 85 | layout.ts 197 to 199; kinds.ts 44 |

Both stand on the felt, turn 0, round. The other three glasses: Sal (219, -380), Vince (-390, -112),
Donnie (398, -143), each 78 across, 85 high.

## The orders' outlines (kinds.ts; bought.ts `orderKind`, `memberStep`)

| order | outline the place is chosen for | the things |
|---|---|---|
| flare | box 200 long (own x) by 38 by 38 high | one flare, its middle at the place |
| quarters | the roll 70 long (own x), 24.3 thick, lying; the landing draws its outline as a round of radius 35 | one roll, its middle at the place |
| darts | box 52 (own x) by 140 (own z) by 12 high: three darts side by side, 8 apart | three darts 12 by 12 by 140, their middles at -20, 0 and +20 along the box's own x from the place |

## The lists

Each row: the place's middle (x, z), its turn, how far its middle lies from the bottle's middle and from the
glass's middle, flat. The fourth number of the file (room on the bare felt) is left out. "kind" is not in the
file: places with a middle inside or near a standing thing are for a table that thing has left.


### flare: 11 places on e6404835, 11 on the trial

| # | e6404835: (x, z) turn | to bottle | to glass | trial 30f88308: (x, z) turn | to bottle | to glass | same? |
|---|---|---|---|---|---|---|---|
| 1 | (250, 160) 90 | 87.2 | 168.4 | (240, 160) 90 | 96.3 | 168.0 | CHANGED |
| 2 | (200, 160) 105 | 133.8 | 172.2 | (200, 160) 105 | 133.8 | 172.2 | same |
| 3 | (180, 150) 90 | 155.9 | 187.2 | (180, 150) 90 | 155.9 | 187.2 | same |
| 4 | (170, 70) 90 | 204.0 | 266.8 | (170, 70) 90 | 204.0 | 266.8 | same |
| 5 | (170, 150) 90 | 165.4 | 190.5 | (170, 150) 90 | 165.4 | 190.5 | same |
| 6 | (-320, 150) 150 | 649.8 | 585.7 | (-320, 150) 150 | 649.8 | 585.7 | same |
| 7 | (360, 170) 60 | 43.2 | 199.6 | (360, 170) 60 | 43.2 | 199.6 | same |
| 8 | (220, 160) 30 | 114.8 | 169.0 | (220, 160) 30 | 114.8 | 169.0 | same |
| 9 | (-170, 150) 135 | 500.4 | 445.1 | (-170, 150) 135 | 500.4 | 445.1 | same |
| 10 | (-360, 60) 165 | 701.9 | 655.3 | (-360, 60) 165 | 701.9 | 655.3 | same |
| 11 | (140, 140) 45 | 197.0 | 212.0 | (140, 140) 45 | 197.0 | 212.0 | same |

Changed rows: [1].

### quarters: 17 places on e6404835, 17 on the trial

| # | e6404835: (x, z) turn | to bottle | to glass | trial 30f88308: (x, z) turn | to bottle | to glass | same? |
|---|---|---|---|---|---|---|---|
| 1 | (250, 120) 0 | 111.0 | 208.3 | (250, 120) 0 | 111.0 | 208.3 | same |
| 2 | (180, 100) 0 | 178.1 | 235.3 | (260, 120) 0 | 104.2 | 209.2 | CHANGED |
| 3 | (260, 120) 0 | 104.2 | 209.2 | (260, 110) 0 | 112.0 | 219.1 | CHANGED |
| 4 | (260, 110) 0 | 112.0 | 219.1 | (260, 100) 0 | 120.1 | 229.1 | CHANGED |
| 5 | (260, 100) 0 | 120.1 | 229.1 | (170, 100) 0 | 186.5 | 237.9 | CHANGED |
| 6 | (170, 90) 0 | 192.0 | 247.5 | (170, 90) 0 | 192.0 | 247.5 | same |
| 7 | (-180, 70) 0 | 524.1 | 491.2 | (-180, 70) 0 | 524.1 | 491.2 | same |
| 8 | (170, 10) 0 | 246.3 | 325.2 | (170, 10) 0 | 246.3 | 325.2 | same |
| 9 | (-390, 120) 0 | 722.3 | 661.5 | (-390, 120) 0 | 722.3 | 661.5 | same |
| 10 | (400, 110) 0 | 114.5 | 271.6 | (400, 110) 0 | 114.5 | 271.6 | same |
| 11 | (-260, 120) 0 | 593.3 | 539.7 | (-260, 120) 0 | 593.3 | 539.7 | same |
| 12 | (290, 120) 0 | 87.7 | 214.4 | (290, 120) 0 | 87.7 | 214.4 | same |
| 13 | (190, 110) 0 | 164.2 | 223.2 | (190, 110) 0 | 164.2 | 223.2 | same |
| 14 | (-180, 80) 0 | 521.8 | 486.0 | (-180, 80) 0 | 521.8 | 486.0 | same |
| 15 | (-460, 60) 0 | 800.2 | 747.7 | (-460, 60) 0 | 800.2 | 747.7 | same |
| 16 | (-380, 30) 0 | 727.9 | 686.1 | (-380, 30) 0 | 727.9 | 686.1 | same |
| 17 | (-170, 70) 0 | 514.4 | 482.7 | (-170, 70) 0 | 514.4 | 482.7 | same |

Changed rows: [2, 3, 4, 5].

### darts: 15 places on e6404835, 15 on the trial

| # | e6404835: (x, z) turn | to bottle | to glass | trial 30f88308: (x, z) turn | to bottle | to glass | same? |
|---|---|---|---|---|---|---|---|
| 1 | (220, 150) 0 | 118.6 | 178.9 | (220, 150) 0 | 118.6 | 178.9 | same |
| 2 | (190, 140) 0 | 150.1 | 194.0 | (250, 150) 165 | 92.1 | 178.4 | CHANGED |
| 3 | (250, 150) 165 | 92.1 | 178.4 | (240, 150) 0 | 100.7 | 178.0 | CHANGED |
| 4 | (240, 150) 0 | 100.7 | 178.0 | (180, 140) 0 | 159.3 | 196.7 | CHANGED |
| 5 | (170, 50) 0 | 217.2 | 286.2 | (170, 50) 0 | 217.2 | 286.2 | same |
| 6 | (160, 50) 0 | 224.6 | 288.7 | (160, 50) 0 | 224.6 | 288.7 | same |
| 7 | (160, 60) 165 | 218.0 | 279.1 | (160, 60) 165 | 218.0 | 279.1 | same |
| 8 | (-180, 40) 0 | 532.3 | 507.6 | (-180, 40) 0 | 532.3 | 507.6 | same |
| 9 | (-350, 150) 45 | 679.8 | 614.4 | (-350, 150) 45 | 679.8 | 614.4 | same |
| 10 | (360, 150) 135 | 58.5 | 215.8 | (360, 150) 135 | 58.5 | 215.8 | same |
| 11 | (-210, 150) 45 | 540.2 | 482.1 | (-210, 150) 45 | 540.2 | 482.1 | same |
| 12 | (220, 140) 120 | 123.1 | 188.9 | (220, 140) 120 | 123.1 | 188.9 | same |
| 13 | (-420, 50) 120 | 762.7 | 714.3 | (-420, 50) 120 | 762.7 | 714.3 | same |
| 14 | (420, 50) 60 | 175.1 | 332.3 | (420, 50) 60 | 175.1 | 332.3 | same |
| 15 | (-170, 40) 0 | 522.8 | 499.4 | (-170, 40) 0 | 522.8 | 499.4 | same |

Changed rows: [2, 3, 4].

## What is and is not in this paper

- MEASURED by sum from the two files: every number of the tables. STATED by the files: the sizes and places.
- NOT READ: the grip point of any hand at any of these places; which place a night takes when the first is
  not clear; the list of any other order (9 others change by one place on the trial; my note
  kit/notes/table-flare91-read.b6302.md on this branch names them).
- The trial is scratch: its list is not the game's. The game's list is the e6404835 column.

