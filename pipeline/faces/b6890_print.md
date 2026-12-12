# B6890 Printout — Donnie-Alone Scratch Trial (`t = 46,284` Draw & Second Blind Sheets)

- Branch: `scratch/faces-b6720-pitchlid-trial-a` (pre-draw forecast commit: `bff6e064d3138867992a7e4f59bd8d41bb06293e`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: **scratch trial only — not offered, not laid, nothing called MET by it.**
- `references/approved/` untouched (`git -C /home/user/workspace/repo status --short references/approved` empty; approved copies copied via `cp` alone into `/tmp/b6890_copy/`).

## 1. Donnie Largest-Step Draw (`night.first`, seed `2`, `tick = 46,284`, `frame = 23,142`)

- Render script: `pipeline/faces/render_b6890_donnie_t46284.mjs` (one process at a time, `--disable-dev-shm-usage` OFF, `timeout 240`).
- **MEASURED timings & errors**:
  - `rough` pair (`before` `0743e0b4` vs `guard` / Donnie-alone): **`77.4 s`**, `0` page errors.
  - `film` pair (`before` `0743e0b4` vs `guard` / Donnie-alone): **`181.8 s`**, `0` page errors.
- **MEASURED disk & RAM after draw**:
  - `/`: `2,445 MB` free (`25,189 MB` total, well above `1,640 MB` start / `1,600 MB` stop).
  - `/dev/shm`: `1,793 MB` free (`3,979 MB` total, well above `1,640 MB` start / `1,600 MB` stop).
  - RAM: `4,323 MB` available (`0 MB` swap).
- **MEASURED morph weights at `tick = 46,284` (`frame = 23,142`) in the 3D scene**:
  - Standing (`0743e0b4`): `eyeBlinkLeft = 0.044187`, `eyeBlinkRight = 0.044187`, `eyeLookDownLeft = 0.02857`, `eyeLookDownRight = 0.02857`, `eyeLookInLeft = 0.6`, `eyeLookOutRight = 0.61875`.
  - Donnie-alone guard: `eyeBlinkLeft = 0`, `eyeBlinkRight = 0`; all other 50 morph targets match standing to `6` decimal places.
  - Note: in the fixed-seat whole-night tally (`pipeline/faces/b6880_whole_night_steps.json`, sha256 `b21817704af6`), `t = 46,284` had `0.1980 -> 0.0000` (`step 0.8020` standing vs `1.0000` Donnie-alone); in the live 3D scene, `donnie_head_mount` pitches down toward the look target, reducing eye-in-head pitch so standing lands at `0.044187` vs `0.0000` on Donnie-alone.
- **MEASURED file sha256s**:
  - `pipeline/faces/b6890_donnie_t46284/donnie_film_t46284_before.png`: `6a3e7862d82d5ea4b468e07c937d4d52b5f2cb65c44446f79754d2e24bf1873a`
  - `pipeline/faces/b6890_donnie_t46284/donnie_film_t46284_guard.png`: `c6af47e81d3804cb6d588e42041964743cc719deeaa6e67b20a0b99ded9f94b1`
  - `pipeline/faces/b6890_donnie_t46284/donnie_rough_t46284_before.png`: `cd82319940da5036ff26f86b0ff23a594c9ec9e85f9ba7a797719dc1edbcc18b`
  - `pipeline/faces/b6890_donnie_t46284/donnie_rough_t46284_guard.png`: `9810bad95dfc955445c9e8bea6e9141827422c4319450ef400ef0a629d2d2558`
  - `pipeline/faces/b6890_donnie_t46284/meta_film.json`: `20b16dbf22c78fd4baaf69d32dc7d064115ce9a38fd1c281934556a6b6b0c178`
  - `pipeline/faces/b6890_donnie_t46284/meta_rough.json`: `8eed95b5b143e1f08a29d645b9fe1ccfbf0e2dceebfc4bd83fefcec601c22218`

## 2. Second Blind Comparison Sheets (No Key in Repo)

- **`pipeline/faces/b6890_sheet_1x.png`** (`1560x4207`, drawn size 1x, 11 rows `R1`..`R11`, columns `Copy | A | B`):
  - sha256: `c3552d7ebfcdea85e288278a805b17c8a68daf36ca08d97b06c7324348568c1d`
- **`pipeline/faces/b6890_sheet_4x.png`** (`3012x2744`, eye band at 4x nearest, 11 rows `R1`..`R11`, columns `Copy | A | B`):
  - sha256: `bf756ee52d753d452243643ef96cb24f8bdb5e9938a353c992524e8b174ff77a`
- **One question for the reader**: "Which side (A or B) stands nearer the Copy at the eyes, or neither?"
- **Sealed key**: held outside the repo at `/tmp/b6890_sheet_key.md` (sheet generator also kept outside the repo at `/tmp/b6890_make_sheets.py` so no lot seed or row mapping enters git).

## 3. Carry List Addition — B6890 (6)

- Logged on our carry list (no run performed): Sal's look turn past `+88` making steps over `2.0 deg` at `+92`, `+96`, and `+100` on several of twelve nights (largest `-5.52`), on the trials and the third alike (`kit/notes/sal2/prints/b6792/float.b6818.txt` on `agent/sal2-collar-wing-bars` at `9798499a`).
