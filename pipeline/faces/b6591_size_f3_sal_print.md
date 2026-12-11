# B6591 Print: Size (IPD & Share), F3 Top/Bottom ±6 Rows, 8x Donnie Crops, & Unified 3-Man Table

tree_commit: `0859800a6025fcc2a140b2d939cd21b167a4a939`

Note on ±2 px band (B6581 (3)): That `±2 px` band was measured on stills of the build; on the sheets it is carried, with Control Two as its one check there.

- F1.png sha256: `bb137d2b8b30864b535bd3002abfbdac223df0c54fc13c3c3a1e4eae45038dbd`
- F2.png sha256: `3fb0dfb9e2d3dc1defa93af45a5feadb40d270a36db7d2cba0a33229b8c0a3a5`
- F3.png sha256: `0fdc9fa0c9c6d4aad9e889a42443198e76d12acf70dc91f5cbd54c634758d4ff`
- `b6591_donnie_rest_eyes_8x.png` (goes to no reader) sha256: `0c38fe351849139d999d395b9043096a88dc8aed6527c3441900c8332871bfcb`
- `b6591_donnie_laugh_eyes_8x.png` (goes to no reader) sha256: `7322f03ec423a89ccc7f30fee5cd0ca5c9de10097dda8d8b9bd4c1f23a0bd8c0`

## 1. Unified 3-Man Table — Sal (F1), Vince (F2), Donnie (F3) (24 Lines: Openings, IPD, & Share of IPD)

View on all stills: `FOV=13.3 deg` exact `camWorld` from single-process capture `/dev/shm/b6565_exact_judge_draw/`.

| Still (PNG sha256) | Eye | Build pupil (x,y) | Still IPD px (dx,dy) | Judge open (y) | Judge / Still IPD | Weights-0 judge | Reader v2.2 (aside) | Copy reader (±2 px band) | Copy IPD px (dx,dy) | Copy / Copy IPD | Diff (px) | Call |
|---|---|---|---:|---|---:|---|---:|---|---:|---:|---:|---|
| `sal_film_rest.png` (`aef6444950f9`) | R (VL) | (107,154) | 179.03 (179,-3) | 28 (140..167) | 15.64% | 29 (139..167) | 28 | 23 ± 2 (F1 x=505, y=339..361) | 188.02 (188,-3) | 12.23% | +5 | **APART** |
| `sal_film_rest.png` (`aef6444950f9`) | L (VR) | (286,151) | 179.03 (179,-3) | 27 (139..165) | 15.08% | 28 (138..165) | 27 | 22 ± 2 (F1 x=693, y=337..358) | 188.02 (188,-3) | 11.70% | +5 | **APART** |
| `sal_film_f103.png` (`d5b51f84ccd8`) | R (VL) | (105,148) | 181.01 (181,2) | 18 (134..151) | 9.94% | n/a | 18 | 9 ± 2 (F1 x=1714, y=334..342) | 181.01 (181,-2) | 4.97% | +9 | **APART** |
| `sal_film_f103.png` (`d5b51f84ccd8`) | L (VR) | (286,150) | 181.01 (181,2) | 15 (139..153) | 8.29% | n/a | 15 | 12 ± 2 (F1 x=1895, y=331..342) | 181.01 (181,-2) | 6.63% | +3 | **APART** |
| `sal_rough_rest.png` (`fdb4c628c0af`) | R (VL) | (106,151) | 180.00 (180,-1) | 27 (141..167) | 15.00% | 27 (141..167) | 26 | 23 ± 2 (F1 x=505, y=339..361) | 188.02 (188,-3) | 12.23% | +4 | **APART** |
| `sal_rough_rest.png` (`fdb4c628c0af`) | L (VR) | (286,150) | 180.00 (180,-1) | 26 (140..165) | 14.44% | 25 (140..164) | 24 | 22 ± 2 (F1 x=693, y=337..358) | 188.02 (188,-3) | 11.70% | +4 | **APART** |
| `sal_rough_f103.png` (`3d822e6543b1`) | R (VL) | (105,148) | 181.04 (181,4) | 16 (138..153) | 8.84% | n/a | 15 | 9 ± 2 (F1 x=1714, y=334..342) | 181.01 (181,-2) | 4.97% | +7 | **APART** |
| `sal_rough_f103.png` (`3d822e6543b1`) | L (VR) | (286,152) | 181.04 (181,4) | 15 (141..155) | 8.29% | n/a | 15 | 12 ± 2 (F1 x=1895, y=331..342) | 181.01 (181,-2) | 6.63% | +3 | **APART** |
| `vince_film_rest.png` (`760cf15d8f33`) | R (VL) | (131,159) | 166.08 (166,5) | 20 (155..174) | 12.04% | 23 (151..173) | 17 | 20 (OPEN; F2 x=515, y=379..398) | 167.01 (167,-2) | 11.98% | OPEN | **OPEN** |
| `vince_film_rest.png` (`760cf15d8f33`) | L (VR) | (297,164) | 166.08 (166,5) | 19 (152..170) | 11.44% | 23 (148..170) | 18 | 14 (OPEN; F2 x=682, y=378..391) | 167.01 (167,-2) | 8.38% | OPEN | **OPEN** |
| `vince_film_c621.png` (`0e751bc1556f`) | R (VL) | (126,161) | 161.25 (161,-9) | 7 (159..165) | 4.34% | n/a | 6 | 6 ± 2 (F2 x=1716, y=380..385) | 166.00 (166,-1) | 3.61% | +1 | **NOT TOLD APART** |
| `vince_film_c621.png` (`0e751bc1556f`) | L (VR) | (287,152) | 161.25 (161,-9) | 7 (148..154) | 4.34% | n/a | 9 | 9 ± 2 (F2 x=1882, y=378..386) | 166.00 (166,-1) | 5.42% | -2 | **NOT TOLD APART** |
| `vince_rough_rest.png` (`1547e0074fd9`) | R (VL) | (132,163) | 170.00 (170,-1) | 20 (155..174) | 11.76% | 22 (151..172) | 16 | 20 (OPEN; F2 x=515, y=379..398) | 167.01 (167,-2) | 11.98% | OPEN | **OPEN** |
| `vince_rough_rest.png` (`1547e0074fd9`) | L (VR) | (302,162) | 170.00 (170,-1) | 19 (153..171) | 11.18% | 22 (149..170) | 20 | 14 (OPEN; F2 x=682, y=378..391) | 167.01 (167,-2) | 8.38% | OPEN | **OPEN** |
| `vince_rough_c621.png` (`8c89b7738eb8`) | R (VL) | (126,162) | 161.31 (161,-10) | 7 (159..165) | 4.34% | n/a | 7 | 6 ± 2 (F2 x=1716, y=380..385) | 166.00 (166,-1) | 3.61% | +1 | **NOT TOLD APART** |
| `vince_rough_c621.png` (`8c89b7738eb8`) | L (VR) | (287,152) | 161.31 (161,-10) | 7 (148..154) | 4.34% | n/a | 6 | 9 ± 2 (F2 x=1882, y=378..386) | 166.00 (166,-1) | 5.42% | -2 | **NOT TOLD APART** |
| `donnie_film_rest.png` (`7ee1af459fde`) | R (VL) | (168,192) | 147.00 (147,1) | 23 (174..196) | 15.65% | 21 (170..190) | 22 | 15 ± 2 (F3 x=520, y=354..368) | 154.00 (154,-1) | 9.74% | +8 | **APART** |
| `donnie_film_rest.png` (`7ee1af459fde`) | L (VR) | (315,193) | 147.00 (147,1) | 22 (174..195) | 14.97% | 23 (169..191) | 21 | 17 ± 2 (F3 x=674, y=351..367) | 154.00 (154,-1) | 11.04% | +5 | **APART** |
| `donnie_film_f133.png` (`bb69f6787e17`) | R (VL) | (164,182) | 152.01 (152,-2) | 13 (174..186) | 8.55% | n/a | 12 | 5 ± 2 (F3 x=1722, y=354..358) | 151.00 (151,1) | 3.31% | +8 | **APART** |
| `donnie_film_f133.png` (`bb69f6787e17`) | L (VR) | (316,180) | 152.01 (152,-2) | 13 (173..185) | 8.55% | n/a | 13 | 11 ± 2 (F3 x=1873, y=349..359) | 151.00 (151,1) | 7.28% | +2 | **NOT TOLD APART** |
| `donnie_rough_rest.png` (`dd3c338bf905`) | R (VL) | (167,194) | 148.00 (148,-1) | 22 (174..195) | 14.86% | 22 (170..191) | 21 | 15 ± 2 (F3 x=520, y=354..368) | 154.00 (154,-1) | 9.74% | +7 | **APART** |
| `donnie_rough_rest.png` (`dd3c338bf905`) | L (VR) | (315,193) | 148.00 (148,-1) | 21 (174..194) | 14.19% | 23 (169..191) | 21 | 17 ± 2 (F3 x=674, y=351..367) | 154.00 (154,-1) | 11.04% | +4 | **APART** |
| `donnie_rough_f133.png` (`de4f21c8f57f`) | R (VL) | (163,182) | 154.05 (154,-4) | 13 (174..186) | 8.44% | n/a | 12 | 5 ± 2 (F3 x=1722, y=354..358) | 151.00 (151,1) | 3.31% | +8 | **APART** |
| `donnie_rough_f133.png` (`de4f21c8f57f`) | L (VR) | (317,178) | 154.05 (154,-4) | 12 (174..185) | 7.79% | n/a | 12 | 11 ± 2 (F3 x=1873, y=349..359) | 151.00 (151,1) | 7.28% | +1 | **NOT TOLD APART** |

## 2. B6591 (2)(b) — F3 Four Eyes: 6 Rows Above TOP and 6 Rows Below BOT (Class, RGB, RB=R-B, L)

### F3_rest VL (`F3.png`, x=520, TOP=y354, BOT=y368, span=15 px; skin L=192.5, RB=73.0)

| Pos | y | Class | R | G | B | RB (R-B) | L |
|---|---:|---|---:|---:|---:|---:|---:|
| TOP-6 | 348 | SKIN | 188 | 128 | 108 | 80 | 143.7 |
| TOP-5 | 349 | SHADE | 154 | 96 | 79 | 75 | 111.4 |
| TOP-4 | 350 | SHADE | 145 | 97 | 86 | 59 | 110.1 |
| TOP-3 | 351 | SHADE | 73 | 35 | 29 | 44 | 45.7 |
| TOP-2 | 352 | SHADE | 55 | 28 | 25 | 30 | 35.7 |
| TOP-1 | 353 | SHADE | 56 | 35 | 34 | 22 | 41.2 |
| **TOP** | 354 | IRIS | 51 | 30 | 32 | 19 | 36.5 |
| **BOT** | 368 | IRIS | 52 | 37 | 33 | 19 | 41.0 |
| BOT+1 | 369 | SHADE | 69 | 50 | 45 | 24 | 55.1 |
| BOT+2 | 370 | SHADE | 87 | 63 | 58 | 29 | 69.6 |
| BOT+3 | 371 | SHADE | 92 | 64 | 59 | 33 | 71.8 |
| BOT+4 | 372 | SHADE | 96 | 66 | 63 | 33 | 74.6 |
| BOT+5 | 373 | SHADE | 89 | 58 | 54 | 35 | 66.8 |
| BOT+6 | 374 | SHADE | 77 | 44 | 42 | 35 | 53.6 |

### F3_rest VR (`F3.png`, x=674, TOP=y351, BOT=y367, span=17 px; skin L=163.2, RB=75.0)

| Pos | y | Class | R | G | B | RB (R-B) | L |
|---|---:|---|---:|---:|---:|---:|---:|
| TOP-6 | 345 | SKIN | 177 | 122 | 104 | 73 | 136.4 |
| TOP-5 | 346 | SKIN | 183 | 124 | 108 | 75 | 139.8 |
| TOP-4 | 347 | SKIN | 170 | 114 | 99 | 71 | 129.0 |
| TOP-3 | 348 | SHADE | 141 | 87 | 75 | 66 | 101.8 |
| TOP-2 | 349 | SHADE | 138 | 92 | 84 | 54 | 104.8 |
| TOP-1 | 350 | SHADE | 73 | 43 | 40 | 33 | 51.6 |
| **TOP** | 351 | IRIS | 43 | 23 | 21 | 22 | 28.8 |
| **BOT** | 367 | IRIS | 54 | 33 | 35 | 19 | 39.5 |
| BOT+1 | 368 | SHADE | 55 | 33 | 33 | 22 | 39.6 |
| BOT+2 | 369 | SHADE | 81 | 57 | 57 | 24 | 64.2 |
| BOT+3 | 370 | SHADE | 97 | 74 | 74 | 23 | 80.9 |
| BOT+4 | 371 | SHADE | 91 | 64 | 66 | 25 | 72.3 |
| BOT+5 | 372 | SHADE | 91 | 65 | 64 | 27 | 72.7 |
| BOT+6 | 373 | SHADE | 78 | 47 | 46 | 32 | 56.2 |

### F3_laugh VL (`F3.png`, x=1722, TOP=y354, BOT=y358, span=5 px; skin L=195.8, RB=77.5)

| Pos | y | Class | R | G | B | RB (R-B) | L |
|---|---:|---|---:|---:|---:|---:|---:|
| TOP-6 | 348 | SHADE | 76 | 36 | 31 | 45 | 47.4 |
| TOP-5 | 349 | SHADE | 53 | 26 | 26 | 27 | 34.1 |
| TOP-4 | 350 | IRIS | 47 | 27 | 27 | 20 | 33.0 |
| TOP-3 | 351 | IRIS | 45 | 26 | 25 | 20 | 31.6 |
| TOP-2 | 352 | SHADE | 54 | 31 | 30 | 24 | 37.8 |
| TOP-1 | 353 | SHADE | 58 | 34 | 33 | 25 | 41.1 |
| **TOP** | 354 | IRIS | 68 | 48 | 48 | 20 | 54.0 |
| **BOT** | 358 | IRIS | 45 | 25 | 23 | 22 | 30.8 |
| BOT+1 | 359 | SHADE | 54 | 32 | 28 | 26 | 38.1 |
| BOT+2 | 360 | SHADE | 61 | 33 | 32 | 29 | 41.3 |
| BOT+3 | 361 | SHADE | 71 | 39 | 39 | 32 | 48.6 |
| BOT+4 | 362 | SHADE | 66 | 35 | 33 | 33 | 44.0 |
| BOT+5 | 363 | SHADE | 80 | 45 | 43 | 37 | 55.2 |
| BOT+6 | 364 | SHADE | 76 | 37 | 31 | 45 | 48.0 |

### F3_laugh VR (`F3.png`, x=1873, TOP=y349, BOT=y359, span=11 px; skin L=186.9, RB=75.0)

| Pos | y | Class | R | G | B | RB (R-B) | L |
|---|---:|---|---:|---:|---:|---:|---:|
| TOP-6 | 343 | SKIN | 169 | 114 | 97 | 72 | 128.5 |
| TOP-5 | 344 | SKIN | 172 | 114 | 99 | 73 | 129.6 |
| TOP-4 | 345 | SHADE | 137 | 83 | 71 | 66 | 97.8 |
| TOP-3 | 346 | SHADE | 116 | 68 | 63 | 53 | 81.8 |
| TOP-2 | 347 | SHADE | 70 | 34 | 29 | 41 | 44.2 |
| TOP-1 | 348 | LASH | 37 | 16 | 14 | 23 | 22.1 |
| **TOP** | 349 | IRIS | 42 | 28 | 27 | 15 | 32.1 |
| **BOT** | 359 | IRIS | 45 | 26 | 25 | 20 | 31.6 |
| BOT+1 | 360 | SHADE | 54 | 30 | 29 | 25 | 37.1 |
| BOT+2 | 361 | SHADE | 67 | 37 | 35 | 32 | 45.7 |
| BOT+3 | 362 | LASH | 60 | 26 | 22 | 38 | 35.7 |
| BOT+4 | 363 | SHADE | 109 | 69 | 59 | 50 | 79.8 |
| BOT+5 | 364 | SKIN | 220 | 171 | 157 | 63 | 184.1 |
| BOT+6 | 365 | SKIN | 220 | 164 | 145 | 75 | 178.6 |

## 3. Sal (F1) APART Lines — Copy Top/Bottom PX Rows

### `sal_film_rest.png` R (VL) -> `F1` x=505 (judge 28 vs copy 23 ± 2, diff +5 -> APART)
- adj y=338: LASH RGB=(19,8,5) RB=14 L=10.9
- TOP y=339: IRIS RGB=(18,17,17) RB=1 L=17.3
- BOT y=361: IRIS RGB=(61,50,47) RB=14 L=52.9
- adj y=362: SKIN RGB=(166,149,141) RB=25 L=153.2

### `sal_film_rest.png` L (VR) -> `F1` x=693 (judge 27 vs copy 22 ± 2, diff +5 -> APART)
- adj y=336: LASH RGB=(13,5,1) RB=12 L=6.9
- TOP y=337: IRIS RGB=(14,12,12) RB=2 L=12.6
- BOT y=358: IRIS RGB=(51,37,32) RB=19 L=40.6
- adj y=359: SKIN RGB=(113,90,80) RB=33 L=95.7

### `sal_film_f103.png` R (VL) -> `F1` x=1714 (judge 18 vs copy 9 ± 2, diff +9 -> APART)
- adj y=333: LASH RGB=(37,9,5) RB=32 L=16.9
- TOP y=334: WHITE RGB=(157,147,143) RB=14 L=149.5
- BOT y=342: IRIS RGB=(46,30,28) RB=18 L=34.6
- adj y=343: SHADE RGB=(66,46,41) RB=25 L=51.4

### `sal_film_f103.png` L (VR) -> `F1` x=1895 (judge 15 vs copy 12 ± 2, diff +3 -> APART)
- adj y=330: LASH RGB=(29,8,3) RB=26 L=13.7
- TOP y=331: IRIS RGB=(20,11,10) RB=10 L=13.6
- BOT y=342: IRIS RGB=(18,13,13) RB=5 L=14.5
- adj y=343: LASH RGB=(20,9,8) RB=12 L=12.2

### `sal_rough_rest.png` R (VL) -> `F1` x=505 (judge 27 vs copy 23 ± 2, diff +4 -> APART)
- adj y=338: LASH RGB=(19,8,5) RB=14 L=10.9
- TOP y=339: IRIS RGB=(18,17,17) RB=1 L=17.3
- BOT y=361: IRIS RGB=(61,50,47) RB=14 L=52.9
- adj y=362: SKIN RGB=(166,149,141) RB=25 L=153.2

### `sal_rough_rest.png` L (VR) -> `F1` x=693 (judge 26 vs copy 22 ± 2, diff +4 -> APART)
- adj y=336: LASH RGB=(13,5,1) RB=12 L=6.9
- TOP y=337: IRIS RGB=(14,12,12) RB=2 L=12.6
- BOT y=358: IRIS RGB=(51,37,32) RB=19 L=40.6
- adj y=359: SKIN RGB=(113,90,80) RB=33 L=95.7

### `sal_rough_f103.png` R (VL) -> `F1` x=1714 (judge 16 vs copy 9 ± 2, diff +7 -> APART)
- adj y=333: LASH RGB=(37,9,5) RB=32 L=16.9
- TOP y=334: WHITE RGB=(157,147,143) RB=14 L=149.5
- BOT y=342: IRIS RGB=(46,30,28) RB=18 L=34.6
- adj y=343: SHADE RGB=(66,46,41) RB=25 L=51.4

### `sal_rough_f103.png` L (VR) -> `F1` x=1895 (judge 15 vs copy 12 ± 2, diff +3 -> APART)
- adj y=330: LASH RGB=(29,8,3) RB=26 L=13.7
- TOP y=331: IRIS RGB=(20,11,10) RB=10 L=13.6
- BOT y=342: IRIS RGB=(18,13,13) RB=5 L=14.5
- adj y=343: LASH RGB=(20,9,8) RB=12 L=12.2

