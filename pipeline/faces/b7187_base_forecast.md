# B7187 (1) Forecast: ONE Base `0743e0b4e` Page Start for Sal's Laugh-Peak Stills (Pushed Before Start)

- Branch: `scratch/faces-b7160-sal-lower-row` (trial commit `5a9eab5f5d20b5ecf32fbc8cfaef2d0ba59c780d` off `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`; named to no one; not offered, not laid, nothing called MET; no head file touched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.

## Forecast (ONE Page Start on Base `0743e0b4e`)

- Command: temporarily check out `0743e0b4e -- config/showcase.json src/faces/live.ts src/faces/face.ts`, run `node pipeline/faces/render_b7187_base_stills.mjs`, and restore `HEAD` immediately after.
- Views: Sal at `F1.03` frame `124` (`preset: "night.first"`, `seed: 1988`), `film` and `rough`, `seat` (`50 deg`, `640x480`) and `close` (`13.3 deg`, `640x480`) — exact same moment, camera, and size as `5a9eab5f5`'s trial stills.
- Expected morph weights on base `0743e0b4e` (`STATED`): `sal_laughUpperLip = 0.9949`, `sal_laughLowerRow = 0.0000`, `jawOpen = 0.2168` on both tiers.
- Time & disk: `~170 s` (trial start ran `174.87 s`), bound **`240 s`**, `0 MB` persistent scratch disk (`/` stays `> 2,200 MB` free).
- Outputs: four base-beside-trial pairs (`1280x480`), exact differing-pixel counts per pair, and four `4x` mouth-box zoomed base-beside-trial crops, all visually inspected before mailing to the lead alone.
