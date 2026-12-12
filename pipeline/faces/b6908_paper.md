# B6908 Paper — Smallest Scratch Trial for Laugh Pitch-Cap Way-Out (`<= 2.0 deg`/step) & Source of Sal's `+88` Steps (No Run, No Draw, No `src` Line)

- Tree commit (before this file): `2227fab85b6c486e7b7d3ff0012827a989bb014a` (`scratch/faces-b6720-pitchlid-trial-a`, forecast `pipeline/faces/b6908_forecast.md`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: **paper only — no run, no draw, no `src` or test line touched; `/tmp/b6890_sheet_key.md` remains closed.**

## File Hashes (B6523 (1))

- `src/faces/face.ts`: sha256 `07c67dd6bbae6f69e16813cbf21483cb027c67640ec394029c0ba31228944aae`
- `src/faces/live.ts`: sha256 `b45e9b571884ac6757f9f06e0a89c662e6345e39086243428997f4e038e29b7a`
- `config/showcase.json`: sha256 `0f38b8059782f7cbff0939076563cf9034057c5c7357bc1691b817725045ea6a`
- `tests/faces.sal-laugh-pitch-ease.test.ts`: sha256 `886f8f1a3b35698d7702d8c8f3b387f005778024fb5813d17bb4c050ee631add`
- `tests/scene.sal.laugh-stop-headstep.test.ts`: sha256 `6fcc14c7fd5ca2efdd522c9980bbe9aa386cdd843d9f042593019cdd3dd683b5`
- `tests/men.laughstop-headstep.test.ts`: sha256 `c35409124d8434f07d03af87cb839c804a537452823db3dab8e51e55ce528b43`
- `tests/faces.laugh.test.ts`: sha256 `69484ad013067dd5b2042cbfa7ad241375a3c665fe736a60342a060aeb9fb4d7`

## 1. Smallest Scratch Trial Keeping Cap Way-Out `<= 2.0 deg` per Drawn Step (MEASURED by file)

### Exact math for the minimum ease-out length
- `LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN.Sal` (`src/faces/live.ts:402`) caps Sal's downward head pitch at `-2.0 deg` against `MAX_DOWN_HEAD_PITCH_DEG = +30.0 deg` — a `32.0 deg` cap span.
- Over cubic Hermite `smooth01(u) = u^2 * (3 - 2*u)` with duration `E` ticks, the continuous worst-case 4-tick (1 drawn 15 Hz step) delta occurs across the midpoint `u = 0.5 ± 2/E`: `Δsmooth = 3*(2/E) - 4*(2/E)^3`.
- Solving `32.0 * (3*(2/E) - 4*(2/E)^3) <= 2.0 deg`:
  - At `E = 92` ticks (`23` drawn steps): `32.0 * 0.065177 = 2.0857 deg > 2.0 deg`.
  - At **`E = 96` ticks** (`24` drawn steps = `1.60 s`): `32.0 * 0.062464 = 1.9988 deg <= 2.0 deg` (across all tick phases; `4`-tick step at the tail end `92 -> 96` is `0.165 deg`).
- Splitting **way-in (`16` ticks, unchanged)** from **way-out (`96` ticks)** is essential: changing `LAUGH_PITCH_CAP_EASE_TICKS` itself to `96` would prevent any laugh shorter than `192` ticks (`3.2 s`) from reaching `-2.0 deg`.

### Lines and values it would touch (6 lines across 2 files)
1. `src/faces/live.ts:405`: keep `LAUGH_PITCH_CAP_EASE_TICKS = 16` for way-in; add `export const LAUGH_PITCH_CAP_EASE_OUT_TICKS = 96;`.
2. `src/faces/live.ts:838-843` (`laughEnvelope`): add optional 5th parameter `easeOutTicks = easeTicks`, using `eOut = Math.max(1, easeOutTicks)` on the falling term `smooth01((until - tick) / eOut)` while keeping `smooth01((tick - since) / e)` on the rising term.
3. `src/faces/face.ts:8`: import `LAUGH_PITCH_CAP_EASE_OUT_TICKS` from `./live`.
4. `src/faces/face.ts:65` (uncut laugh end): pass `LAUGH_PITCH_CAP_EASE_OUT_TICKS` as the 5th argument to `laughEnvelope(tick, winSince, winUntil, LAUGH_PITCH_CAP_EASE_TICKS, LAUGH_PITCH_CAP_EASE_OUT_TICKS)`.
5. `src/faces/face.ts:73-77` (cut laugh tail): keep `rampIn` using `eIn = Math.max(1, LAUGH_PITCH_CAP_EASE_TICKS)` (`16`), and change the tail window and `tail` divisor to `eOut = Math.max(1, LAUGH_PITCH_CAP_EASE_OUT_TICKS)` (`96`): `tick < wm.actionSince + eOut` and `tail = smooth01(1 - (tick - wm.actionSince) / eOut)`.

### Which checks of record would change (MEASURED by file)
- `tests/faces.laugh.test.ts:41-60`: exercises `laughEnvelope` with 4 args (`easeTicks`); unaffected by an optional 5th arg defaulting to `easeTicks`, though a new unit check would cover asymmetric `(16, 96)`.
- `tests/faces.sal-laugh-pitch-ease.test.ts:25-137`: asserts `<= 0.30 rad` (`17.19 deg`) per drawn step and peak cap `-2.0 deg` untouched (`burstAtStart` is `3.0 s` = `180` ticks, so `16 + 96 = 112 <= 180` still holds a `68`-tick `-2.0 deg` plateau; any shorter laugh `< 112` ticks loses peak `-2.0 deg`).
- `tests/scene.sal.laugh-stop-headstep.test.ts` & `tests/men.laughstop-headstep.test.ts`: both assert `<= 0.30 rad` per drawn step at Sal's laugh stop; lowering cap release from `11.0 deg` (`0.192 rad`) to `<= 2.0 deg` (`0.035 rad`) makes both pass with wider margin, with no threshold edit required unless pinned to the old `16`-tick tail.

### What the laugh's end would lose by it (MEASURED / STATED)
- **Uncut laugh**: `laughEnvelope` starts dropping the `-2.0 deg` lift **`80` ticks (`1.33 s`) earlier** (at `winUntil - 96` instead of `winUntil - 16`). Any uncut laugh shorter than `112` ticks (`1.87 s`) never reaches full `-2.0 deg` at all; and on longer laughs, Sal's chin-vs-collar clearance drops back toward `+30.0 deg` during the last `1.33 s` of the laugh while `jawOpen` may still be open on late beats (the alternative — starting the `96`-tick ease-out *after* `winUntil` — would hold his head lifted for `1.60 s` past the laugh's end instead, and would require `laughCapAt` to know `winUntil` after `laughActive` turns false).
- **Cut laugh**: Sal's head stays partially lifted for **`1.60 s`** (`96` ticks) after `wm.actionSince` instead of `0.267 s` (`16` ticks), delaying any downward look into the next action (e.g., looking down at his cards or felt right after a cut laugh).

### What one read of it would cost (STATED)
- **Zero browser/GPU draws** (pure headless Node/Vitest read over `night.first` / twelve nights).
- Running the 4 targeted laugh/pitch test files (`tests/faces.laugh.test.ts`, `tests/faces.sal-laugh-pitch-ease.test.ts`, `tests/scene.sal.laugh-stop-headstep.test.ts`, `tests/men.laughstop-headstep.test.ts`) or a twelve-night pitch-step tally: **`~15–45 s` CPU**, `< 10 MB` disk, `< 400 MB` RAM, zero `/dev/shm` use.

## 2. Where Sal's Five Steps at `+88` (`-3.58` to `-3.64 deg`) Come From (MEASURED by file, no run)

- `config/showcase.json:871-872` sets `faces.live.headDelaySeconds = 0.1` (`6` ticks at 60 Hz) and `faces.live.headSeconds = 0.5` (`30` ticks at 60 Hz).
- `src/faces/live.ts:475-501` (`HEAD_TURN_EASE_REF_DEG = 49.5`, `headSecondsForLook`) keeps the full `0.5 s` (`30`-tick) head ease for every look whose 3D gaze turn is `<= 49.5 deg`, only lengthening `headSeconds` linearly for wider turns.
- `src/faces/live.ts:504-513` (`lookShares`) computes `head = ease((since - 6) / 30)` using cubic Hermite `smooth01` (`src/faces/live.ts:611`, `651`, `665`, `673`).
- Across a single 4-tick drawn step near the midpoint of that `30`-tick ease (`u = 0.5 ± 2/30`), `Δease = 3*(2/30) - 4*(2/30)^3 = 0.1988` (~`19.9%` of the entire head pitch turn in one drawn step).
- When Sal's look shifts upward by `~18.0–18.3 deg` of head pitch (`headOf(...).pitch` at `src/faces/live.ts:651`, e.g., lifting from cards/felt back to another seat) on a look starting ~`72` ticks after `+0`, the `6`-tick `headDelaySeconds` plus ~`10` ticks into the `30`-tick `ease()` lands the midpoint step right at **`+88`**, moving `-18.0..-18.3 deg * 0.1988 = -3.58 to -3.64 deg` in one 4-tick drawn step (and the same `0.5 s` ease on slightly larger `<= 49.5 deg` gaze turns produces the `-5.52 deg` steps at `+92/+96/+100` noted in B6890 (6)).
