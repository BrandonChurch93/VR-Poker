# B7130 (1)-(2): Cleanup & `night.later:9` Clip Pair Print (`41a190042` vs `base` `0743e0b4e`)

- Tree commit (forecast & clip pipeline): `a3744f59ef06f2be465457dfb8b4b902d2b00193` (trial `src/faces/face.ts`: `41a1900423538755b591e62c280bd6ead781d370`, zero `src/` lines added for B7130).
- `pipeline/faces/b7130_make_window_take.ts` sha256: `ed801c1ab23b90b0aff674c21da731fff1df7a59e5f4481e455b1b0434363c4d`
- `pipeline/faces/render_b7130_clip.mjs` sha256: `0ec71d4b3edf5ae2353cd02f787844131f4a65dab828df86e3377a7a38143801`
- Clip 1 (`41a190042`): `/tmp/b7130_clip_41a19004_night_later_9.mp4` (`156,353` bytes, sha256 `fe9074bc0fc155d52a1ea08c6500ce8892c1c53854147994ae8d1db4034072ba`)
- Clip 2 (`base` `0743e0b4e`): `/tmp/b7130_clip_base_night_later_9.mp4` (`158,591` bytes, sha256 `44f5dc9c3d6ce34ec599ad68dbf8634deba09d2b5986c66a41a22feeb1237bde`)
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; no reader sees the clips before the lead; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## 1. B7130 (1) Shell Recovery & Cleanup (MEASURED)

- Before removing `/tmp/b7122_dist_41a19004` (11:48:53 AM MT): `/` free `2,159 MB`, RAM `total 7,957 MB`, `used 3,578 MB`, `free 4,378 MB`, `available 4,378 MB`, `Swap 0`.
- After removing `/tmp/b7122_dist_41a19004` alone: `/` free `2,394 MB` (`+235 MB`), `/dev/shm` `1,797 MB`.

## 2. B7130 (2) Option (a) Run Summary (MEASURED)

- Node window take (`b7130_make_window_take.ts` -> `/tmp/b7130_night_later_9_window_take.json`, `12,219,355` bytes): `20.34 s` (forecast `25 s`, bound `85 s`), `foundCutLaugh = true`, `48` `men` rows, `/` free `2,382 MB`, RAM available `4,341 MB`.
- Clip 1 (`41a190042`): Vite build `6.83 s` (peak `/` `2,148 MB` free), Chromium render + `ffmpeg` `31.9 s` (`38.7 s` total vs `55 s` forecast, bound `115 s`), `45` frames (`t = 92356..92532`, `15 fps`, `3.0 s`), `0` page errors, `/tmp/b7130_dist_41a19004` removed -> `/` `2,382 MB`, RAM available `4,333 MB`.
- Clip 2 (`base` `0743e0b4e`): Vite build `7.58 s` (peak `/` `2,147 MB` free; `src/faces/face.ts` and `src/faces/live.ts` restored to `HEAD` right after build), Chromium render + `ffmpeg` `31.2 s` (`38.8 s` total vs `55 s` forecast, bound `115 s`), `45` frames, `0` page errors, `/tmp/b7130_dist_base` removed -> `/` `2,382 MB`, RAM available `4,328 MB`.

## 3. Live-Page `sal_head_mount` Downward Pitch Comparison (`night.later:9`, `92356..92532`, MEASURED)

| Offset | Tick | Base (`0743e0b4e`) | `41a190042` | Diff (`base - trial`) |
| ---: | ---: | ---: | ---: | ---: |
| `cut-24t` | `92356` | `+30.00 deg` | `+30.00 deg` | `0.00 deg` |
| `cut-4t` | `92376` | `+3.00 deg` | `+3.00 deg` | `0.00 deg` |
| `cut` | `92380` | `-12.11 deg` | `-12.11 deg` | `0.00 deg` |
| `cut+4t` | `92384` | `-7.54 deg` | `-12.34 deg` | `+4.80 deg` |
| `cut+8t` | `92388` | `+1.07 deg` | `-12.51 deg` | `+13.58 deg` |
| `cut+16t` | `92396` | `+3.08 deg` | `-15.22 deg` | `+18.30 deg` |
| `cut+28t` | `92408` | `+12.91 deg` | `-12.28 deg` | `+25.19 deg` |
| `cut+36t` | `92416` | `+11.96 deg` | `-9.79 deg` | `+21.75 deg` |
| `cut+48t` | `92428` | `+14.16 deg` | `-1.79 deg` | `+15.95 deg` |
| `cut+64t` | `92444` | `+21.34 deg` | `+13.05 deg` | `+8.29 deg` |
| `cut+96t` | `92476` | `+8.80 deg` | `+8.80 deg` | `0.00 deg` |
| `cut+128t` | `92508` | `+6.33 deg` | `+6.33 deg` | `0.00 deg` |
