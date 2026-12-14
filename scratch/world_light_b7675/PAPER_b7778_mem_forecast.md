# B7778 Item 5 Paper — Memory Floor Analysis for a 4-Still Start & Forecast for 1 Still per Start (On Paper Only, No Start)

- **Timestamp (MT)**: `2026-12-14 09:27 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; forecast only; no start is asked by it; zero edits under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`).

---

## 1. Memory Available Before and After Still 1 as Logged (`MEASURED`)

- **B7771 single start (`09e1f1a174`, Dec 13, `EXIT_CODE=1` at `FLOOR_MEM`)**:
  - `MemAvailable` before start: **`5,018 MB`** (`MemTotal = 7,957 MB`, `/dev/shm` free `2,021 MB`).
  - `MemAvailable` right after Still 1 (`v1_film_neck.png`, `1280x720` film, before `ctx.close()`): **`2,472 MB`** (transient drop **`2,546 MB`**, tripped the `3,000 MB` floor by `528 MB`).
  - `MemAvailable` after Chromium exited: **`5,011 MB`** (full recovery; 0 leak).
- **Comparison with `B7744` (`PAPER_b7744_result.md`, 4 seat stills, `exit 0` in `213.10 s`)**:
  - `MemAvailable` before start: **`5,727 MB`** (`/dev/shm` free `2,772 MB`, `709 MB` higher than `B7771`).
  - Lowest `MemAvailable` across all 4 stills (`memLeast`): **`3,117 MB`** (transient drop **`2,610 MB`** — nearly identical to `B7771`'s `2,546 MB` — staying `117 MB` above the `3,000 MB` floor).

---

## 2. What Else Ran / Held RAM on the Machine (`MEASURED`)

- **Processes (`ps -eo pid,ppid,rss,comm --sort=-rss`, no other Chromium or Vite)**:
  - `node` (`pid 9881`): `283 MB` RSS; `falcon-sensor-b`: `229 MB` RSS; `python3`, `spaced-svc`, `spaced-fsworker`, `asi_exec`, `systemd`: `~95 MB` combined RSS (`~607 MB` total baseline processes).
- **Why `MemAvailable` was `709 MB` lower in `B7771` than `B7744` (`Shmem = 1,961 MB` in `/proc/meminfo`)**:
  - `/dev/shm` is RAM-backed `tmpfs` holding **`1,961 MB`** of files:
    - `/dev/shm/work_bfa3d3fa`: **`1,639 MB`** (grew after adding the `75 MB` scratch `references/approved` copy and branch checkouts).
    - `15` accumulated `/dev/shm/b76*_out` and `/dev/shm/b77*_out` output/Vite-cache folders: **`325 MB`** total.

---

## 3. What a 4-Still Start Needs to Stay Over the `3,000 MB` Floor (`RECKONED`)

- Because one `1280x720` film still transiently consumes **`~2,550–2,610 MB`** while its WebGL page context is open, staying strictly above `3,000 MB` throughout a 4-still start requires **`MemAvailable >= 5,650 MB`** before launch (same gate as `B7744`'s `5,727 MB`).
- Reclaiming **`~600–700 MB`** of `/dev/shm` `tmpfs` RAM before launch (removing old `/dev/shm/b76*_out` / `b77*_out` Vite caches and obsolete PNGs `~300 MB`, plus keeping `work_bfa3d3fa` lean `~300–400 MB`) restores `MemAvailable` from `~5,010–5,123 MB` back to `~5,700+ MB`, giving **`~100–150 MB`** real headroom above `3,000 MB` during every film draw.

---

## 4. Forecast for One Still to a Start (`RECKONED`, Forecast Only — No Start Asked)

- **Film still (`1280x720`, 1 still per start)**:
  - Splitting 4 stills into 1 still per start does **not** reduce the single-still peak (`2,546 MB` occurred on Still 1 alone).
  - At current `MemAvailable` (`5,010–5,123 MB`) without reclaiming `/dev/shm` `tmpfs`: forecast minimum `MemAvailable` **`~2,470–2,575 MB`** (**under** the `3,000 MB` floor by `~425–530 MB`).
  - After reclaiming `~600+ MB` of `/dev/shm` `tmpfs` (`MemAvailable >= 5,650 MB`): forecast minimum `MemAvailable` **`~3,050–3,150 MB`** (**over** the `3,000 MB` floor, `~85 s` per film start).
- **Rough still (`1280x720`, 1 still per start)**:
  - Smaller assets and no film post-pass (`~1,500–1,900 MB` transient peak, `RECKONED`): even at current `MemAvailable` (`5,123 MB`), forecast minimum `MemAvailable` **`~3,200–3,600 MB`** (**over** the `3,000 MB` floor, `~18 s` per rough start).
