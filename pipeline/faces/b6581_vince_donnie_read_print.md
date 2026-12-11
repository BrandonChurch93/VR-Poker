# B6581 Read: Vince (F2) & Donnie (F3) — Exact Judge vs Copy Reader (±2 px band)

tree_commit: `d688a78127cd24df9ba1c19e233e16d5a92610c7`

Note on ±2 px band (B6581 (3)): That `±2 px` band was measured on stills of the build; on the sheets it is carried, with Control Two as its one check there.

- F2.png sha256: `3fb0dfb9e2d3dc1defa93af45a5feadb40d270a36db7d2cba0a33229b8c0a3a5`
- F3.png sha256: `0fdc9fa0c9c6d4aad9e889a42443198e76d12acf70dc91f5cbd54c634758d4ff`
- Vince rest 8x eye crop (`b6581_vince_f2_rest_eyes_8x.png`, goes to no reader) sha256: `76aef2ea3a37aaeece2f5abbf55614b39fafd6b9b3db33e185bd2a26a7e8cce6`

## vince film (`vince-head.film.glb` sha256: `29570caa9cfa75581cdbba07cdcfb3a1ad4cd880cbe7569c2d1e96b001deb843`)

| Still | PNG sha256 (12) | View | Non-zero weights | Eye | Build x | Judge opening (y) | Weights-0 judge (y) | Reader v2.2 (aside) | Copy reader (±2 px band) | Diff (judge - copy) | Call |
|---|---|---|---|---|---:|---|---|---:|---|---:|---|
| vince_film_rest.png | `760cf15d8f33` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.0676, eyeLookDownLeft=0.113, eyeLookInLeft=0.0377, eyeBlinkRight=0.0676, eyeLookDownRight=0.113, eyeLookInRight=0.129, mouthFrownLeft=0.25, mouthFrownRight=0.3, mouthPressLeft=0.3, mouthPressRight=0.3, vince_toothpickBite=0.5 | R (VL) | 131 | 20 (155..174) | 23 (151..173) | 17 | 20 px (y=379..398; OPEN — outside ±2 px band) | +0 | **OPEN** |
| vince_film_rest.png | `760cf15d8f33` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.0676, eyeLookDownLeft=0.113, eyeLookInLeft=0.0377, eyeBlinkRight=0.0676, eyeLookDownRight=0.113, eyeLookInRight=0.129, mouthFrownLeft=0.25, mouthFrownRight=0.3, mouthPressLeft=0.3, mouthPressRight=0.3, vince_toothpickBite=0.5 | L (VR) | 297 | 19 (152..170) | 23 (148..170) | 18 | 14 px (y=378..391; OPEN — outside ±2 px band) | +5 | **OPEN** |
| vince_film_c621.png | `0e751bc1556f` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.074, eyeLookDownLeft=0.124, eyeLookInLeft=0.36, eyeSquintLeft=0.57, eyeBlinkRight=0.074, eyeLookDownRight=0.124, eyeLookOutRight=0.183, eyeSquintRight=0.57, jawOpen=0.36, mouthSmileLeft=1, mouthSmileRight=1, mouthStretchLeft=0.45, mouthStretchRight=0.45, mouthLowerDownLeft=0.2, mouthLowerDownRight=0.2, mouthUpperUpLeft=0.14, mouthUpperUpRight=0.14, browInnerUp=0.9, cheekSquintLeft=0.5, cheekSquintRight=0.5, noseSneerLeft=0.11, noseSneerRight=0.11 | R (VL) | 126 | 7 (159..165) | — | 6 | 6 ± 2 px (y=380..385, x=1716) | +1 | **NOT TOLD APART** |
| vince_film_c621.png | `0e751bc1556f` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.074, eyeLookDownLeft=0.124, eyeLookInLeft=0.36, eyeSquintLeft=0.57, eyeBlinkRight=0.074, eyeLookDownRight=0.124, eyeLookOutRight=0.183, eyeSquintRight=0.57, jawOpen=0.36, mouthSmileLeft=1, mouthSmileRight=1, mouthStretchLeft=0.45, mouthStretchRight=0.45, mouthLowerDownLeft=0.2, mouthLowerDownRight=0.2, mouthUpperUpLeft=0.14, mouthUpperUpRight=0.14, browInnerUp=0.9, cheekSquintLeft=0.5, cheekSquintRight=0.5, noseSneerLeft=0.11, noseSneerRight=0.11 | L (VR) | 287 | 7 (148..154) | — | 9 | 9 ± 2 px (y=378..386, x=1882) | -2 | **NOT TOLD APART** |

## vince rough (`vince-head.rough.glb` sha256: `cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f`)

| Still | PNG sha256 (12) | View | Non-zero weights | Eye | Build x | Judge opening (y) | Weights-0 judge (y) | Reader v2.2 (aside) | Copy reader (±2 px band) | Diff (judge - copy) | Call |
|---|---|---|---|---|---:|---|---|---:|---|---:|---|
| vince_rough_rest.png | `1547e0074fd9` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.0676, eyeLookDownLeft=0.113, eyeLookInLeft=0.0377, eyeBlinkRight=0.0676, eyeLookDownRight=0.113, eyeLookInRight=0.129, mouthFrownLeft=0.25, mouthFrownRight=0.3, mouthPressLeft=0.3, mouthPressRight=0.3, vince_toothpickBite=0.5 | R (VL) | 132 | 20 (155..174) | 22 (151..172) | 16 | 20 px (y=379..398; OPEN — outside ±2 px band) | +0 | **OPEN** |
| vince_rough_rest.png | `1547e0074fd9` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.0676, eyeLookDownLeft=0.113, eyeLookInLeft=0.0377, eyeBlinkRight=0.0676, eyeLookDownRight=0.113, eyeLookInRight=0.129, mouthFrownLeft=0.25, mouthFrownRight=0.3, mouthPressLeft=0.3, mouthPressRight=0.3, vince_toothpickBite=0.5 | L (VR) | 302 | 19 (153..171) | 22 (149..170) | 20 | 14 px (y=378..391; OPEN — outside ±2 px band) | +5 | **OPEN** |
| vince_rough_c621.png | `8c89b7738eb8` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.074, eyeLookDownLeft=0.124, eyeLookInLeft=0.36, eyeSquintLeft=0.57, eyeBlinkRight=0.074, eyeLookDownRight=0.124, eyeLookOutRight=0.183, eyeSquintRight=0.57, jawOpen=0.36, mouthSmileLeft=1, mouthSmileRight=1, mouthStretchLeft=0.45, mouthStretchRight=0.45, mouthLowerDownLeft=0.2, mouthLowerDownRight=0.2, mouthUpperUpLeft=0.14, mouthUpperUpRight=0.14, browInnerUp=0.9, cheekSquintLeft=0.5, cheekSquintRight=0.5, noseSneerLeft=0.11, noseSneerRight=0.11 | R (VL) | 126 | 7 (159..165) | — | 7 | 6 ± 2 px (y=380..385, x=1716) | +1 | **NOT TOLD APART** |
| vince_rough_c621.png | `8c89b7738eb8` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.074, eyeLookDownLeft=0.124, eyeLookInLeft=0.36, eyeSquintLeft=0.57, eyeBlinkRight=0.074, eyeLookDownRight=0.124, eyeLookOutRight=0.183, eyeSquintRight=0.57, jawOpen=0.36, mouthSmileLeft=1, mouthSmileRight=1, mouthStretchLeft=0.45, mouthStretchRight=0.45, mouthLowerDownLeft=0.2, mouthLowerDownRight=0.2, mouthUpperUpLeft=0.14, mouthUpperUpRight=0.14, browInnerUp=0.9, cheekSquintLeft=0.5, cheekSquintRight=0.5, noseSneerLeft=0.11, noseSneerRight=0.11 | L (VR) | 287 | 7 (148..154) | — | 6 | 9 ± 2 px (y=378..386, x=1882) | -2 | **NOT TOLD APART** |

## donnie film (`donnie-head.film.glb` sha256: `db9ba1f1825a62233e2c8e0c11eb32d89365c7c15c6792a8d37e5f8784ba332c`)

| Still | PNG sha256 (12) | View | Non-zero weights | Eye | Build x | Judge opening (y) | Weights-0 judge (y) | Reader v2.2 (aside) | Copy reader (±2 px band) | Diff (judge - copy) | Call |
|---|---|---|---|---|---:|---|---|---:|---|---:|---|
| donnie_film_rest.png | `7ee1af459fde` | FOV=13.3d exact camWorld | eyeLookDownLeft=0.45, eyeLookInLeft=0.0748, eyeLookDownRight=0.45, eyeLookInRight=0.317 | R (VL) | 168 | 23 (174..196) | 21 (170..190) | 22 | 15 ± 2 px (y=354..368, x=520) | +8 | **APART** |
| donnie_film_rest.png | `7ee1af459fde` | FOV=13.3d exact camWorld | eyeLookDownLeft=0.45, eyeLookInLeft=0.0748, eyeLookDownRight=0.45, eyeLookInRight=0.317 | L (VR) | 315 | 22 (174..195) | 23 (169..191) | 21 | 17 ± 2 px (y=351..367, x=674) | +5 | **APART** |
| donnie_film_f133.png | `bb69f6787e17` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.0804, eyeLookDownLeft=0.052, eyeLookInLeft=0.0162, eyeBlinkRight=0.0804, eyeLookDownRight=0.052, eyeLookInRight=0.125, jawOpen=0.6, mouthSmileLeft=0.975, mouthSmileRight=0.975, mouthLowerDownLeft=0.941, mouthLowerDownRight=0.941, mouthUpperUpLeft=0.247, mouthUpperUpRight=0.247, browInnerUp=0.36, browOuterUpLeft=0.34, browOuterUpRight=0.38, cheekSquintLeft=0.725, cheekSquintRight=0.725 | R (VL) | 164 | 13 (174..186) | — | 12 | 5 ± 2 px (y=354..358, x=1722) | +8 | **APART** |
| donnie_film_f133.png | `bb69f6787e17` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.0804, eyeLookDownLeft=0.052, eyeLookInLeft=0.0162, eyeBlinkRight=0.0804, eyeLookDownRight=0.052, eyeLookInRight=0.125, jawOpen=0.6, mouthSmileLeft=0.975, mouthSmileRight=0.975, mouthLowerDownLeft=0.941, mouthLowerDownRight=0.941, mouthUpperUpLeft=0.247, mouthUpperUpRight=0.247, browInnerUp=0.36, browOuterUpLeft=0.34, browOuterUpRight=0.38, cheekSquintLeft=0.725, cheekSquintRight=0.725 | L (VR) | 316 | 13 (173..185) | — | 13 | 11 ± 2 px (y=349..359, x=1873) | +2 | **NOT TOLD APART** |

## donnie rough (`donnie-head.rough.glb` sha256: `6d6ee6fb1cdd56d6de90305269b436b399fecad50c2a57348468c5f88f35ea8a`)

| Still | PNG sha256 (12) | View | Non-zero weights | Eye | Build x | Judge opening (y) | Weights-0 judge (y) | Reader v2.2 (aside) | Copy reader (±2 px band) | Diff (judge - copy) | Call |
|---|---|---|---|---|---:|---|---|---:|---|---:|---|
| donnie_rough_rest.png | `dd3c338bf905` | FOV=13.3d exact camWorld | eyeLookDownLeft=0.45, eyeLookInLeft=0.0748, eyeLookDownRight=0.45, eyeLookInRight=0.317 | R (VL) | 167 | 22 (174..195) | 22 (170..191) | 21 | 15 ± 2 px (y=354..368, x=520) | +7 | **APART** |
| donnie_rough_rest.png | `dd3c338bf905` | FOV=13.3d exact camWorld | eyeLookDownLeft=0.45, eyeLookInLeft=0.0748, eyeLookDownRight=0.45, eyeLookInRight=0.317 | L (VR) | 315 | 21 (174..194) | 23 (169..191) | 21 | 17 ± 2 px (y=351..367, x=674) | +4 | **APART** |
| donnie_rough_f133.png | `de4f21c8f57f` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.0804, eyeLookDownLeft=0.052, eyeLookInLeft=0.0162, eyeBlinkRight=0.0804, eyeLookDownRight=0.052, eyeLookInRight=0.125, jawOpen=0.6, mouthSmileLeft=0.975, mouthSmileRight=0.975, mouthLowerDownLeft=0.941, mouthLowerDownRight=0.941, mouthUpperUpLeft=0.247, mouthUpperUpRight=0.247, browInnerUp=0.36, browOuterUpLeft=0.34, browOuterUpRight=0.38, cheekSquintLeft=0.725, cheekSquintRight=0.725 | R (VL) | 163 | 13 (174..186) | — | 12 | 5 ± 2 px (y=354..358, x=1722) | +8 | **APART** |
| donnie_rough_f133.png | `de4f21c8f57f` | FOV=13.3d exact camWorld | eyeBlinkLeft=0.0804, eyeLookDownLeft=0.052, eyeLookInLeft=0.0162, eyeBlinkRight=0.0804, eyeLookDownRight=0.052, eyeLookInRight=0.125, jawOpen=0.6, mouthSmileLeft=0.975, mouthSmileRight=0.975, mouthLowerDownLeft=0.941, mouthLowerDownRight=0.941, mouthUpperUpLeft=0.247, mouthUpperUpRight=0.247, browInnerUp=0.36, browOuterUpLeft=0.34, browOuterUpRight=0.38, cheekSquintLeft=0.725, cheekSquintRight=0.725 | L (VR) | 317 | 12 (174..185) | — | 12 | 11 ± 2 px (y=349..359, x=1873) | +1 | **NOT TOLD APART** |

## Copy px rows at top & bottom for every APART line (B6581 (5))

### donnie film rest R (VL) — Judge 23 px vs F3 copy 15 ± 2 px (diff +8 px, APART)

```
    y=351 SHADE RGB=( 73, 35, 29) L= 45.7 RB=  44
    y=352 SHADE RGB=( 55, 28, 25) L= 35.7 RB=  30
    y=353 SHADE RGB=( 56, 35, 34) L= 41.2 RB=  22
TOP y=354 IRIS  RGB=( 51, 30, 32) L= 36.5 RB=  19
 *  y=355 IRIS  RGB=( 47, 26, 27) L= 32.4 RB=  20
 *  y=356 IRIS  RGB=( 47, 28, 30) L= 33.9 RB=  17
 *  y=366 IRIS  RGB=( 42, 26, 26) L= 30.8 RB=  16
 *  y=367 IRIS  RGB=( 47, 30, 30) L= 35.1 RB=  17
BOT y=368 IRIS  RGB=( 52, 37, 33) L= 41.0 RB=  19
    y=369 SHADE RGB=( 69, 50, 45) L= 55.1 RB=  24
    y=370 SHADE RGB=( 87, 63, 58) L= 69.6 RB=  29
    y=371 SHADE RGB=( 92, 64, 59) L= 71.8 RB=  33
```

### donnie film rest L (VR) — Judge 22 px vs F3 copy 17 ± 2 px (diff +5 px, APART)

```
    y=348 SHADE RGB=(141, 87, 75) L=101.8 RB=  66
    y=349 SHADE RGB=(138, 92, 84) L=104.8 RB=  54
    y=350 SHADE RGB=( 73, 43, 40) L= 51.6 RB=  33
TOP y=351 IRIS  RGB=( 43, 23, 21) L= 28.8 RB=  22
 *  y=352 IRIS  RGB=( 45, 26, 26) L= 31.7 RB=  19
 *  y=353 IRIS  RGB=( 51, 34, 34) L= 39.1 RB=  17
 *  y=365 IRIS  RGB=( 42, 25, 28) L= 30.4 RB=  14
 *  y=366 IRIS  RGB=( 43, 22, 25) L= 28.6 RB=  18
BOT y=367 IRIS  RGB=( 54, 33, 35) L= 39.5 RB=  19
    y=368 SHADE RGB=( 55, 33, 33) L= 39.6 RB=  22
    y=369 SHADE RGB=( 81, 57, 57) L= 64.2 RB=  24
    y=370 SHADE RGB=( 97, 74, 74) L= 80.9 RB=  23
```

### donnie film f133 R (VL) — Judge 13 px vs F3 copy 5 ± 2 px (diff +8 px, APART)

```
    y=351 IRIS  RGB=( 45, 26, 25) L= 31.6 RB=  20
    y=352 SHADE RGB=( 54, 31, 30) L= 37.8 RB=  24
    y=353 SHADE RGB=( 58, 34, 33) L= 41.1 RB=  25
TOP y=354 IRIS  RGB=( 68, 48, 48) L= 54.0 RB=  20
 *  y=355 IRIS  RGB=( 48, 28, 30) L= 34.2 RB=  18
 *  y=356 IRIS  RGB=( 43, 27, 27) L= 31.8 RB=  16
 *  y=357 IRIS  RGB=( 41, 24, 22) L= 28.9 RB=  19
BOT y=358 IRIS  RGB=( 45, 25, 23) L= 30.8 RB=  22
    y=359 SHADE RGB=( 54, 32, 28) L= 38.1 RB=  26
    y=360 SHADE RGB=( 61, 33, 32) L= 41.3 RB=  29
    y=361 SHADE RGB=( 71, 39, 39) L= 48.6 RB=  32
```

### donnie rough rest R (VL) — Judge 22 px vs F3 copy 15 ± 2 px (diff +7 px, APART)

(Same F3 copy column x=520, opening y=354..368 = 15 px as printed above.)

### donnie rough rest L (VR) — Judge 21 px vs F3 copy 17 ± 2 px (diff +4 px, APART)

(Same F3 copy column x=674, opening y=351..367 = 17 px as printed above.)

### donnie rough f133 R (VL) — Judge 13 px vs F3 copy 5 ± 2 px (diff +8 px, APART)

(Same F3 copy column x=1722, opening y=354..358 = 5 px as printed above.)

