# B6789 (2) & (3): `/dev/shm` Move Record and Low-Memory Forecast for Donnie `film` Pair (`frameNum = 1260`)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`

## 1. B6789 (2): `/dev/shm` Freed by Moving (0 Deleted)

Moved 4 old scratch directories (`wt_b4939`, `dist_b5690_base`, `dist_b5683_road1`, `wt_sheets`) from `/dev/shm` to `/home/user/workspace/shm_archive_b6789` (leaving `b6327_repo`, `dist_b6749_guard`, `dist_b6425_tip`, `b6749_guard_stills`, sealed sheets/key, and the two Dec 07 vite processes untouched):
- `20,779` regular files hashed before and after: `before.sha256` and `after.sha256` both `ee631297fa49a174590ed64dc3bc6e81577774553517b67aeeb44965cbca21fc` (`0` differing lines).
- Readings after move (MEASURED):
  - `/`: `2,460 MB` available (`91%` used, above `2,000 MB`).
  - `/dev/shm`: `1,803 MB` available (`55%` used, above `1,500 MB`).
  - `free -m`: `4,339 MB` available RAM (`2,176 MB` shared, `0 MB` swap).

## 2. B6789 (3): Low-Memory Forecast for 2-Still Donnie `film` Pair (Without `--disable-dev-shm-usage`, `timeout 240s`)

- Expected peak Chromium + SwiftShader `film` memory: `~1.5–2.2 GB` RSS + `~100–150 MB` `/dev/shm`, leaving a forecasted low of `~2,100–2,800 MB` available RAM and `~1,650 MB` free in `/dev/shm` (STATED).
- Root `/` disk cost: `~0.6 MB` (`2 x ~280 KB` PNG + `meta_film.json`), leaving `/` at `~2,459 MB` free (above `1,640 MB`).
- Time bound: `timeout 240` wrapped around the single process (no `--disable-dev-shm-usage` flag). If the container stops answering a third time, no further `film` draw tonight.
