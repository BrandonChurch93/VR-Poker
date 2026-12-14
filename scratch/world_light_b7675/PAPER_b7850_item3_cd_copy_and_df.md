# B7850 Item 3(c)–(d) Copy & Fresh `df` Print (`/tmp/work_draw`, Before Removal)

Date: 2026-12-14 (~1:35 PM MST)
Order: B7850 Item 3(c)–(d) ("the copy made, its file count and size printed against the source; by a fresh df after the copy / stays over the 1,000 MB floor (you forecast 1,432 MB)... each step printed and the print pushed as paper before anything further")
Branch: `agent/world-light-b7768-neck` (pushed BEFORE Item 3(e) removal)

---

## 3(c) Copy Verification (`MEASURED`)

- Command: `tar -C /dev/shm/work_bfa3d3fa --exclude='.git' -cf - . | tar -C /tmp/work_draw -xf -`
- Source (`/dev/shm/work_bfa3d3fa`, excluding `.git`): **`7,026` files**, **`386 MB`**.
- Destination (`/tmp/work_draw`): **`7,026` files**, **`387 MB`** (`src/world/lights.ts` sha256 `50fe7a5e8a72b07b36adfd5f9890ac465034c180d1b7d57c531c520c668410b4` matches identically).

---

## 3(d) Fresh `df` After Copy (`MEASURED`)

- `/`: **`1,432 MB` free** (`25,189 MB` total, `23,487 MB` used) -> **PASS (`>= 1,000 MB` floor by `+432 MB`; forecast `1,432 MB` STOOD to the exact MB)**.
- `/dev/shm`: **`2,712 MB` free** (`3,979 MB` total, `1,268 MB` used).
