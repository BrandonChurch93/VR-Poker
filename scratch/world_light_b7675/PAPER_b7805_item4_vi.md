# B7805 Item 4 (vi) Paper — Lighter Copy of `/dev/shm/work_bfa3d3fa` (On Paper Only, Nothing Removed)

- **Timestamp (MT)**: `2026-12-14 10:41 MST` (`MEASURED`)
- **Action status**: **ON PAPER ONLY — NOT DONE until the lead rules. Zero files or folders removed; zero repo files edited.** (`MEASURED`)

---

## Pre-Read Forecast (cast before inspecting `/dev/shm/work_bfa3d3fa`)

1. **Current breakdown of `1,640 MB`**: `.git` objects `1,150–1,450 MB`; checked-out work tree `150–450 MB`.
2. **Lighter copy weight in `/dev/shm`**: `120–350 MB` (`--depth 1` shallow single-branch clone) or `50–180 MB` (with `--reference /home/user/workspace/VR-Poker`).
3. **Film sum (`MemAvailable - 2,610`) after swap**: **>= `3,000 MB`** (`~3,990–4,230 MB`), YES.
4. **What would be lost with old copy**: `0` unpushed refs on our branch, `0` stashes, local reflogs (`HEAD` + branch reflogs) lost.

---

## 1. Exact Measured Breakdown of `/dev/shm/work_bfa3d3fa` (`MEASURED`)

Total size: **`1,641 MB`** in `/dev/shm` (`tmpfs`, RAM-backed).

- **`.git` directory**: **`620 MB`** (`37.8%`)
  - Packed objects (`git count-objects -vH`): `10,706` objects in `2` packs = **`609.46 MiB`**
  - Loose objects: `345` objects = **`7.14 MiB`** (`0` garbage, `0` prune-packable)
  - Index, refs, logs, config: **`~3.4 MB`**
- **Checked-out work tree (`du -sm --exclude=.git .`)**: **`1,022 MB`** (`62.2%`)
  - `audio/`: **`637 MB`** (in sparse-checkout; unused by headless silent lighting captures)
  - `public/`: **`230 MB`** (`public/audio` **`99 MB`**, `public/models` `52 MB`, `public/assets` `51 MB`, `public/baked` `24 MB`, `public/faces` `5 MB`)
  - `references/approved/`: **`75 MB`** (scratch copy of the 15 approved pictures; home repo `/home/user/workspace/VR-Poker/references/approved` is untouched)
  - `pipeline/`: **`49 MB`**
  - `tests/`: **`15 MB`**
  - `src/`: **`11 MB`**
  - `tools/`: **`6 MB`**
  - `scratch/`: **`2 MB`**
  - Root config/docs (`config/`, `sound/`, `script/`, `package*.json`, etc.): **`~6 MB`**
  - `node_modules`: **`0 MB`** (symlink `-> /home/user/workspace/VR-Poker/node_modules`)

*(Forecast 1 verdict: **FELL** — `.git` is `620 MB` and the work tree is `1,022 MB`, dominated by `637 MB` `audio/` and `99 MB` `public/audio/`.)*

---

## 2. What a Lighter Copy Would Weigh in `/dev/shm` (`RECKONED` from `MEASURED` sizes)

Dropping `audio/` (`637 MB`) and `public/audio/` (`99 MB`) from sparse-checkout leaves **`296 MB`** of work tree (including the `75 MB` `references/approved` copy, or **`221 MB`** without it; `node_modules` stays a `0 MB` symlink):

| Lighter-copy layout (on `agent/world-light-b7768-neck`) | Work tree | `.git` in `/dev/shm` | Total in `/dev/shm` | Freed vs `1,641 MB` |
|---|---:|---:|---:|---:|
| **A. Standalone `--depth 1 --filter=blob:none --sparse`** (drops `audio/`, `public/audio/`; keeps `references/approved` copy) | `296 MB` | `~125–175 MB` | **`~420–470 MB`** | **`~1,170–1,220 MB`** |
| **B. `--reference /home/user/workspace/VR-Poker --shared --sparse`** (borrows `.git/objects` read-only from home repo on `/`; keeps `references/approved` copy) | `296 MB` | `~5 MB` | **`~301 MB`** | **`~1,340 MB`** |
| **C. Minimal sparse trim only** (in-place `sparse-checkout` dropping `audio/` + `public/audio/`, `.git` untouched at `620 MB`) | `296 MB` | `620 MB` | **`916 MB`** | **`725 MB`** |

*(Forecast 2 verdict: **FELL slightly low** — standalone Option A is `~420–470 MB` and `--reference` Option B is `~301 MB`, because `public/{models,assets,baked,faces}` `132 MB` + `pipeline/` `49 MB` + `references/approved/` `75 MB` already weigh `256 MB`.)*

---

## 3. Would the Film Sum Then Read `3,000 MB` or More? (`RECKONED` from `MEASURED` baseline)

- **Current baseline (`MEASURED`)**: `MemAvailable = 5,290 MB` (`5,290 - 2,610 = 2,680 MB`, short of `3,000 MB` by **`320 MB`**).
- Because `/dev/shm` is RAM-backed `tmpfs`, freeing `X MB` from `/dev/shm` returns `X MB` to `MemAvailable`:
  - **Option A (`~420–470 MB`, frees `~1,170–1,220 MB`)**: `MemAvailable ≈ 6,460–6,510 MB` -> film sum **`~3,850–3,900 MB`** (**YES, `+850 to +900 MB` above `3,000 MB`**).
  - **Option B (`~301 MB`, frees `~1,340 MB`)**: `MemAvailable ≈ 6,630 MB` -> film sum **`~4,020 MB`** (**YES, `+1,020 MB` above `3,000 MB`**).
  - **Option C (`916 MB`, frees `725 MB`, no copy swap needed)**: `MemAvailable ≈ 6,015 MB` -> film sum **`~3,405 MB`** (**YES, `+405 MB` above `3,000 MB`**).

*(Forecast 3 verdict: **STOOD** — all three variants put the film sum well above `3,000 MB`.)*

---

## 4. What Would Be Lost With the Old Copy — Every Item Named (`MEASURED`)

- **Unpushed refs**: **NONE (`0`)**. All 4 local branch heads match `origin` to the exact 40-char SHA (`git show-ref` vs `git ls-remote origin`):
  - `refs/heads/agent/whole-game-upper` = `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (on `origin`)
  - `refs/heads/agent/world-light-b7623-paper` = `61345e2fce160985b9ca91c6a4ff7273c1c01829` (on `origin`)
  - `refs/heads/agent/world-light-b7675-scratch` = `606f7753bd6f1ac7c9ac6bc07a3a462b20426174` (on `origin`)
  - `refs/heads/agent/world-light-b7768-neck` = `323b4899119192d79ba7f854cc8066172925d948` (on `origin`)
  - Local tags: **`0`**.
- **Stashes**: **NONE (`0`)** (`git stash list` is empty).
- **Untracked / modified work-tree files**: Only `node_modules` (`0 MB` symlink `-> /home/user/workspace/VR-Poker/node_modules`) and the `75 MB` scratch copy of `references/approved/`. Zero uncommitted edits or untracked scratch files.
- **Reflogs (WOULD BE LOST if the old copy is replaced)**:
  - `HEAD`: **`88` entries** (local commit/checkout history from `1348288` through `323b489`)
  - `refs/heads/agent/whole-game-upper`: **`1` entry**
  - `refs/heads/agent/world-light-b7623-paper`: **`20` entries**
  - `refs/heads/agent/world-light-b7675-scratch`: **`45` entries**
  - `refs/heads/agent/world-light-b7768-neck`: **`21` entries**
  *(Note: all commits pointed to by those reflogs are already pushed on `origin`; only the local reflog trail/timestamps would be lost, and Option C would not even lose the reflogs.)*

*(Forecast 4 verdict: **STOOD** — `0` unpushed refs, `0` stashes, `0` tags, and `5` local reflogs named above would be lost.)*
