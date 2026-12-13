# B7636 — World Light Builder Pre-Launch Paper (START 4 — Pushed BEFORE Launch)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Guard check** (MEASURED): All hashes, counts, and names in B7636 match `412d87151f` and `965eeeb1c8`.
- **Choice on `over_base`**: Drawn fresh again (all 4 stills in one clean run) so `over_base` vs START 3's `over_base` (`(148.89, 81.47, 53.80)` / `(239.14, 154.33, 124.82)`) is also a repeatability reading.

## (a) Exact-Count Pattern Check (no Vite, no browser)
- `lights.ts` as a file (MEASURED): `FILE_CHECK /dev/shm/b7623_tree/src/world/lights.ts: OLD_UP=1 OLD_BOUNCE=1 OLD_DONNIE_L=1`.
- START 3 served text: **NOT KEPT** on disk (START 3 did not write the served text before exiting).

## (b) & (c) Script Changes in `scratch/world_light_b7623/run_b7623.mjs` (from `412d87151f` / `da4e4c6d45`)
1. **Lines 49–52 (`OLD_DONNIE_L`)**: changed `\n` to `\\n` on all 4 strings to match the two-character `\n` escapes in `src/world/lights.ts:1652`.
2. **Lines 74–88 (inserted right after `server.listen()` log, before launching Chromium or drawing any still)**: fetches `http://127.0.0.1:5199/src/world/lights.ts` with `cache: "no-store"`, counts occurrences `n1`, `n2`, `n3` of `OLD_UP`, `OLD_BOUNCE`, `OLD_DONNIE_L`, prints them, and if any is `!== 1`, writes the entire served text to `/dev/shm/b7623_out/served_lights_miss.js`, prints that path, closes Vite, draws nothing, and exits with code `3`.
No other line changed.

## (d) Pre-Launch Resources & Seconds Forecast Anew (MEASURED / RECKONED)
- `pgrep`: `0`
- Available memory: `5,995 MB` (`>= 1,800 MB`)
- Disk free: `/` `1,869 MB` (`>= 1,000 MB`), `/dev/shm` `2,795 MB`
- `references/approved` hygiene: `git status --short references/approved` empty, `MANIFEST 15 OK`.
- **Seconds forecast anew** (calibrated from START 3's MEASURED `28.38 s` for `over_base`): low **`78 s`**, high **`116 s`** (`<= 160 s`, so **`timeout 145`** = `1.25 * 116 s`).
- **Box, L/R, and diff-px forecasts**: unchanged from `PAPER_b7623_prelaunch_world_light.md` (`1348288f29`).
