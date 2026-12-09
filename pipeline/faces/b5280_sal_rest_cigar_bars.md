# B5280 (3) Bars — Sal Rest Look (d) and Cigar Angle (e)

Standing base: `ce45fe8e27fffa90695959c2e96e2e76efb367b6` (upper line, Sal film `5ca16388...`, rough `ffcee66d...`).
Written as words alone before any build, trial, or sheet.

## Means (one line each)

- **(d) Rest look (eye opening and left mouth corner drop)**: reached by Sal's standing rest-look weights in `src/faces/rest.ts` (`eyeSquintLeft/Right`, `browDownLeft/Right`, and asymmetric `mouthFrownLeft > mouthFrownRight`, keeping `REST_LID_FLOOR = 0` untouched and adding no head mesh shape). If a weight trial cannot reach B1/B2 without lower-lid upward bow or distortion, (d) passes to Sal's head builder as a shape find and we take (e) alone.
- **(e) Cigar angle at rest and blink's half**: reached by `OWN_POSE.Sal` in `src/faces/names.ts` (`turnZRad` + `offsetM` pivoting around the cigar's mouth-end anchor so the cigar tilts up toward F1's slope while staying seated in the right mouth corner; `OWN_POSE.Vince` untouched; cigar albedo/darkness remains with head/light owners).

## Bars (copy's numbers as mark, margins stated)

All bars are measured on BOTH tiers (`film` and `rough`) on `ce45fe8e27fffa90695959c2e96e2e76efb367b6` at `rest` (`tick 1200`, `eyeBlink <= 0.01`) and `blink_half` (`tick 1264`), `close` (`[0, 1.23, 0.25] -> [0, 1.20, -0.859]`, fov 26) and `seat` (`[0, 1.25, 0.898] -> [0, 1.20, -0.859]`, fov 17).

1. **B1 — Rest eye opening (height / width)**:
   - Approved copy (F1) mark: `0.28` to `0.29` (standing built on `m450`: `0.40` to `0.46`).
   - Stated margin: `±0.05`.
   - **Bar**: `0.24` to `0.34` on both eyes, both tiers (`film` and `rough`), both `close` and `seat`, with no upward bow of the lower lid rim.

2. **B2 — Rest left mouth corner drop below lip-line middle**:
   - Approved copy (F1) mark: `0.08 W` below the lip-line middle (`W` = corner-to-corner mouth width; standing built on `m450`: ~`0.00 W` level).
   - Stated margin: `±0.03 W`.
   - **Bar**: `0.05 W` to `0.11 W` below the lip-line middle on both tiers (`film` and `rough`) at `close`.

3. **B3 — Cigar 2D slope under horizontal (rest and blink's half)**:
   - Approved copy (F1) mark: `6.0°` to `6.5°` under horizontal (standing built on `m450`: `15°` to `19°` under horizontal).
   - Stated margin: `±2.5°`.
   - **Bar**: `4.0°` to `9.0°` under horizontal on both tiers (`film` and `rough`), both `close` and `seat`, at both `rest` and `blink_half`.

4. **B4 — Cigar seat & non-regression**:
   - Mouth-end anchor of the cigar moves `<= 2.0 mm` from its standing rest corner seat in head-local coordinates.
   - `OWN_POSE.Vince`, `REST_LID_FLOOR = 0`, and Sal's laugh peak (`jawOpen`, cigar-to-lower-lip gap) do not regress; `tsc` 0 and `tests/faces.*` stay green.

5. **B5 — Blind sheet gate**:
   - ONE trial on both tiers, followed by a blind sheet of 4 before and 4 after by a drawn lot plus 1 row showing the same picture twice (rest rows at both the page's own size and enlarged, F1 rest copy only beside rest rows, crown unclipped), sent via `/root/sheet_clerk` to two blind readers.
   - Nothing lands before `/root`'s word after two readers.
