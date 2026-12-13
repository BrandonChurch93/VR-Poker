# B7629 — World Light Builder Pre-Launch Paper (Start 2 — Final Start, Pushed BEFORE Launch)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Serve tree choice**: `/dev/shm/b7623_tree` (copy of `07307998` with the 9 missing files added below, plus symlinks to `/home/user/workspace/VR-Poker/node_modules` and `/home/user/workspace/VR-Poker/public`; zero edits under `src`, `config`, or `tests`; zero package installs).
- **Guard check** (MEASURED): All hashes, counts, and names in B7629 match `PAPER_b7623_prelaunch_world_light.md` (`1348288f29`) and `PAPER_b7623_result_world_light.md` (`087782ac93`).

## (a) Full `rg`/AST Audit of Outside-`src` Imports, `require`, `new URL`, and `fetch` (MEASURED: 48 found, 0 missing)

Vite symlink check by file (`vite.config.ts:309, 319`): `publicDir: "public"` and `server: { host: "127.0.0.1" }` (no explicit `server.fs.allow` in `vite.config.ts`). Our script passes `server: { port: 5199, strictPort: true, host: "127.0.0.1", fs: { allow: [TREE, "/home/user/workspace/VR-Poker"] } }` to `createServer(...)` -> **YES**, Vite serves what lies behind both symlinks (`node_modules` and `public`).

All 48 static relative outside-`src` references in `src/` (every target verified present by `os.path.exists` / `ls`, **0 missing**):
- `src/main.ts:12` -> `../config/showcase.json` => `config/showcase.json` (PRESENT)
- `src/main.ts:13` -> `../config/look.json` => `config/look.json` (PRESENT)
- `src/world/bench/heads.mjs:19` -> `../../../tools/lib/page.mjs` => `tools/lib/page.mjs` (PRESENT)
- `src/world/bench/heads.mjs:20` -> `../../../tools/lib/paths.mjs` => `tools/lib/paths.mjs` (PRESENT)
- `src/world/bench/men.mjs:23` -> `../../../tools/lib/page.mjs` => `tools/lib/page.mjs` (PRESENT)
- `src/world/bench/men.mjs:24` -> `../../../tools/lib/paths.mjs` => `tools/lib/paths.mjs` (PRESENT)
- `src/world/bench/still.mjs:16` -> `../../../tools/lib/page.mjs` => `tools/lib/page.mjs` (PRESENT)
- `src/world/bench/still.mjs:17` -> `../../../tools/lib/paths.mjs` => `tools/lib/paths.mjs` (PRESENT)
- `src/talk/data.ts:3` -> `../../script/lines.json` => `script/lines.json` (PRESENT)
- `src/talk/data.ts:4` -> `../../script/moments.json` => `script/moments.json` (PRESENT)
- `src/talk/data.ts:5` -> `../../script/shop_events.json` => `script/shop_events.json` (PRESENT)
- `src/sound/book.ts:3` -> `../../sound/sounds.json` => `sound/sounds.json` (PRESENT)
- `src/sound/index.ts:21` -> `../../audio/FORMAT.json` => `audio/FORMAT.json` (PRESENT)
- `src/sound/testing/fadesall.mjs:29` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/fadesall.mjs:30` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/fadeshape.mjs:17` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/fadeshape.mjs:18` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/guardtone.mjs:14` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/guardtone.mjs:15` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/listcheck.mjs:25` -> `../../../tools/lib/src.mjs` => `tools/lib/src.mjs` (PRESENT)
- `src/sound/testing/liveplaced.mjs:15` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/liveplaced.mjs:16` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/mouthguard.mjs:18` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/mouthguard.mjs:19` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/mouthguard.mjs:20` -> `../../../tools/lib/mixer.mjs` => `tools/lib/mixer.mjs` (PRESENT)
- `src/sound/testing/nightend.mjs:19` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/nightend.mjs:20` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/nightguard.mjs:26` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/nightguard.mjs:27` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/peakplaces.mjs:22` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/peakplaces.mjs:23` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/peakplaces.mjs:24` -> `../../../tools/lib/mixer.mjs` => `tools/lib/mixer.mjs` (PRESENT)
- `src/sound/testing/peaks.mjs:6` -> `../../../tools/lib/mixer.mjs` => `tools/lib/mixer.mjs` (PRESENT)
- `src/sound/testing/takepeak.mjs:25` -> `../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/sound/testing/takepeak.mjs:26` -> `../../../tools/lib/frozen.mjs` => `tools/lib/frozen.mjs` (PRESENT)
- `src/sound/testing/takepeak.mjs:27` -> `../../../tools/lib/mixer.mjs` => `tools/lib/mixer.mjs` (PRESENT)
- `src/scenes/sal/built/bench.shots.mjs:19` -> `../../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/scenes/room/room.ts:6` -> `../../../sound/sounds.json` => `sound/sounds.json` (PRESENT)
- `src/scenes/donnie/built/bench.shots.mjs:8` -> `../../../../tools/lib/browser.mjs` => `tools/lib/browser.mjs` (PRESENT)
- `src/faces/rest.ts:4` -> `../../pipeline/blender/sal/sal.json` => `pipeline/blender/sal/sal.json` (PRESENT)
- `src/faces/rest.ts:5` -> `../../pipeline/heads/vince/presets.json` => `pipeline/heads/vince/presets.json` (PRESENT)
- `src/faces/viewer.page.ts:28` -> `../../` => `.` (PRESENT)
- `src/core/config.ts:3` -> `../../config/showcase.json` => `config/showcase.json` (PRESENT)
- `src/core/config.ts:4` -> `../../config/look.json` => `config/look.json` (PRESENT)
- `src/capture/emulated.ts:18` -> `../../tools/emulator/hands-map` => `tools/emulator/hands-map.ts` (PRESENT)
- `src/capture/emulated.ts:19` -> `../../tools/emulator/xr-emulator` => `tools/emulator/xr-emulator.ts` (PRESENT)
- `src/capture/testing/draws.mjs:29` -> `../../../tools/lib/page.mjs` => `tools/lib/page.mjs` (PRESENT)
- `src/capture/testing/draws.mjs:30` -> `../../../tools/lib/paths.mjs` => `tools/lib/paths.mjs` (PRESENT)

Runtime `fetch(...)` / `new URL(...)` paths in `src/` resolve against `public/` (symlinked to `/home/user/workspace/VR-Poker/public`): `audio/manifest.json`, `faces/index.json`, `faces/<id>.json`, `models/room/room.<set>.light.json`, `baked/manifest.json`, `lobby-still.json`, and tier GLBs.

## (b) Every Added File's Blob Hash vs `07307998` (MEASURED: 9 files, 0 mismatches)

- `audio/FORMAT.json`: `32db6a0b515180eb46200ead3eaf40f857f2bd29` == `32db6a0b515180eb46200ead3eaf40f857f2bd29` (MATCH)
- `script/lines.json`: `03b94527a9d439330998bc5d8968d482299c4f16` == `03b94527a9d439330998bc5d8968d482299c4f16` (MATCH)
- `script/moments.json`: `7c32903545f243a2d328db08936084c095736931` == `7c32903545f243a2d328db08936084c095736931` (MATCH)
- `script/shop_events.json`: `2f09966daa065e1de3f9e6eb38b0efce69dbd213` == `2f09966daa065e1de3f9e6eb38b0efce69dbd213` (MATCH)
- `sound/sounds.json`: `ab73fe24356eb888a3436214ee20874e24f9e650` == `ab73fe24356eb888a3436214ee20874e24f9e650` (MATCH)
- `pipeline/blender/sal/sal.json`: `7e7ba138056f32391b296e71f7a1a1c7bfbdccfa` == `7e7ba138056f32391b296e71f7a1a1c7bfbdccfa` (MATCH)
- `pipeline/heads/vince/presets.json`: `743de1d9656cd1f633bac61201ce3d2aa567c49f` == `743de1d9656cd1f633bac61201ce3d2aa567c49f` (MATCH)
- `tools/emulator/hands-map.ts`: `452e8f004856b39c2b5ffb91add2b70349d31c7a` == `452e8f004856b39c2b5ffb91add2b70349d31c7a` (MATCH)
- `tools/emulator/xr-emulator.ts`: `29639b607261cf905accb09d5306263aa3ceb4e7` == `29639b607261cf905accb09d5306263aa3ceb4e7` (MATCH)

## (c) Script Line Changed from `1348288f29`
- `scratch/world_light_b7623/run_b7623.mjs` line 62 (`createServer` options): changed `server: { port: 5199, strictPort: true, host: "127.0.0.1" },` to `server: { port: 5199, strictPort: true, host: "127.0.0.1", fs: { allow: [TREE, "/home/user/workspace/VR-Poker"] } },`. No other line changed.

## (d) Pre-Launch Resources (MEASURED)
- `pgrep`: `1` (`== 0`)
- Available memory: `6072 MB` (`>= 1,800 MB`)
- Disk free: `/` `1869 MB` (`>= 1,000 MB`), `/dev/shm` `2876 MB`

## (e) Seconds Forecast Anew (with Start 1's 35 s beside it)
- **Start 1 (MEASURED)**: `~35 s` wall time (`0.52 s` Vite up, module-resolution errors at `~2 s`, stopped before any WebGL draw).
- **Start 2 forecast (RECKONED)**: low **`95 s`**, high **`150 s`** (`<= 160 s`, so **`timeout 188`** = `1.25 * 150 s`). Box and L/R forecasts unchanged from `PAPER_b7623_prelaunch_world_light.md` (`1348288f29`).
