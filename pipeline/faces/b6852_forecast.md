# B6852 Pre-Sum Forecast: Step-Size Table Over `pipeline/faces/b6836_night_detail.json` (`3f72eed37`)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Input: `pipeline/faces/b6836_night_detail.json` (`3f72eed37`, `24` Vince windows = `96` eye-steps, `71` Donnie windows = `284` eye-steps). No draw, no `src` edit.

## Pre-Sum Forecast (STATED by file)

| Form | (i) Max step Vince / Donnie | (ii) Steps `> max(0743e0b4)` Vince / Donnie | (iii) Steps `> 0.3333` Vince / Donnie |
|---|---|---|---|
| Standing (`0743e0b4`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` |
| Form 1 (deadband `blink <= removedPitchLid -> 0`) | `~0.6667` / `~0.6667` | `10–25` / `50–120` | `10–25` / `50–120` |
| Form 2 (restore `pitchLid >= 0.2000`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` |
| Revert (`= 0743e0b4`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` |
| Ramp (`0` at `0.1655` -> `0.2174` at `0.2174`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` |
| Row 6: Blink eased over `0743e0b4` `pitchLid` (`p + (1-p)*b`) | `0.22–0.30` / `0.22–0.28` | `0` / `0` | `0` / `0` |
