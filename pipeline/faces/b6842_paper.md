# B6842 Paper (By Sum, No Draw): Least Change Leaving Zero Lid Steps Where `0743e0b4` Has None (18 Vince, 116 Donnie)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Forecast pushed first at `f52d4c07b2949dcc95e4c5029cd3a8de6a3486e9` (`pipeline/faces/b6842_forecast.md`).
- Measured input: `pipeline/faces/b6836_night_detail.json` (tree commit `3f72eed378805a97f195557b082241597aeac5ff`).
- Nothing is offered; nothing is called MET.

## 1. Exact Distribution of the 18 Vince and 116 Donnie Zero-Before Eye-Steps (MEASURED from `b6836_night_detail.json`)

Every single one of the `18 + 116 = 134` eye-steps where `|guard(t1) - guard(t0)| > 0` while `|before(t1) - before(t0)| = 0` occurs strictly on a blink's entry (`0 -> 0.3333`) or exit (`0.2000 -> 0`) while `0743e0b4`'s steady `pitchLid` sits flat above `0.2000`:
- **Vince (`18` eye-steps)**: `6` at `blink = 0.3333` (`0 -> 0.3333`), `12` at `blink = 0.2000` (`0.2000 / 0.2384 -> 0`); `0743e0b4` flat floor range **`0.2490..0.3500`**.
- **Donnie (`116` eye-steps)**: `26` at `blink = 0.3333` (`0 -> 0.3333`), `90` at `blink = 0.2000` (`0.2000 / 0.1728 -> 0`); `0743e0b4` flat floor range **`0.2174..0.3500`**.
- Zero of the `134` steps occur at or near Donnie's rest `pitchLid` (`0.1655`). Forecast (`f52d4c07b`) hit 100%.

## 2. Least Change of the Guard Leaving 0 of the 18 and 116 Steps — Two 1-Line Forms & Effect on Donnie's Rest Eyes (STATED by Algebra)

1. **Form 1 — Deadband `blink` below the removed steady `pitchLid`** (`1` line in `src/faces/face.ts`: `effBlink = blink <= removedPitchLid ? 0 : blink`):
   - **Zero-before steps**: **`0` Vince, `0` Donnie** (every `0 -> 0.3333` and `0.2000 -> 0` under `removedPitchLid >= 0.2174` becomes `0 -> 0`).
   - **Effect on Donnie's rest eyes (`nf0`, `blink = 0`)**: **0 px change** — keeps the full **`+5 / +4 px`** rest lift (`film 19 -> 24 / 23`, `rough 18 -> 23 / 22`, clearing `minLum = 0.0`) and keeps `f = 1216` (`+9 / +8` film, `+8 / +8` rough).
   - **Cost**: doubles the adjacent blink tick's jump (`0 -> 0.6667` instead of `0.3333 -> 0.6667` on entry; `0.4000 -> 0` instead of `0.2000 -> 0` on exit).
2. **Form 2 — Restore steady `pitchLid` only at or above `0.2000`** (`1` line in `src/faces/face.ts`: keep `dynamicPitch` when `0743e0b4` `pitchLid < 0.2000`, restore steady `pitchLid` when `>= 0.2000`):
   - **Zero-before steps**: **`0` Vince, `0` Donnie** (since `100%` of the `134` steps have `0743e0b4` floor in `0.2174..0.3500 >= 0.2000`).
   - **Effect on Donnie's rest eyes (`nf0`, `pitchLid = 0.1655 < 0.2000`)**: **0 px change** — keeps the full **`+5 / +4 px`** rest lift (`film 19 -> 24 / 23`, `rough 18 -> 23 / 22`).
   - **Cost**: gives back `f = 1216` (`pitchLid = 0.35 >= 0.20`, returning Donnie `f = 1216` to `17 / 16` `LESS OPEN`) and all `2,813` (Vince) + `11,237` (Donnie) `> 0.2` ticks, and creates a `0 -> 0.20` cliff on smooth gaze transitions crossing `0.2000` (any continuous ramp holding `0` at `0.1655` and `0.2174` at `0.2174` requires slope `>= 0.2174 / (0.2174 - 0.1655) = 4.19x`).
3. **Revert (unconditional `pitchLid`)**: eliminates all `134` steps, and gives back Donnie's `+5 / +4 px` rest lift (returning rough rest to `18 px`, `LESS OPEN`, and restoring `minLum = 0.0`).
