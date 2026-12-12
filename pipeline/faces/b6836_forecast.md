# B6836 Pre-Run Forecast: Blink Shoulders, Two Longest Runs, and Donnie `> 0.2` Split (`night.first`, seed `2`)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Method: pure unit replay of `night.first` seed `2` (`67,059` ticks) via `pipeline/faces/b6836_night_detail.ts`. No draw, no page run.

## Pre-Run Forecast (STATED by file: `src/faces/face.ts:265-285`, `src/faces/lids.ts`, `src/faces/live.ts`)

1. **Blink shoulders (`24` Vince ticks, `71` Donnie ticks)**:
   - Without the guard (`0743e0b4`), `eyeBlink = max(blink, pitchLid)` holds flat at `pitchLid` while `0 < blink < pitchLid`, then jumps when `blink` crosses above `pitchLid`.
   - With the guard (`1345832c`), `eyeBlink` follows `blink` cleanly from `0` up to peak and back to `0`.
   - **Greatest tick-to-tick step** across those windows (`t-1 -> t` and `t -> t+1`): slightly larger or comparable with the guard (`~0.25–0.50` per tick) vs without (`~0.20–0.45` per tick).
   - **Does the guard ever make a lid step where there is none without it?** **YES** — on the low shoulder entry/exit ticks (`0 -> blink < pitchLid` and `blink < pitchLid -> 0`), where `before` sits flat at `pitchLid` (`step = 0`) while `guard` steps cleanly off/to `0`.
2. **Two longest runs (Vince `278` ticks from `23,406`; Donnie `273` ticks from `54,308`)**:
   - Both span one ~4.5 s inter-blink interval during steady downward-gaze play (listening/idle/cards/table look), with sustained positive `head.pitch` (`~2–20 deg`) and `maxDelta` in `0.05–0.35`.
3. **Donnie's `11,237` ticks over `0.2`**:
   - Majority (`> 70%`) during downward card/table/chip looks (deal, bet/check/call/fold/wait/listening phases) where steady `look.head.pitch` drives `pitchLid > 0.2` (up to `0.35`).
