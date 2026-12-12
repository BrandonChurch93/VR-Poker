# B6720 (3) Trial (a) — Words, Bars, and Pre-Build Forecast

- Branch: `scratch/faces-b6720-pitchlid-trial-a` (gated scratch branch; not offered, not laid; no head file, no weight, no test of record, and no frozen rule touched; no head's builder mailed)
- Repo `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Frozen rule (untouched): `644c10d0eed315e436bcd2dd4211ba45f2889e3e` (`pipeline/faces/b6636_frozen_rule.py`)
- Line for every commit: `tests/faces.shapes-left-out`

## 1. The Trial's Words

In `src/faces/face.ts` (lines 265–267), `pitchLid` previously took the whole head pitch (`pitch = look.head.pitch + headPitch + nodPitch`, after the downward head-pitch cap) and mapped any positive value to an upper-lid drop (`Math.min(0.35, lidPitch * 1.1)`). Because seated men sit higher (`1.26..1.34 m`) than the `"You"` look target (`[0, 1.20, 0.90]`), steady downward look pitch (`look.head.pitch`) leaked into `eyeBlinkLeft/Right` at calm rest (`Vince 0.0676`, `Donnie 0.1655`, `Sal 0.0123`).

Under trial `(a)`:

- **Where `pitchLid` is taken to `0`**: steady downward look head-pitch (`look.head.pitch`) is subtracted before computing `lidPitch` (`dynamicPitch = Math.max(0, pitch - look.head.pitch)`). At calm rest — and on any steady look with no nod accent and no laugh head-shake — `dynamicPitch` is `0`, so `pitchLid` is `0`.
- **Where `pitchLid` still acts**: on **nod accents** (`a.kind === "nod"` in `face.ts:215`, proportional to nod dip and clamped at `0.35 * blinkShutAt`, preserving `B718 (a)` / `tests/faces.nod-lids.test.ts`), and on **laugh head-shake** (`headPitch`) for men whose `LAUGH_SHAKE_PITCH_LID_BY_MAN[man]` is true (Sal and Donnie; false for Vince).
- **What a man's lids do when he looks down at his cards**: `eyeLookDown` owns the upper-lid drop via `applyLidRule` (`src/faces/lids.ts:66-77`): Vince and Donnie carry `eyeLookDown = rawDown * 0.5` (`0.45` at `rawDown = 0.90`) with `eyeBlink = 0`; Sal carries `eyeLookDown = rawDown * 0.2` (`0.18`) with `eyeBlink = sideBal` (`0.081 / 0.0855`). Because `downEquiv = rawDown * 0.45` already exceeded or matched `pitchLid` (`0.35`) when looking down at cards, `netPitch` was already `0` before `(a)`; cards carry `0.000000` weight diff and `0 px` diff for all three men.
- **What a man's lids do at the blink's half**: `applyLidRule` (`src/faces/lids.ts:65-69, 76, 81`) drives `eyeBlink` to `blinkEff * shut` (`0.50` left, `0.50 + halfBlinkRight` right) and yields `eyeLookDown` by `baseDown * (1 - blink)`. Because `blinkEff >= 0.50` strictly exceeds the old rest `netPitch` (`0.012..0.166`), the blink's half carries `0.000000` weight diff and `0 px` diff both at rest and at cards; only the outer start/end tail of a rest blink where `0 < blinkEff < old netPitch` drops cleanly to `blinkEff * shut` instead of sitting on the old `netPitch` floor.

## 2. Trial Bars (By Name)

1. `bar-rest-pitchlid-zero`: at `night.first` frame 0 (no nod, no laugh shake, no blink), `eyeBlinkLeft` and `eyeBlinkRight` read `0` for Sal, Vince, and Donnie, while `eyeLookDownLeft/Right` stays unchanged.
2. `bar-vince-rest-not-told-apart`: Vince rest L (VR) exact-judge scaled opening rises into `NOT TOLD APART` (`±3 px` vs blind `[23..24]`, i.e., `[20..27]`) on both `film` and `rough`, while zero-weights stays unchanged (`23` / `22 px`).
3. `bar-donnie-nf0-not-told-apart`: Donnie `night.first` frame 0 exact-judge scaled openings rise into `NOT TOLD APART` (`±3 px` vs blind `R [22..23]`, `L [22..25]`) on both `film` and `rough`.
4. `bar-sal-rest-same-px`: Sal at rest stays unchanged to the px on both tiers and both eyes (`0 px` exact-judge diff).
5. `bar-cards-zero-diff`: Vince (`hand.deal`, seed 2, tick `4880` / frame `406`) and Donnie (`hand.deal`, seed 2, tick `4520` / frame `226`) at their cards on both tiers show `0.000000` lid-weight diff and `0 px` exact-judge diff before vs after `(a)`.
6. `bar-nod-and-lid-tests-green`: `tests/faces.nod-lids.test.ts` and `tests/faces.lid-rule.test.ts` pass without edit.

## 3. Pre-Build Forecast — All Three Men at Rest (Both Tiers, Both Judges)

By-man bounds (B6655 (b)): Sal `±6 px` (`R [25..25]`, `L [22..24]`), Vince `±3 px` (`R [22..24]`, `L [23..24]`), Donnie `±3 px` (`R [22..23]`, `L [22..25]`).

| Still | Eye | Exact Judge Forecast (raw px) | Scaled Forecast | Verdict Forecast | Frozen Rule (`644c10d0e`) Forecast | Note |
|---|---|---:|---:|---|---:|---|
| `sal_film_rest_a.png` | R (VL) | 28 | 29.41 | NOT TOLD APART (`±6`) | 26 | `0 px` diff vs before (`eyeBlink 0.0123 -> 0`) |
| `sal_film_rest_a.png` | L (VR) | 27 | 28.36 | NOT TOLD APART (`±6`) | 27 | `0 px` diff vs before |
| `sal_rough_rest_a.png` | R (VL) | 27 | 28.20 | NOT TOLD APART (`±6`) | 23 | `0 px` diff vs before |
| `sal_rough_rest_a.png` | L (VR) | 26 | 27.16 | NOT TOLD APART (`±6`) | 23 | `0 px` diff vs before |
| `vince_film_zero.png` | R (VL) | 23 | 23.14 | NOT TOLD APART (`±3`) | 23 | unchanged control |
| `vince_film_zero.png` | L (VR) | 23 | 23.14 | NOT TOLD APART (`±3`) | 18 | known cast-shadow under-read on film (B6720 (2)(i)) |
| `vince_rough_zero.png` | R (VL) | 22 | 21.61 | NOT TOLD APART (`±3`) | 24 | unchanged control (`+2` rough rule drift) |
| `vince_rough_zero.png` | L (VR) | 22 | 21.61 | NOT TOLD APART (`±3`) | 24 | unchanged control (`+2` rough rule drift) |
| `vince_film_a.png` | R (VL) | 22 | 22.13 | NOT TOLD APART (`±3`) | 21 | natural built `(a)`, no override |
| `vince_film_a.png` | L (VR) | 20 | 20.12 | NOT TOLD APART (`±3`) | 18 | known cast-shadow under-read on film (B6720 (2)(i)) |
| `vince_rough_a.png` | R (VL) | 22 | 21.61 | NOT TOLD APART (`±3`) | 21 | natural built `(a)`, no override |
| `vince_rough_a.png` | L (VR) | 21 | 20.63 | NOT TOLD APART (`±3`) | 21 | natural built `(a)`, no override |
| `donnie_film_nf0_a.png` | R (VL) | 24 | 24.00 | NOT TOLD APART (`±3`) | 22..24 | lifts `+6 px` from `18` (`eyeBlink 0.1655 -> 0`) |
| `donnie_film_nf0_a.png` | L (VR) | 23 | 23.00 | NOT TOLD APART (`±3`) | 22..24 | lifts `+4 px` from `19` |
| `donnie_rough_nf0_a.png` | R (VL) | 23 | 23.00 | NOT TOLD APART (`±3`) | 22..24 | lifts `+4 px` from `19` |
| `donnie_rough_nf0_a.png` | L (VR) | 22 | 22.00 | NOT TOLD APART (`±3`) | 20..22 | lifts `+3 px` from `19` (`-2` rough rule drift possible) |

## 4. Pre-Build Forecast — Cards Moments (Before vs After, Both Tiers)

- `donnie_{film,rough}_cards_{before,a}.png` (`hand.deal`, seed 2, tick `4520`, frame `226`, `lookAt = "cards"`): `eyeBlinkLeft/Right = 0.000000`, `eyeLookDownLeft/Right = 0.432939` before and after; `0.000000` weight diff, `0 px` diff by both exact judge and frozen rule.
- `vince_{film,rough}_cards_{before,a}.png` (`hand.deal`, seed 2, tick `4880`, frame `406`, `lookAt = "cards"`): `eyeBlinkLeft/Right = 0.000000`, `eyeLookDownLeft/Right = 0.450000` before and after; `0.000000` weight diff, `0 px` diff by both exact judge and frozen rule.

## 5. What Stays the Same to the px

- **Sal at rest** (`film R 28, L 27`; `rough R 27, L 26`): `0 px` change on both tiers and both eyes (dropping `eyeBlink 0.0123 -> 0` moves the upper lid `< 0.3 px`).
- **Vince zero-weights** (`film R 23, L 23`; `rough R 22, L 22`): `0 px` change.
- **Vince and Donnie at their cards** (both tiers, both eyes): `0.000000` weight diff and `0 px` change.

## 6. Tests of Record — Expected Behavior by Name

- `tests/faces.lid-rule.test.ts`: **expect PASS** (at rest with eyes on seat `eyeBlink` drops to `0`, shrinking `topShiftMm` toward `0`; look-down, laugh, and half-blink unchanged).
- `tests/faces.nod-lids.test.ts`: **expect PASS** (nod accents still drive `pitchLid` through `dynamicPitch`).
- `tests/faces.blink-tail-squeeze.test.ts`: **expect PASS** (passes `pitchLid: 0` directly and checks Sal laugh blink tail).
- `tests/faces.vince-between-lines-rest.test.ts`: **expect PASS** (checks mouth rest shapes and Sal/Donnie non-lid rest shapes).
- `tests/faces.vince-donnie-card-look.test.ts`: **expect PASS** (`0.000000` weight diff at cards).
- `tests/faces.sal-card-look.test.ts`: **expect PASS** (`0.000000` weight diff at cards).
- `tests/faces.donnie-m74-eye-aim.test.ts`: **expect PASS, rest numbers shift** (at tick 0 rest, Donnie's wider lid opening `18..19 -> 22..24 px` may shift disc-in-opening percentages slightly while staying inside `[20%, 80%]`).
- `tests/faces.eased-step.test.ts`: **expect PASS** (reads Vince blink window; rest tail ticks outside blink now read `0` instead of `0.0676`, which still satisfies step smoothness).
- `tests/faces.laugh-squeeze.test.ts`, `tests/faces.laugh.test.ts`, `tests/faces.smile-scowl.test.ts`: **expect PASS, Vince `c621` `eyeBlink` drops `0.074 -> 0`** (Sal laugh unaffected).
- `tests/faces.eye-disc-drawn.test.ts`: **expect PASS, Vince rest numbers may shift slightly** (wider Vince rest L opening `19 -> 20..21 px` shifts opening midpoint by `~0.5..1 px`).
