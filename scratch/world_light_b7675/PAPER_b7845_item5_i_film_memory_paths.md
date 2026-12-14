# B7845 Item 5(i) Paper (No Start, Nothing Removed): What Would Let ONE Film Start Come Home Above the `3,000 MB` Floor & `3,300 MB` Gate

Date: 2026-12-14 (~1:24 PM MST)
Order: B7845 Item 5(i) ("what would let ONE film start come home above the floor: what the 2,942 to 3,065 MB is made of by your prints (the browser, the room, the film tier's own buffers); whether one still in a start instead of two changes it; whether the tree you draw from could stand on / inside the 1,000 MB floor there, with the sum; each way with its sum and what it costs. I rule after it.")
Branch: `agent/world-light-b7768-neck` (read-only analysis; no start, nothing removed)

---

## 1. What the `2,942–3,065 MB` Film Peak Is Made Of (`MEASURED` + `RECKONED`)

- **Rough 2-still baseline (`B7840 Item 3`, `MEASURED`)**: **`1,835 MB`** (`5,897 -> 4,062 MB`) for Vite dev server + headless Chromium + SwiftShader CPU rasterizer + rough GLB meshes/textures.
- **Film-tier incremental peak over rough (`MEASURED`)**: **`+1,107 to +1,230 MB`** (`2,942 - 1,835` to `3,065 - 1,835`), observed at `24.0 s` during Still 1 under 1-second polling:
  - In-page WebGL allocations (`MEASURED` in `/tmp/glmem_after.json`): **`332.88 MB`** (`141` textures = `259.05 MB` [table `88.15 MB`, page words `32.0 MB`, hands `30.4 MB`, Sal `23.43 MB`, room `23.29 MB`, unwalked `21.09 MB`, Vince `19.04 MB`, Donnie `11.41 MB`, frame `8.0 MB`, smoke `1.33 MB`], renderbuffers `45.70 MB`, `4x` MSAA `1280x720` canvas `28.13 MB`, `69` shader programs, `197,088` triangles).
  - Software WebGL multiplier (`RECKONED`): because headless Chromium uses CPU SwiftShader, decoded film textures, mipmaps, MSAA renderbuffers, and LLVM JIT shader compilation temporarily allocate `~2.5–3.5x` the raw GL footprint (`~1.1–1.2 GB` above rough) during Still 1 load.
  - Per-PID RSS split (`browser` vs `gpu-process` vs `renderer` vs `vite`) at `t = 24 s` was not logged (`NOT KNOWN` at PID granularity; total drop `2,942–3,065 MB` is `MEASURED`).

---

## 2. Does One Still per Start Instead of Two Change Peak Memory? — **NO (`MEASURED`)**

- `B7771` (`PAPER_b7778_mem_forecast.md`) dropped `2,546 MB` on **Still 1 alone** before Still 2 opened.
- `B7835 Start 1` hit `2,967 MB` (`2,942–3,065 MB` use) at **`24.0 s` during Still 1** (`0` stills finished).
- Because Still 1 closes its browser context and Vite server before Still 2 opens, splitting 2 stills into 1 still per start saves **`0 MB`** of peak RAM and doubles launch overhead.

---

## 3. `/dev/shm/work_bfa3d3fa` (`1,006 MB`) Breakdown (`MEASURED`)

- `.git`: **`620 MB`**
- Working files without `.git`: **`386 MB`** (`public` `230 MB`, `references` `75 MB`, `pipeline` `49 MB`, `tests` `15 MB`, `src` `11 MB`, `tools` `6 MB`, `scratch` `2 MB`, `node_modules` `0 MB` symlink).
- Current free space (`MEASURED`): `/` = **`1,818 MB`**, `/dev/shm` = **`2,712 MB`**, `MemAvailable` = **`5,909 MB`**.

---

## 4. Every Option, Its Exact Sum, and Its Cost (`MEASURED` + `RECKONED`)

| Way | `/` Free After (Floor `1,000 MB`) | `MemAvailable` Before Film | Film Gate Sum (vs `2,942` / `3,065 MB`; Gate `3,300 MB`) | Verdict & Cost |
| --- | --- | --- | --- | --- |
| **Way 1**: Move `/dev/shm/work_bfa3d3fa` as-is (`1,006 MB`) onto `/` | `1,818 - 1,006` = **`812 MB`** (**FAIL**, `-188 MB`) | `~6,915 MB` | `3,973 / 3,850 MB` | **NOT VIABLE** — breaks `/` `1,000 MB` floor. |
| **Way 2**: Copy ONLY non-`.git` working files (`386 MB`, at exact `07307998cb` + `38ed4dcb91` `lights.ts`) to `/tmp/work_draw` on `/`, then remove `/dev/shm/work_bfa3d3fa` (`1,006 MB`, after verifying `0` unpushed commits) | `1,818 - 386` = **`1,432 MB`** (**PASS**, `+432 MB`) | **`~6,915 MB`** | **`3,973 MB` / `3,850 MB`** (**PASS**, `+550..673 MB` above `3,300 MB` gate, `+850..973 MB` above `3,000 MB` floor) | **VIABLE (RECOMMENDED)**. Cost: `386 MB` on `/` (reclaimable after draw); `/tmp/work_draw` has no `.git` folder (commits go via GitHub API or fresh blobless clone if needed). Keeps home `/home/user/workspace/VR-Poker` 100% untouched. |
| **Way 3**: Remove only the 20 older `/dev/shm/b7*_out` folders (`258 MB`), keep `/dev/shm/work_bfa3d3fa` | `1,818 MB` | `~6,167 MB` | `3,225 / 3,102 MB` (**FAIL**, `-75..-198 MB`) | **NOT VIABLE** — fails `3,300 MB` gate. |
| **Way 4**: Draw from home repo `/home/user/workspace/VR-Poker` | `1,818 MB` | `~6,915 MB` | — | **NOT VIABLE** — home `HEAD` is `9724e90317` (not `07307998cb`) and home stays untouched. |
