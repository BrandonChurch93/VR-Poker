# The three heavy kinds on the rough tier, 3x from the seat (B851, 2)

Two folders, named by the commit each was drawn from with nothing changed (each picture has its `.record.json`):

- `85970f73/`: commit 85970f738a09e5ce7320213ca86868b93ecc4468 (the commit before the cut).
- `02afa9e6/`: commit 02afa9e651026eb36e2b16f86d4b11a403a35bcd (the cut).

Same command for both, the second aimed from the first's records:
`node pipeline/look/bench/shop_tools/seat3x.mjs --tier rough --things firecrackers,boombox,ball --frame 560 --aim things --only 3x --jpeg`
JPEG, quality 90, 1280 x 720; no pixel count is read from the JPEG for a bar.

MEASURED (the page's own count of the bought thing's mesh, written by the tool):

| kind | triangles at 85970f73 | triangles at 02afa9e6 | where the thing stands | pixels that differ by more than 8 of 255 between the two pictures |
|---|---|---|---|---|
| firecrackers | 992 | 704 | on the table, middle at 0.220, 0.747, 0.150 | 513, all inside x 567..704, y 298..430 |
| boombox | 960 | 716 | by the floor, middle at 0.352, 0.149, 0.860 | 0 (the two files are the same bytes) |
| ball | 816 | 720 | on the table, middle at 0.240, 0.770, 0.120 | 419, all inside x 592..698, y 305..425 |

The boombox is seen from above from the seat, under the table's edge; what the cut left out (the backs of the chrome
domes and of the reels) and the fewer sides of its round parts change no pixel of this picture.

UNKNOWN: the tool's log at 85970f73 had 8 "404" page errors; which resource is not read.
