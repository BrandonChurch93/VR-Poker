# B7850 Item 3(a)–(b) Pre-Copy Verification Print (`/dev/shm/work_bfa3d3fa`)

Date: 2026-12-14 (~1:34 PM MST)
Order: B7850 Item 3(a)–(b) ("each step printed and the print pushed as paper before anything further")
Branch: `agent/world-light-b7768-neck` (pushed BEFORE any copy or removal)

---

## 3(a) Ownership, Open Files, and `.git` Dependency (`MEASURED`)

- Owner & path: `drwxr-xr-x 14 user user 560 Dec 14 18:12 /dev/shm/work_bfa3d3fa` (created solely by this world-light builder session; contains only our own world-light scratch branches `agent/world-light-*` and `agent/whole-game-upper`).
- Open file descriptors in `/proc/[0-9]*/fd` referencing `work_bfa3d3fa`: **`0`** (`pgrep -af "chromium|chrome|vite|node" | wc -l` = **`0`**).
- Do our draw tools (`/tmp/run_b7840_draw.mjs`, `tools/lib/browser.mjs`, `vite.config.ts`) read `.git` in the tree they draw from?: **`NO`** (`rg -n "\.git|git "` printed `NO_GIT_READ_IN_DRAW_TOOLS`).

---

## 3(b) Every Branch, Stash, and Working-Tree Diff Verified on Remote (`MEASURED`)

- `git stash list`: empty (`0` lines).
- Local branches vs GitHub remote (`gh api`):
  - `agent/whole-game-upper`: local `07307998cb2eca1b0b812caa47e09c7a6c1c002a` == remote `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`identical`).
  - `agent/world-light-b7623-paper`: local `61345e2` == remote `61345e2fce160985b9ca91c6a4ff7273c1601829` (`identical`).
  - `agent/world-light-b7675-scratch`: local `606f775` == remote `606f7753bd6f1ac7c9ac6bc07a3a462b20426174` (`identical`).
  - `agent/world-light-b7768-neck`: local `197f846` is an ancestor of remote `c0764b31d9c1206b823392985f84044c19c8ff42` (`ahead` — all subsequent papers pushed on remote).
- `git status --short`:
  - `M src/world/lights.ts` — git blob sha `b262775e21b84e83b0f8c364724c0a2d7a649c1d` == remote `agent/world-light-b7835-knees` (`38ed4dcb91`, `b262775e21b84e83b0f8c364724c0a2d7a649c1d`); also saved at `/tmp/lights_b7835_knees.ts`.
  - `M pipeline/look/film-lab-record.json` — git blob sha `a693f12361615953ebfa0bce9f79ddca07b80475` == remote `agent/world-light-b7835-knees` (`38ed4dcb91`, `a693f12361615953ebfa0bce9f79ddca07b80475`).
  - Untracked files: **`0`**.
