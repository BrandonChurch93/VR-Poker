# B7780 Item 4 Paper — `/dev/shm` Inventory (Nothing Deleted) & Rough Neck Material/Pass Check (On Paper Only, No Start)

- **Timestamp (MT)**: `2026-12-14 09:32 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Paper only; zero starts, **nothing deleted or moved**, zero edits under `src/`, `config/`, `tests/`, or `pipeline/`; nothing named, offered, or laid; no bar MET (`STATED`). Rough stays `UNKNOWN`.

---

## 4(i) — Inventory of the 15 `/dev/shm/*_out` Folders and `/dev/shm/work_bfa3d3fa` (`MEASURED`; Nothing Deleted)

Total `/dev/shm` `tmpfs` RAM held: **`1,968 MB`** (`329 MB` across 15 `*_out` folders + `1,639 MB` in `work_bfa3d3fa`). None of the raw PNGs, measure JSONs, or Vite caches inside `/dev/shm/*_out` are committed to any git branch; only the derived JPEG contact sheets and Markdown result papers are pushed on `agent/world-light-b7675-scratch` (or `agent/world-light-b7768-neck` for B7771).

| Folder in `/dev/shm` | MB | What It Holds | Papers Citing It as Kept | Same Files on a Branch? |
|---|---:|---|---|---|
| `b7623_out` | 21 | 4 PNGs (`over_base`, `over_changed`, `v1_base`, `v1_changed`), 1 Vite cache | Cited as `v1_base.png` skin-cut ref in `run_b7744.mjs` / `PAPER_b7744_result.md` | No (raw PNGs/cache local only) |
| `b7665_out` | 14 | 2 PNGs (`over_way4`, `v1_way4`), 1 Vite cache | Pre-B7675 way-4 scratch run | No |
| `b7675_out` | 32 | 6 PNGs (`over_film_base`, `over_rough_chg`, `v1_film_base`, `v1_film_base_kept`, `v1_film_chg`, `v1_rough_chg`), 2 Vite caches | `PAPER_b7675_stop.md`, `PAPER_b7695_result.md` | No (sheets/papers only on `b7675-scratch`) |
| `b7695_out` | 21 | 4 PNGs, `measure.json`, 1 Vite cache | `PAPER_b7695_result.md` | No (sheet `b7695_kept_sheet.jpg` on branch) |
| `b7703_out` | 21 | 4 PNGs, `measure.json`, 1 Vite cache | `PAPER_b7703_result.md` | No (sheet `b7703_kept_sheet.jpg` on branch) |
| `b7708_sheen_out` | 13 | 1 PNG (`over_rough_nosheen`), `sheen_measure.json`, 1 Vite cache | `PAPER_b7708_sheen_result.md` | No (sheet `b7708_kept_sheet.jpg` on branch) |
| `b7711_out` | 28 | 4 PNGs (`nosheen` base/chg), `b7713_measure.json`, 2 Vite caches | `PAPER_b7711_result.md`, `PAPER_b7713_result.md` | No (sheets `b7711`/`b7713` on branch) |
| `b7717_out` | 29 | 4 PNGs (`filmsheen` base/chg), `b7717_measure.json`, 2 Vite caches | `PAPER_b7717_result.md` | No (sheet `b7717_kept_sheet.jpg` on branch) |
| `b7722_out` | 28 | 4 PNGs (`w028` base/chg), `b7722_measure.json`, 2 Vite caches | `PAPER_b7722_result.md` | No (sheet `b7722_kept_sheet.jpg` on branch) |
| `b7727_out` | 28 | 4 PNGs (`w028_b130`), `b7727_measure.json`, 2 Vite caches | `PAPER_b7727_result.md` | No (sheet `b7727_kept_sheet.jpg` on branch) |
| `b7730_out` | 28 | 4 PNGs (`b7739`), `b7739_measure.json`, 2 Vite caches | `PAPER_b7739_result.md` | No (sheet `b7739_kept_sheet.jpg` on branch) |
| `b7744_out` | 22 | 4 PNGs (`v1_film_base`, `v1_film_chg_b7744`, `v1_rough_base_w028`, `v1_rough_chg_b7744`), `b7744_measure.json`, 2 Vite caches | `PAPER_b7744_result.md`, `PAPER_b7771_result.md`, `PAPER_b7778_neck_read.md`, `PAPER_b7780_cut_and_box.md` (**active `07307998` film baseline `v1_film_base.png`**) | No (sheet `b7744_kept_sheet.jpg` on branch) |
| `b7751_out` | 16 | 3 PNGs (`over_film_chg_b7751`, `v1_film_chg_b7751`, `v1_rough_chg_b7751`), `b7751_measure.json`, 1 Vite cache | `PAPER_b7751_result.md`, `PAPER_b7759_result.md`, `PAPER_b7762_plan.md` | No (sheet `b7751_kept_sheet.jpg` on branch) |
| `b7762_out` | 18 | 2 PNGs (`over_film_chg_b7762`, `over_rough_chg_b7762`), `b7762_measure.json`, 1 Vite cache | `PAPER_b7762_result.md` | No (sheet `b7762_kept_sheet.jpg` on branch) |
| `b7768_out` | 10 | 1 PNG (`v1_film_neck.png`), 1 Vite cache | `PAPER_b7771_result.md`, `PAPER_b7778_neck_read.md` (**active B7771 kept film still**) | No (sheet `b7771_neck_sheet.jpg` on `b7768-neck`) |
| `work_bfa3d3fa` | **1,639** | Scratch sparse repo checkout: `audio/` **`637 MB`**, `.git/` **`619 MB`**, `public/` `230 MB`, `references/` (untracked copy) `75 MB`, `pipeline/` `49 MB`, `tests/` `15 MB`, `src/` `11 MB`, `tools/` `6 MB`, `scratch/` + root files `< 5 MB` | Active scratch worktree for `agent/world-light-b7675-scratch` and `agent/world-light-b7768-neck` | Yes, all tracked files are on origin (`07307998` + scratch branches); `references/` is a local copy of home repo |

---

## 4(ii) — Rough Neck Material/Pass & Whether the `3(i)` Cut Holds on Rough (`MEASURED` by file read; live rough stays `UNKNOWN`)

- **Material and pass drawing Donnie's bare neck on rough**:
  - **Visible outer bare neck**: **`public/assets/men/donnie-head.rough.glb`** (`mesh[2]=head`, material **`donnie_clay_face`**, `6,785` vertices, `y in [-0.2200, +0.1770]`, `z in [-0.2566, +0.0575]`), shaded by pass **`world.lights:headSkinGrade`** (`src/world/lights.ts:1449–1480`).
  - **Inner body neck stub (`donnie-body.rough.glb`)**: `mesh[2]=donnie_body` (material `donnie_painted`, `5,187` vertices) also contains `35` skin-coloured (`0.680, 0.395, 0.275`) vertices at `y in [1.0587, 1.2155]`, `|x| <= 0.078`, `z in [-0.061, +0.016]` (an inner neck stub behind/inside the head mesh's outer neck cylinder; the visible front/side bare neck is `donnie_clay_face`).
- **Does the `3(i)` cut (`1.0 - smoothstep(-0.170, -0.158, vHeadRestPos.y)` times `sgMask`) hold on rough?**:
  - **Geometry cut holds (`MEASURED`)**: on `donnie-head.rough.glb` `mesh[2]=head`, `y <= -0.158` takes **`272` vertices** (`187` at full `1.0` below `-0.170`), with `0` vertices in `paint_tone.py` chin `y > -0.140` (`3` submental vertices at `z in (0.010, 0.0127]`). The `11` vertices with `|x| > 0.080` (`z` back to `-0.2497`) are dark brown mullet hair tips merged into the rough head mesh, which `sgMask` (`sgL > 0.14`, `r - b > 0.03`) rejects.
  - **Multiplier on rough stays `UNKNOWN` (`STATED`)**: `world.lights:headSkinGrade` applies the same `vec3(0.554, 0.410, 0.299)` on both tiers; whether that multiplier lands inside V1's `+-10.0` band on rough (different lighting/no ACES film pass) is `UNKNOWN` until a rough start reads it.
