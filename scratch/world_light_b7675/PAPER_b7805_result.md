# B7805 Item 3 Result Paper — Rough Bet Touch (`hand.whole`, `seed 1987`, `tick 7100`, `push a bet` var `2` step `6`)

- **Timestamp (MT)**: `2026-12-14 10:39 MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` (no repo file edited; runner `scratch/world_light_b7675/run_b7805.mjs` draws `07307998:src/world/lights.ts` via Vite load hook vs `HEAD` `56d64946be` with `vec3(1.46)` + 3 neck lines) (`MEASURED`)
- **Rough memory sum (`MEASURED`)**: `MemAvailable` before start `5,351 MB` minus `1,627 MB` `= 3,724 MB >= 3,000 MB` (**PASS**). `MANIFEST 15 OK` verified before start.
- **Start telemetry (`MEASURED`)**: ONE rough start, 2 stills at `1280x720` `room.v1` in **`43.28 s`** (`tree 20.58 s`, `scratch 20.44 s`), **`memLeast = 3,799 MB >= 3,000 MB`**, `rootLeast = 1,835 MB`, `shmLeast = 2,106 MB`, `0` Chromium left.

---

## Step Drawn & State Proof of Reach on the Pile (`MEASURED`)

- **Preset & seed**: `preset=hand.whole&seed=1987` (`autoplay: true, byHands: true`, `mode=capture`).
- **Step drawn**: `tick = 7100`, `action = "push a bet"`, `variant = 2` (`donnie.action.push-a-bet.3`), `actionSince = 7076`, `actionUntil = 7172`, puppet **`step = 6`** (`(7100 - 7076) / 4 = 6`, matching `PUSH_STEPS["donnie.action.push-a-bet.3"] = [[6, 13]]` in `src/scenes/men/pushsteps.ts:22`).
- **How the state print shows the reach on the pile**: At `tick = 7100`, `world.men.Donnie.action === "push a bet"` (`variant = 2`, `step = 6`), and `world.things.list` carries `stack.Donnie.12` and `stack.Donnie.13` stamped `mvSeat: "Donnie"`, `mvSince: 7076`, `mvTx: 0.3394`, `mvTy: 0.779`, `mvTz: 0.0035` (Donnie's Pile 0 top stack), with `path: true` in flight toward the pot (`p = [-0.0266, 0.761, -0.007]` and `[0.0097, 0.761, -0.0411]`). Visually in `room.v1`, Donnie calls "Bet!" and his right hand's fingers rest directly on his money pile (`x = 808..840, y = 460..512`, partially occluded on the right by the player's `7♥` card).

---

## Right-Hand & Neck Readings vs `0031cf9701` Forecast (`MEASURED`)

| Box (corners) | Tree (`07307998`) raw / skin | Scratch (`HEAD`) raw / skin | Delta (`scratch - tree`) raw / skin | `max_px_diff` | Verdict vs `0031cf9701` |
|---|---|---|---|---:|---|
| `donnie_R_hand_visible` `[808, 460, 840, 512]` | `[170.2, 121.8, 99.2]` / `[167.5, 114.9, 82.5]` | `[170.2, 121.8, 99.2]` / `[167.4, 115.0, 82.5]` | **`[-0.08, +0.03, 0.00]`** / **`[-0.05, +0.09, +0.07]`** | `2.0` | **FELL** (`0031cf9701` forecast `+0.5..+2.5` was `vec3(1.46)` vs unlifted `1.0`, whereas `scratch - tree` is `vec3(1.46)` vs `vec3(2.08, 1.26, 1.58)`, and only fingers on pile are unoccluded) |
| `donnie_R_outer_finger` `[824, 481, 839, 510]` | `[133.7, 87.4, 62.0]` / `[134.3, 79.2, 47.4]` | `[133.4, 87.5, 62.0]` / `[134.1, 79.6, 47.6]` | **`[-0.30, +0.11, -0.01]`** / **`[-0.18, +0.32, +0.25]`** | `2.0` | **FELL** (same reason: `-0.30` R vs `+2.5..+5.5` unlifted-to-1.46 forecast; all `149` changed right-hand pixels lie strictly inside this box) |
| `donnie_neck` `[1090, 315, 1126, 328]` | `[220.8, 158.8, 124.8]` | `[220.8, 158.8, 124.8]` | `[0.0, 0.0, 0.0]` | `0.0` | Neck shift from 3 neck lines (`332` px, `max_px_diff = 57.0`) sits at `x = 1109..1219, y = 321..337` (right edge of neck during bet lean) |
| `donnie_throat` `[1095, 321, 1111, 336]` | `[230.9, 186.1, 163.9]` | `[230.8, 186.0, 163.8]` | `[-0.15, -0.14, -0.13]` | `32.0` | Touched at right edge (`x >= 1109`) by 3 neck lines |

- **Full-frame diff**: `481` px total (`332` px on Donnie's neck from the 3 neck lines at `x = 1109..1219, y = 321..337`; `149` px on Donnie's right outer finger at `x = 824..839, y = 481..510`, `max_abs = 2.0`; `0` px changed on wrist, Pad 0, left hand, or anywhere else).

## Sheet (`MEASURED`)
- `scratch/world_light_b7675/b7805_rough_bet_sheet.jpg`: side-by-side full `room.v1` stills (top) + 4x zoom of Donnie's right hand on the pile (bottom) with `donnie_R_hand_visible [808, 460, 840, 512]` (cyan) and `donnie_R_outer_finger [824, 481, 839, 510]` (yellow) drawn, headed `a reading, not a change`. Key: `1=tree_as_it_stands_07307998_rough, 2=scratch_branch_vec3_1_46_plus_3neck_rough`.
