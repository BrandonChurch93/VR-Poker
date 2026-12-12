# B7122 (1)-(2): Pre-Run Forecasts (Unit Checks & `night.later:9` Clip Pair)

- Branch: `scratch/faces-b6987-stills`, trial commit `41a1900423538755b591e62c280bd6ead781d370` (over `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; five held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before any B7122 start — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## 1. B7122 (1) Forecast: Unit Checks on `41a190042` (ONE Start, Stop at First Red)

- **Files (5 unit test files, `35` tests, same set as `b6979_trial_print.md`)**:
  - `tests/faces.lid-rule.test.ts` (`25` tests)
  - `tests/faces.shapes-left-out.test.ts` (`3` tests)
  - `tests/faces.seat-cap-step.test.ts` (`3` tests)
  - `tests/faces.sal-laugh-nights.test.ts` (`2` tests)
  - `tests/faces.sal-laugh-pitch-ease.test.ts` (`2` tests)
- **Command**: `./node_modules/.bin/vitest run tests/faces.lid-rule.test.ts tests/faces.shapes-left-out.test.ts tests/faces.seat-cap-step.test.ts tests/faces.sal-laugh-nights.test.ts tests/faces.sal-laugh-pitch-ease.test.ts`
- **Seconds & bound**: `~25 s` (measured `24.21 s` on `ca8375b75`), **bound `50 s`**.
- **Disk**: `0 MB` scratch (`/` stays `~2,400 MB` free).
- **Expected result**: **35 passed (35)**, `0` failed. Stop immediately on any red.

## 2. B7122 (2) Forecast: ONE Clip Pair at `night.later:9` (`92364..92380`, `base` `0743e0b4e` vs `41a190042`, Run ONLY After (1) Green)

- **Target moment**: `night.later`, `seed = 9`, Sal cut laugh `92364..92380` (`dur 16`, cut at `t = 92380`, peak Node diff `13.16 deg` at `t = 92408` `cut+28t`, `base +17.74 deg` vs `41a190042 +4.58 deg`).
- **Clip spec**: `3.0 s` (`45` drawn rough frames at `15 fps` / `4`-tick step, spanning `t = 92356` `cut-24t` to `t = 92532` `cut+152t`, `320x240`, `FOV = 16.0`, same camera & `tier=rough` setup as B7032), encoded via `ffmpeg` to:
  - `/tmp/b7122_clip_base_night_later_9.mp4` (`base` `0743e0b4e`)
  - `/tmp/b7122_clip_41a19004_night_later_9.mp4` (`41a190042`)
- **Starts, seconds & bound**: `2` sequential starts (`base` first, then `41a190042`), `~195–215 s` per start (`~7 s` Vite build + `~155 s` `makeTake` to `92,540` ticks + `~27 s` for `45` rough frames + `~12 s` boot/ffmpeg), **bound `300 s` per start (`<= 320 s`)**.
- **Disk**: one scratch `/tmp` `dist` at a time (`~237 MB` peak on `/`, removed immediately after its render before building the second side; lowest free `~2,163 MB`, above `1,640 MB` start floor and `2,100 MB` paper floor; `< 2 MB` net for the two MP4s).
- **Expected visual difference**: `cut-24t..cut` (`t = 92356..92380`) identical; in `cut+4t..cut+56t` (`t = 92384..92436`), `base` snaps downward (`+5.0 deg` at `cut+4t`, `+4.9 deg` at `cut+8t`) and bows deeply (`+10.93` to `+19.54 deg` in Node plus body pose), while `41a190042` eases down smoothly over `96` ticks (`+0.37 deg` at `cut+16t`, `+4.58 deg` at `cut+28t`), then both converge after `cut+96t`.
