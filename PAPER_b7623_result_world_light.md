# B7623 — World Light Builder Post-Run Paper (STOPPED ON FIRST START — NO RETRY)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Pre-launch commit**: `1348288f29a99f03c90feffecc906bea5aa9180b` (`agent/world-light-b7623-paper`)
- **Status**: **STOPPED / FAILED ON START 1 (NO RETRY)** per B7621 (6) & B7623 (6). Zero stills drawn; nothing under `src`, `config`, or `tests` edited; no build; no film; nothing named, offered, or laid; no bar MET.
- **Guard check** (MEASURED): All hashes, counts, and names in B7623 match `PAPER_b7621_world_light.md` (`541ae2e21d947e268c753542d159a9f52fa3a78c`).

## Run Facts (MEASURED)
- **Pre-launch gates**: `pgrep = 0`, `mem = 7,144 MB` (`>= 1,800 MB`), `/` free `1,869 MB` (`>= 1,000 MB`).
- **Exit code**: `143` (terminated via `SIGTERM` after Vite immediately hit unrecoverable module-resolution errors on page load 1, rather than sitting idle on the 120 s `waitForFunction` timeout).
- **Seconds**: ~`35 s` wall time (Vite server up at `0.52 s`; module-resolution errors at `~2 s`; terminated cleanly; no retry).
- **Memory before / least / after**: before `7,059 MB` (at server up, `7,144 MB` at gate check), least `~7,059 MB` (no WebGL scene rendered), after `7,141 MB`.
- **`pgrep` after**: `0`.
- **Root free after**: `/` `1,869 MB`, `/dev/shm` `3,914 MB`.
- **Served text readback**: **NOT PROVEN** (page never reached `window.vrPoker.ready` because Vite failed to resolve imports).
- **Box means / L over R / diff px**: **NONE / NOT MEASURED** (0 of 4 stills drawn).

## Root Cause (MEASURED from Vite log & static `rg` on `07307998` `src/`)
Our sparse checkout copy into `/dev/shm/b7623_tree` included only `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `src/`, `config/`, `tools/lib/`, plus symlinks to `node_modules` and `public/`. It omitted 5 small non-`src` directories that `src/` statically imports at Vite transform time:
1. `audio/FORMAT.json` (`src/sound/index.ts:21`)
2. `script/lines.json`, `script/moments.json`, `script/shop_events.json` (`src/talk/data.ts:3-5`)
3. `sound/sounds.json` (`src/sound/book.ts:3`, `src/scenes/room/room.ts:6`)
4. `pipeline/blender/sal/sal.json`, `pipeline/heads/vince/presets.json` (`src/faces/rest.ts:4-5`)
5. `tools/emulator/` (`src/capture/emulated.ts:18-19`)

Adding those 5 directories from `07307998` to `/dev/shm/b7623_tree` is a ~2 MB sparse-checkout addition with zero package installs, ready if a replacement start is granted; we did NOT retry without your word.
