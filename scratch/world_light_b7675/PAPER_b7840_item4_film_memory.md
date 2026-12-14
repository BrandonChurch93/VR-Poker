# B7840 Item 4(a)–(b) Film Memory Paper & `3,300 MB` Gate Sum (No Film Start, No `/dev/shm` Removal)

Date: 2026-12-14 (~1:12 PM MST)
Order: B7840 Item 4 ("(a) your memory paper is pushed: for each film start of this draw that you hold a print of, MemAvailable just before, the least read, so its use (the cut start counts with what it had used at 24 s); what /dev/shm held at each; one line on why this start read lower than the others, or NOT KNOWN. (b) MemAvailable read just before the retry, less the MOST any of those starts used, leaves 3,300 MB or more... If (b) still does not hold: no film start. Say so with the sum in your roll-up; the film half of the sheet waits and I tell Brandon why.")
Branch: `agent/world-light-b7768-neck`

---

## 1. All Film Starts We Hold Prints Of (`MEASURED`, `MemTotal = 7,957 MB`, `/dev/shm` size `3,979 MB`)

| Film Start (Source Paper) | `MemAvailable` Before | `memLeast` | Use (`before - least`) | `/dev/shm` Held (`3,979 - free`) | Notes |
| --- | --- | --- | --- | --- | --- |
| **B7744** (4 stills, `PAPER_b7778_mem_forecast.md`) | `5,727 MB` | `3,117 MB` | **`2,610 MB`** | `1,207 MB` (`free 2,772 MB`) | Polled between stills; `EXIT=0` |
| **B7771** (Still 1 cut at `FLOOR_MEM`, `PAPER_b7778_mem_forecast.md`) | `5,018 MB` | `2,472 MB` | **`2,546 MB`** | `1,958 MB` (`free 2,021 MB`, `Shmem 1,961 MB`) | Polled after Still 1; `EXIT=1` |
| **B7815 / B7811** (2 stills, `PAPER_b7815_prestart.md` + `PAPER_b7815_film_result.md`) | `5,953 MB` (pre-start) / `5,945 MB` (at launch) | `3,251 MB` | **`2,702 MB`** (`2,694 MB` from launch) | `1,245 MB` before (`shmLeast 2,723 MB` -> `1,256 MB` held) | `EXIT=0` in `177.40 s` |
| **B7835 Start 0** (`record-film-lab.mjs`, film + rough browser start) | `NOT LOGGED` (idle window `5,909–6,032 MB`) | `3,067 MB` | `~2,842–2,965 MB` (`RECKONED` from idle range) | `1,257 MB` (`shmLeast 2,722 MB`) | `EXIT=0` in `200.09 s` (1-sec watcher) |
| **B7835 Start 1** (2-still film draw, CUT at `24.0 s`) | `NOT LOGGED` at launch; idle right after cleanup = `5,909 MB`, idle prior = `6,032 MB` | **`2,967 MB`** | **`2,942 MB`** (from `5,909`) to **`3,065 MB`** (from `6,032`) | **`1,265 MB`** (`shmLeast 2,714 MB`, `Shmem 1,264 MB`) | **CUT** at `24.0 s` (`FLOOR_MEM < 3,000 MB`, 1-sec watcher) |

### Why B7835 Start 1 Read Lower Than B7744 / B7771 / B7815 (One Line)

B7835 Start 1 ran a 1-second floor watcher that caught Chromium + SwiftShader's transient shader-compile / texture-upload peak during Still 1 (`+240..363 MB` above earlier between-still/coarse polls), on top of `+20..58 MB` more `/dev/shm` `Shmem` (`1,265 MB` vs `1,207–1,245 MB`); any further Chromium/SwiftShader transient variance beyond 1-second sampling is `NOT KNOWN`.

---

## 2. B7840 Item 4(b) `3,300 MB` Gate Sum (`MEASURED` -> **DOES NOT HOLD; NO FILM START**)

- **Current `MemAvailable`**: **`5,909 MB`** (`Shmem = 1,268 MB`, `/dev/shm` free `2,712 MB`, `/` free `1,818 MB`, `pgrep = 0`).
- **MOST any film start used**: **`2,942 MB`** (conservative lower bound of B7835 Start 1 from `5,909 MB` idle) to **`3,065 MB`** (from `6,032 MB` idle).
- **As things stand**:
  - `5,909 MB - 2,942 MB` = **`2,967 MB < 3,300 MB`** (**FAILS** by `333 MB`).
  - `5,909 MB - 3,065 MB` = **`2,844 MB < 3,300 MB`** (**FAILS** by `456 MB`).
- **Maximum reclaimable `/dev/shm` under Item 4 rules** (cannot remove `/dev/shm/work_bfa3d3fa` `1,006 MB` because it is the tree we draw from):
  - All 20 older `/dev/shm/b7*_out` folders (`b7623_out`..`b7835_out`) total **`258 MB`** (`b7840_rough_out` is `4 MB`).
  - Even if all `258 MB` were removed, `MemAvailable` would rise to at most **`5,909 + 258 = 6,167 MB`**:
    - `6,167 MB - 2,942 MB` = **`3,225 MB < 3,300 MB`** (**STILL FAILS** by `75 MB`).
    - `6,167 MB - 3,065 MB` = **`3,102 MB < 3,300 MB`** (**STILL FAILS** by `198 MB`).
- **Decision per B7840 Item 4**: **NO `/dev/shm` folders removed** (removing kept stills cannot satisfy the `3,300 MB` gate) and **NO film start run**. The rough-alone sheet (`63719ea4b1`, `scratch/world_light_b7675/b7840_rough_knees_sheet.jpg`) stands as delivered, and the film half waits.
