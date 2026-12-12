# B6838 (1): Row-by-row forecast and 613 s bound for whole `tests/page.b3635-reload.test.ts` on trial `7880a9453`

Headset: UNKNOWN.

## Forecast (STATED, pushed before run)
- Target: `tests/page.b3635-reload.test.ts` whole, alone, on `scratch/engine-beforeunload-hold` (`7880a9453`, `dist/` already built for `7880a9453b84`), one process, `df -m /` checked before start (~3,841 MB avail, well above 1,640 MB floor).
- Row-by-row forecast:
  1. `B4837` (dist stamp): **GREEN**, `~0.12 s` (0.1 to 0.2 s).
  2. `film` reload: **RED** (by name on software drawing), commit **`~61 to 64 s`** (`~143 s` test duration).
  3. `B4478 (2)` (film & rough leave): **GREEN**, `~98 s` test duration (`beforeunload` and `pagehide` each `<= 0.03 s` vs `0.25 s` bar; film commit `~62 to 65 s`, rough commit `~5.0 to 5.6 s`).
  4. `B4561 (2)` (film & rough first-built shaders): **GREEN**, `~224 s` test duration (`0` first-built on both; `2` MeshDepthMaterial re-linked on rough, not judged).
  5. `rough` reload: **GREEN (borderline)**, commit **`~4.50 to 5.10 s`** (`~23 s` test duration; `0` draws entered after `beforeunload`).
- Total forecast: **`~490 s`** (~8.17 min).
- Process bound (`1.25 × 490 s`): **`613 s`** (ended from outside via `timeout 613`).
