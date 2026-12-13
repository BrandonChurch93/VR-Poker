# B7352 (3) Pre-Start Forecast — Four Node Files on `aca08c8a3` (`eyeSquint 0.15 hold / 0.10 pulse`)

- Base: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`; code diff identical to `aca08c8a37a743756c8dcbf55328b824f1ff63c3` (`src/faces/live.ts` only: `LAUGH_MIX_BY_MAN.Sal` `eyeSquintLeft/Right` `0.0 -> 0.15` in `hold`, `0.0 -> 0.10` in `pulse`, peak sum `0.25`).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Scope guard: these four Node files do **not** read `arch share` or `sag/w` (those are only in browser file `tests/faces.sal-laugh-eye-arch.test.ts`, which is not granted).

## Row-by-Row Forecast (`STATED`)

1. `tests/faces.sal-laugh-iris.test.ts` (1 row, `it.fails`, bar `[5.0, 7.0] px`):
   - `F1.03` sound laugh (`film` & `rough`, `L` & `R`): moves **downward** from `~9–10 px` (at `eyeSquint 0.0`) toward `~6.5–8.5 px` (narrower opening on both eyes and both tiers; may enter or approach `[5.0, 7.0] px`).
   - `D2.10` performance laugh (`film` & `rough`, `L` & `R`): **unchanged** (`< 5.0 px`, uses `LAUGH_BEAT_SQUINT_BY_MAN.Sal` `0.425/0.350`, not `LAUGH_MIX_BY_MAN.Sal`).
   - Row outcome: stays `expected fail` (`it.fails`) because `D2.10` remains `< 5.0 px`.

2. `tests/faces.laugh-shapes.test.ts`:
   - `Sal hits B1230 (1) / B1231 (6) F1 lower-lid squeeze (ratio 0.536..0.736, lower >= 0.21, upper <= 0.15) and open mouth`: lower-lid squeeze moves **upward** (`+0.05..+0.12`), open ratio moves **downward** (`-0.05..-0.12`) on both `film` and `rough`; may stay inside `[0.536, 0.736]` or dip slightly below `0.536`.
   - Vince and Donnie rows: **unchanged**.

3. `tests/faces.laugh-squeeze.test.ts`:
   - Sal eye squeeze rises (`eyeSquint` `0 -> 0.25` peak) on both tiers; mouth/jaw rows **unchanged**. Expect `pass` if eye squeeze stays under the file's ceiling, or fail if a Sal eye-squeeze ceiling is tripped.

4. `tests/faces.laugh.test.ts`:
   - `pulses mouth opening and eye squeeze with the body clip when a sound row plays (Sal, Vince, Donnie)` (`lines 112-113`): **EXPECTED TO FAIL** because lines `112-113` explicitly assert `expect(p2.shapes.eyeSquintLeft ?? 0).toBe(0)` and `expect(p2.shapes.eyeSquintRight ?? 0).toBe(0)` on Sal's laugh peak (will read `~0.25` vs `0`).
   - All other rows: **unchanged / pass**.

## Time Bound
- Expected: `~15–20 s`, bound: `45 s`.
