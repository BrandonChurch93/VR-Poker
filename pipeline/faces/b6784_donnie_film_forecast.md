# B6784 (3): Cost Forecast and Time Bound — Donnie Open-Cards `film` Pair (`frameNum = 1260`)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Already standing in `/tmp/b6768_donnie_cards` (MEASURED):
  - `donnie_rough_cards_f1260_before.png`: `283,694` bytes, sha256 `5c210ee79736d6f73dbd5c10215794744cf4e0295637744f5dcadbd44b61f8e7`
  - `donnie_rough_cards_f1260_guard.png`: `283,694` bytes, sha256 `5c210ee79736d6f73dbd5c10215794744cf4e0295637744f5dcadbd44b61f8e7`
- Missing pair to draw once (`render_b6784_donnie_film_only.mjs`, ONE process):
  - `donnie_film_cards_f1260_before.png` (`dist_b6425_tip`, `0743e0b4`)
  - `donnie_film_cards_f1260_guard.png` (`dist_b6749_guard`, `1345832c`)
- Cost forecast (STATED):
  - Root `/` disk: `~0.6 MB` (`2 x ~280 KB` PNG + `~15 KB` `meta_film.json`); current `/` free is `4,254 MB`, leaving `~4,253 MB` free (well above `1,640 MB` start floor).
  - Shared memory: Chromium `--disable-dev-shm-usage` + `TMPDIR=/tmp` (nothing removed from `/dev/shm`, `/dev/shm` stays `21 MB` free).
  - Time bound: `~110–150 s` expected; hard `timeout 240s` wrapped around the command so any hang ends itself cleanly.
- Pre-draw numeric forecast (unchanged from `c1f47f34c`, STATED): `film` (`4x`) `R ~16 px` (`14..18 px`), `L ~16 px` (`14..18 px`) before and guard, `0 px` diff, `0` differing bytes, exact judge `NOT TOLD APART`.
