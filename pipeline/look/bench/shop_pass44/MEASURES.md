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
