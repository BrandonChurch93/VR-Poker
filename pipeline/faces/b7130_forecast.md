# B7130 (2) Forecast: Node-Window Take & `night.later:9` Clip Pair (`41a190042` vs `base`, Pushed Before Start)

- Branch: `scratch/faces-b6987-stills`, trial commit `41a1900423538755b591e62c280bd6ead781d370` (zero `src/` lines added for B7130 (2)).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before any B7130 (2) start — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched; no reader sees the clips before the lead.

## Pre-Run State (MEASURED, 11:48 AM MT)

- Before removing `/tmp/b7122_dist_41a19004`: `/` `2,159 MB` free (`22,759` used / `25,189` MB); RAM `free -m`: `total 7,957 MB`, `used 3,578 MB`, `free 4,378 MB`, `available 4,378 MB`, `Swap 0`.
- After removing `/tmp/b7122_dist_41a19004` alone (B7130 (1)): `/` `2,394 MB` free (`+235 MB` freed), `/dev/shm` `1,797 MB` free.

## Forecast (Option (a), Zero `src/` Lines)

- **Target moment**: `night.later`, `seed = 9`, Sal cut laugh `92364..92380` (`dur 16`, cut at `t = 92380`, peak Node diff `13.16 deg` at `t = 92408` `cut+28t`, `base +17.74 deg` vs `41a190042 +4.58 deg`).
- **Step 0 — Node window-take generator (`pipeline/faces/b7130_make_window_take.ts`)**:
  - Loads `public/audio/manifest.json` via `pageSound.prepareList()`, steps `night.later:9` to `92,540` ticks in Node, and writes a valid `vr-poker-world-take` v1 JSON (`/tmp/b7130_night_later_9_window_take.json`, `~0.3–1.0 MB`) storing only `t = 0` and the `200`-tick window around `92340..92540` (matching `worldAt(take, t)` identically for every frame in `92356..92532`).
  - Forecast: `~25 s` (bound `85 s`), peak RAM `< 400 MB`, `/` disk `< 2 MB`.
- **Clip 1 (`41a190042`) -> `/tmp/b7130_clip_41a19004_night_later_9.mp4`**:
  - Vite build to `/tmp/b7130_dist_41a19004` (`~3 s`, peak `/` `~2,160 MB` free, above `2,100 MB` floor) -> Chromium `v.loadTake` (`< 1 s`) -> `45` rough frames (`t = 92356..92532`, `15 fps`, `3.0 s`, `320x240`, `FOV = 16.0`) -> `ffmpeg` -> remove `/tmp/b7130_dist_41a19004`.
  - Forecast: **`~55 s`**, **bound `115 s`** (`forecast + 60 s`), peak RAM `~1.5–2.0 GB` (well inside `4,378 MB` available), peak `/` `~237 MB` (`0 MB` net after `dist` removal + `< 1 MB` MP4).
- **Clip 2 (`base` `0743e0b4e`) -> `/tmp/b7130_clip_base_night_later_9.mp4`**:
  - Same pipeline with `0743e0b4e`'s `src/faces/face.ts` and `src/faces/live.ts` during Vite build only (restored immediately before render), one scratch `/tmp/b7130_dist_base` removed right after render.
  - Forecast: **`~55 s`**, **bound `115 s`** (`forecast + 60 s`), peak RAM `~1.5–2.0 GB`, peak `/` `~237 MB`.
