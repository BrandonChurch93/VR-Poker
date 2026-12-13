# B7561 Paper — Ownership & Behavior of `src/faces/headcast.ts`

- Status: **BY FILE AND `git log` ALONE, ZERO STARTS, NO LINE TYPED IN `src/` OR `tests/`** (`STATED`).
- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/`, `tests/`, and all head/mouth files untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c` (untouched).
- Current scratch branch: `origin/scratch/faces-b7357-vince-chin-teeth-read` (at `c58bcf9cac38eac22e0ec1b826a264dce8155bc2` before this paper).
- File read on `0743e0b4`:
  - `src/faces/headcast.ts` (sha256 `2842b5e45be056f9c4160a06efc32b2dfb2e21be2233ab95df45b072f4aabe4c`, lines `1–77`)
  - `src/faces/head.ts` (lines `188–193`)
  - `src/scenes/{sal,vince,donnie}/built/load.ts` (`castShadow` lines)
  - `src/world/lights.ts` (lines `908`, `995–1077`)

## (1) Ownership, Branch Tip & `git log` (`MEASURED` by `git log` & `git diff`)

- **Is `src/faces/headcast.ts` mine today?**: **NO** (as author/maintainer). Although it sits in `src/faces/`, line 3 states *"Written by the table's packer, who counted the frame."* I have never typed in it.
- **My branches and tips**:
  - Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c` (pre-`0743e0b4` snapshot).
  - Scratch branch `origin/scratch/faces-b7357-vince-chin-teeth-read`: `c58bcf9cac38eac22e0ec1b826a264dce8155bc2` (before this paper).
- **Changes not on `0743e0b4`**: **NO** (`git diff 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 -- src/faces/headcast.ts` is empty).
- **Who else has typed in `src/faces/headcast.ts` since `0743e0b4` on my tree**: **NOBODY** (`0` commits since `0743e0b4`). Its full `git log` on `0743e0b4` is 4 commits, all by `Brandon Church` (table's packer, Dec 5–7, 2026): `a4595c51`, `8fe7f9e7`, `6f1d242e`, `c1cc4cf6`.

## (2) What `headcast.ts` Sets on the Nine Head Meshes & Whether the Lamp's Map Draws One (`MEASURED` by file read)

- **What it sets and in which lines**:
  - Called at `src/faces/head.ts:191` (`roughHeadCastsNone(gltf.scene, options.tier)`) before hanging the head on the body.
  - Guard at `src/faces/headcast.ts:67`: `if (tier !== "rough" || cast) return marked;` where `cast` defaults to `HEADS_CAST` (`?headsCast=1` or `VITE_HEADS_CAST=1`, lines `50–56`).
  - Matching predicate at line `59`: `isHeadOrEye(name)` matches `head` and `/^eyeball_[LR](_\d+)?$/` (the 9 head/eyeball meshes across Sal, Vince, Donnie).
  - On each matching mesh (`lines 68–74`), it sets ONLY:
    - **Cast flag**: `mesh.castShadow = false` (line `71`).
    - **Mark**: `mesh.userData.castShadow = false` (line `72`), which the men's loaders (`src/scenes/sal/built/load.ts:48–49`, `vince/built/load.ts:56`, `donnie/built/load.ts:64`) read via `mesh.userData.castShadow !== false` so they do not re-enable `castShadow`.
  - **No layer** (`mesh.layers`) and **no `onBeforeShadow` hook** are set anywhere in `src/faces/headcast.ts`.
  - On `film`, or when `HEADS_CAST` is `true`, line `67` returns `[]` and changes nothing.
- **Would the lamp's map then draw one of the nine?**:
  - On `0743e0b4` untouched with `tier === "rough"` and `HEADS_CAST === false`: **NO** (`0` of the 9 have `castShadow === true`, so the lamp's shadow map draws none of them).
  - **Why turning on the top maps on rough can draw Sal's `head` into the lamp's map**: because `headcast.ts` gates casting solely through the global `mesh.castShadow` boolean (and `src/world/lights.ts:1009` skips `!o.castShadow`), any experiment that turns `castShadow = true` back on for rough heads (e.g. via `?headsCast=1` / `HEADS_CAST = true`, or overriding `castShadow`) so the top maps can draw them also puts them back into the **lamp's** shadow pass — where `src/faces/headcast.ts:11` notes Sal's `head` sits inside the lamp's frustum (1 draw on 342 of 343 frames; Vince's `head` on 1 of 343; Donnie's `head` and the eyeballs on 0). The first mouth's builder's `PAPER_b7552.md` at `2c6726413` is `NOT READ` (not on my tree), so how his rough top-map test enabled `castShadow` is `UNKNOWN` to me.
