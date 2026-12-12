# B6890 Pre-Draw Forecast: Donnie Largest-Step Moment (`night.first`, seed `2`, `tick = 46,284`) & Second Blind Sheet

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Form tried (scratch trial only — NOT offered, NOT laid, nothing called MET): **Donnie-alone guard** (`LOOK_PITCH_LID_BY_MAN = { Sal: true, Vince: true, Donnie: false }`).
- **Donnie's largest step (`night.first`, seed `2`, `tick = 46,284`, action `idle`, MEASURED from unit replay)**:
  - **Standing (`0743e0b4`)**: **`0.8020`** (`eyeBlink` drops `1.0000 -> 0.1980` from `t = 46,283` to `t = 46,284`).
  - **Donnie-alone guard**: **`1.0000`** (`eyeBlink` drops `1.0000 -> 0.0000` from `t = 46,283` to `t = 46,284`).
- **Stills reused vs newly drawn**:
  - Reused (byte-identical on hand): Donnie rest (`film`, `rough`), Donnie `f = 1216` (`film`, `rough`), Vince rest (`film`, `rough` from `0743e0b4` since Vince is unchanged under Donnie-alone), Sal rest (`film`, `rough` from `0743e0b4` since Sal is unchanged under Donnie-alone), and 1 same-picture null.
  - Newly drawn: **Donnie at `night.first` seed `2`, `tick = 46,284`** (`rough` pair once, `film` pair once; using `/dev/shm/dist_b6425_tip` [`0743e0b4`] vs `/dev/shm/dist_b6749_guard` [which has `LOOK_PITCH_LID_BY_MAN.Donnie = false`, identical for Donnie to Donnie-alone]).
- **Draw forecast (one process at a time, flag `--disable-dev-shm-usage` left off, `timeout 240`, no start under `1,640 MB`, stop at `1,600 MB`)**:
  - `rough` pair (`before` + `guard`): **`45–70 s`** (extra `~5 s` to step `night.first` seed `2` to tick `46,284` in JS).
  - `film` pair (`before` + `guard`): **`145–195 s`**.
  - **Disk cost**: `< 2 MB` net on `/` (4 PNGs + meta JSON + sheet PNGs); `~0–15 MB` transient on `/dev/shm` during Chrome, `0 MB` net on `/dev/shm` after exit.
  - **Opening forecast at `tick = 46,284`** (`before eyeBlink = 0.1980` vs `guard eyeBlink = 0.0000`): lift of **`+4..+7 px`** on both tiers (similar to Donnie rest's `0.1655 -> 0.0000` `+5/+4 px` lift).
