# B6842 Pre-Check Forecast: Least Change of the Guard Leaving Zero Lid Steps Where `0743e0b4` Has None (18 Vince, 116 Donnie)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Method: pure algebra + inspection of already-pushed `pipeline/faces/b6836_night_detail.json` (`3f72eed37`). No draw, no page run.

## Pre-Check Forecast (STATED by file: `src/faces/face.ts:265-285`, `src/faces/lids.ts`, `b6836_night_detail.json`)

1. **Why the 18 (Vince) and 116 (Donnie) steps happen**:
   - On `0743e0b4`, `eyeBlink = max(blink, pitchLid)` stays flat (`step = 0`) across a blink's entry (`0 -> b_1`, `b_1 ~ 0.3333`) or exit (`b_last -> 0`, `b_last ~ 0.2000`) whenever `pitchLid >= b`.
   - Under the guard (`pitchLid = 0`), the normal blink ramp (`0 -> 0.3333` and `0.2000 -> 0`) is uncovered, so those `18` and `116` steps are the blink's own first/last tick stepping off/to `0`.
2. **Forecast of the two least-change candidates that leave 0 steps where `0743e0b4` has 0**:
   - **Candidate A (deadband `blink` below the removed `pitchLid`, i.e., `blink <= removedPitchLid ? 0 : blink`)**:
     - Leaves `0` steps where `0743e0b4` has `0` (all `18` and `116` vanish).
     - Effect on Donnie's rest eyes (`blink = 0`): **unchanged** (`+5/+4 px` lift kept; rough `18 -> 23 / 22 px` kept).
     - Cost: doubles the next tick's blink jump (`0 -> 0.6667` instead of `0.3333 -> 0.6667`, `+0.6667` per tick).
   - **Candidate B (restore `pitchLid` above the smallest blink shoulder `b_min ~ 0.2000`, i.e., keep `pitchLid` whenever `pitchLid >= b_min`)**:
     - Eliminates all `18` and `116` steps **if** every one of those `18 + 116` steps has `b >= 0.2000` (forecast: `100%` of them have `b in {0.2000, 0.3333}`).
     - Effect on Donnie's rest eyes (`nf0`, where `pitchLid = 0.1655 < 0.2000`): **unchanged** (`+5/+4 px` lift kept; rough `18 -> 23 / 22 px` kept), **if** the threshold is `0.2000`; **cost**: gives back `f = 1216` (`pitchLid = 0.35`, all `11,237` Donnie `> 0.2` ticks) and introduces a `0 -> 0.20` discontinuity at `pitchLid = 0.20`.
   - **Candidate C (restore `pitchLid` unconditionally for Vince/Donnie = revert the guard)**:
     - Eliminates all `18` and `116` steps, and **gives back** Donnie's `+5/+4 px` rest lift (returning rough rest to `18 px`, `LESS OPEN`).
