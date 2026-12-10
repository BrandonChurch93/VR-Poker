# Vince Skin Grade Measured Widths (B5532 (2) / B5541 (4))

Written and pushed before the `[0.50, 0.80, 0.88]` scratch trial draw on `agent/world-light-b5532-vince-grade` (base `590df9d0ace8cbca5087ed9b4c2d475ec0d61d6b`).

## Basis

Every width below is the sum of two MEASURED components with no hand-picked margin:
1. Reference box-shift spread (`±8 px` in x and y at both native and half size on `/tmp` copies of V1 and F2, deleted after read).
2. Standing rough-vs-film tier spread (`|rough - film|` R/B on standing `MEN_SKIN_GRADE.vince.grade = [0.38, 0.84, 1.11]`, measured on `590df9d0ace8cbca5087ed9b4c2d475ec0d61d6b` via `hand.before-draw`, `seed=1987`, `960x540`, `320x320` crop at `(320, 135)`).

## (a) Room Lamp From Seat vs V1 (R/B)

| Zone | V1 Center R/B | V1 ±8 px Spread (2720x1530 & 1280x720) | Standing Tier Spread (`|rough - film|`) | Total Width | Target Range |
|---|---:|---:|---:|---:|---|
| FH | 1.422 | 0.081 (`[1.404..1.504]`) | 0.003 (`1.466` vs `1.463`) | 0.084 | `[1.338, 1.506]` |
| CK | 1.752 | 0.107 (`[1.686..1.859]`) | 0.001 (`1.713` vs `1.711`) | 0.108 | `[1.644, 1.860]` |
| CH | 1.566 | 0.193 (`[1.565..1.759]`) | 0.028 (`1.459` vs `1.487`) | 0.221 | `[1.345, 1.787]` |

## (b) Even White Proof Light Close vs F2 (R/B)

| Zone | F2 Center R/B | F2 ±8 px Spread (2400x1792 & 1200x896) | Standing Tier Spread (`|rough - film|`) | Total Width | Target Range |
|---|---:|---:|---:|---:|---|
| FH | 1.236 | 0.005 (`[1.233..1.241]`) | 0.016 (`1.173` vs `1.189`) | 0.021 | `[1.215, 1.257]` |
| CK | 1.370 | 0.041 (`[1.357..1.411]`) | 0.007 (`1.319` vs `1.327`) | 0.048 | `[1.322, 1.418]` |
| CH | 1.276 | 0.044 (`[1.273..1.320]`) | 0.013 (`1.176` vs `1.189`) | 0.057 | `[1.219, 1.333]` |

## Standing Cheek-Redness Rows (`tests/world.vince.cheek-redness.browser.test.ts`, F2 Neutral Copy)

Standing bars remain unchanged: `Lck R/G <= 1.60`, `Rck R/G <= 1.60`; pooled `CK`, `FH`, `CH` within `1.5 deg` hue, `0.05` sat, and `0.03` R/G (`0.033` rough `FH`) of F2 neutral copy (`FH h=19.84 s=0.291 R/G=1.242`, `CK h=15.70 s=0.395 R/G=1.411`, `CH h=21.02 s=0.307 R/G=1.249`).
