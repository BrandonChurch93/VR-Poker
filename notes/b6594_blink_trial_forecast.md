# B6594 (4)–(5) Pre-Run Forecast — Closing Sal's Laugh From Above (4-Cell Trial Family, Read-Only)

- Pushed BEFORE running any Playwright capture or mesh reader.
- Zero head files, weights of record, tests, or `src/` lines changed; nothing placed or offered.
- One process at a time; stop floor 1,000 MB free on `/` (currently 1,715 MB free).

## 1. The Four Cells (Both Tiers `film` and `rough`, F1.03 f124, `640x480 @ 13.3 deg`, `[0, 1.25, 0.898]`)
All other F1.03 f124 morph weights held at base `0743e0b4`; widened `eyeR` `measureBox` `[175..295, 155..210]` (`bw=120`) so zero lines hit the box edge (`eyeL` `[355..455, 155..210]`, `bw=100`).
- **Cell 0 — `base` (`0743e0b4`)**: `eyeBlinkR=0.00, eyeBlinkL=0.00, eyeSquintR=0.00, eyeSquintL=0.00, cheekSquintR=0.60, cheekSquintL=0.60`.
- **Cell 1 — `blink_base_squint`**: `eyeBlinkR=0.45, eyeBlinkL=0.25, eyeSquintR=0.00, eyeSquintL=0.00, cheekSquintR=0.60, cheekSquintL=0.60`.
- **Cell 2 — `blink_eased_cheek`**: `eyeBlinkR=0.45, eyeBlinkL=0.25, eyeSquintR=0.00, eyeSquintL=0.00, cheekSquintR=0.30, cheekSquintL=0.30`.
- **Cell 3 — `mix_own`**: `eyeBlinkR=0.40, eyeBlinkL=0.20, eyeSquintR=0.15, eyeSquintL=0.05, cheekSquintR=0.40, cheekSquintL=0.40`.

## 2. Pre-Run Forecast (IPD Shares, Ratios, Arch/Sag, and Standing Checks)
F1 reference (from B6594 (3) & B6590): rest `12.2% / 11.7%` IPD, laugh `5.0% / 6.6%` IPD; ratio `M1 0.391 / 0.545`, `M2 0.409 / 0.650`, `M3 0.500 / 0.625`; contour `archShare 0.289 / 0.514`, `sag/w 0.155 / 0.099`.

- **Cell 0 (`base`)**:
  - IPD shares: ~`9.5–10.0%` (VL) / ~`8.5–9.5%` (VR) (far above F1 `5.0% / 6.6%`).
  - `contour` `archShare`: high (`~0.81–0.92`, far above F1 `0.289 / 0.514`), `sag/w`: low (`~0.01–0.02`, below F1 `0.155 / 0.099`).
  - Standing checks: all green (`e.ratio` in `[0.536, 0.736]`, `lowerRiseFrac >= 0.21`, `upperDropFrac <= 0.15`, `shapeRatio <= 1.15`, `cheekLiftIod >= 0.0139`, `archShare >= 0.65`, `sag/w <= 0.05`, `brightCorePx >= 18/12`).
- **Cell 1 (`blink_base_squint`: `eyeBlink R/L = 0.45/0.25`, `cheekSquint = 0.60`)**:
  - IPD shares: drops into **`~4.5–5.8%` (VL) / `~6.0–7.2%` (VR)**, standing **nearer F1** (`5.0% / 6.6%`) on both eyes and both tiers.
  - `contour` & `measureBox` `archShare`: dropping the upper lid flattens the upper arch, lowering `archShare` **nearer F1** (forecast `~0.45–0.70` vs base `0.81–0.92`), though lower-lid `sag/w` stays small (`~0.02–0.05`) because `cheekSquint = 0.60` still pushes the lower lid up.
  - Standing checks:
    - `laugh-squeeze:397` & `laugh-shapes:179` (`e.ratio in [0.536, 0.736]`): **RED** on `eyeR` (forecast `~0.35–0.45 < 0.536`) and borderline/RED on `eyeL` (`~0.48–0.56`).
    - `laugh-shapes:182` (`upperDropFrac <= 0.15`): **RED** on BOTH eyes and BOTH tiers (`eyeBlink R/L = 0.45/0.25` drives `upperDropFrac ~0.25–0.45 > 0.15`!).
    - `laugh-shapes:181` & `laugh-squeeze:399` (`lowerRiseFrac >= 0.21`): expected GREEN (since `cheekSquint = 0.60` is kept).
    - `sal-laugh-eye-arch:330–333`: `archShare` likely **RED** (`< 0.65`) on `eyeR` (and possibly `eyeL`) because the upper lid flattens as intended; `brightCorePx` may drop on `eyeR` if the upper lid covers the upper iris highlight.
- **Cell 2 (`blink_eased_cheek`: `eyeBlink R/L = 0.45/0.25`, `cheekSquint = 0.30`)**:
  - IPD shares: slightly more open than Cell 1 (`~5.5–6.8%` VL / `~7.0–8.2%` VR), still nearer F1 than base.
  - `contour` `archShare` & `sag/w`: easing `cheekSquint` lets the lower lid bow downward more (`sag/w` rises toward `0.04–0.08`, `archShare` drops further toward `0.35–0.60`, **nearest F1 of the 4 cells on contour outline**).
  - Standing checks: `upperDropFrac <= 0.15` **RED**; `lowerRiseFrac >= 0.21` likely **RED** (eased `cheekSquint` drops lower-lid rise below `0.21`); `cheekLiftIod >= 0.0139` may drop near/below bar; `sal-laugh-eye-arch` `archShare < 0.65` and `sag/w > 0.05` likely **RED**.
- **Cell 3 (`mix_own`: `eyeBlink R/L = 0.40/0.20`, `eyeSquint R/L = 0.15/0.05`, `cheekSquint = 0.40`)**:
  - IPD shares: `~5.0–6.2%` (VL) / `~6.5–7.5%` (VR), nearer F1 than base on both eyes.
  - `contour` `archShare` & `sag/w`: between Cell 1 and Cell 2 (flatter upper lid than base, slightly more lower-lid bow than Cell 1).
  - Standing checks: `upperDropFrac <= 0.15` **RED** on both eyes; `e.ratio` **RED** (`< 0.536`) on `eyeR`; `lowerRiseFrac` borderline around `0.21`; `sal-laugh-eye-arch` `archShare` likely **RED** on `eyeR`.
