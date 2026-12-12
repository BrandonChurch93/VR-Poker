# B6915 (2) Pre-Trial Forecast — 96-Tick Laugh Pitch-Cap Way-Out Scratch Trial

- Base commit: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`scratch/faces-b6915-laugh-cap-96`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: **scratch trial only — not offered, not laid, nothing called MET by it. No check of record edited.**

## Planned `src/` Edit (6 lines across 2 files alone)
1. `src/faces/live.ts`: keep `LAUGH_PITCH_CAP_EASE_TICKS = 16` for way-in; add `export const LAUGH_PITCH_CAP_EASE_OUT_TICKS = 96;`; add optional 5th parameter `easeOutTicks = easeTicks` to `laughEnvelope`.
2. `src/faces/face.ts`: import `LAUGH_PITCH_CAP_EASE_OUT_TICKS`; pass it as 5th arg to `laughEnvelope` in `laughCapAt` (uncut laugh end) and use it for the cut-laugh tail window & divisor (`tick < wm.actionSince + eOut`, `tail = smooth01(1 - (tick - wm.actionSince) / eOut)`).

## Planned Runs (One Process at a Time, Each Its Own Start, Bound `<= 70 s`, Root `>= 1,640 MB` / Stop `1,600 MB`)
1. **Twelve-night tally (before & after)** (`pipeline/faces/b6915_twelve_night_tally.ts`, `night.first` & `night.later` across seeds `[2, 3, 5, 7, 9, 1987]`, `12` full nights):
   - Bound: **`65 s`** (`timeout 65`).
   - Forecast: Sal's laugh-cap way-out steps `> 2.0 deg` per 4-tick drawn step drop to **`0`** on the 96-tick way-out (from `> 0` on `0743e0b4`, including the `+16` cut-laugh tail steps), while any laughs `< 112` ticks (`1.87 s`) are counted and lose full `-2.0 deg` peak cap.
2. **`tests/faces.laugh.test.ts`**: bound **`40 s`** (`timeout 40`), expected GREEN (`0` red).
3. **`tests/faces.sal-laugh-pitch-ease.test.ts`**: bound **`65 s`** (`timeout 65`), expected GREEN (`0` red; `burstAtStart` is `180` ticks `>= 112`).
4. **`tests/scene.sal.laugh-stop-headstep.test.ts`**: bound **`65 s`** (`timeout 65`), expected GREEN (`0` red).
5. **`tests/men.laughstop-headstep.test.ts`**: bound **`65 s`** (`timeout 65`), expected GREEN (`0` red).
- Disk & RAM budget: `< 10 MB` on `/`, `0 MB` on `/dev/shm` (zero browser/GPU draws). Current free: `/` `2,429 MB`, `/dev/shm` `1,780 MB`, RAM `4,311 MB`.
