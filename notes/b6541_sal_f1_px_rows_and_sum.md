# B6541 Addendum to B6524 (4) — `F1` Copy Px Rows by Class Beside `0743e0b4` 3D Ray

- Date: Dec 11, 2026 (~3:09 PM MT)
- Supersedes the pixel-reader counts on `F1_laugh` / `F1_rest` in `2a66c12ab` (`notes/b6524_sal_f1_laugh_eye_reader_results.md`) per B6541.
- Scope: Read-only paper; no draw, no make, no weight or file changed, nothing placed/offered/laid; temporary copy of `references/approved/VR Poker - R4 F1 - 2400x1792.png` under `/dev/shm/brandon_sal/b6524/` deleted immediately after reading; `references/approved/` untouched.

## Disk (before and after)

- Before (2:45 PM MT):
  `/dev/root          25189 23202      1717  94% /`
  `tmpfs               3979  1851      2128  47% /dev/shm`
- After (3:09 PM MT):
  `/dev/root          25189 23202      1717  94% /`
  `tmpfs               3979  1851      2128  47% /dev/shm`
- Root delta: `0 MB`.

## Reader Declared (per B6541)

- **On the build (`0743e0b4` film & rough, `F1.03` & `rest`)**: **Orthographic front-view 3D ray** (counts open eyeball aperture alone; zero skin/lash/shade bleed).
- **On the copy (`F1_laugh` top-right panel & `F1_rest` top-left panel of `VR Poker - R4 F1 - 2400x1792.png`)**: **Native px rows printed by class** (`WHITE`, `IRIS`, `LASH`, `SHADE`, `SKIN`) so the count of **`WHITE + IRIS` alone** is visible row-by-row.
  - Classifier: `WHITE` (`R-B < 0.28 * (R-B)_skin`, `S < 0.22`, `L > 0.45 * L_skin`); `IRIS` (`L < 38 & S < 0.65`, or neutral mid-dark `L < 75 & R-B < 16 & S < 0.20`); `LASH` (`L < 45 & S >= 0.65`); `SHADE` (`L < 0.80 * L_skin`); `SKIN` (otherwise).

## Correction / Misses vs `2a66c12ab` and Forecast `8f6516974` (first)

1. **`2a66c12ab`'s pixel reader counted shaded lower lid + lash on `F1_laugh`:** At `x = 1714` (VL / char R), `2a66c12ab` counted `18 px` (`y = 332..349`, `9.5 px@94`). Row-by-row inspection confirms the faces' owner's B6541 finding: `y = 332..333` are lash/shade and `y = 343..349` are shaded lower lid (`7 px`). **`WHITE + IRIS` alone is `y = 334..342` = `9 px` (`4.67 px@94` at `IOD = 181.0 px`)** — matching forecast `8f6516974`'s `3.0–5.5 px@94` range on VL (char R)!
2. **On `F1_laugh` VR (char L, `x = 1895`)**: `y = 330` is warm-dark lash (`(29,8,3)`, `S = 0.90`), `y = 344..346` are shaded lower lid (`3 px`, matching B6541), and **`WHITE + IRIS` alone is `y = 331..343` = `13 px` (`6.75 px@94`)**.
3. **Seen width (`dw = 0` miss stands)**: Still `dw = 0.00 px/unit` for `eyeSquint`, `cheekSquint`, and `mouthSmile` on both tiers; no existing shape narrows seen eye width.

## Summary Table (`F1` Copy `WHITE + IRIS` Alone vs `0743e0b4` 3D Ray, `px@94`)

| Cell | Method | IOD | Side | `q1` (1/4) | `p` (pupil) | `q3` (3/4) | Width `w` (`WHITE+IRIS` / full sclera) |
|---|---|---:|---|---:|---:|---:|---:|
| **F1_laugh** | px rows (`WHITE+IRIS`) | 181.0 px | VL (R) | 3.12 (`6 px`) | **4.67** (`9 px`, y334..342) | 5.19 (`10 px`) | 17.14 (`33 px`) / 32.2 |
| **F1_laugh** | px rows (`WHITE+IRIS`) | 181.0 px | VR (L) | 5.19 (`10 px`) | **6.75** (`13 px`, y331..343) | 5.19 (`10 px`) | 24.41 (`47 px`) / 30.5 |
| **film_F103** | 3D ray (`0743e0b4`) | 82.64 mm | VL (R) | 11.38 | **8.82** | 7.68 | 37.0 (still) |
| **film_F103** | 3D ray (`0743e0b4`) | 82.64 mm | VR (L) | 6.54 | **8.25** | 18.20 | 34.0 (still) |
| **rough_F103** | 3D ray (`0743e0b4`) | 82.70 mm | VL (R) | 12.22 | **7.39** | 6.25 | 37.0 (still) |
| **rough_F103** | 3D ray (`0743e0b4`) | 82.70 mm | VR (L) | 7.10 | **8.24** | — | 34.0 (still) |
| **F1_rest (ctrl)** | px rows (`WHITE+IRIS`) | 188.0 px | VL (R) | 9.50 (`19 px`) | **11.00** (`22 px`, y339..360) | 4.50* (`9 px`) | 30.00 (`60 px`) / 36.0 |
| **F1_rest (ctrl)** | px rows (`WHITE+IRIS`) | 188.0 px | VR (L) | 6.50 (`13 px`) | **10.00** (`20 px`, y337..356) | 8.50 (`17 px`) | 23.00 (`46 px`) / 31.8 |
| **film_rest (ctrl)** | 3D ray (`0743e0b4`) | 82.64 mm | VL (R) | 19.91 | **14.50** | 11.09 | 37.0 (still) |
| **film_rest (ctrl)** | 3D ray (`0743e0b4`) | 82.64 mm | VR (L) | 11.66 | **14.79** | 19.91 | 34.2 (still) |
| **rough_rest (ctrl)** | 3D ray (`0743e0b4`) | 82.70 mm | VL (R) | 18.76 | **13.64** | 9.66 | 37.0 (still) |
| **rough_rest (ctrl)** | 3D ray (`0743e0b4`) | 82.70 mm | VR (L) | 11.37 | **13.64** | 19.32 | 33.8 (still) |

`*` `F1_rest` VL `q3` (`x = 514`) cuts off at `y = 346` where the lower brown iris rim (`(52,39,38)`) transitions through warm-grey; counting `y = 338..356` gives `19 px` (`9.50 px@94`).

## Printed Native Px Rows by Class (`F1_laugh` & `F1_rest`, `*` = counted `WHITE + IRIS`)

### `F1_laugh` VL (char R) — `p` at `x = 1714` (`9 px` = `4.67 px@94`), `q1` at `x = 1697` (`6 px` = `3.12`), `q3` at `x = 1713` (`10 px` = `5.19`)

```
p (x=1714): WHITE+IRIS y=334..342 -> 9 px (4.67 px@94)
    y= 330: (163, 96, 79) SHADE
    y= 331: (139, 79, 66) SHADE
    y= 332: ( 95, 52, 41) SHADE
    y= 333: ( 37,  9,  5) LASH
  * y= 334: (157,147,143) WHITE
  * y= 335: (253,251,249) WHITE
  * y= 336: (246,244,244) WHITE
  * y= 337: (225,225,224) WHITE
  * y= 338: ( 58, 55, 56) IRIS
  * y= 339: ( 25, 19, 18) IRIS
  * y= 340: ( 26, 19, 17) IRIS
  * y= 341: ( 40, 29, 26) IRIS
  * y= 342: ( 46, 30, 28) IRIS
    y= 343: ( 66, 46, 41) SHADE
    y= 344: ( 77, 52, 47) SHADE
    y= 345: ( 74, 46, 38) SHADE
    y= 346: ( 75, 44, 37) SHADE
    y= 347: ( 85, 52, 45) SHADE
    y= 348: ( 76, 42, 33) SHADE
    y= 349: (101, 63, 51) SHADE
    y= 350: (223,172,150) SKIN
```

### `F1_laugh` VR (char L) — `p` at `x = 1895` (`13 px` = `6.75 px@94`), `q1` at `x = 1890` (`10 px` = `5.19`), `q3` at `x = 1912` (`10 px` = `5.19`)

```
p (x=1895): WHITE+IRIS y=331..343 -> 13 px (6.75 px@94)
    y= 328: (180,119,101) SKIN
    y= 329: ( 93, 48, 34) SHADE
    y= 330: ( 29,  8,  3) LASH
  * y= 331: ( 20, 11, 10) IRIS
  * y= 332: ( 31, 23, 22) IRIS
  * y= 333: ( 19, 14, 13) IRIS
  * y= 334: ( 26, 21, 20) IRIS
  * y= 335: ( 24, 22, 21) IRIS
  * y= 336: ( 26, 20, 20) IRIS
  * y= 337: ( 24, 18, 19) IRIS
  * y= 338: ( 24, 18, 18) IRIS
  * y= 339: ( 24, 20, 20) IRIS
  * y= 340: ( 21, 16, 16) IRIS
  * y= 341: ( 21, 16, 16) IRIS
  * y= 342: ( 18, 13, 13) IRIS
  * y= 343: ( 20,  9,  8) IRIS
    y= 344: ( 54, 33, 28) SHADE
    y= 345: ( 78, 47, 40) SHADE
    y= 346: ( 86, 45, 35) SHADE
    y= 347: (202,153,139) SKIN
```

### `F1_rest` Control — VL (`x = 505`, `22 px` = `11.00 px@94`) & VR (`x = 693`, `20 px` = `10.00 px@94`)

```
VL p (x=505): y=337..338 LASH | * y=339..360 IRIS (22 px = 11.00 px@94) | y=361+ SHADE/SKIN
VR p (x=693): y=334 SHADE, y=335..336 LASH | * y=337..356 IRIS (20 px = 10.00 px@94) | y=357+ SHADE/SKIN
```

## Updated Shapes-by-Sum (carrying `0743e0b4` 3D ray to `F1_laugh` `4.67` VL / `6.75` VR)

Gaps to close at the pupil column from `0743e0b4` `F1.03` (`cheekSquint 0.60`, `mouthSmile 0.78`, `eyeSquint 0.00`, `eyeBlink 0.00`):
- **Film**: VL `-4.15 px` (`8.82 -> 4.67`), VR `-1.50 px` (`8.25 -> 6.75`).
- **Rough**: VL `-2.72 px` (`7.39 -> 4.67`), VR `-1.49 px` (`8.24 -> 6.75`).

Using the `0743e0b4` ray derivatives (`dp` per `+1.0` weight):
- **VR (char L, `-1.50 px` film / `-1.49 px` rough)**:
  - `eyeSquintLeft 0.00 -> 0.45` (`-1.53 px` film, `-0.51 px` rough) + `cheekSquintLeft 0.60 -> 1.00` (`-0.46 px` both) reaches `6.26–6.75 px` on film (exact match at `eyeSquintLeft ≈ 0.35–0.40, cheekSquintLeft ≈ 0.85–1.00`) and `7.27 px` on rough (`0.52 px` shy without `eyeBlinkLeft ≈ 0.04`).
- **VL (char R, `-4.15 px` film / `-2.72 px` rough)**:
  - Even maxing `eyeSquintRight 0.00 -> 1.00` (`-2.28 px` film / `-1.14 px` rough) + `cheekSquintRight 0.60 -> 1.00` (`-0.46 px` film / `0.00 px` rough) yields only `-2.74 px` (film) and `-1.14 px` (rough), leaving **`1.41 px` (film) and `1.58 px` (rough) short** of `4.67 px`.
  - Reaching `4.67 px` on VL by existing weights requires adding either `eyeBlinkRight ≈ 0.11–0.12` (film, `-12.51 px/unit`) / `0.12` (rough, `-13.64 px/unit`) on top of maxed squints — or `mouthSmileRight 0.78 -> 1.00` (`-1.25 px` film / `-1.75 px` rough, which also changes the mouth and lifts film's right upper lid `+0.50 px`).
- **Seen width (`w`)**: Still unreachable (`dw = 0.00` on `eyeSquint`, `cheekSquint`, `mouthSmile`).

## Standing Rows Turned by Carrying `0743e0b4` to `4.67` VL / `6.75` VR

1. **`tests/faces.laugh-squeeze.test.ts` (lines 103, 397, 426)** & **`tests/faces.laugh-shapes.test.ts` (lines 179–182)**:
   - `e.ratio in [0.536, 0.736]`: at `4.67 / 6.75 px`, ratios drop to **`0.322 / 0.456` (film)** and **`0.342 / 0.495` (rough)** — **TURNS RED on BOTH eyes, BOTH tiers**!
   - `e.upperDropFrac <= 0.15`: **TURNS RED** if `eyeBlinkRight >= 0.15` is used to close VL.
2. **`tests/scene.sal.b2617-laugh-eye-opening.browser.test.ts` (line 6)**:
   - `mid_h / eyeW >= 16.0%`: at `4.67 px` over fixed `37.0 px` width (`dw = 0`), VL drops to **`12.6% < 16.0%`** — **TURNS RED on VL, BOTH tiers**.
3. **`tests/scene.sal.b2712-laugh-pupil-hidden.browser.test.ts` (line 16)**:
   - `hiddenPct <= 20.0%` and `asym <= 15.0 pts`: squeezing VL to `4.67 px` hides >20% of the bare pupil (and asymmetric `4.67` vs `6.75` pushes `asym` up) — **TURNS RED**.
4. **`tests/faces.sal-laugh-iris.test.ts` (line 60, currently `it.fails`, `5..7 px` band)**:
   - `6.75 px` on VR sits inside `[5, 7]`, while **`4.67 px` on VL falls below the `5.0 px` floor**.
5. **`tests/head.sal-b2814-l75-lid-split.test.ts`**: unaffected by runtime weights alone (hardcoded `F103_W` / `D210_W`).
