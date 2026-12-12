# B6915 (1) Scored Blind Read — Reader `tz4` on `b6890_sheet_{1x,4x}.png`

- Tree commit (before this file): `23943aa58906e3b9a0bb27b0ce0c29d299f7dc37` (`scratch/faces-b6720-pitchlid-trial-a`).
- Sheets commit: `61d39cd05210918e85f8978209120c9bce07d120`.
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Sheet sha256s (B6523 (1)):
  - `pipeline/faces/b6890_sheet_1x.png`: `c3552d7ebfcdea85e288278a805b17c8a68daf36ca08d97b06c7324348568c1d`
  - `pipeline/faces/b6890_sheet_4x.png`: `bf756ee52d753d452243643ef96cb24f8bdb5e9938a353c992524e8b174ff77a`
- Status: **scratch trial only — Donnie-alone guard remains named for no join until ruled; nothing called MET.**

## Headline Tally (MEASURED against sealed key `/tmp/b6890_sheet_key.md`)

- **Real differing Donnie pairs (6 rows: R1, R2, R4, R5, R8, R11)**:
  - **Sheet 4x**: **`6/6` chose `donnie-alone`** (`4/4` clear wins on rest & `f=1216`; `2/2` small-margin wins on `t=46284`).
  - **Sheet 1x**: **`4/4` clear picks chose `donnie-alone`** (rest & `f=1216`); `2/2` subtle `t=46284` pairs marked "cannot be read at this size, no pick".
- **Identical pairs (5 rows: R3, R6, R7, R9 untouched Sal/Vince rest; R10 Donnie `f=1216` film null)**:
  - **Sheet 1x**: **`5/5` called `neither`**.
  - **Sheet 4x**: **`5/5` called `neither`** (`MEASURED 0` differing px).
  - **Our independent pixel-diff check**: **`0` differing px** on BOTH `1x` and `4x` for all 5 rows (`R3`, `R6`, `R7`, `R9`, `R10`) — **agrees 5/5**.

## Row-by-Row Score (11 Groups, MEASURED)

| Row | Subject | Side A (kind, file sha12) | Side B (kind, file sha12) | `1x` pick | `4x` pick | Our px diff (`1x` / `4x`) | Scored result |
|---|---|---|---|---|---|---|---|
| R1 | Donnie rest rough | `standing` (`a17fb82a7156`) | `donnie-alone` (`2e08f1bdf76e`) | B | B | `10,686` / `89,184` | **`donnie-alone`** (1x & 4x) |
| R2 | Donnie rest film | `donnie-alone` (`8cfdeef159a3`) | `standing` (`798a948a0168`) | A | A | `10,067` / `97,680` | **`donnie-alone`** (1x & 4x) |
| R3 | Sal rest rough | `untouched (standing)` (`27bc81012969`) | `untouched (donnie-alone)` (`27bc81012969`) | neither | neither | `0` / `0` | **identical (agrees)** |
| R4 | Donnie f1216 rough | `standing` (`eade1cbe2439`) | `donnie-alone` (`2ba9929f4bee`) | B | B | `13,262` / `99,952` | **`donnie-alone`** (1x & 4x) |
| R5 | Donnie t46284 rough | `standing` (`cd82319940da`) | `donnie-alone` (`9810bad95dfc`) | no pick | B (small margin) | `6,036` / `70,128` | **`donnie-alone`** (4x; 1x unreadable) |
| R6 | Vince rest rough | `untouched (standing)` (`1547e0074fd9`) | `untouched (donnie-alone)` (`1547e0074fd9`) | neither | neither | `0` / `0` | **identical (agrees)** |
| R7 | Vince rest film | `untouched (standing)` (`760cf15d8f33`) | `untouched (donnie-alone)` (`760cf15d8f33`) | neither | neither | `0` / `0` | **identical (agrees)** |
| R8 | Donnie f1216 film | `standing` (`194fc05265ab`) | `donnie-alone` (`78cdc2e77568`) | B | B | `11,465` / `94,192` | **`donnie-alone`** (1x & 4x) |
| R9 | Sal rest film | `untouched (standing)` (`a0316f20f1e1`) | `untouched (donnie-alone)` (`a0316f20f1e1`) | neither | neither | `0` / `0` | **identical (agrees)** |
| R10 | Same picture twice (null, Donnie f1216 film) | `same` (`donnie-alone`, `78cdc2e77568`) | `same` (`donnie-alone`, `78cdc2e77568`) | neither | neither | `0` / `0` | **null (agrees)** |
| R11 | Donnie t46284 film | `standing` (`6a3e7862d82d`) | `donnie-alone` (`c6af47e81d38`) | no pick | B (small margin) | `6,467` / `75,856` | **`donnie-alone`** (4x; 1x unreadable) |

## Faults Named by Reader `tz4`, Attributed by Kind (MEASURED)

### Standing-only (`standing`, absent on `donnie-alone`)
- **R1 A** (`standing`, Donnie rest rough): two near-black 1x px at right eye outer end (`x892-895 y100-111`), none in B.
- **R2 B** (`standing`, Donnie rest film): slanting line across left upper lid (`~x185-290 y41-96`), none in A.
- **R4 A** (`standing`, Donnie f1216 rough): near-black group (`11` 1x px at `x904-927 y148-167` plus single px at `x900-903 y136-139` and `x928-931 y176-179`); ragged stepped upper lid edge over left iris.
- **R8 A** (`standing`, Donnie f1216 film): longer light ragged line across left upper lid (`~x205-250 y83-118`); iris a sliver with no pupil.

### Donnie-alone-only (`donnie-alone`, absent on `standing`)
- **R4 B** (`donnie-alone`, Donnie f1216 rough): one near-black 1x px at left upper lid (`x108-111 y100-103`).
- **R8 B** (`donnie-alone`, Donnie f1216 film; repeated on **R10** null): shorter light line across left upper lid; dark notch on left lower lid edge near `x250 y193`.

### Both kinds (shared by `standing` and `donnie-alone`, or untouched Sal/Vince)
- **R1** (Donnie rest rough): flat near-black iris disc with no pupil, stair-stepped iris and lid edges.
- **R2** (Donnie rest film): dark dash under left lower lid (`~x70-100 y183-203`).
- **R3** (Sal rest rough, untouched): stepped dark marks at left eye inner end and upper lid edges; brown marks at band top.
- **R4** (Donnie f1216 rough): irises turned up under lid, no pupil in sight.
- **R5** (Donnie t46284 rough): two single near-black px by left eye outer end (`x68-75 y108-131`, same in both); upper lid cuts iris flat; no pupil.
- **R6 & R7** (Vince rest rough/film, untouched): red-and-white striped pole (drink straw in front of Vince's seat) across left eye.
- **R9** (Sal rest film, untouched): small dark marks at both eyes' inner ends.
- **R11** (Donnie t46284 film): dark dash under left lower lid, small dark hook on lower lid edge near `x200 y155`; upper lid cuts iris top.
