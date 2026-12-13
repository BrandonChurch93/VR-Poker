# RUN.B7486.2 — the men's builder, Dec 12, 2026, 11:30:35 PM MT (clock read as this is written), on the lead's B7486 (5), (6)

Scratch paper. Nothing named, offered, laid or joined; nothing called MET; a read on scratch calls nothing MET.
Every number below is MEASURED from the one print holdstep.b7473.txt (blob cc43e31c525fd48cd4014a00146dd2369e90ed1e), rough, seed 1987,
checkout de06a74e, no line under src changed, unless it is marked otherwise. Headset: UNKNOWN by name; the emulator is not a headset.

## Misses first

- FORECAST MISS (lines GS): FORECAST.B7486.2 said the giver's hold for a stack on pile 1 is further than 30 mm from the
  nearest pad point on Vince's counts 40 to 47 and 84 to 91. It reads 37.6 mm on 40 to 43, 25.3 mm on 44 to 47 (the
  miss: within 30), 37.6 mm on 84 to 87 and 31.0 mm on 88 to 91 (second grab's stack). The check was green, there is no
  red and no limit is nearer. Why: I took the hold as standing at the touch; on counts 44 to 47 the drawn step is 5 and
  the giver's hold has moved 31.9 mm from where the stack lay.
- C43: RUN.B7462.2 line 59 says the table's point is never nearer than 173.2 mm (by the pads' middle; a sum on the
  print's three-place points). This print, from the unrounded points, reads 173.3 mm (Vince, counts 8 to 11). The next
  correction is C44.
- A slip of a sum, not of the start: my first sum over lines TP read the wrong fields and listed every count as within
  30 mm. It was replaced before anything was written or mailed; the tables below are from the second sum.
- Said before the start, beyond FORECAST.B7473.1's words: lines TP (by B7486 (6)); three second-grab made stacks for
  Vince (my own decision).
- A limit of the reading: the giver's hold tables are asked on one tick each (Donnie 38,928, Vince 68,352), as lines G
  are. Lines GS set that table beside the pads drawn on each count; they do not ask the giver again on each count.
- A limit of the measure: the pad points are 229 skin points of Vince's right hand and 242 of Donnie's. The nearest
  of them can be within 5 mm of two holds that lie about 125 mm apart; the pads' middle is printed beside it.

## The start against its forecast

- Before it: the words pushed at 8f943043 (blob eba1652b); the check of the words alone exit 0, 1.0217 s (bound 5 s).
- Root 1,725 MB and memory 6,932 MB before the start. ONE start, one process tree:
  run.sh 83.75 holdstep.b7473.txt npx vitest run tests/zz_men.b7473.test.ts; 11:26:48 PM to 11:27:39 PM MT.
- Exit 0; 50.699 s (forecast low 42, high 67, bound 83.75: inside); lowest root 1,711 MB (forecast 1,700 or more),
  lowest memory 6,457 MB (forecast 6,200 or more); 1 of 1 green, no red; no retry, no second start.
- The throwaway copy tests/zz_men.b7473.test.ts was removed at once; git status 0 lines; references/approved 0 lines.
- Every line of hand.b7452.txt the same: 925 lines beginning B7 in the old print, 925 in the new without the B7473
  lines, 0 lines of difference (forecast: the same).
- Lines GH against lines G, the three first-grab stacks of each man: touch, let go, hold at touch and hold at let go
  the same to the print's mm on all six (forecast: the same).
- New lines: GH 9 (Vince 6, Donnie 3), GS 208 (Vince 124, Donnie 84), TP 282 (Vince 149, Donnie 133). No line of
  the new kinds prints NOT READ; the four lines that say the giver answers null are the kept lines G of the top up.

## (6) The table's point by the nearest pad point — READ for both men

- Vince, point (−0.499, 0.940, 0.000), counts 0 to 148 (149 lines): within 30 mm on no count.
  Nearest of all 144.3 mm on counts 4 to 7 (top-up-his-money.1 step 1; pads' middle there 180.5 mm).
  Pads' middle nearest 173.3 mm on counts 8 to 11.
- Donnie, point (0.497, 0.940, 0.000), counts 0 to 132 (133 lines): within 30 mm on no count.
  Nearest of all 105.7 mm on counts 92 to 95 (call.1 step 17; pads' middle there 127.3 mm).
  Pads' middle nearest 123.1 mm on counts 96 to 99.
- Forecast: within 30 mm on no count for either man (so read); nearest 90 mm or more for Vince (144.3) and 40 mm
  or more for Donnie (105.7): both inside.
- On the counts where the giver touches: Vince 40 to 47 and 84 to 91, 176.9 mm (pads' middle 210.7); Donnie 60 to 63,
  207.6 mm (pads' middle 236.1).
- The point stands 200 mm over the felt, so the flat distance is printed beside (not the hold, by B7473 (2)).

### Vince: the table's point, by count

| Counts | Clip drawn | Step | Nearest pad point, mm | Flat, mm | Pads' middle, mm |
|---|---|---|---|---|---|
| 0 to 3 | top-up-his-money.1 | 0 | 174.6 | 69.2 | 213.6 |
| 4 to 7 | top-up-his-money.1 | 1 | 144.3 | 10.5 | 180.5 |
| 8 to 11 | top-up-his-money.1 | 2 | 147.1 | 35.2 | 173.3 |
| 12 to 15 | top-up-his-money.1 | 3 | 188.5 | 81.9 | 206.3 |
| 16 to 19 | top-up-his-money.1 | 4 | 231.9 | 151.6 | 259.8 |
| 20 to 23 | top-up-his-money.1 | 5 | 266.8 | 211.8 | 301.3 |
| 24 to 27 | push-a-bet.3 | 0 | 221.0 | 133.5 | 249.4 |
| 28 to 31 | push-a-bet.3 | 1 | 175.2 | 59.0 | 201.1 |
| 32 to 35 | push-a-bet.3 | 2 | 159.3 | 4.5 | 178.9 |
| 36 to 39 | push-a-bet.3 | 2 | 168.4 | 42.4 | 186.2 |
| 40 to 43 | push-a-bet.3 | 3 | 176.9 | 53.3 | 210.7 |
| 44 to 47 | push-a-bet.3 | 5 | 176.9 | 53.3 | 210.7 |
| 48 to 51 | push-a-bet.3 | 6 | 181.6 | 63.0 | 223.4 |
| 52 to 55 | push-a-bet.3 | 7 | 187.3 | 84.3 | 246.7 |
| 56 to 59 | push-a-bet.3 | 8 | 182.6 | 105.3 | 255.9 |
| 60 to 63 | push-a-bet.3 | 9 | 177.2 | 114.2 | 255.1 |
| 64 to 67 | push-a-bet.3 | 10 | 177.2 | 114.2 | 255.1 |
| 68 to 71 | push-a-bet.3 | 11 | 177.2 | 114.2 | 255.1 |
| 72 to 75 | push-a-bet.3 | 12 | 182.6 | 105.3 | 255.9 |
| 76 to 79 | push-a-bet.3 | 13 | 187.3 | 84.3 | 246.7 |
| 80 to 83 | push-a-bet.3 | 14 | 181.6 | 63.0 | 223.4 |
| 84 to 87 | push-a-bet.3 | 15 | 176.9 | 53.3 | 210.7 |
| 88 to 91 | push-a-bet.3 | 16 | 176.9 | 53.3 | 210.7 |
| 92 to 95 | push-a-bet.3 | 17 | 181.6 | 63.0 | 223.4 |
| 96 to 99 | push-a-bet.3 | 18 | 187.3 | 84.3 | 246.7 |
| 100 to 103 | push-a-bet.3 | 19 | 182.6 | 105.3 | 255.9 |
| 104 to 107 | push-a-bet.3 | 20 | 177.2 | 114.2 | 255.1 |
| 108 to 111 | push-a-bet.3 | 21 | 178.5 | 113.7 | 256.6 |
| 112 to 115 | push-a-bet.3 | 22 | 182.2 | 111.9 | 260.6 |
| 116 to 119 | push-a-bet.3 | 23 | 188.1 | 108.6 | 267.2 |
| 120 to 123 | push-a-bet.3 | 24 | 197.1 | 103.3 | 276.5 |
| 124 to 127 | push-a-bet.3 | 25 | 174.6 | 55.6 | 252.2 |
| 128 to 131 | push-a-bet.3 | 26 | 158.0 | 3.3 | 227.5 |
| 132 to 135 | push-a-bet.3 | 27 | 159.1 | 27.1 | 215.8 |
| 136 to 139 | push-a-bet.3 | 28 | 168.8 | 59.6 | 216.2 |
| 140 to 143 | push-a-bet.3 | 29 | 173.7 | 72.1 | 217.5 |
| 144 to 147 | push-a-bet.3 | 30 | 173.7 | 72.1 | 217.5 |
| 148 to 148 | idle-at-the-table.1 | 0 | 170.4 | 72.1 | 214.5 |

### Donnie: the table's point, by count

| Counts | Clip drawn | Step | Nearest pad point, mm | Flat, mm | Pads' middle, mm |
|---|---|---|---|---|---|
| 0 to 3 | top-up-his-money.1 | 0 | 155.8 | 17.6 | 177.2 |
| 4 to 7 | top-up-his-money.1 | 1 | 182.8 | 31.7 | 204.2 |
| 8 to 11 | top-up-his-money.1 | 2 | 237.9 | 62.1 | 260.1 |
| 12 to 15 | top-up-his-money.1 | 3 | 294.3 | 94.9 | 317.8 |
| 16 to 19 | top-up-his-money.1 | 4 | 350.7 | 129.5 | 376.5 |
| 20 to 23 | top-up-his-money.1 | 5 | 406.7 | 165.6 | 435.4 |
| 24 to 27 | call.1 | 0 | 362.0 | 163.8 | 389.1 |
| 28 to 31 | call.1 | 1 | 318.7 | 161.3 | 344.6 |
| 32 to 35 | call.1 | 1 | 277.5 | 158.6 | 302.5 |
| 36 to 39 | call.1 | 2 | 238.3 | 148.3 | 264.8 |
| 40 to 43 | call.1 | 2 | 192.1 | 95.3 | 215.1 |
| 44 to 47 | call.1 | 3 | 166.8 | 44.3 | 189.1 |
| 48 to 51 | call.1 | 3 | 165.0 | 10.0 | 186.7 |
| 52 to 55 | call.1 | 4 | 168.4 | 0.5 | 190.4 |
| 56 to 59 | call.1 | 4 | 185.6 | 31.3 | 207.6 |
| 60 to 63 | call.1 | 5 | 207.6 | 82.9 | 236.1 |
| 64 to 67 | call.1 | 6 | 208.7 | 84.8 | 237.3 |
| 68 to 71 | call.1 | 7 | 210.9 | 89.2 | 240.1 |
| 72 to 75 | call.1 | 8 | 212.3 | 94.2 | 243.2 |
| 76 to 79 | call.1 | 9 | 212.0 | 98.4 | 245.5 |
| 80 to 83 | call.1 | 13 | 205.8 | 107.9 | 244.1 |
| 84 to 87 | call.1 | 15 | 200.2 | 115.3 | 239.8 |
| 88 to 91 | call.1 | 16 | 147.3 | 80.2 | 181.1 |
| 92 to 95 | call.1 | 17 | 105.7 | 56.2 | 127.3 |
| 96 to 99 | call.1 | 18 | 111.7 | 36.8 | 123.1 |
| 100 to 103 | call.1 | 19 | 123.3 | 4.7 | 139.8 |
| 104 to 107 | call.1 | 20 | 151.0 | 17.6 | 172.4 |
| 108 to 111 | idle-at-the-table.1 | 0 | 146.4 | 17.6 | 167.9 |
| 112 to 115 | idle-at-the-table.1 | 0 | 146.3 | 17.6 | 167.8 |
| 116 to 119 | idle-at-the-table.1 | 0 | 146.2 | 17.6 | 167.7 |
| 120 to 123 | idle-at-the-table.1 | 0 | 146.1 | 17.6 | 167.7 |
| 124 to 131 | idle-at-the-table.1 | 0 | 146.2 | 17.6 | 167.7 |
| 132 to 132 | idle-at-the-table.1 | 0 | 146.3 | 17.6 | 167.8 |

## (5) The giver's hold on the drawn step, by count — READ

Each cell: the hold's distance from the nearest pad point / from the pads' middle, as drawn on those counts, then the
hold's distance from where the stack lay (s). G marks a step from the giver's touch to its let go; only there does a
stack ride the hold. All mm.

### Vince, push-a-bet.3

| Counts | Step drawn | A stack on pile 0 | A stack on pile 1 | A stack at the table's point | Second grab, a stack on pile 0 | Second grab, a stack on pile 1 | Second grab, a stack at the table's point |
|---|---|---|---|---|---|---|---|
| 24 to 27 | 0 | 120.0 / 201.5; s 148.3 | 219.5 / 295.4; s 97.5 | 219.5 / 295.4; s 207.8 | 120.0 / 201.5; s 148.3 | 219.5 / 295.4; s 97.5 | 219.5 / 295.4; s 207.8 |
| 28 to 31 | 1 | 92.0 / 167.6; s 76.1 | 189.4 / 262.3; s 41.9 | 134.3 / 201.9; s 156.3 | 66.2 / 137.6; s 100.8 | 162.8 / 230.2; s 75.5 | 162.8 / 230.2; s 214.2 |
| 32 to 35 | 2 | 93.8 / 137.9; s 25.2 | 167.0 / 225.2; s 31.9 | 100.7 / 136.5; s 96.6 | 47.2 / 92.1; s 85.6 | 136.1 / 177.6; s 101.0 | 136.1 / 177.6; s 238.5 |
| 36 to 39 | 2 | 24.1 / 57.0; s 25.2 | 91.7 / 144.7; s 31.9 | 88.1 / 104.6; s 96.6 | 18.1 / 30.7; s 85.6 | 49.2 / 97.7; s 101.0 | 49.2 / 97.7; s 238.5 |
| 40 to 43 | 3 | 25.0 / 18.8 G; s 8.9 | 37.6 / 88.0 G; s 13.0 | 182.7 / 216.0 G; s 6.1 | 3.9 / 88.4; s 93.2 | 4.4 / 44.2; s 109.1 | 4.4 / 44.2; s 232.0 |
| 44 to 47 | 5 | 47.2 / 36.3 G; s 37.2 | 25.3 / 56.2 G; s 31.9 | 107.1 / 124.3 G; s 86.8 | 3.9 / 88.4; s 93.2 | 4.4 / 44.2; s 109.1 | 4.4 / 44.2; s 232.0 |
| 48 to 51 | 6 | 27.0 / 61.6 G; s 50.8 | 9.0 / 33.3 G; s 46.4 | 79.5 / 86.9 G; s 137.3 | 4.0 / 94.8; s 88.6 | 5.3 / 43.1; s 104.7 | 5.3 / 43.1; s 242.7 |
| 52 to 55 | 7 | 13.0 / 108.4 G; s 70.2 | 19.1 / 8.1 G; s 65.7 | 53.7 / 59.5 G; s 188.3 | 2.5 / 111.1; s 84.4 | 5.1 / 39.7; s 104.8 | 5.1 / 39.7; s 262.2 |
| 56 to 59 | 8 | 25.0 / 154.5 G; s 94.6 | 30.9 / 35.6 G; s 90.5 | 30.9 / 35.6 G; s 230.4 | 3.0 / 125.7; s 89.9 | 3.9 / 36.7; s 117.2 | 3.9 / 36.7; s 269.3 |
| 60 to 63 | 9 | 4.3 / 130.5 G; s 96.8 | 4.8 / 35.9 G; s 126.8 | 4.8 / 35.9 G; s 268.7 | 4.3 / 130.5; s 96.8 | 4.8 / 35.9; s 126.8 | 4.8 / 35.9; s 268.7 |
| 64 to 67 | 10 | 4.3 / 130.5; s 96.8 | 4.8 / 35.9; s 126.8 | 4.8 / 35.9; s 268.7 | 4.3 / 112.2; s 90.6 | 2.6 / 24.4; s 120.6 | 22.7 / 43.1; s 231.3 |
| 68 to 71 | 11 | 4.3 / 130.5; s 96.8 | 4.8 / 35.9; s 126.8 | 4.8 / 35.9; s 268.7 | 16.0 / 94.1; s 87.9 | 6.3 / 31.2; s 118.3 | 66.0 / 80.7; s 196.7 |
| 72 to 75 | 12 | 3.0 / 125.7; s 89.9 | 3.9 / 36.7; s 117.2 | 3.9 / 36.7; s 269.3 | 32.7 / 73.5; s 74.0 | 11.7 / 49.3; s 103.0 | 112.6 / 124.8; s 159.3 |
| 76 to 79 | 13 | 2.5 / 111.1; s 84.4 | 5.1 / 39.7; s 104.8 | 5.1 / 39.7; s 262.2 | 43.0 / 46.8; s 42.0 | 21.3 / 64.6; s 66.1 | 142.1 / 159.2; s 107.1 |
| 80 to 83 | 14 | 4.0 / 94.8; s 88.6 | 5.3 / 43.1; s 104.7 | 5.3 / 43.1; s 242.7 | 39.1 / 21.7; s 13.6 | 31.1 / 75.2; s 29.0 | 152.9 / 181.8; s 47.0 |
| 84 to 87 | 15 | 3.9 / 88.4; s 93.2 | 4.4 / 44.2; s 109.1 | 4.4 / 44.2; s 232.0 | 25.0 / 18.8 G; s 8.9 | 37.6 / 88.0 G; s 13.0 | 182.7 / 216.0 G; s 6.1 |
| 88 to 91 | 16 | 3.9 / 88.4; s 93.2 | 4.4 / 44.2; s 109.1 | 4.4 / 44.2; s 232.0 | 40.7 / 27.2 G; s 26.1 | 31.0 / 68.2 G; s 21.0 | 133.1 / 158.6 G; s 52.4 |
| 92 to 95 | 17 | 4.0 / 94.8; s 88.6 | 5.3 / 43.1; s 104.7 | 5.3 / 43.1; s 242.7 | 33.7 / 54.0 G; s 43.1 | 10.8 / 41.9 G; s 38.5 | 94.1 / 109.7 G; s 114.5 |
| 96 to 99 | 18 | 2.5 / 111.1; s 84.4 | 5.1 / 39.7; s 104.8 | 5.1 / 39.7; s 262.2 | 12.1 / 104.0 G; s 66.3 | 19.4 / 10.7 G; s 61.4 | 64.4 / 70.5 G; s 177.1 |
| 100 to 103 | 19 | 3.0 / 125.7; s 89.9 | 3.9 / 36.7; s 117.2 | 3.9 / 36.7; s 269.3 | 24.4 / 153.9 G; s 94.5 | 31.1 / 35.0 G; s 89.4 | 31.1 / 35.0 G; s 230.3 |
| 104 to 107 | 20 | 4.3 / 130.5; s 96.8 | 4.8 / 35.9; s 126.8 | 4.8 / 35.9; s 268.7 | 4.3 / 130.5 G; s 96.8 | 4.8 / 35.9 G; s 126.8 | 4.8 / 35.9 G; s 268.7 |
| 108 to 111 | 21 | 4.2 / 130.2; s 94.8 | 4.7 / 35.9; s 125.2 | 4.7 / 35.9; s 269.8 | 4.2 / 130.2; s 94.8 | 4.7 / 35.9; s 125.2 | 4.7 / 35.9; s 269.8 |
| 112 to 115 | 22 | 4.2 / 129.4; s 89.1 | 4.5 / 35.7; s 120.5 | 4.5 / 35.7; s 273.0 | 4.2 / 129.4; s 89.1 | 4.5 / 35.7; s 120.5 | 4.5 / 35.7; s 273.0 |
| 116 to 119 | 23 | 4.1 / 128.2; s 79.9 | 4.2 / 35.5; s 112.8 | 4.2 / 35.5; s 278.3 | 4.1 / 128.2; s 79.9 | 4.2 / 35.5; s 112.8 | 4.2 / 35.5; s 278.3 |
| 120 to 123 | 24 | 4.0 / 126.7; s 68.0 | 4.0 / 35.2; s 102.1 | 4.0 / 35.2; s 285.8 | 4.0 / 126.7; s 68.0 | 4.0 / 35.2; s 102.1 | 4.0 / 35.2; s 285.8 |
| 124 to 127 | 25 | 3.8 / 125.0; s 55.3 | 3.7 / 34.9; s 58.9 | 3.7 / 34.9; s 256.6 | 3.8 / 125.0; s 55.3 | 3.7 / 34.9; s 58.9 | 3.7 / 34.9; s 256.6 |
| 128 to 131 | 26 | 3.7 / 123.3; s 88.7 | 3.6 / 34.5; s 43.2 | 3.6 / 34.5; s 225.3 | 3.7 / 123.3; s 88.7 | 3.6 / 34.5; s 43.2 | 3.6 / 34.5; s 225.3 |
| 132 to 135 | 27 | 4.8 / 121.9; s 131.8 | 4.9 / 34.4; s 78.1 | 4.9 / 34.4; s 208.8 | 4.8 / 121.9; s 131.8 | 4.9 / 34.4; s 78.1 | 4.9 / 34.4; s 208.8 |
| 136 to 139 | 28 | 3.7 / 120.8; s 163.9 | 3.7 / 34.0; s 109.6 | 3.7 / 34.0; s 204.0 | 3.7 / 120.8; s 163.9 | 3.7 / 34.0; s 109.6 | 3.7 / 34.0; s 204.0 |
| 140 to 143 | 29 | 3.5 / 120.3; s 176.1 | 3.6 / 33.9; s 121.9 | 3.6 / 33.9; s 203.7 | 3.5 / 120.3; s 176.1 | 3.6 / 33.9; s 121.9 | 3.6 / 33.9; s 203.7 |
| 144 to 147 | 30 | 3.5 / 120.3; s 176.1 | 3.6 / 33.9; s 121.9 | 3.6 / 33.9; s 203.7 | 3.5 / 120.3; s 176.1 | 3.6 / 33.9; s 121.9 | 3.6 / 33.9; s 203.7 |

### Donnie, call.1

| Counts | Step drawn | A stack on pile 0 | A stack on pile 1 | A stack at the table's point |
|---|---|---|---|---|
| 24 to 27 | 0 | 199.7 / 220.2; s 185.8 | 209.5 / 237.5; s 166.4 | 209.5 / 237.5; s 167.9 |
| 28 to 31 | 1 | 176.3 / 203.5; s 161.9 | 187.8 / 216.6; s 143.3 | 187.8 / 216.6; s 170.5 |
| 32 to 35 | 1 | 149.1 / 181.7; s 161.9 | 159.5 / 192.8; s 143.3 | 159.5 / 192.8; s 170.5 |
| 36 to 39 | 2 | 185.3 / 224.6; s 104.2 | 187.2 / 227.5; s 90.4 | 165.5 / 202.7; s 130.2 |
| 40 to 43 | 2 | 132.6 / 172.1; s 104.2 | 135.0 / 174.0; s 90.4 | 111.1 / 146.8; s 130.2 |
| 44 to 47 | 3 | 143.3 / 184.6; s 44.5 | 141.4 / 182.0; s 28.1 | 103.5 / 135.8; s 105.0 |
| 48 to 51 | 3 | 92.3 / 130.6; s 44.5 | 90.6 / 127.9; s 28.1 | 81.3 / 106.3; s 105.0 |
| 52 to 55 | 4 | 75.0 / 113.7; s 23.0 | 68.3 / 106.9; s 8.9 | 106.9 / 128.7; s 68.3 |
| 56 to 59 | 4 | 28.6 / 69.0; s 23.0 | 32.3 / 59.3; s 8.9 | 120.1 / 140.2; s 68.3 |
| 60 to 63 | 5 | 4.3 / 43.9 G; s 8.0 | 2.8 / 45.3 G; s 10.1 | 212.7 / 240.6 G; s 5.6 |
| 64 to 67 | 6 | 4.5 / 41.4 G; s 9.8 | 10.8 / 49.2 G; s 9.4 | 168.7 / 198.2 G; s 40.8 |
| 68 to 71 | 7 | 13.3 / 41.9 G; s 16.2 | 14.0 / 53.5 G; s 11.2 | 123.5 / 156.2 G; s 88.6 |
| 72 to 75 | 8 | 21.9 / 45.6 G; s 23.3 | 13.5 / 57.1 G; s 12.8 | 76.7 / 116.2 G; s 136.6 |
| 76 to 79 | 9 | 31.5 / 51.6 G; s 30.6 | 11.5 / 59.5 G; s 13.5 | 29.8 / 81.5 G; s 183.4 |
| 80 to 83 | 13 | 4.8 / 55.3; s 28.5 | 4.4 / 32.9; s 55.0 | 4.4 / 32.9; s 257.1 |
| 84 to 87 | 15 | 4.1 / 55.6; s 22.8 | 4.1 / 32.3; s 57.1 | 4.1 / 32.3; s 252.1 |
| 88 to 91 | 16 | 4.4 / 56.0; s 37.4 | 3.6 / 31.3; s 58.5 | 3.6 / 31.3; s 190.5 |
| 92 to 95 | 17 | 4.1 / 56.3; s 88.8 | 3.5 / 30.7; s 104.5 | 3.5 / 30.7; s 136.8 |
| 96 to 99 | 18 | 4.0 / 56.4; s 108.9 | 3.4 / 30.6; s 111.2 | 3.4 / 30.6; s 127.9 |
| 100 to 103 | 19 | 4.0 / 56.5; s 143.2 | 3.3 / 30.6; s 133.5 | 3.3 / 30.6; s 139.4 |
| 104 to 107 | 20 | 4.0 / 56.5; s 185.8 | 3.2 / 30.7; s 166.4 | 3.2 / 30.7; s 167.9 |

## What the tables say

- Vince, first grab (counts 40 to 63, steps 3, 5, 6, 7, 8, 9; step 4 is drawn on no count), nearest pad point:
  a stack on pile 0 rides at 25.0, 47.2, 27.0, 13.0, 25.0, 4.3 mm; on pile 1 at 37.6, 25.3, 9.0, 19.1, 30.9, 4.8 mm;
  at the table's point at 182.7, 107.1, 79.5, 53.7, 30.9, 4.8 mm.
- Vince, second grab (counts 84 to 107, steps 15 to 20), the second-grab stacks: pile 0 at 25.0, 40.7, 33.7, 12.1,
  24.4, 4.3 mm; pile 1 at 37.6, 31.0, 10.8, 19.4, 31.1, 4.8 mm; the table's point at 182.7, 133.1, 94.1, 64.4, 31.1,
  4.8 mm.
- Donnie (counts 60 to 79, steps 5 to 9 drawn in the grab; steps 10, 11 and 12 are drawn on no count, the drawn step
  goes from 9 to 13 on count 80): pile 0 at 4.3, 4.5, 13.3, 21.9, 31.5 mm; pile 1 at 2.8, 10.8, 14.0, 13.5, 11.5 mm;
  the table's point at 212.7, 168.7, 123.5, 76.7, 29.8 mm.
- So, by the nearest pad point: a stack taken from the table's point (the way the night's own stack leaves, found (b)
  of B7486 (3)) is 182.7 mm from Vince's drawn hand and 212.7 mm from Donnie's at the giver's touch and comes within
  30 mm only on the last grab step drawn (Vince 4.8 mm on the let go step; Donnie 29.8 mm on step 9). A stack taken
  from a pile is within 30 mm on every grab step drawn but: Vince pile 0 on 44 to 47 (47.2), 88 to 91 (40.7) and 92 to
  95 (33.7); Vince pile 1 on 40 to 43 and 84 to 87 (37.6), 56 to 59 (30.9), 88 to 91 (31.0) and 100 to 103 (31.1);
  Donnie pile 0 on 76 to 79 (31.5); Donnie pile 1 on none.
- This is found, not mended, and rules nothing: which pile a held payment should leave from waits on the first
  table's word, which the lead carries.

## By tick against by step (a limit of lines GS, said plainly)

Lines GS set the giver's hold on a clip step beside the count on which that step is DRAWN, as the forecast worded it.
By tick the made giver does not always stand on the drawn step:

- Vince, stacks on a pile, first grab: the giver touches on count 36 and lets go on count 60 (lines GH: 68,348 and
  68,372). Step 3 is drawn on counts 40 to 43 (on count 36 the drawn step is 2); step 9 is drawn from count 60.
- Vince, stack at the table's point (late 2): touch on count 44, let go on count 68; the drawn step is 5 on count 44
  and 11 on count 68.
- Vince, second grab: piles touch 84 and let go 104, the drawn steps 15 and 20 begin on those counts; the table's
  point touch 92 and let go 112, drawn steps 17 and 22.
- Donnie, all three stacks: touch on count 44, let go on count 68 (38,912 and 38,936). On count 44 the drawn step is
  3 and on count 68 it is 7; step 5 is drawn on counts 60 to 63, 16 ticks after the giver's touch.
- A sum on the print's three-place points, by the pads' middle only (the pad points are not printed, so the nearest
  pad point by tick is NOT READ): at the giver's touch by tick the hold is 73.4 mm (pile 0) and 158.9 mm (pile 1) from
  Vince's pads' middle on count 36, 216.0 mm (table's point) on count 44; 220.6 mm (pile 0), 212.6 mm (pile 1) and
  194.5 mm (table's point) from Donnie's on count 44.
- Whether the night's own giver for the night's own stack is late by the same counts as the drawn step is NOT READ.

## NOT DONE by name

The lines of 796aa9b7; the body file of Vince's push-a-bet clips by file; the wrist's and the step's move at each
change of form in (4)(b); the giver asked again on each count (it is asked on one tick a man); the nearest pad point at the giver's touch by
tick; whether the night's own giver is late by the drawn step's counts; a second start.

STANDING: de06a74e closed and scratch; 47016648 stays the named hash; T5, T7 and the rail on the held payments stay
NOT MET by name; the words of tests/men.test.ts 418 stay; no line under src, no body file, no clip, no file of the
table's changed; no fetch; nothing sent to another builder.
