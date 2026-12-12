# B6908 Pre-Paper Forecast — Laugh Pitch-Cap Way-Out Scratch Trial & Sal `+88` Look Steps (No Run, No Draw, No `src` Line)

- Tree commit: `08af835b7107975c264c9c72785f9fda30512a96` (`scratch/faces-b6720-pitchlid-trial-a`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Scope: paper-only analysis (`pipeline/faces/b6908_paper.md`); zero code edits, zero test runs, zero draws.

## Forecast (STATED)
1. **Smallest scratch trial keeping cap way-out `<= 2.0 deg` per 4-tick drawn step**:
   - Expected minimum ease-out duration over the `32.0 deg` span (`-2.0 deg` to `+30.0 deg`) using cubic Hermite `smooth01`: **`96` ticks** (`24` drawn 15 Hz steps = `1.60 s`), with the `16`-tick way-in left untouched so short laughs still reach `-2.0 deg`.
   - Expected lines touched: `src/faces/live.ts` (new `LAUGH_PITCH_CAP_EASE_OUT_TICKS = 96`, optional `easeOutTicks` on `laughEnvelope`) and `src/faces/face.ts` (`laughCapAt` uncut + cut-tail ease-out).
   - Expected checks of record affected: `tests/faces.sal-laugh-pitch-ease.test.ts`, `tests/faces.laugh.test.ts`, `tests/scene.sal.laugh-stop-headstep.test.ts`, `tests/men.laughstop-headstep.test.ts`.
   - Expected cost of one read (if ever run): 1 vitest/tsx read (`~15–45 s` CPU, `< 10 MB` disk, zero browser draw).
2. **Source of Sal's five `+88` steps (`-3.58` to `-3.64 deg`)**:
   - Expected source by file: `src/faces/live.ts` (`lookShares`, `headSecondsForLook`, `HEAD_TURN_EASE_REF_DEG = 49.5`, `headOf`) and `config/showcase.json` (`faces.live.headDelaySeconds = 0.1`, `faces.live.headSeconds = 0.5`).
3. **Key & guard**: `/tmp/b6890_sheet_key.md` stays closed; zero `src` or test lines edited.
