# B6824 (2) Pre-Run Forecast: Whole-Night `eyeBlink` Diff Under the Guard (`0743e0b4` vs `1345832c`)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Method: pure unit replay of one whole played night (`startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true })` to `world.game.over`), calling `faceAt` with `LOOK_PITCH_LID_BY_MAN` (`0743e0b4` all-`true` vs `1345832c` `{ Sal: true, Vince: false, Donnie: false }`) at every tick. No picture drawn, no browser, no page run.

## Pre-Run Forecast (STATED by file: `src/faces/face.ts:265-285`, `src/faces/lids.ts`)

1. **Sal**:
   - Ticks changed: **`0`** (`LOOK_PITCH_LID_BY_MAN.Sal` stays `true`).
   - Bands (`< 0.05`, `0.05..0.2`, `> 0.2`): **`0` / `0` / `0`**.
   - Longest run: **`0` ticks**.
   - Touches a tick inside a blink's own fall or rise: **`NO` (`0` ticks)**.
2. **Vince and Donnie (each)**:
   - Ticks changed: **`10,000–28,000` ticks** (~30%–70% of the ~35,000–40,000-tick night, wherever steady downward `look.head.pitch > 0` produces `pitchLid` above the active blink/lid floor).
   - Bands (`|ΔeyeBlink|` in `< 0.05`, `0.05..0.2`, `> 0.2`):
     - `< 0.05`: **`1,000–6,000` ticks** (gaze transitions & shallow downward head pitches).
     - `0.05..0.2`: **`5,000–18,000` ticks** (steady rest/table downward head pitch such as Donnie's `0.1655`).
     - `> 0.2`: **`2,000–12,000` ticks** (deep downward head pitches toward cards/chips/felt up to `PITCH_LID_MAX = 0.35`).
   - Longest continuous run: **`150–450` consecutive ticks** (bounded by inter-blink intervals because full blink peaks reach `1.0 > 0.35`, zeroing the difference).
   - Touches a tick inside a blink's own fall or rise: **`YES`** — on the lower shoulders of a blink's fall/rise where `0 < blink < pitchLid`, the standing build holds `eyeBlink` at `pitchLid` whereas the guard lets `eyeBlink` follow `blink` cleanly down to `0` (`500–4,000` ticks each).
