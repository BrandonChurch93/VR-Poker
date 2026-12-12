# B6852 Printout: (3) Six-Row Step-Size Table Over `b6836_night_detail.json` & (4) `src/faces/face.ts` Blink-Over-Pitch Check

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Forecast pushed first at `ec1e09d33aba8ba1363173c0d1376c6c924ab95b` (`pipeline/faces/b6852_forecast.md`).
- Input file: `pipeline/faces/b6836_night_detail.json`, tree commit `3f72eed378805a97f195557b082241597aeac5ff`, sha256 `5966a63a2134ca8b1c9eb5a5ce8e5f12cf07557aed06b557b32c41f4a408210d` (`24` Vince windows = `96` eye-steps, `71` Donnie windows = `284` eye-steps).
- No draw, no `src` edit, nothing offered, nothing called MET; `/tmp/b6812_sheet_key.md` remains closed.

## 1. B6852 (3) & (4) — Six-Row Step-Size Table (MEASURED from `b6836_night_detail.json`)

Tree commit: `3f72eed378805a97f195557b082241597aeac5ff`, file sha256: `5966a63a2134ca8b1c9eb5a5ce8e5f12cf07557aed06b557b32c41f4a408210d`.
Baseline `max(0743e0b4)`: Vince **`0.3333`** (`0.333333`), Donnie **`0.3167`** (`0.316667`).

| Form | (i) Max step Vince / Donnie | (ii) Steps `> max(0743e0b4)` Vince / Donnie | (iii) Steps `> 0.3333` Vince / Donnie |
|---|---:|---:|---:|
| Standing (`0743e0b4`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` |
| Form 1 (deadband `blink <= p -> 0`) | **`0.6667` / `0.6667`** | **`44` / `142`** | **`44` / `142`** |
| Form 2 (restore `p >= 0.2000`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` |
| Revert (`0743e0b4`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` |
| Ramp (`0` at `0.1655` -> `0.2174` at `0.2174`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` |
| Row 6: Blink eased over `0743e0b4` `pitchLid` (`p + (1 - p) * blink`) | **`0.2536` / `0.2585`** | **`0` / `0`** | **`0` / `0`** |

Notes:
- **Forecast miss (reported first)**: Form 1 produced **`44` Vince / `142` Donnie** steps above `max(0743e0b4)` and `0.3333` (higher than our `10–25` / `50–120` forecast because both eyes step on every entry `0 -> 0.6667` and exit `0.4000 -> 0`). All other five rows hit our forecast.
- **Scope note**: `b6836_night_detail.json` holds only the `24 + 71` blink-shoulder windows (all with `0743e0b4` floor in `0.2174..0.3500`), so Form 2's `0 -> 0.20` cliff and the Ramp's `4.19x` slope occur on non-blink ticks outside this JSON.

## 2. B6852 (4) — On Paper by File (`src/faces/face.ts` & `src/faces/lids.ts`, STATED)

- **Larger of the two weights (`max(netPitch, blinkEff)`)**: `src/faces/lids.ts:81` (`Math.max(fileBlink, Math.max(netPitch, sideBal, blinkEff) * shut)`) **already implements** this on `0743e0b4`.
- **Blink eased over the pitch's lid (`pitchLid + (1 - pitchLid) * blink`)**: `src/faces/face.ts:272-278` **allows** this directly via the `blink` argument passed to `applyLidRule` (no `lids.ts` change needed; no `src` line changed here), producing Row 6 above (`max 0.2536 / 0.2585`, `0` steps doubled, `0` cliffs, `0` steps `> 0.3333`). Trade-off: it requires `pitchLid > 0` to damp steps (keeping `pitchLid` at rest gives back Donnie's `+5/+4 px` rest lift), whereas at `pitchLid = 0` (the guard) it reduces to `blink` itself.
