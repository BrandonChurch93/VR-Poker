# The tenth card job: what it read

Written 4:51:34 AM MT, Dec 9, 2026 (B4921 (2)). Every line MEASURED unless marked. Question and bar: question.md, pushed in
84042eb1 before the job. Records beside this file: card/job10.record.json, card/tenth.*.json, card/frame.live.json.

Job job-vrpoker-ten19, app ap-DP0wjXf02rdctbgalI1NGL, call fc-01M9DA04PRAP0VYV443H5TSQ31. ONE T4, submitted once
(4:45:25-4:46:20 AM MT), on the card 4:46:30-4:49:24 AM MT: 174.9 s (175.7 s with its cleanup). The seven loads:
30.5, 17.0, 17.9, 16.4, 16.1, 18.6, 34.0 s. The charge: UNKNOWN (it cannot be read here). The job removed its own
file from the Volume. Card: Tesla T4, driver 620.70.06, ANGLE (NVIDIA, Vulkan 1.4.357), Chromium 159.0.8154.6.
The game's folder: cc39f475's build. No file of the game touched; no size changed in src.

## THE ROW (bar not moved): RED at 512 on both loads; GREEN at 1024 and at 2048 on both

The film page (capture mode, 2720x1530), the three top lights' maps after the first still, px at 0 / at far / between:

| load | size | verdict | Sal | Vince | Donnie |
|---|---|---|---|---|---|
| s512a | 512 (src, nothing set) | RED: Vince | 0 / 157,085 / 105,059 | 262,144 / 0 / 0 | 0 / 202,656 / 59,488 |
| s1024a | 1024 (reader only) | GREEN | 0 / 628,305 / 420,271 | 0 / 825,154 / 223,422 | 0 / 810,626 / 237,950 |
| s2048a | 2048 (reader only) | GREEN | 0 / 2,513,198 / 1,681,106 | 0 / 3,300,579 / 893,725 | 0 / 3,242,462 / 951,842 |
| s512b | 512 | RED: Vince | as s512a | as s512a | as s512a |
| s1024b | 1024 | GREEN | as s1024a | as s1024a | as s1024a |
| s2048b | 2048 | GREEN | as s2048a | as s2048a | as s2048a |

The same after the second and the third still of every load. At 512 the copy of each of the three maps reads 0 at
every px; at 1024 and 2048 each copy reads as its map. This is the reading named r1 in question.md.

## BUT in the seated page (one load, one read each): Sal's map at 1024 held only px at 0

The seated film page of the game (1280x720, seed 7, ?sw=0), the sizes set one after another in the reader in the same
page, the three maps read after 21 frames at each size:

| size | Sal | Vince | Donnie |
|---|---|---|---|
| 512 (as made by the game) | only px at 0 | only px at 0 | only px at 0 |
| 1024 | only px at 0 | no px at 0 | no px at 0 |
| 2048 | no px at 0 | no px at 0 | no px at 0 |
| 512 again | only px at 0 | only px at 0 | only px at 0 |

So by this one read 1024 is NOT whole in the seated page on this card, though the row is green at 1024 twice in the
film page; 2048 read whole in both pages. In this page the maps were let go and made again at each size (in the film
page they are made once); whether that is why: UNKNOWN. Which maps read empty differs between the two pages at 512
(Vince's alone in the film page; all three in the seated page).

## The rare still

Not seen: 18 stills, three hashes. 512: 9630ea549736 six times (the card's usual). 1024: 7cddcca0b869 six times (a hash
not seen before). 2048: fb5b001838f7 six times (job 9's). be3fa6b2cde2: none.

## The stills beside each other (2720x1530; px over 32 apart / over 8 / mean)

| pair | over 32 | over 8 | mean | where |
|---|---|---|---|---|
| card 512 beside software's usual f98754ff7a5c | 52,876 | 193,899 | 1.90 | over 32 by thirds left/mid/right: 51,279 / 1,320 / 277 |
| card 1024 beside software's usual | 1,641 | 22,364 | 0.76 | 43 / 1,320 / 278 |
| card 2048 beside software's usual | 1,641 | 23,296 | 0.77 | 43 / 1,320 / 278 |
| card 1024 beside card 512 | 51,271 | 173,144 | 1.19 | over 32 all lighter at 1024, box x 0-739, y 134-1249, all in the left third; over 8 by thirds 172,641 / 3 / 500 |
| card 2048 beside card 512 | 51,345 | 173,587 | 1.19 | the same box; over 8 by thirds 172,529 / 20 / 1,038 |
| card 2048 beside card 1024 | 0 | 270 | 0.006 | most 22 |
| second load beside first, each size | 0 | 0 | 0 | px for px the same |

This answers what box.md left UNKNOWN: on the card at 512 the px over 8 lie in the left third too (172,641 of 173,144);
it is Vince's light alone that is lost in the film page, which fits the map read (Vince's alone only 0).

## The cost, by size (this T4 only)

| | 512 | 1024 | 2048 |
|---|---|---|---|
| card memory after the first still, MiB (two loads) | 1,569 / 1,577 | 1,593 / 1,585 | 1,663 / 1,657 |
| textures the page holds, MB (147 textures) | 820.6 | 838.6 | 910.6 |
| first still, s (two loads) | 17.72 (the job's first load) / 4.85 | 4.85 / 4.71 | 5.35 / 5.18 |
| second / third still, s | 0.76, 0.79 / 0.76, 0.74 | 0.82, 0.77 / 0.81, 0.76 | 0.84, 0.80 / 0.81, 0.78 |
| seated film page 1280x720, a frame, ms: median of 20 (least-most) | 207.6 (181.7-312.8); again 206.6 (178.8-273.3) | 185.4 (149.6-252.2) | 197.8 (152.4-255.4) |
| of it the page's own work / the drawer's wait, ms (medians) | 130.9 / 77.5; again 127.2 / 78.0 | 107.8 / 76.5 | 113.4 / 89.6 |

Renderbuffers 15.9 MB and buffers 36.7 MB the same at every size. Read from it: +18 MB of textures and +8 to +24 MiB
on the card at 1024; +90 MB and +80 to +94 MiB at 2048; the second and third stills 0.74 to 0.79 s at 512, 0.76 to 0.82 s at 1024, 0.78 to 0.84 s at 2048;
the seated frame's spread from frame to frame (about 100 ms) is wider than any step between the sizes, the drawer's
wait 12 ms longer at 2048 in the one read. The cost on any other card: UNKNOWN.

One seated frame placed by target on the card, at 512 (each target asked to finish; the asking itself costs): the
picture 1280x720 124 ms for 2,032 draws; the gathering target 40 ms; the three top maps 39, 19, 19 ms for 496, 368,
480 draws; the 2048 map 27 ms for 1,260 draws.

## What stays

The cause inside the drawer or driver: UNKNOWN by name. No mend drawn; no size changed in src; the lead rules the
size. Both reload rows NOT MET by name, the bar 5 s not moved. The card's two ways of the film seat still: NOT MET by name.
