# B6426 (4) — Paper on Rest Eye Opening (12.5 px @ 94 IOD), Trial 2 Ratios by Sum, and Lid Splits

On paper only; nothing built, nothing placed, no third lid trial opened.

## (a) If the Rest Eye Opening Were F1's 12.5 px at 94 px IOD (`~11.0 mm` Film / `~11.3 mm` Rough)

- **Current shipped rest opening (`0743e0b4`, unchanged in Trial 2 `9187458c5`)**:
  - Film (`L` and `R`): `13.00 mm` (`iodMm = 82.639 mm`, `pxPerMm = 1.1375`, `14.79 px`). Reaching `12.5 px` requires `10.99 mm` (`~11.00 mm`, a **`-2.00 mm`** reduction).
  - Rough (`L` and `R`): `12.00 mm` (`iodMm = 85.017 mm`, `pxPerMm = 1.1057`, `13.27 px`). Reaching `12.5 px` requires `11.30 mm` (a **`-0.70 mm`** reduction; matching `11.00 mm` directly is **`-1.00 mm`**).
- **Which rest geometry/shapes carry it and by how many mm at each lid's edge**:
  - At rest every morph target weight is `0`, so the rest opening is carried by the **base `POSITION` mesh** of the upper and lower lid rims (not a morph target).
  - Two clean splits of the `-2.00 mm` film (`-0.70 mm` rough) reduction:
    1. **Upper-lid-only**: lower the upper-lid rim by **`-2.00 mm`** on film (`-0.70 mm` on rough), moving the lower-lid rim **`0.00 mm`** (keeps all lower-lid rest contours untouched).
    2. **Split upper/lower**: lower the upper-lid rim by **`-1.20 to -1.50 mm`** on film (`-0.40 to -0.50 mm` on rough) and raise the lower-lid rim by **`+0.50 to +0.80 mm`** on film (`+0.20 to +0.30 mm` on rough).
  - Because base `POSITION` moves, posed shapes (`eyeBlinkLeft`/`Right`, `eyeLookDownLeft`/`Right`, `browDownLeft`/`Right` scowl lid drop, `cheekSquintLeft`/`Right`, `eyeSquintLeft`/`Right`) would also need compensating delta trims so blink/look-down/scowl do not over-close.
- **Standing rows at rest (and rest-referenced rows) that would turn RED**:
  1. `tests/head.sal-b2936-roll-and-blots.test.ts` Row 4 (**B4347**): pins every listed lash-line rest vertex position on film and rough within **`0.01 mm`** — turns **RED** if any listed lash-line rest vertex moves.
  2. `tests/head.sal-b2965-rough-roll-and-lid.test.ts` Rows 2–3 (**B4295 & B4347**): pins the 9 `roughB2965` rough upper-lid rest positions within **`0.01 mm`** and `y in [1.82, 4.15] mm` — turns **RED** if rough upper-lid rest vertices move.
  3. `tests/scene.sal.lid-edge-and-glint.test.ts` (**B1830 (3) & B1883 (6)(c)**): film L/R upper-lid clearance within `0.15 mm` (must remain symmetric) and look-at-cards quarter-floor opening `>= 3.2 mm` (turns **RED** if upper lid drops `2.0 mm` without compensating `eyeLookDown`).
  4. `tests/head.sal-b2960-half-blink-slivers.test.ts` (**B2960 (3) / B2953**): half-blink (`0.50`, `0.75`) sliver shape `<= 1.10 / 1.15`, `|L-R| <= 0.04`, full blink (`1.00`) `0` sliver — turns **RED** unless `eyeBlinkLeft`/`Right` are retuned to the narrower rest opening.
  5. `tests/head.sal-b2953-scowl-upper-lid.test.ts` (**B2953 (2)/(4)**): scowl `upperDropFrac >= 0.08` and total opening `lidOpenPct` in **`[75%, 92%]`** of rest opening — shrinking rest from `13.0 -> 11.0 mm` scales the same mm drop by `1.18x`, risking `lidOpenPct < 75%` unless scowl upper-lid drop is scaled.
  6. The four sha256 pin rows (`sal.laughstrip.json`, `rough.cap.json`, `portraits.json`, and `places.json` `from.head`) would also turn RED on new GLB hashes.
- **Additional faces' owner files that lean on the rest opening (B6447 (2), STATED by `/root/faces_owner_nine`; would turn if the rims move without the shapes retuned)**:
  1. `tests/faces.smile-scowl`
  2. `tests/faces.laugh-shapes`
  3. `tests/faces.laugh-squeeze`
  4. `tests/faces.sal-laugh-iris`
  5. `tests/faces.sal-laugh-eye-arch`
  6. `tests/faces.sal-card-look`
- **Standing found-not-mended item added per B6447 (1) (MEASURED by `/root/faces_owner_nine`, no trial)**:
  - On `sal-head.film.glb` close with the lower teeth row's weight at `0.50`, the lower row's band is broken at three places by the lower lip's skin rim rising over the teeth (not by gaps between teeth); at two of them `0 px` of the row show between the dark and the lip.

## (b) BY SUM — Trial 2 Laugh Openings (`9187458c5`) Over F1's 12.5 px Rest Opening

| Tier & Eye | Trial 2 `F1.03` mm | Ratio vs `11.00 mm` | Ratio vs `11.30 mm` (rough 12.5 px) | Trial 2 `D2.10` mm | `D2.10` Ratio vs `11.00 mm` | `D2.10` Ratio vs `11.30 mm` |
|---|---:|---:|---:|---:|---:|---:|
| Film L | `6.00` (`6.82 px`) | **`0.545`** (in `[0.536, 0.736]`) | — | `4.50` (`5.12 px`) | `0.409` | — |
| Film R | `6.00` (`6.82 px`) | **`0.545`** (in `[0.536, 0.736]`) | — | `5.50` (`6.26 px`) | `0.500` | — |
| Rough L | `6.00` (`6.63 px`) | **`0.545`** (in `[0.536, 0.736]`) | **`0.531`** (`-0.005` under `0.536`) | `5.00` (`5.53 px`) | `0.455` | `0.442` |
| Rough R | `6.00` (`6.63 px`) | **`0.545`** (in `[0.536, 0.736]`) | **`0.531`** (`-0.005` under `0.536`) | `5.50` (`6.08 px`) | `0.500` | `0.487` |

## (c) Upper-Lid Drop (`<= 0.15`) and Lower-Lid Rise (`>= 0.21`) at Laugh Peak — Tip (`0743e0b4`) vs Trial 2 (`9187458c5`)

All 8 `(tier, side)` entries at `F1.03` (and all 8 at `D2.10`) on both the tip and Trial 2 meet `upperDropFrac <= 0.15` and `lowerRiseFrac >= 0.21`:

| Tier, Line, Eye | Tip `0743e0b4` `upperDrop` (`<= 0.15`) | Tip `0743e0b4` `lowerRise` (`>= 0.21`) | Trial 2 `9187458c5` `upperDrop` (`<= 0.15`) | Trial 2 `9187458c5` `lowerRise` (`>= 0.21`) |
|---|---:|---:|---:|---:|
| Film `F1.03` L | `0.000` | `0.462` | `0.077` | `0.462` |
| Film `F1.03` R | `-0.115` | `0.500` | `0.038` | `0.500` |
| Rough `F1.03` L | `0.000` | `0.417` | `0.083` | `0.417` |
| Rough `F1.03` R | `-0.042` | `0.500` | `0.000` | `0.500` |
| Film `D2.10` L | `0.000` | `0.615` | `0.038` | `0.615` |
| Film `D2.10` R | `-0.154` | `0.654` | `-0.077` | `0.654` |
| Rough `D2.10` L | `-0.042` | `0.542` | `0.042` | `0.542` |
| Rough `D2.10` R | `-0.083` | `0.583` | `-0.042` | `0.583` |
