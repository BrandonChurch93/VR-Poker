# B6572 (4) & (6) — Blind Sheet Delivery, Three Red Rows Verbatim, Rulings, F1 Readings, and `rough eyeL` Weight Isolation

## 1. B6572 (4) — Blind Sheet Delivery (Zero Approved Pixels Committed per B5986 (2) / B6364)
- Committed 2-column A/B sheet (Cell A and Cell B only, zero approved F1 pixels): `notes/b6543_sal_weights_blind_sheet_ab.png` (`756x2988`, `1.43 MB`, 10 rows, same row order and key already mailed separately to `/root` at 3:45 PM MT).
- Left-column F1 recipe (never committed as px): `references/approved/VR Poker - R4 F1 - 2400x1792.png`, crop box `(1450, 90, 2158, 622)`, scaled with aspect preserved into `360x270` beside each row.
- Full 3-column sheet `/dev/shm/brandon_sal/b6543/b6543_sal_weights_blind_sheet.png` also attached to `/root`'s B6572 mail since `/root` requested it by name in B6572 (4).

## 2. B6572 (6) — The Three Red Rows Word for Word & Which Ruling Set Each

### Row 1: `tests/faces.laugh-squeeze.test.ts:397` (Sal clip at line 103)
- **Clip definition (line 103)**:
  `{ man: "Sal", lineId: "F1.03", minRatio: 0.536, maxRatio: 0.736, minLowerLidFrac: 0.21, minCheekLiftIod: 0.0139, minJawOpen: 0.22 },`
- **Red assertion word for word (line 397)**:
  `expect(e.ratio, \`\${clip.man} \${tier} \${side} lid ratio \${e.ratio.toFixed(3)} outside [\${clip.minRatio}, \${clip.maxRatio}]\`).toBeGreaterThanOrEqual(clip.minRatio);`
- **Ruling that set it**: **B1230 (1) / B1231 (6)** (Sal laugh peak F1 bars `ratio in [0.536, 0.736]`; single pupil-column z-buffer picture reader set under **B1252 (1)–(4)**).

### Row 2: `tests/faces.laugh-shapes.test.ts:179` (test block lines 170–187)
- **Test header (line 170)**:
  `it("Sal hits B1230 (1) / B1231 (6) F1 lower-lid squeeze (ratio 0.536..0.736, lower >= 0.21, upper <= 0.15) and open mouth", () => {`
- **Red assertion word for word (line 179)**:
  `expect(e.ratio, \`Sal \${tier} \${side} laugh eye ratio \${e.ratio.toFixed(3)} outside [0.536, 0.736]\`).toBeGreaterThanOrEqual(0.536);`
- **Ruling that set it**: **B1230 (1) / B1231 (6)** (closed in Merge 7 by `5a3e7e62` per **B1303 (3)**; picture reader per **B1252**).

### Row 3: `tests/faces.sal-laugh-eye-arch.test.ts:331` (and line 333 `sagOverWidth` in the same `it` block)
- **Test header (line 329)**:
  `it("arch share >= 0.65 and lower-lid sag/width <= 0.05 on both eyes", () => {`
- **Red assertions word for word (lines 331 & 333)**:
  - Line 331: `expect(read.eyeL.archShare, \`\${tier} eyeL archShare\`).toBeGreaterThanOrEqual(0.65);`
  - Line 333: `expect(read.eyeL.sagOverWidth, \`\${tier} eyeL sag/w\`).toBeLessThanOrEqual(0.05);`
- **Ruling that set it**: **B2554** (bars `archShare >= 0.65` and `sag/width <= 0.05` set; `it.fails` struck per **B2898 (2)**).

## 3. Each Row's Reading on the Approved Rest and Laughing Faces (`VR Poker - R4 F1 - 2400x1792.png`)

### Rows 1 & 2 (`e.ratio = laugh_open / rest_open`, bar `[0.536, 0.736]`)
- **`ce83c1c1f` `WHITE+IRIS` counts** (`F1_rest` VL `23 px`, VR `22 px`; `F1_laugh` VL `9 px`, VR `12 px`):
  - **VL (Sal's right eye, `eyeR`)**: `9 / 23 = 0.391` (**below `0.536` by `-0.145`**)
  - **VR (Sal's left eye, `eyeL`)**: `12 / 22 = 0.545` (inside `[0.536, 0.736]`)
- **`aee0c29cb` `WHITE+IRIS` counts** (`F1_rest` `22 / 20 px`; `F1_laugh` `9 / 13 px`):
  - **VL**: `9 / 22 = 0.409` (**below `0.536`**); **VR**: `13 / 20 = 0.650` (inside)
- **Lid-to-lid counts (`21943c4a6`)** (`F1_rest` `26 / 24 px`; `F1_laugh` `13 / 15 px`):
  - **VL**: `13 / 26 = 0.500` (**below `0.536`**); **VR**: `15 / 24 = 0.625` (inside)

### Row 3 (`archShare >= 0.65`, `sag/w <= 0.05`)
- **Literal `measureBox` thresholds from `tests/faces.sal-laugh-eye-arch.test.ts` (`br > 0.5 & lum > 165`, `br > 0.62 & lum > 105`, `lum < 85`) on F1**:
  - `F1_rest`: `eyeR (VL)` `archShare = 0.000, sag/w = 0.168` (`width = 100` hits box edge from lash/crease `lum < 85`); `eyeL (VR)` `archShare = 0.458, sag/w = 0.105` (`width = 94`).
  - `F1_laugh`: `eyeR (VL)` `archShare = 0.307, sag/w = 0.127` (`width = 100` hits box edge); `eyeL (VR)` `archShare = 0.699, sag/w = 0.092` (`width = 90`).
- **Pure `WHITE+IRIS` contour on F1 (same `x12..x88` chord formula, excluding skin/lash/crease)**:
  - `F1_rest`: `eyeR (VL, w=62)` `archShare = 0.582, sag/w = 0.081`; `eyeL (VR, w=49)` `archShare = 0.614, sag/w = 0.070`.
  - `F1_laugh`: `eyeR (VL, w=33)` `archShare = 0.289, sag/w = 0.155`; `eyeL (VR, w=49)` `archShare = 0.514, sag/w = 0.099`.
- *(Note: the B2554 file header comment cites `copy F1: 0.86 and 0.76` and `sag/width: 0.03..0.04` from an earlier hand/external read, not reproduced by the test's own `measureBox` or pure `WHITE+IRIS` contour on `F1`.)*

## 4. Which Weight Moved `rough eyeL` Under `0.65` (Exact Test Camera `640x480 @ 13.3 deg`, `[0, 1.25, 0.898]`, F1.03 f124)

| Weight state on `sal-head.rough.glb` | `eyeL` width | `eyeL` arch | `eyeL` sag | `eyeL` `archShare` | `eyeL` `sag/w` | Status vs `>= 0.65` / `<= 0.05` |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Base `0743e0b4` (`eL=0.00, cL=0.60, eR=0.00, cR=0.60`) | 79 | 9.93 | 2.53 | **0.797** | **0.032** | GREEN |
| `eyeSquintLeft` alone (`eL=0.15, cL=0.60`) | 78 | 8.92 | 1.61 | **0.847** | **0.021** | GREEN |
| `cheekSquintLeft` alone (`eL=0.00, cL=0.90`) | 75 | 10.43 | 2.43 | **0.811** | **0.032** | GREEN |
| Right-side weights alone (`eR=0.55, cR=0.65, eL=0.00, cL=0.60`) | 79 | 9.93 | 2.40 | **0.805** | **0.030** | GREEN |
| **Combined `eyeSquintLeft=0.15` + `cheekSquintLeft=0.90` (`7cbc5c26c`)** | 75 | 9.75 | 5.82 | **0.626** | **0.078** | **RED** |

**Result:** Neither `eyeSquintLeft = 0.15` alone (`0.847 / 0.021`) nor `cheekSquintLeft = 0.90` alone (`0.811 / 0.032`) nor the right-side weights (`0.805 / 0.030`) move `rough eyeL` under `0.65`. Only the **combined pair `eyeSquintLeft = 0.15` + `cheekSquintLeft = 0.90`** drops `rough eyeL` from `0.811` to `0.626` (raising `sag` from `2.43` to `5.82 px`, `sag/w` `0.032 -> 0.078`).
