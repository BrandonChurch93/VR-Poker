# B5922 — One-Draw Rough Cigar Third Build Closure (`847146538` NOT MET) & Follow-On Reads

Date: Dec 10, 2026 (ruling B5922, 9:44 AM MT)
Branch: `scratch/head_try2_depth_six-b5922-rough-cigar-repeat`
Bars commit: `d6d2d0e46` (`docs/b5922-rough-cigar-repeat-bars.md`, pushed before build)
Build commit: `847146538` (`scripts/mend-sal-b5922-rough-cigar-repeat.py` + `public/assets/men/sal-head.rough.glb` blob `3a9b3b1b71927c7a3b003869e1901186b643d090`, sha256 `ea1efe1bdc6c6f4140a85bd67ef6f39a6454ca7f9c4747b623f847af09c79602`)

## 1. Disposition

- **CLOSED NOT MET BY NAME**: `847146538` and the **one-draw rough cigar form** are closed **NOT MET** on bar (c) (pixel diff `> 8/255` against `ae31794f1`). **No fourth build.** Standing on `ae31794f1`. Named to no one, placed nowhere.

## 2. Bar Readout (`847146538` vs `ae31794f1`)

- **(a) Rough head draws**: **`4` against `4`** (`head`, `eyeball_L`, `eyeball_R`, `cigar_3`; `0` extra draws) — MET.
- **(b) Counts**: `cigar_3` = **`635` pts / `744` tris** (`506 + 129` pts, `520 + 224` tris); rough head total triangles = **`13,309` <= `14,000`**; `head` untouched — MET.
- **(c) Pixel diff against `ae31794f1` (`480x360`, `night.first`, `F1.03`, `seed=1988`)** — **NOT MET**:
  - `rest_seat` (`fov=38°`, f0): **`7`** px `> 8/255` (down from `31` on `d7c222d14`), `47` px `> 0`, max channel diff **`40`**.
  - `rest_close` (`fov=14°`, f0): **`8`** px `> 8/255` (down from `105` on `d7c222d14`), `249` px `> 0`, max channel diff **`17`**.
  - `laugh_seat` (`fov=38°`, f124): **`7`** px `> 8/255` (down from `14` on `d7c222d14`), `37` px `> 0`, max channel diff **`34`**.
  - `laugh_close` (`fov=14°`, f124): **`2`** px `> 8/255` (down from `55` on `d7c222d14`), `93` px `> 0`, max channel diff **`14`**.
- **(d) File sizes**: `sal-head.rough.glb` = **`3,387,132` B** (`<= 3,397,200` B, `-10,068` B vs `ae31794f1`, JPEG-Q97); `sal-head.film.glb` = **`5,451,236` B** (blob `eacc94c4bab062a1da954899cd19a18cf9c9ef3b`, sha256 `0fff1d0757301a95ab6312ed6379b15ff8f1b9106c0b32350551a9545dc88e0b`, unchanged) — MET.
- **(f) Ember interior**: `rest_close` `y=324, x=384..392` all **`0`** (`[0,0,0,0,0,0,0,0,0]`); `591 / 596` bright ember pixels = **`0`** (the `5` rim silhouette pixels have max channel diff `11` due to `1024x512` vs `256x256` mip-level selection on the outer ember edge).

## 3. Follow-On Reads on `ae31794f1` (Per B5922, No Build)

1. **`pipeline/mouth/built/sal.laughstrip.json` (`tests/head.sal-b4038-laugh-lower-row.test.ts`)**:
   - Failing checks: `4 / 7` failed — `film` sha256 mismatch (`5ca16388...` vs `ae31794f1`'s `0fff1d07...`), `rough` sha256 mismatch (`ffcee66d...` vs `ae31794f1`'s `cc14b3fe...`), and recorded rough `greatestShare` `0.207` (level) / `0.226` (seat) against `[0.25, 0.40]` (film passes at `0.261` / `0.285`). `pipeline/mouth/laugh_strip.py` is not on `ae31794f1`.
2. **Lip-loop 70-shape scan vs page weights (`public/faces/*.json`, `294` Sal files + `src/faces/`)**:
   - Under min-over-coincident `_PART=0` pairing on `ae31794f1`, **only `2` shapes on film** (`mouthRollLower` `51` pairs `14.172 mm`, `mouthRollUpper` `55` pairs `11.1216 mm`) and **`3` shapes on rough** (`mouthRollLower`, `mouthRollUpper`, `sal_laughUpperLip`) exceed `0.05 mm`.
   - All `31` other film shapes in the all-pairs scan (`viseme_U` `4.7062 mm` at `(26178, 6769)`, `viseme_O` `4.5898 mm` at `(26208, 6724)`, etc.) come solely from **two multi-coincident `_PART=0` vertex sets**: `_PART=5` row `26178` matches `_PART=0` row `6786` at `0.0000 mm` (coincident with `6769`), and `_PART=5` row `26208` matches `_PART=0` row `6743` at `0.0000 mm` (coincident with `6732` and `6724`).
   - Page weight check across all `294` Sal curve files and `src/faces/`: **`mouthRollLower` = `0.0000`**, **`mouthRollUpper` = `0.0000`** (kept only as lip-finder markers for `holds.tool.ts` / `places.tool.ts` / `sip.ts`, per `tests/faces.shapes-left-out.test.ts`). Zero weighted shapes on film have a true seam gap `> 0.05 mm`.
