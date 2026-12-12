# B6880 Printout: Whole-Night (`67,059`-Tick) Step-Size Tally (All 9 Rows), Second-Sheet Choice, and 4 Both-Kinds Carry Lines

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Forecast pushed first at `f0042c58448da93c748b898e058ccb36f8fa378a` (`pipeline/faces/b6880_forecast.md`).
- Script: `pipeline/faces/b6880_whole_night_steps.ts`; raw JSON: `pipeline/faces/b6880_whole_night_steps.json` (`night.first`, seed `2`, `67,059` ticks, `134,116` eye-steps per man; `timeout 120`, 1 process, no draw, no `src` edit).
- Nothing offered, placed, or laid; nothing called MET; no sheet built.

## 1. Whole-Night (`67,059` Ticks, `134,116` Eye-Steps/Man) Table — All Forms Side by Side (MEASURED)

Standing `0743e0b4` whole-night largest step: Vince **`0.9611`**, Donnie **`0.8020`** (`> 0.3333`: V `501`, D `175`; `> window cap 0.3333 / 0.3167`: V `501`, D `2,871`).

| Form | Max step V / D | `> max_whole(0743e0b4)` V / D | `> 0.3333` V / D | `> win cap (0.3333/0.3167)` V / D | Keeps of R1–R4 | Notes |
|---|---:|---:|---:|---:|---|---|
| Standing (`0743e0b4`) | `0.9611` / `0.8020` | `0` / `0` | `501` / `175` | `501` / `2,871` | `0/4` | Baseline |
| Guard (`1345832c`) | `1.0000` / `1.0000` | `2` / `2` | `649` / `176` | `649` / `3,620` | **`4/4`** (R1–R4) | `+148` V, `+1` D over `0.3333` |
| Form 1 (deadband, closed) | `1.0000` / `1.0000` | `2` / `2` | `787` / `579` | `787` / `3,729` | `4/4` (R1–R4) | Closed per B6880 (2) |
| Form 2 (thresh `0.2000`) | `1.0000` / `1.0000` | `2` / `2` | `606` / `215` | `606` / `3,266` | `2/4` (R1–R2) | **`1,568` V / `1,644` D** `0<->0.20` cliff crossings (max `1.0`) |
| Revert (`0743e0b4`) | `0.9611` / `0.8020` | `0` / `0` | `501` / `175` | `501` / `2,871` | `0/4` | Identical to Standing |
| Ramp (`0.1655..0.2174`) | `1.0000` / `0.8637` | `2` / `2` | **`915` / `655`** | `915` / `3,181` | `2/4` (R1–R2) | Ramp-band max step **`0.6333` V / `0.8637` D** |
| Eased (`p + (1-p)*g`) | `0.9611` / `0.8020` | `0` / `0` | `854` / `477` | `854` / `1,632` | `0/4` | Gives back all R1–R4 |
| **Row +1: Donnie-alone guard** | **`0.9611` / `1.0000`** | **`0` / `2`** | **`501` / `176`** | **`501` / `3,620`** | **`4/4`** (R1–R4) | Sal & Vince byte-identical to `0743e0b4`; Donnie `+1` step `> 0.3333` |
| **Row +2: Guard capped + carry** | **`0.3333` / `0.3167`** | **`0` / `0`** | **`0` / `0`** | **`0` / `0`** | **`4/4`** (R1–R4) | Needs cross-tick state in stateless `faceAt`; `1,179` V / `3,628` D carry ticks (max residual `0.6667` / `0.6833`) |

Forecast (`f0042c584`) misses (reported first):
- `0743e0b4`'s whole-night max was `0.9611` V / `0.8020` D (above our `0.3867–0.45` / `0.3333–0.40` forecast, from 1-tick performance blinks jumping to `1.0`), and Donnie's `> 0.3333` count was `175` (above `0–50`).
- `Ramp` produced `915` V / `655` D steps `> 0.3333` (worse than Guard's `649` / `176`) with `rampBandMaxStep = 0.6333` V / `0.8637` D (above `0.05–0.22`).

## 2. Which Row to Take to a Second Blind Sheet & Why

**Choice: Row +1 — Guard for Donnie alone (`LOOK_PITCH_LID_BY_MAN = { Sal: true, Vince: true, Donnie: false }`).**
- Leaves Sal and Vince 100% byte-identical to `0743e0b4` (`0` extra steps, eliminating Vince's `+148` steps `> 0.3333` where Vince only moved `0–1 px` at rest and read `SAME` at 4x).
- Keeps all 4/4 Donnie blind-sheet wins (R1–R4) and removes all 3 `before`-only faults (`R1 B`, `R2 B`, `R4 A`) while adding only **`+1` eye-step `> 0.3333`** (`176` vs `175`) across the entire `67,059`-tick night (and only `2` eyes on `1` single tick over `0.8020`).
- Pure stateless 1-line config change (unlike Row +2 `guard_capped_carry`, which requires cross-tick state inside stateless `faceAt` and alters `1,179` Vince + `3,628` Donnie blink ticks).

## 3. Four Faults Seen in Both Kinds — Carry Lines (File, Tier, Face, Eye, Place in px, What Is Seen)

1. `public/assets/men/donnie-head.rough.glb`, `rough`, Donnie rest (`donnie_rough_nf0[_guard].png`, `R1 A & B`), viewer-left eye, lower iris edge ~`x152..170 y188..195` & outer corner ~`x130..145 y175..195` (in 476x357 still), hard pixel stair at the iris's lower edge and a pale upright streak at the left eye's outer corner.
2. `public/assets/men/donnie-head.film.glb`, `film`, Donnie rest (`donnie_film_nf0[_guard].png`, `R2 & R5 A & B`), viewer-left eye, lower lid ~`x145..185 y192..206` (`minLum ~101..109` in 476x357 still), a dark dent mark under the left eye and dark specks.
3. `public/assets/men/donnie-head.film.glb`, `film`, Donnie `f=1216` (`donnie_film_f1216_{before,guard}.png`, `R3 A & B`), viewer-left eye, upper lid & lower sclera edge ~`x135..175 y155..190` (in 476x357 still), a hard light ridge across the left eye's upper lid (larger in `before` with a dark spot at its lower end) and a ragged lower edge of the white.
4. `public/assets/men/donnie-head.rough.glb`, `rough`, Donnie `f=1216` (`donnie_rough_f1216_{before,guard}.png`, `R4 A & B`), viewer-left eye, upper lid edge over iris & upper sclera ~`x135..175 y160..190` (in 476x357 still), upper lid edge over the left iris ragged with orange bits and pale upright streaks (more streaks visible in `guard` where the lid lifts `+8 px`).
