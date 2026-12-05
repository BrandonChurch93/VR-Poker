# Measures of the pictures in this folder

Every picture and count here was made from the clean commit `1dcba830ab9a7985c61e984828c014e196f23191` (each has a
`.record.json` beside it that names it). All numbers are MEASURED by `pipeline/look/bench/shop_tools/pairdiff.py`
and by the counts the tool `manybought.mjs` writes. Nothing here says how a picture looks.

## Counts of the frame (rough tier, lamp on, 1280x720)

| file | whole frame draws | whole frame triangles | shop draws (in the shadow pass + without) | shop triangles | things seen |
|---|---|---|---|---|---|
| p1/nine_rough.json | 124 | 212334 | 5 (1 + 4) | 6728 | 9 |
| p1/one_rough.json | 117 | 204854 | 3 (1 + 2) | 508 | 1 |
| p2/nine_rough.json | 133 | 212294 | 14 (10 + 4) | 6688 | 9 |
| p2/one_rough.json | 117 | 204854 | 3 (1 + 2) | 508 | 1 |

## Pixels that differ between two pictures

`a` is under `pipeline/look/bench/`, `b` is in this folder. over0, over8, over32: pixels whose largest channel step
is over 0, 8, 32 of 255.

| a | b | over0 | over8 | over32 | largest step | box |
|---|---|---|---|---|---|---|
| shop_pass42/6b25ed20/darts_seat_rough.png | p3/darts_seat_rough.png | 1025 | 597 | 350 | 151 | [749, 527, 804, 581] |
| shop_pass42/6b25ed20/darts_3x_rough.png | p3/darts_3x_rough.png | 6171 | 3483 | 1900 | 186 | [559, 284, 710, 426] |
| shop_pass42/6b25ed20/extinguisher_seat_rough.png | p3/extinguisher_seat_rough.png | 23736 | 21518 | 17589 | 254 | [719, 321, 1024, 616] |
| shop_pass42/6b25ed20/extinguisher_3x_rough.png | p3/extinguisher_3x_rough.png | 157863 | 145376 | 121357 | 254 | [466, 0, 1235, 719] |
| shop_pass42/39c554f8/film/darts_3x_film.png | p4/darts_3x_film.png | 6933 | 3869 | 1608 | 175 | [558, 284, 710, 426] |
| shop_pass42/b20c754e/film/extinguisher_3x_film.png | p4/extinguisher_3x_film.png | 185768 | 155103 | 119169 | 254 | [465, 0, 1239, 719] |
| shop_pass45/1dcba830/p2/nine_seat_rough.png | p1/nine_seat_rough.png | 0 | 0 | 0 | 0 | None |
| shop_pass45/1dcba830/p2/nine_aimed_rough.png | p1/nine_aimed_rough.png | 0 | 0 | 0 | 0 | None |
| shop_pass45/1dcba830/p2/one_seat_rough.png | p1/one_seat_rough.png | 1 | 1 | 0 | 16 | [254, 677, 254, 677] |
| shop_pass45/1dcba830/p2/one_aimed_rough.png | p1/one_aimed_rough.png | 0 | 0 | 0 | 0 | None |
