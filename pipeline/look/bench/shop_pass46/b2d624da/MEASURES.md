# Measures of the files in this folder

Every file here was made from the clean commit `b2d624da3c50e2dd485df48652db303a1cff62d9` (each has a `.record.json`
beside it that names it). Rough tier, 1280x720, lamp on. All numbers are MEASURED by the tools
`pipeline/look/bench/shop_tools/capstrip.mjs` and `manybought.mjs`. Nothing here says how a picture looks.
The pictures are JPEG at quality 90: no pixel count is read from them.

## s/ : one take, eight pictures (`s/s.json` has every tick and place)

Bought in this order: lighter, glass, whiskey_bottle, peanuts, hairspray, beer, ball, quarters (eight standing),
then camera at tick 2,610, the head 35 degrees down at the table. The head starts to turn to the player's left
at tick 3,029 (8 degrees a tick, coming level), is turned 170 degrees until tick 3,451 and turns back.
The first tick a bought thing is away: 3,034, the whiskey_bottle (bought.3), which stood on the boards at
0.352, 0.14, 0.86. Standing before 8, after 7, at the end of the take 8; the most on any tick 8.

| file | frame | tick | head turned (degrees) | the bottle's place from straight ahead (degrees) | view |
|---|---|---|---|---|---|
| s_1.jpg | 1514 | 3028 | 0 | 55.0 | the player's eyes |
| s_2.jpg | 1516 | 3032 | 32 | 70.7 | the player's eyes |
| s_3.jpg | 1517 | 3034 | 48 | 77.7 | the player's eyes |
| s_4.jpg | 1887 | 3774 | 0 | 55.0 | the player's eyes |
| s_1p.jpg, s_2p.jpg, s_3p.jpg, s_4p.jpg | as above | as above | as above | as above | free camera at the seat's eye place, aimed at the bottle's place, 50 degrees upright |

A drawn frame is 2 ticks: s_2 is the last drawn frame on which the bottle stands, s_3 the first on which it is away.

## c1/, c2/ : counts of one frame from the seat (view room.v1)

| file | bought | standing on the frame | whole frame draws | whole frame triangles | shop draws (in the shadow pass + without) | shop triangles | of them the one shadow shape | of them the things in view |
|---|---|---|---|---|---|---|---|---|
| c1/eight_rough.json | lighter, glass, whiskey_bottle, peanuts, hairspray, beer, ball, quarters | 8 | 113 | 203,718 | 8 (1 + 7) | 6,646 | 3,968 | 2,666 in 6 draws |
| c2/eight_rough.json | camera, lighter, glass, whiskey_bottle, peanuts, hairspray, beer, ball | 6 (glass and whiskey_bottle are away) | 109 | 201,118 | 4 (1 + 3) | 4,046 | 3,016 | 1,018 in 2 draws |
