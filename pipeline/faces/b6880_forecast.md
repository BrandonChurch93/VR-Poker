# B6880 Pre-Run Forecast: Whole-Night (`67,059` Ticks) Step-Size Tally Across All Forms (`night.first`, seed `2`)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Scope: all `67,059` ticks of `night.first` seed `2` (`134,116` eye-steps per man for Vince and Donnie), one pure-TS process under `timeout 120`, no draw, no `src` line changed.

## Pre-Run Forecast (STATED by file: `src/faces/face.ts`, `src/faces/lids.ts`)

1. **Key whole-night insight**: On `0743e0b4` across ALL `67,059` ticks, straight-ahead blinks (`pitchLid = 0`) already occur, so `0743e0b4`'s own whole-night largest step is **`>= 0.3867` for Vince** (`1/3 + halfBlinkRight * 4 * 1/3 * 2/3 = 0.3867`) and **`>= 0.3333` for Donnie** (`1/3` — or slightly higher on laugh/squeeze transitions), larger than the `0.3333 / 0.3167` window-only maxima from `b6836_night_detail.json`.
2. **Row-by-row forecast (whole night, `134,116` eye-steps per man)**:
   - **Standing (`0743e0b4`)** & **Revert (`0743e0b4`)**: max step V **`0.3867–0.45`**, D **`0.3333–0.40`**; `> max_whole(0743e0b4)`: `0 / 0`; `> 0.3333`: hundreds of normal Vince right-eye blink steps (`~100–600` V, `0–50` D). Keeps `0/4` of R1–R4.
   - **Guard (`1345832c`)**: max step V **`0.3867–0.45`**, D **`0.3333–0.40`** (essentially identical to `0743e0b4`'s whole-night max!); `> max_whole(0743e0b4)`: **`0–5` / `0–5`**; `> 0.3333`: `~100–600` V, `0–50` D. Keeps **R1–R4 (4/4)**.
   - **Form 1 (deadband `blink <= removedPitchLid -> 0`, closed)**: max step V **`0.6667`**, D **`0.6667`**; `> max_whole(0743e0b4)`: **`~20–60` V / `~100–200` D**; `> 0.3333`: `~150–700` V / `~100–250` D. Keeps R1–R4.
   - **Form 2 (restore `pitchLid >= 0.2000`)**: max step V **`0.3867–0.45`**, D **`0.3333–0.40`**; `> max_whole(0743e0b4)`: **`0–5` / `0–5`**; **plus `100–2,000` `0 <-> 0.20` cliff crossings** on smooth downward/upward gaze transitions. Keeps R1–R2 only.
   - **Ramp (`0@0.1655 -> 0.2174@0.2174`)**: max step V **`0.3867–0.45`**, D **`0.3333–0.40`**; `> max_whole(0743e0b4)`: **`0–5` / `0–5`**; amplified `4.19x` lid steps inside `[0.1655, 0.2174]` (max ramp step `~0.05–0.22`). Keeps R1–R2 only.
   - **Eased over `0743e0b4` `pitchLid` (`p + (1-p)*g`)**: max step V **`0.3867–0.45`**, D **`0.3333–0.40`** (still hits full blink step when `p = 0`); `> max_whole(0743e0b4)`: **`0` / `0`**. Keeps `0/4` of R1–R4.
   - **First row more — Guard for Donnie alone (`{ Sal: true, Vince: true, Donnie: false }`)**: Vince matches `0743e0b4` identically (`0` diff on all `134,116` steps!); Donnie matches Guard (`max ~0.3333–0.40`, `0–5` over `max_whole(0743e0b4)`). Keeps **R1–R4 (4/4)** for Donnie while leaving Vince and Sal byte-identical to `0743e0b4`.
   - **Second row more — Guard with per-tick step capped to `0.3333` (Vince) / `0.3167` (Donnie), remainder carried to next step**: max step strictly **`0.3333` V / `0.3167` D**; `> max_whole(0743e0b4)`: **`0` / `0`**; `> 0.3333`: **`0` / `0`**; keeps **R1–R4 (4/4)** (since R1–R4 are steady non-blink frames where slew carry is `0`; only slows full blink peaks by ~1 tick!).
