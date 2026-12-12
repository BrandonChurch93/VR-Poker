# B7013 (3): Node Argument-Check Print (`b7013_node_arg_check.ts`)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; forecast pushed first at `5f5d04f5545e242062137176410fb3ba71aa3d5e`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; no page start; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## Print (MEASURED)

- Command: `npx tsx pipeline/faces/b7013_node_arg_check.ts` (`startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true, captions: false })` + `played.set.shop.takeEndsAt(played.startTick + 18000 - 1)`).
- Elapsed: `4.24 s` against `10 s` forecast (`25 s` bound).
- Disk: `DISK[pre] = 2,401 MB`, `DISK[post] = 2,401 MB`, lowest free MB on `/`: `2,401 MB`.
- Output:
  - `preset: "night.first"`, `seed: 2`, `autoplay: true`, `captionsOn: false`, `startTick: 0`, `ticks: 18000`, `takeEndsAt: 17999`
  - `firstLaugh`: `{ since: 9252, until: 9292, dur: 40, cut: true }`
  - `laughWindows`: `[{ since: 9252, until: 9292, dur: 40, cut: true }]`

## Conclusion & First Page System to Read by File

- Because Node with `captions: false` and `ticks = 18000` + `shop.takeEndsAt(17999)` still prints **`9252..9292` (`dur = 40`, `cut = true`)**, the two differing arguments do **not** move Sal's first laugh: the difference lies in the page.
- First page system to read by file: **`src/capture/api.ts`** (`makeTake` at `953-960` and the `?capture=1` initialization in `245-260`) alongside **`src/sound/index.ts` / `src/talk/`**, to check whether `v.ready` startup mutates any module-level talk/sound timing table (or passes a different `preset`/`config` or pre-loaded pack state from `src/core/packs.ts`) before `makeWorldTake` runs.
