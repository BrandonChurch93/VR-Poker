# B6872 Scored Blind Read Printout (`tz4` on `m533` 1x & `m534` 4x) + B6869 (4)(a)–(b)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Sheets scored: `pipeline/faces/b6812_sheet_1x.png` (`6807ca9f45391b4e2619f52d967b8a4d3752adbbbbb6026db2b07d67423d01b3`, `m533`) and `pipeline/faces/b6812_sheet_4x.png` (`2a76bcbeb33ce17160b4d783018ddcec2eca49f61b97a6633b502e5aa65c593e`, `m534`), lot seed `6812`, key from `/tmp/b6812_sheet_key.md`.
- Nothing placed, offered, or laid; nothing called MET; no draw; no `src` edit.

## 1. B6872 Scored Blind Calls (`tz4`, Identical on Both `1x` and `4x`, MEASURED)

| Row | Subject | Side A (sha256) | Side B (sha256) | `tz4` Call (1x & 4x) | Scored Winner | Exact Judge A vs B (`R / L` px) | `tz4` Own Count (`±2 px` band) |
|---|---|---|---|---|---|---|---|
| **R1** | Donnie rest `rough` | **`guard`** (`2e08f1bdf76e`) | `before` (`a17fb82a7156`) | **A nearer Copy (FAIRLY)** | **`GUARD`** | `23 / 22` vs `18 / 18` | A `17±2 / 15±2`, B `14±2 / 14±2` |
| **R2** | Donnie rest `film` | **`guard`** (`8cfdeef159a3`) | `before` (`798a948a0168`) | **A nearer Copy (SURE)** | **`GUARD`** | `24 / 23` vs `19 / 19` | A `17±2 / 16±2`, B `13±2 / 13±2` |
| **R3** | Donnie `f=1216` `film` | **`guard`** (`78cdc2e77568`) | `before` (`194fc05265ab`) | **A nearer Copy (FAIRLY)** | **`GUARD`** | `26 / 24` vs `17 / 16` | A `26±2 / 23±2`, B `16±2 / 15±2` |
| **R4** | Donnie `f=1216` `rough` | `before` (`eade1cbe2439`) | **`guard`** (`2ba9929f4bee`) | **B nearer Copy (FAIRLY)** | **`GUARD`** | `17 / 16` vs `25 / 24` | A `17±2 / 17±2`, B `25±2 / 25±2` |
| **R5** | Null (`film` rest `guard` twice) | `same` (`8cfdeef159a3`) | `same` (`8cfdeef159a3`) | **NEITHER, SAME (SURE)** | **NULL PASS** | `24 / 23` vs `24 / 23` | A `17±2 / 16±2`, B `17±2 / 16±2` |

Score summary: **4 of 4 real pairs (`100%`) chose `guard` (`1345832c`) nearer the approved copy on both `1x` and `4x`** (including the side-flipped R4), and **1 of 1 null pair (`100%`) called `NEITHER / SAME (SURE)`**.

## 2. Fault Attribution for Every Fault Named by `tz4` (MEASURED from Key & Raw Stills on Hand)

1. **`R1 B` — 2 near-black px at outer end of right eye's white `(341,181)` and `(341,183)`**: **`before` (`0743e0b4`) only** (`donnie_rough_nf0.png`; absent in `guard`, matching `(a)` `minLum 0.0 -> 19.5`).
2. **`R1 A and B` — hard px stair at iris's lower edge & pale upright streak at left eye's outer corner**: **`both`** (`donnie-head.rough.glb` rest).
3. **`R2 B` — hard slanting line across left eye's upper lid (`x165-176 y162-170`), not in `A`**: **`before` (`0743e0b4`) only** (`donnie_film_nf0.png`; absent in `guard`).
4. **`R2 and R5, A and B` — dark dent mark under left eye and dark specks**: **`both`** (`donnie-head.film.glb` rest; matches `(f)`).
5. **`R3 A and B` — hard light ridge across left eye's upper lid (larger in `B` with dark spot at lower end) & ragged lower edge of white**: **`both`** (`donnie-head.film.glb` at `f=1216`; larger ridge + dark spot in **`before` (`0743e0b4`)**).
6. **`R4 A` — near-black stair of 11 px on right eye's white (`x335-340 y176-180`), none in `B`**: **`before` (`0743e0b4`) only** (`donnie_rough_f1216_before.png`; **gone in `guard`**).
7. **`R4 A and B` — upper lid edge over left iris ragged with orange bits & pale upright streaks (more in `B`)**: **`both`** (`donnie-head.rough.glb` at `f=1216`; pale upright streaks more exposed in **`guard`** where the lid lifts `+8 px`).

## 3. Six-Row Step-Size Table Beside the Scored Blind Read (`pipeline/faces/b6836_night_detail.json`, `3f72eed37`, sha256 `5966a63a2134`)

| Form | Max step V / D | `> max(0743e0b4)` V / D | `> 0.3333` V / D | Donnie rest (`R1`, `R2`) | Donnie `f=1216` (`R3`, `R4`) |
|---|---:|---:|---:|---|---|
| Standing (`0743e0b4`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` | `before` (lost R1, R2; R1 B & R2 B faults) | `before` (lost R3, R4; R4 A 11-px black stair) |
| Form 1 (deadband `blink <= p -> 0`) | `0.6667` / `0.6667` | `44` / `142` | `44` / `142` | keeps `guard` (won R1, R2) | keeps `guard` (won R3, R4) |
| Form 2 (restore `p >= 0.2000`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` | keeps `guard` (won R1, R2) | gives back to `before` (lost R3, R4; R4 A fault returns) |
| Revert (`0743e0b4`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` | gives back to `before` (lost R1, R2) | gives back to `before` (lost R3, R4) |
| Ramp (`0@0.1655 -> 0.2174@0.2174`) | `0.3333` / `0.3167` | `0` / `0` | `0` / `0` | keeps `guard` (won R1, R2) | gives back to `before` (lost R3, R4) |
| Row 6: Eased over `0743e0b4` `p` | `0.2536` / `0.2585` | `0` / `0` | `0` / `0` | gives back to `before` (lost R1, R2) | gives back to `before` (lost R3, R4) |

*(Standing guard `1345832c` itself: won 4/4 real blind pairs R1–R4, passed R5 null, removed R1 B / R2 B / R4 A faults; on `b6836_night_detail.json` its max blink-shoulder step is `0.3867` V / `0.3341` D, uncovering the man's own `0 -> 0.3333` and `0.2000 -> 0` blink ramp.)*

## 4. B6869 (4)(a) & (4)(b) — By File, No Run (STATED)

- **(4)(a) Read that holds the ticks outside the blink windows so Form 2 and the Ramp can be read where they step**:
  - **File / make**: one pure-TS unit script (copy of `pipeline/faces/b6824_night_tally.ts`, e.g., `pipeline/faces/b6872_whole_night_steps.ts`) replaying all `67,059` ticks of `night.first` seed `2` (`startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true })`) and evaluating all six forms on every consecutive tick pair `(t-1 -> t)` (`134,116` eye-steps per man) for Vince and Donnie, reporting `(i)` max single-tick step, `(ii)` count `> max(0743e0b4)`, `(iii)` count `> 0.3333`, and `(iv)` Form 2 `0 <-> 0.20` cliff crossings + Ramp max step inside `[0.1655, 0.2174]`.
  - **How long**: `~35–45 s` CPU in one Node/`tsx` process; `0 MB` browser/tmpfs growth; no draw.
  - **Bound**: `timeout 120`, one process, `/` and `/dev/shm` verified `>= 1,640 MB` before start (currently `/` `2,447 MB`, `/dev/shm` `1,794 MB`).
- **(4)(b) What the sixth form (`p + (1 - p) * blink`) gives back at rest in px**:
  - At `blink = 0`, `p + (1 - p) * 0 = p` (`0743e0b4`), so it gives back the entire rest lift: **Donnie rest `-5 / -4 px`** (`film` `24/23 -> 19/19`, `rough` `23/22 -> 18/18`, returning rough rest below copy bound `19..26 / 19..28` and restoring `R1 B`'s `minLum = 0.0` black edge and `R2 B`'s slanting lid line); **Vince rest `-0 / -1 px`** (`film L 21 -> 20`, `rough 0/0`); **Sal rest `0 px`**; and at **Donnie `f = 1216`** (`blink = 0`, `p = 0.35`) it gives back **`-9 / -8 px`** (`film`) and **`-8 / -8 px`** (`rough`), restoring `R4 A`'s 11-px black stair.
