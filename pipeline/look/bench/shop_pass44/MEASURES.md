# Pass 44: the boombox where it lands, and the floor's one place (B719)

Every picture is 1280x720 and has a `.record.json` beside it that names its commit, clean. The folder's name is the commit.

## The boombox, aimed at where it lands (B719, 1)

The take `shop.boombox`, frame 560, the camera at the seat (0, 1.2, 0.9) aimed at (0.352, 0.149, 0.86), the middle of the boombox on the boards, three times nearer. Made by `pipeline/look/bench/shop_tools/seat3x.mjs --preset shop.boombox --frame 560 --aim things --only 3x --aim-at 0.352,0.149,0.86`. The two commits are older than the tool's `--aim-at`, so the tool ran as a copy at the ignored `out/work/x/y/seat3x.mjs` of each tree (the tree stays clean).

| Pair | pixels that differ, of 921,600 | largest step |
| --- | --- | --- |
| `39c554f8/boombox_3x_rough.png` and `6b25ed20/boombox_3x_rough.png` | 0 | 0 |

The film pair of the same aim and frame (`--tier film`, 2720x1530): `39c554f8/boombox_3x_film.png` and `6b25ed20/boombox_3x_film.png`: 0 of 4,161,600 pixels differ, largest step 0.

Counted by `pipeline/look/bench/shop_tools/pairdiff.py` (a pixel's step is the largest difference among its red, green, blue and alpha).

## The floor's one place, before (B719, 4)

`cd5aba61/eleven_aimed_rough.png` and `cd5aba61/eleven_seat_rough.png`: eleven things ordered 60 ticks apart (boombox, extinguisher, camera, whiskey_bottle, peanuts, hairspray, beer, ball, quarters, lighter, glass), drawn 3,600 ticks after the last order, by `pipeline/look/bench/shop_tools/manybought.mjs --tier rough --things ... --gap 60 --rest 3600 --aim-at 0.2,0,0.85 --from 0.2,2.4,1.3 --fov 60 --name eleven`. `cd5aba61/eleven_rough.json` holds the numbers: 8 of the 11 had come; the boombox, the camera, the whiskey bottle and the peanuts all stand at (0.352, 0, 0.86); whole frame 128 draws and 213,276 triangles; the shop's line 13 draws, 8 of them in the lamp's shadow pass.

## The floor's places, after (B719, 4)

`c4fe6e56/eleven_aimed_rough.png` and `c4fe6e56/eleven_seat_rough.png`: the same eleven orders, the same ticks, the same camera, drawn from `c4fe6e56ba0e4a01cc2979b617a58b70c792c8de` on `agent/blender-table` (the table's builder's commit of the floor's places: the hunk is his file, B742). The tool is `cd5aba61`'s `manybought.mjs`, run as a copy at the ignored `out/work/x/y/` of a clean tree at that commit. MEASURED in both: eight of the eleven had come by the frame.

| Thing by the floor | at, `cd5aba61` (x, y, z) | at, `c4fe6e56` |
| --- | --- | --- |
| boombox | 0.34, 0, 0.86 | 0.34, 0, 0.86 |
| camera | 0.352, 0, 0.838 | 0.52, 0, 0.458 |
| whiskey_bottle | 0.352, 0, 0.86 | 0.37, 0, 0.57 |
| peanuts | 0.352, 0, 0.86 | -0.32, 0, 0.78 |

| Pair, of 921,600 pixels | differ | by more than 8 | by more than 32 | largest step |
| --- | --- | --- | --- | --- |
| `cd5aba61/eleven_aimed_rough.png` and `c4fe6e56/eleven_aimed_rough.png` | 29,173 | 20,552 | 3,202 | 223 |
| `cd5aba61/eleven_seat_rough.png` and `c4fe6e56/eleven_seat_rough.png` | 118,077 | 66,493 | 34,820 | 255 |

The two commits differ in more than the floor's places (the table's branch holds other work), so these counts are not the floor's alone: the whole frame is 128 draws and 213,276 triangles at `cd5aba61` and 117 and 205,474 at `c4fe6e56`; the shop's own line is 13 draws (8 of them in the lamp's shadow pass) and 8,820 triangles in both.

What the aimed picture does not show: the four things by the floor stand in the shade of the table and the chair, and at this camera's distance they are a few dozen pixels each.

## One shadow shape for all resting bought things, behind a flag (B719, 2)

Every picture and count in `63a4a2d0/` is from `63a4a2d06d36145a9c1bfb9bf2324281abf65a95`, clean, rough tier, 1280x720. The flag `ROUGH_THINGS_ONE_SHADOW_SHAPE` in `src/shop/roughthing.ts` is "off" at that commit; the tools ask for a setting through the page's query (`?shopOneShadow=`), so one commit draws all four. The folders are named `k1` to `k4` so the pictures carry no word of what was asked:

| Folder | Asked | What it is |
| --- | --- | --- |
| `k1` | off | as the game is now: every bought thing casts by itself |
| `k2` | shape | one shape holds the casting corners of every resting bought thing; the things themselves do not cast; the shape is also handed to the main pass, where it writes no colour and no depth |
| `k3` | range | the same shape, with nothing to draw outside the lamp's shadow pass (its draw range starts past its end; three returns before the draw) |
| `k4` | layer | the same shape on a layer the main camera does not draw |

The things: 1 is the camera (`--things camera --rest 420`, the take `shop.camera`); 4 are camera, lighter, glass, whiskey_bottle; 9 add peanuts, hairspray, beer, ball, quarters (ordered 60 ticks apart, drawn 3,600 ticks after the last: 3 lie on the felt in view, 6 by the floor out of view); 21 are one of everything on the menu, of which the tool stands 20 on the felt itself (`--one-of-each`: it writes them into the take's list; the table did not place them, and they stand in the table's own things). 21 by buying is not reachable in a bench take: the take's money is too little. `*_seat_rough.png` is the seat's view; `*_aimed_rough.png` is from the seat's eye, three times nearer (fov 26.2756), aimed at the things. Made by `pipeline/look/bench/shop_tools/manybought.mjs --tier rough --things ... --one-shadow <asked> [--lamp-out] [--one-of-each]`; the glass's two by `seat3x.mjs --preset shop.glass --frame 560 --aim things --one-shadow <asked>`.

### Draws and triangles, lamp on (MEASURED, each `*_rough.json`)

| Things | Folder | Whole frame, draws | Whole frame, triangles | The shop's draws (in the lamp's pass + in the main pass) | The shop's triangles | The shop with no bought thing in view, draws and triangles |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `k1` | 117 | 204,854 | 3 (1 + 2) | 508 | 1 and 248 |
| 1 | `k2` | 118 | 205,102 | 4 (1 + 3) | 756 | 1 and 248 |
| 1 | `k3` | 117 | 204,854 | 3 (1 + 2) | 508 | 1 and 248 |
| 1 | `k4` | 116 | 204,606 | 2 (0 + 2) | 260 | 0 and 0 |
| 4 | `k1` | 123 | 206,180 | 8 (5 + 3) | 1,724 | 5 and 1,324 |
| 4 | `k2` | 120 | 207,584 | 5 (1 + 4) | 3,128 | 1 and 1,364 |
| 4 | `k3` | 119 | 206,220 | 4 (1 + 3) | 1,764 | 1 and 1,364 |
| 4 | `k4` | 118 | 204,856 | 3 (0 + 3) | 400 | 0 and 0 |
| 9 | `k1` | 133 | 212,294 | 14 (10 + 4) | 6,688 | 10 and 5,656 |
| 9 | `k2` | 125 | 218,030 | 6 (1 + 5) | 12,424 | 1 and 5,696 |
| 9 | `k3` | 124 | 212,334 | 5 (1 + 4) | 6,728 | 1 and 5,696 |
| 9 | `k4` | 123 | 206,638 | 4 (0 + 4) | 1,032 | 0 and 0 |
| 21 | `k1` | 160 | 223,202 | 46 (22 + 24) | 18,856 | 22 and 9,402 |
| 21 | `k2` | 140 | 232,684 | 26 (1 + 25) | 28,338 | 1 and 9,442 |
| 21 | `k3` | 139 | 223,242 | 25 (1 + 24) | 18,896 | 1 and 9,442 |
| 21 | `k4` | 138 | 213,800 | 24 (0 + 24) | 9,454 | 0 and 0 |

The shop's line of the budget is 10 draws and 8,000 triangles (`config/showcase.json`, `budgets.rough.shares.shop`). "With no bought thing in view" is the same frame counted with a camera that sees none of them: what the things cost when the player looks away.

### Lamp out (MEASURED)

| Things, lamp out | Folder | Whole frame, draws | Whole frame, triangles | The shop's draws (in the lamp's pass + in the main pass) | The shop's triangles |
| --- | --- | --- | --- | --- | --- |
| 9 | `k1_lampout` | 87 | 156,559 | 4 (0 + 4) | 1,032 |
| 9 | `k2_lampout` | 88 | 162,255 | 5 (0 + 5) | 6,728 |
| 9 | `k3_lampout` | 87 | 156,559 | 4 (0 + 4) | 1,032 |
| 21 | `k1_lampout` | 107 | 164,931 | 24 (0 + 24) | 9,454 |
| 21 | `k2_lampout` | 108 | 174,373 | 25 (0 + 25) | 18,896 |
| 21 | `k3_lampout` | 107 | 164,931 | 24 (0 + 24) | 9,454 |

With the lamp out no shadow pass is drawn, so the shape saves nothing there; `k2` costs one draw and the shape's triangles more in the main pass, `k3` costs nothing.

### Pixels (MEASURED, `shop_tools/pairdiff.py`)

| Pair (each against `k1`, the same name) | differ, of 921,600 | by more than 8 | by more than 32 | largest step |
| --- | --- | --- | --- | --- |
| `k2/one_seat_rough.png` (1, seat, lamp on) | 2 | 1 | 0 | 16 |
| `k2/one_aimed_rough.png` (1, 3x, lamp on) | 3 | 3 | 0 | 28 |
| `k2/four_seat_rough.png` (4, seat, lamp on) | 0 | 0 | 0 | 0 |
| `k2/four_aimed_rough.png` (4, 3x, lamp on) | 0 | 0 | 0 | 0 |
| `k2/nine_seat_rough.png` (9, seat, lamp on) | 0 | 0 | 0 | 0 |
| `k2/nine_aimed_rough.png` (9, 3x, lamp on) | 0 | 0 | 0 | 0 |
| `k2/all21_seat_rough.png` (21, seat, lamp on) | 1 | 1 | 0 | 16 |
| `k2/all21_aimed_rough.png` (21, 3x, lamp on) | 2 | 0 | 0 | 2 |
| `k3/one_seat_rough.png` (1, seat, lamp on) | 0 | 0 | 0 | 0 |
| `k3/one_aimed_rough.png` (1, 3x, lamp on) | 0 | 0 | 0 | 0 |
| `k3/four_seat_rough.png` (4, seat, lamp on) | 0 | 0 | 0 | 0 |
| `k3/four_aimed_rough.png` (4, 3x, lamp on) | 0 | 0 | 0 | 0 |
| `k3/nine_seat_rough.png` (9, seat, lamp on) | 0 | 0 | 0 | 0 |
| `k3/nine_aimed_rough.png` (9, 3x, lamp on) | 0 | 0 | 0 | 0 |
| `k3/all21_seat_rough.png` (21, seat, lamp on) | 1 | 1 | 0 | 16 |
| `k3/all21_aimed_rough.png` (21, 3x, lamp on) | 2 | 0 | 0 | 2 |
| `k4/one_seat_rough.png` (1, seat, lamp on) | 818 | 761 | 666 | 114 |
| `k4/one_aimed_rough.png` (1, 3x, lamp on) | 5,202 | 4,913 | 4,365 | 114 |
| `k4/four_seat_rough.png` (4, seat, lamp on) | 956 | 865 | 758 | 114 |
| `k4/four_aimed_rough.png` (4, 3x, lamp on) | 6,558 | 6,036 | 5,352 | 114 |
| `k4/nine_seat_rough.png` (9, seat, lamp on) | 964 | 874 | 763 | 120 |
| `k4/nine_aimed_rough.png` (9, 3x, lamp on) | 6,612 | 6,073 | 5,378 | 138 |
| `k4/all21_seat_rough.png` (21, seat, lamp on) | 5,999 | 5,182 | 4,135 | 170 |
| `k4/all21_aimed_rough.png` (21, 3x, lamp on) | 39,928 | 36,271 | 29,963 | 161 |
| `k2_lampout/nine_seat_rough.png` (9, seat, lamp out; against `k1_lampout`) | 0 | 0 | 0 | 0 |
| `k2_lampout/nine_aimed_rough.png` (9, 3x, lamp out; against `k1_lampout`) | 0 | 0 | 0 | 0 |
| `k2_lampout/all21_seat_rough.png` (21, seat, lamp out; against `k1_lampout`) | 0 | 0 | 0 | 0 |
| `k2_lampout/all21_aimed_rough.png` (21, 3x, lamp out; against `k1_lampout`) | 3 | 0 | 0 | 2 |
| `k3_lampout/nine_seat_rough.png` (9, seat, lamp out; against `k1_lampout`) | 0 | 0 | 0 | 0 |
| `k3_lampout/nine_aimed_rough.png` (9, 3x, lamp out; against `k1_lampout`) | 0 | 0 | 0 | 0 |
| `k3_lampout/all21_seat_rough.png` (21, seat, lamp out; against `k1_lampout`) | 0 | 0 | 0 | 0 |
| `k3_lampout/all21_aimed_rough.png` (21, 3x, lamp out; against `k1_lampout`) | 3 | 0 | 0 | 2 |
| `k2/glass_seat_rough.png` (the take `shop.glass`, seat) | 1 | 1 | 0 | 16 |
| `k2/glass_3x_rough.png` (the take `shop.glass`, 3x) | 7 | 7 | 2 | 38 |
| `k3/glass_seat_rough.png` (the take `shop.glass`, seat) | 2 | 1 | 0 | 16 |
| `k3/glass_3x_rough.png` (the take `shop.glass`, 3x) | 10 | 9 | 2 | 38 |


- `k3` (range) against `k1`: 0 pixels at 1, 4 and 9 things, seat and 3x, lamp on and lamp out. At 21: one pixel at the seat (254, 677), the pixel recorded before; two pixels in the 3x (largest step 2), three with the lamp out (largest step 2).
- `k2` (shape) against `k1`: the same but for 2 and 3 single pixels at one thing (largest step 28).
- The glass's take: 1 to 2 pixels at the seat, 7 (`k2`) and 10 (`k3`) in the 3x, 2 of them over 32, largest step 38. They are single pixels far apart (the widest group is 2 side by side), not an area of the glass's shadow.
- What moves those single pixels is UNKNOWN. They are there with the lamp out, where no shadow is drawn, so they are not the shadow's.
- Two runs of `k1` alone, the same commit (the second not kept): 0 pixels in the camera's seat and 3x, the 21's 3x and the glass's seat and 3x; 1 pixel in the 21's seat picture, (254, 677), step 16. So that one pixel does move between two runs of one commit.
- `k4` (layer): the shape is not drawn at all. three's shadow pass tests a shape against the main camera's layers, not the light's, so a shape the main camera does not draw casts nothing. MEASURED: 0 draws in the lamp's pass, and 818 pixels at the seat and 5,202 in the 3x differ at one thing (largest step 114): the camera's shadow is gone. That road is closed in three r185 without changing three; `k3` keeps the shape out of the main pass by the other way.

### What it comes to

With `k3` the shop's line is 3, 4, 5 and 25 draws at 1, 4, 9 and 21 things (now 3, 8, 14, 46), and the whole frame 117, 119, 124 and 139 (now 117, 123, 133, 160). The triangles do not fall: the shape has the same corners the things cast with (40 more at 4 things and over, the faces that cast from both sides). The 25 at 21 things is 24 draws in the main pass, one for each shape of a thing in view: the shadow shape does not touch those.
