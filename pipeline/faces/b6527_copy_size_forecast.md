# B6527 (2)–(4): Copy-Size Eye Marks Forecast & Control-First Row (Vince, Donnie, Sal)

Status: **SCRATCH ONLY — FORECAST PUSHED BEFORE RUN** (B5290 (2), B6527 (3)–(4)). No head file, weight, test of record, or `src/` line changed.
Repo: `agent/tripo-heads-in-game` (`c6afede2f05a744a56fac20bff3817c676bd317c`); line: `tests/faces.shapes-left-out`.

## Files Under Test (B6523 (1) provenance — commit & sha256 before first number)
- Tree commit: **`0743e0b4`** (`/dev/shm/b6327_repo`).
- `public/assets/men/sal-head.film.glb`: sha256 `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351`
- `public/assets/men/sal-head.rough.glb`: sha256 `b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54`
- `public/assets/men/vince-head.film.glb`: sha256 `29570caa9cfa75581cdbba07cdcfb3a1ad4cd880cbe7569c2d1e96b001deb843`
- `public/assets/men/vince-head.rough.glb`: sha256 `cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f`
- `public/assets/men/donnie-head.film.glb`: sha256 `db9ba1f1825a62233e2c8e0c11eb32d89365c7c15c6792a8d37e5f8784ba332c`
- `public/assets/men/donnie-head.rough.glb`: sha256 `6d6ee6fb1cdd56d6de90305269b436b399fecad50c2a57348468c5f88f35ea8a`

## B6527 (2): Vince 8-Cell Classification from `7b1325673` (`320×240`, `IOD 119.20–124.76 px`)
Rule: a red by `< (1 whole px + |copy_miss|)` is **NOT PARTED by name**.
- `vince_film_rest_L`: RED `-1.85 px` vs `0.753 + 0.26 = 1.01 px` -> **PARTED RED**.
- `vince_film_rest_R`: RED `-0.54 px` vs `0.753 + 0.07 = 0.82 px` -> **NOT PARTED by name**.
- `vince_film_c621_L`: RED `-0.99 px` vs `0.784 + 0.46 = 1.24 px` -> **NOT PARTED by name**.
- `vince_film_c621_R`: RED `-3.46 px` vs `0.784 + 0.11 = 0.89 px` -> **PARTED RED**.
- `vince_rough_rest_L`: RED `-0.21 px` vs `0.761 + 0.41 = 1.17 px` -> **NOT PARTED by name**.
- `vince_rough_rest_R`: **INSIDE** (`+0.35 px`; not called MET).
- `vince_rough_c621_L`: RED `-1.75 px` vs `0.789 + 0.51 = 1.30 px` -> **PARTED RED**.
- `vince_rough_c621_R`: RED `-2.65 px` vs `0.789 + 0.62 = 1.41 px` -> **PARTED RED**.

## B6527 (3)–(4): Target Draw Sizes Matching Each Approved Copy's Own IOD (Copy Never Cut Down)
- **Vince (`F2` copy `IOD = 167.20 / 165.65 px`)**: draw at **`432×324`** (`target IOD ≈ 162–168 px`; **`1` whole px = `0.562–0.567 px @ 94`**). Control on native F2: **8/8 PASS (`0.00 px` err)**.
- **Donnie (`F3` copy `IOD = 153.75 / 151.71 px`)**: draw at **`476×357`** (`target IOD ≈ 153 px`; **`1` whole px = `0.611–0.620 px @ 94`**). Control on native F3: **8/8 PASS (`0.00 px` err)**.
- **Sal (`F1` copy `IOD = 180.47 px`)**: draw at **`398×298`** (`target IOD ≈ 180.7 px`; **`1` whole px = `0.521 px @ 94`**). Control on native F1: **4/4 PASS (`-0.04 / 0.00 px` err)**.

## Pre-Run Forecast (Marks Unchanged, `0743e0b4`)
- **Control**: `16/16 PASS` (Vince + Donnie) and `4/4 PASS` (Sal) on native copies BEFORE any built cell is read.
- **Vince (`432×324`)**: rest cells (`blink 0` if reachable in `night.first` / `hand.before-draw`, else NOT READ by name for `blink=0` and frame-0 printed beside) expected near `11.5–13.0 px` (at frame 0 with `eyeBlink 0.0676`); `C6.21` peak (`film` & `rough` L/R) forecast **RED under `[6.48, 8.28]` / `[7.38, 9.65]`** (`~4.5–5.6 px`, matching the `0743e0b4` raycast `4.76–5.37 px`).
- **Donnie (`476×357`)**: rest cells (`blink 0` if reachable, else NOT READ by name for `blink=0` and frame-0 printed beside) expected near `11.7–12.5 px` at frame 0 (`eyeBlink 0.1655`, RED under `[15.00, 16.80]` / `[14.38, 16.18]`); `F1.33` peak (`film` & `rough` L/R) forecast **RED under `[10.25, 12.05]`** (`~7.7–8.5 px`, matching the `0743e0b4` raycast `7.75–8.01 px`).
- **Sal (`398×298`)**: `film` `rest` & `F1.03` and `rough` `rest` & `F1.03 L` expected **INSIDE**; `rough F1.03 R` borderline (`~8.3–8.8 px` vs `8.48` lower mark, `1` px = `0.521 px @ 94`). `D2.10` hold printed beside (no bar).
