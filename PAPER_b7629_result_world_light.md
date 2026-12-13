# B7629 — World Light Builder Post-Run Paper (START 2 ENDED AT EXIT 1 — NO RETRY)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Pre-launch commit**: `da4e4c6d45926ca79e7fdce695b89df8bd1febf8` (`agent/world-light-b7623-paper`)
- **Status**: **ENDED AT EXIT 1 (NO RETRY)** per B7629 (4). Zero stills drawn; nothing under `src`, `config`, or `tests` edited; no build; no film; nothing named, offered, or laid; no bar MET; nothing inside `references/approved` touched.
- **Guard check** (MEASURED): All hashes, counts, and names in B7629 match `PAPER_b7623_prelaunch_world_light.md` (`1348288f29`) and `PAPER_b7623_result_world_light.md` (`087782ac93`).

## Run Facts (MEASURED)
- **Pre-launch gates**: `pgrep = 0`, `mem = 6,082 MB` (`>= 1,800 MB`), `/` free `1,869 MB` (`>= 1,000 MB`).
- **Exit code**: `1`
- **Seconds**: **`2.94 s`** (Vite up at `0.13 s`; all modules resolved with 0 Vite import errors; page booted and failed at `src/main.ts:61`).
- **Memory before / least / after**: before `6,009 MB` (at server up; `6,082 MB` at gate check), least **`5,387 MB`**, after `6,095 MB`.
- **`pgrep` after**: `0`.
- **Root free after**: `/` `1,869 MB` (`1,868 MB` at script summary), `/dev/shm` `2,874 MB`.
- **Served text readback**: **NOT PROVEN** (page threw at `src/main.ts:61` before `window.vrPoker.ready`).
- **Box means / L over R / diff px**: **NONE / NOT MEASURED** (0 of 4 stills drawn).

## Root Cause (MEASURED from `run.log`)
Vite resolved every import cleanly (zero Vite errors). On page boot, `src/main.ts:61` ran `config/showcase.json`'s startup check (implemented in `vite.config.ts` / virtual module checking `references/approved/`), which reported all 14 approved picture paths missing in `/dev/shm/b7623_tree` (`references/approved/VR Poker - R4 P1..H5`):
```
Error: config/showcase.json failed its startup check (14):
- config: the approved picture P1 is missing (references/approved/VR Poker - R4 P1 - 2400x1792.png)
... (P1..P3, F1..F3, L, V1..V3, T, H3..H5)
    at fail (http://127.0.0.1:5199/src/main.ts:46:31)
    at http://127.0.0.1:5199/src/main.ts:61:2
```
We did not include or symlink `references/approved` in `/dev/shm/b7623_tree` because B7621/B7623/B7629 prohibit touching anything inside `references/approved`, and our static `rg` over `src/` did not see the `vite.config.ts` virtual-module check on `references/approved/`. We did NOT retry.
