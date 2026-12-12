# B7021 (1)-(2): Page-vs-Node Timeline Cause by File & Twelve-Night Rank Forecast

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; earlier held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before the B7021 (2) Node start — no page start; no head file touched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; not offered, not laid, nothing called MET.

## 1. B7021 (1) Why the Page Moves Sal's First Laugh from the Node Pass (6 lines, by file, no start)

1. `src/core/systems.ts:47-48` wires module-level `pageSound.lineSeconds` into `talkJoin` for every night (`makeSystems` called by `startNight` at `src/capture/worldtake.ts:101`).
2. On the page in `?capture=1`, `src/main.ts:304-307` runs `await sound.prepareList()` before `v.ready` resolves, loading the shipped sound manifest (`src/sound/index.ts:13`, `MANIFEST_URL`) so `pageSound.lineSeconds(lineId)` returns each voice file's measured duration (`src/talk/adapter.ts:15,191`).
3. In Node (`pipeline/faces/b6915_twelve_night_tally.ts` and `b7013_node_arg_check.ts`), `sound.prepareList()` is never called, so `pageSound.lineSeconds(lineId)` returns `undefined` and `src/talk/captions.ts:22` falls back to silent character-rate lengths (`Math.max(c.talk.silentMinimumSeconds, row.spoken.length / c.talk.silentCharactersPerSecond)`).
4. Different spoken-line lengths change when `world.talk` finishes lines and advances beats and hands, shifting Sal's actions in tick time (`9252..9292` dur `40` in silent Node vs `9600..9668` dur `68` on the page with the manifest loaded).
5. Therefore **yes**: the Node twelve-night tally ran on the silent character-rate fallback timeline rather than the page's shipped voice-file timeline, so its specific laugh ticks and durations are from the silent timeline, not the laughs the page draws.
6. Whether loading the manifest in Node (`sound.prepareList()` / `readManifest`) reproduces the exact `9600..9668` window and similar overall `cutTailGt2` counts is **NOT READ** until a Node run loads the manifest.

## 2. B7021 (2) Pre-Run Forecast and Bound (One Granted Node Start, STATED)

- Script: `pipeline/faces/b7021_twelve_night_rank.ts` (all 12 nights `night.first` & `night.later`, seeds `2, 3, 5, 7, 9, 1987`; compares base `0743e0b4e` vs `ca8375b75` across every Sal laugh and its 96-tick tail, verifies `maxVerifyErrDeg`, sorts laughs with `peakDeltaDeg > 0` most first).
- Forecast: `235 s`, bound: `300 s`.
- Disk gate: `/` free `>= 1,640 MB`, stop at `1,600 MB`, report lowest free MB on `/`.
