# B7965 Item 3 Staging List for afe4d92eb1 (/dev/shm/b7965_bodymask_out/work, 25 MB)

## (a) All 28 top-level entries of afe4d92eb1 (gh api git/trees/afe4d92eb1; MB in home clone)
- Copied (12 entries, real files): index.html (<1), package.json (<1), vite.config.ts (<1), tsconfig.json (<1), config/ (1), script/ (1), sound/ (1), src/ (10, lights.ts from afe4d92eb1), tests/ (13), tools/ (2); plus partial real-file copies audio/FORMAT.json (<1 of 630) and pipeline/{blender/sal/sal.json,look/film-lab-record.json} (<1 of 4116).
- Linked (1 tracked + 2 untracked, runtime-only): public/ (230, frozenSite passes publicToo:false, served by serveDirs), node_modules/ (npm packages), .tools/ (browser binary).
- Left out (15 entries; verified unread by rg over src/, tests/world.sal.bodymask*, tools/lib/{frozen,paths,browser}.mjs, vite.config.ts, index.html): .gitignore (<1), .vercelignore (<1), AGENTS.md (<1), ASSETS.md (<1), CREDITS.md (<1), FILMING.md (<1), README.md (<1), kit/ (41), out/ (30, fresh out/work created), package-lock.json (<1), parts/ (1), references/ (309), scratch/ (0), scripts/ (1), vercel.json (<1).

## (b) Every import in src/ that leaves src/ (python AST/regex scan; all PRESENT by test -e)
- src/sound/index.ts:21 -> audio/FORMAT.json [PRESENT]
- src/core/config.ts:3-4, src/main.ts:12-13 -> config/showcase.json, config/look.json [PRESENT]
- src/faces/rest.ts:4 -> pipeline/blender/sal/sal.json [PRESENT]
- src/talk/data.ts:3-5 -> script/lines.json, script/moments.json, script/shop_events.json [PRESENT]
- src/sound/book.ts:3, src/scenes/room/room.ts:6 -> sound/sounds.json [PRESENT]
- src/capture/emulated.ts:18-19 -> tools/emulator/hands-map.ts, tools/emulator/xr-emulator.ts [PRESENT]
- src/{capture,scenes,sound,world}/testing|bench/*.mjs -> tools/lib/{browser,frozen,mixer,page,paths,src}.mjs [PRESENT]

## (c) Reads outside src/ by test and tools/lib/frozen.mjs (all PRESENT by test -e)
- tests/world.sal.bodymask.helpers.ts:17 -> pipeline/look/film-lab-record.json [PRESENT]
- tests/world.sal.bodymask.test.ts:23-27 -> public/assets/men/sal-{body,head}.film.glb, public/models/{room/room,table/table}.film.glb, config/look.json [PRESENT]
- tools/lib/frozen.mjs:50,63,110 -> index.html (test -f TRUE, test -L FALSE), vite.config.ts, public/ (served via serveDirs) [PRESENT]
- tools/lib/paths.mjs:62 -> .tools/browsers [PRESENT]; vite.config.ts:95 -> config/showcase.json [PRESENT]
