# B7687 Pre-Narrowing List — Top-Level `audio/` in `/dev/shm/work_bfa3d3fa` Only

- **Time (MEASURED)**: `2026-12-13 07:35 AM MST`
- **Branch (MEASURED)**: `agent/world-light-b7675-scratch` (off `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)
- **Action (STATED)**: `git update-index --skip-worktree` + local removal of ONLY these three paths inside `/dev/shm/work_bfa3d3fa` (no commit carries any removal; nothing in `/home/user/workspace/VR-Poker` changes).

## Paths to Narrow (MEASURED)
- `/dev/shm/work_bfa3d3fa/audio/voice`: `356 MB`
- `/dev/shm/work_bfa3d3fa/audio/sfx`: `231 MB`
- `/dev/shm/work_bfa3d3fa/audio/music`: `33 MB`
- **Total**: `620 MB`

## Kept
- `/dev/shm/work_bfa3d3fa/audio/FORMAT.json` (`< 1 MB`), `audio/LEDGER.csv`, `audio/records`, `audio/trials`, and every other path in the scratch tree.

## Named Search & Its One Hit (MEASURED)
- Command: `rg -n '["'\''](\.\./)*audio/' src/ vite.config.ts`
- One top-level `audio/` import hit: `src/sound/index.ts:21:import format from "../../audio/FORMAT.json";`
- (All other matches reference runtime-fetched `public/audio/manifest.json` or URL string keys `"audio/..."`; `public/audio/manifest.json` stays untouched.)
