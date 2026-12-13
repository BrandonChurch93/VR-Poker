# B7408 (1): words and forecast, pushed before the read

Clock 9:36 PM MT, Dec 12 (read by the command that wrote this line). Root free 1957 MB, memory 4605 MB, /dev/shm 1768 MB,
load 0.21. Tip before this: f3ec357ae. Zero starts of a page. ONE script, `read13_b7408.py`, pushed before it runs,
run ONCE, by file, bound 12 s. No src line, head, page or check file is changed. Nothing mended, placed, offered
or laid.

## Read by hand before these words (named)

- Nothing new. The script is built from my own `read12_b7406.py` (its loader, its picture opener, its git caller).
- The hand reads for B7408 (2) (headcast.ts 67; lights.ts 1355, 1358, 1359, 1364) are NOT yet made. They come after
  this read and are named and counted in the paper.

## What the script does

- (a) From rough cf2fda54cd2315dc and film 29570caa9cfa7558 (film from the pair's blob): the head draw's metal and
  roughness picture at the six part 4 rows (rough 3969, 3964, 3990; film 16132, 16054, 16061), at each row's place
  on the TEXCOORD the material names for that picture (printed). The picture's three numbers at the nearest px and
  the mean of the 5 by 5 px about it. Then, as the file format has it, roughness = the second number over 255
  times the roughness factor; metal = the third number over 255 times the metal factor. The forecast is judged on
  the 5 by 5 mean, as (M3) was; the nearest px stands beside it. A place outside 0 to 1 is taken to the edge where
  the picture's sampler says clamp (33071), else wrapped.
- (b) The six paths with their blob hashes on the pair 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, by
  `git rev-parse` in `/dev/shm/c79`, no fetch: `src/scenes/vince/built/headdrawn.ts`,
  `src/scenes/vince/built/index.ts`, `src/faces/head.ts`, `src/faces/headcast.ts`, `src/faces/glb.ts`,
  `src/world/lights.ts`.
- It reads no other row, no other picture, no still.

## Forecast, as written in RESULT_b7406.md (not changed)

- (N1) Rough: metal 0 at each of the three rows (the factor is 0).
- (N2) Film: metal 0 to 0.15 at each of the three rows (guess 0). Little trust.
- (N3) Roughness 0.5 to 1.0 at each of the six rows.
- Added now: (N4) all six blob hashes are read (c79 holds the pair's trees; read12 took the files from it).
- Seconds 0.7 (low 0.2, high 10). Bound 12 s.

It falls if film's metal is over 0.15 there.

## What follows, set down before the read. No mend is proposed

- (N1) holds: rough's material is no metal at these rows. Falls: cannot, while the factor is 0; if it does, the
  script is wrong and I say so.
- (N2) holds: the metal factor of 1.0 on film changes nothing at these rows, since the picture's own number is
  near 0 there; the material's metal is then not the difference. Falls: film's material is metal there by the
  number printed and rough's is not; a thing of the head files, the head's builder's, carried by the lead. It is
  still no cause until seen at work.
- (N3) holds: both are rough to the light at these rows; the roughness numbers are set side by side. Falls: the
  number is said as measured.
- (N4) holds: the lead has the six paths and blobs to read against 07307998. Falls: the missing ones are NOT READ.
