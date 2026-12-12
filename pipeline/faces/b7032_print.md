# B7032 (1)-(3): Page Start Print (`night.later`, `seed = 1987`)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; forecast pushed first at `78145496ccbe5511646aa89f318e9174ce1919e8`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; `ca8375b75` unchanged; five held/closed branches untouched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched; blind sheet key held outside the repo and sent to the lead alone in its own mail.

## 1. Run Summary & Disk (MEASURED)

- Drawn as the page draws them (Playwright `index.html?tier=rough&capture=1`, `v.makeTake({ preset: "night.later", seed: 1987, ticks: 18000, autoplay: true, captions: false })`, `v.frame`, live `sal_head_mount`, NOT the still seat).
- Total elapsed: `142.3 s` against `110 s` forecast (`165 s` bound, inside bound, forecast missed by `+32.3 s`; `base` render `87.1 s`, `trial` render `41.6 s`, two builds `~13.6 s`), `0` page errors.
- Disk (single scratch `/tmp/b7032_dist` on disk at a time, removed right after each render): `pre = 2,401 MB`, `post_base_build = 2,166 MB`, `post_base_render = 2,165 MB`, `post_base_rm = 2,400 MB`, `post_trial_build = 2,165 MB`, `post_trial_render = 2,164 MB`, `post_trial_rm = 2,399 MB`; lowest free MB on `/`: `2,164 MB` (above `2,100 MB` floor).

## 2. Laugh Windows & Six-Cell Pitch Print (MEASURED)

- Sal laugh windows held by the page (`night.later`, `seed = 1987`, `ticks = 18000`, `autoplay = true`):
  - `since = 5792, until = 5856` (`dur = 64`, `cut = true`, `maxTailDownDeg = +8.05 deg` at `t = 5892`)
  - `since = 11972, until = 12008` (`dur = 36`, `cut = true`, `maxTailDownDeg = +30.00 deg` at `t = 12072`) — selected by Gate (1) (`> +10.0 deg`)
- Six cells (`cutFrame30 = 6004`, `peakTailFrame30 = 6036`; Gate (2) max `|base - trial| = 8.85 deg >= 1.0 deg`):
  - `cut-4t (t = 12004)`: `laugh`, base `-2.00 deg`, trial `-2.00 deg`, delta `0.00 deg`
  - `cut (t = 12008)`: `idle`, base `-13.29 deg`, trial `-13.29 deg`, delta `0.00 deg`
  - `cut+16t (t = 12024)`: `idle`, base `+9.22 deg`, trial `+0.37 deg`, delta `8.85 deg`
  - `cut+32t (t = 12040)`: `deal`, base `+6.85 deg`, trial `+6.30 deg`, delta `0.55 deg`
  - `peak +64t (t = 12072)`: `deal`, base `+30.00 deg`, trial `+21.70 deg`, delta `8.30 deg`
  - `cut+64t (t = 12072)`: `deal`, base `+30.00 deg`, trial `+21.70 deg`, delta `8.30 deg`

## 3. Artifacts (MEASURED)

- Lead strip: `pipeline/faces/b7032_sal_strip.png`, sha256 `95f4782e42d83080d1408ccddfb6f0a6e12080d0c295761fa28e06043b156a27`
- Blind sheet by lot (4 bands: one same-picture band, one swapped-sides twin band, one distinct pair band; goes to no reader until the lead's word): `pipeline/faces/b7032_blind_sheet.png`, sha256 `cb764e01108f9c341f5562acf0418fee41cc596bb3259918880520762fa12284`
