# B7835 Follow-Up Paper 20 (FOUND, NOT MENDED): Why Start 1 Film Hit `MemAvailable = 2,967 MB` (`33 MB` Below `3,000 MB`)

Date: 2026-12-14 (~12:56 PM MST)
Order: B7831 Item 2(iv) + B7834 (batched into 1:25 PM roll-up; NO removal done)
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API; read-only `du -sm /dev/shm/*` and `/proc/meminfo`)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 1**: `/dev/shm` `Shmem` (`~1,264 MB`) subtracts directly from `MemAvailable`, leaving only `~33 MB` less headroom than B7811 (`memLeast = 3,251 MB`) when Vite cache + Chromium + SwiftShader peak on film.
  - Outcome: **STOOD** (`MEASURED`: `Shmem = 1,295,100 kB` = `1,264 MB`, of which `/dev/shm/work_bfa3d3fa` is `1,006 MB` and **20 `b7*_out` directories** hold **`258 MB`**; `MemAvailable` idle = `6,032 MB`, so a `~3,065 MB` film Chromium + SwiftShader peak lands at `2,967 MB`, `33 MB` under `3,000 MB`).

---

## 2. `/dev/shm` Breakdown (`MEASURED`, NO removal performed)

- `/dev/shm/work_bfa3d3fa`: `1,006 MB`
- Kept active stills (`b7783_out` 19 MB, `b7794_out` 19 MB, `b7805_out` 19 MB, `b7811_film_out` 19 MB): `76 MB`
- `b7835_out` (partial Vite cache from cut Start 1): `8 MB`
- 15 older `b7623_out`..`b7768_out` directories: **`174 MB`**

**Paper note (NOT done without ruling)**: Moving Vite `cacheDir` to `/tmp` (`~16 MB` saved) and, if granted by the lead, clearing the 15 pre-B7783 `/dev/shm/b76*_out`..`b7768_out` directories + `b7835_out` (`~182 MB` `Shmem` freed) would raise idle `MemAvailable` from `6,032 MB` to **`~6,214 MB`**, giving film Start 1 `memLeast ~ 3,150 MB` (`+150 MB` above the `3,000 MB` floor).
