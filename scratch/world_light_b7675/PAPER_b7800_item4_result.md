# B7800 Item 4 Result Paper — Outer-Wrist Box Reading on Saved Rough Stills

- **Timestamp (MT)**: `2026-12-14 10:26 MST` (`MEASURED`)
- **Pre-read forecast commit**: `117be94335` (`PAPER_b7800_item4_forecast.md`, pushed before reading any pixel of the box) (`MEASURED`)
- **Saved stills read (`1280x720` `room.v1`, no browser start)**:
  - Before: `/dev/shm/b7794_out/v1_rough_lift_before.png` (`96d3dfa8f7`, `vec3(2.08, 1.26, 1.58)`)
  - After: `/dev/shm/b7794_out/v1_rough_lift_after.png` (`d14739e119`, `vec3(1.46)`)

---

## Item 4(iv) Reading & Forecast Verdicts (`MEASURED`)

| Metric (`donnie_L_outer_wrist [972, 482, 1018, 535]`, `2,438` px) | Before (`96d3dfa8f7`) | After (`d14739e119`) | Delta (`after - before`) | Pre-read forecast (`117be94335`) | Verdict |
|---|---:|---:|---:|---|---|
| Raw mean | `[225.6, 126.3, 97.6]` | `[211.5, 129.6, 94.4]` | **`[-14.1, +3.3, -3.2]`** | `[-12.0..-19.0, +2.5..+6.5, -1.5..-4.5]` | **STOOD** |
| Skin-cut mean (`2,419` / `2,418` px) | `[227.3, 127.3, 98.3]` | `[213.2, 130.6, 95.1]` | **`[-14.2, +3.4, -3.2]`** | `[-13.0..-20.0, +3.0..+7.0, -1.5..-5.0]` | **STOOD** |
| `max_px_diff` (`min_dR / max_dG / min_dB`) | — | — | **`17.0`** (`-17.0 / +5.0 / -5.0`) | `19.0..21.0` | **FELL** (`21.0` peak lies at cuff edge outside `x=1018`/`y=535`) |

- **Comparison with `donnie_L_hand [895, 465, 970, 520]`**: The outer wrist `[972, 482, 1018, 535]` dropped **`-14.1` R** raw (`-14.2` skin) vs **`-7.8` R** raw (`-8.3` skin) on the inner-hand box — nearly double the red drop, confirming that the salmon-red excess under `vec3(2.08, 1.26, 1.58)` sat mostly on the higher-`z` outer wrist/back of hand.
- **Item 3 cleanup (`MEASURED`)**: Orphaned `pid 9881` stopped alone (`/dev/shm/work_bfa3d3fa` untouched); `MemAvailable` `5,106 MB` -> `5,333 MB` (`+227 MB`), `/dev/shm` `1,855 MB` used / `2,124 MB` free (unchanged), film sum `2,723 MB < 3,000 MB` -> no film start.
- **Item 4(v) file read**: Pushed in `117be94335` (`PAPER_b7800_item4_forecast.md`, NOT TYPED).
