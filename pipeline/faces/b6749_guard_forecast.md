# B6749 (2) Guard by Man — Words and Pre-Build Forecast

- Branch: `scratch/faces-b6720-pitchlid-trial-a` (not offered, not laid; one commit on top of `(a)`)
- Repo `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Untouched frozen rule (`644c10d0eed315e436bcd2dd4211ba45f2889e3e`): `pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`
- Line for every commit: `tests/faces.shapes-left-out`

## 1. Guard Words (4 Lines Across 2 Files)

1. `src/faces/live.ts` (next to `LAUGH_SHAKE_PITCH_LID_BY_MAN`):
   `export const LOOK_PITCH_LID_BY_MAN: Record<ManName, boolean> = { Sal: true, Vince: false, Donnie: false };`
2. `src/faces/face.ts` (import `LOOK_PITCH_LID_BY_MAN` and update line 267):
   `const dynamicPitch = LOOK_PITCH_LID_BY_MAN[man] ? pitch : Math.max(0, pitch - look.head.pitch);`

Sal keeps pre-`(a)` `pitchLid` behavior identically (`0.000000` weight diff on every pose). Vince and Donnie keep `(a)` (`look.head.pitch` subtracted before `lidPitch`; nod accents and Donnie laugh head-shake still drive `pitchLid`).

## 2. Pre-Build Forecast — 16 Rest Eyes (Both Tiers, Both Judges)

| Still | Eye | Exact Judge Forecast (raw px) | Scaled Forecast | Verdict Forecast (`B6655 (b)`) | Frozen Rule (`644c10d0e`) Forecast |
|---|---|---:|---:|---|---:|
| `sal_film_rest_guard.png` | R (VL) | 28 | 29.41 | NOT TOLD APART (`±6`) | 26 |
| `sal_film_rest_guard.png` | L (VR) | 27 | 28.36 | NOT TOLD APART (`±6`) | 27 |
| `sal_rough_rest_guard.png` | R (VL) | 27 | 28.20 | NOT TOLD APART (`±6`) | 23 |
| `sal_rough_rest_guard.png` | L (VR) | 26 | 27.16 | NOT TOLD APART (`±6`) | 23 |
| `vince_film_zero.png` | R (VL) | 23 | 23.14 | NOT TOLD APART (`±3`) | 23 |
| `vince_film_zero.png` | L (VR) | 23 | 23.14 | NOT TOLD APART (`±3`) | 18 (known shadow under-read) |
| `vince_rough_zero.png` | R (VL) | 22 | 21.61 | NOT TOLD APART (`±3`) | 24 |
| `vince_rough_zero.png` | L (VR) | 22 | 21.61 | NOT TOLD APART (`±3`) | 24 |
| `vince_film_guard.png` | R (VL) | 22 | 22.14 | NOT TOLD APART (`±3`) | 21 |
| `vince_film_guard.png` | L (VR) | 20 | 20.12 | NOT TOLD APART (`±3`) | 18 (known shadow under-read) |
| `vince_rough_guard.png` | R (VL) | 22 | 21.61 | NOT TOLD APART (`±3`) | 21 |
| `vince_rough_guard.png` | L (VR) | 21 | 20.63 | NOT TOLD APART (`±3`) | 21 |
| `donnie_film_nf0_guard.png` | R (VL) | 24 | 24.00 | NOT TOLD APART (`±3`) | 23 |
| `donnie_film_nf0_guard.png` | L (VR) | 23 | 23.00 | NOT TOLD APART (`±3`) | 23 |
| `donnie_rough_nf0_guard.png` | R (VL) | 23 | 23.00 | NOT TOLD APART (`±3`) | 25 |
| `donnie_rough_nf0_guard.png` | L (VR) | 22 | 22.00 | NOT TOLD APART (`±3`) | 22 |

## 3. Bytes of Sal's Rest Stills vs Before `(a)` (`bar-sal-rest-same-px`)

- `sal_film_rest_guard.png` vs `sal_film_rest_before.png` (and B6565 `sal_film_rest.png` `aef6444950f9`): **bit-for-bit identical bytes** (`0` byte diff, `0.000000` weight diff, `0 px` diff on both eyes).
- `sal_rough_rest_guard.png` vs `sal_rough_rest_before.png` (and B6565 `sal_rough_rest.png` `fdb4c628c0af`): **bit-for-bit identical bytes** (`0` byte diff, `0.000000` weight diff, `0 px` diff on both eyes).

## 4. Pre-Build Forecast — Each Man at His Cards (`hand.whole`, seed `1987`, frame `1222`)

- **Sal at his cards** (`sal_{film,rough}_cards_{before,guard}.png`): `LOOK_PITCH_LID_BY_MAN.Sal = true` leaves Sal untouched -> `0.000000` weight diff, **bit-for-bit identical bytes**, `0 px` diff on both tiers (exact `eyeLookDown` / `eyeBlink` to be read from `meta.json` before judging).
- **Donnie at his cards** (`donnie_{film,rough}_cards_{before,guard}.png`): if `eyeLookDown` is near `0.45` (`downEquiv >= 0.35`, `eyeBlink = 0` before and after), `0.000000` weight diff, bit-for-bit identical bytes, `0 px` diff; if `eyeLookDown < 0.39` (`downEquiv < pitchLid`), `eyeBlink` could drop and lift by `+1..+2 px` (read `meta.json` first before judging).
- **Vince at his cards** (`vince_{film,rough}_cards_{before,guard}.png`): identical to `(a)` — `eyeLookDown = 0.326279`, `eyeBlink 0.056349 -> 0.000000`, exact judge lifts `+1 px` on all 4 eyes (`film R 18 -> 19, L 17 -> 18`; `rough R 17 -> 18, L 17 -> 18`).

## 5. B6749 (5) Approved Picture Check for Vince at His Cards

No approved picture in `references/approved/` gives a reading for Vince at his cards; the `+1 px` on Vince at his cards is carried by name as an unasked-for change until read blind.
