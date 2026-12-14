# B7828 Item 3(v) Paper 4 (FOUND, NOT MENDED): Kept Rough bet-touch Diff and Burnt-Share Audit

Date: 2026-12-14 (~12:15 PM MST)
Order: B7828 Item 3(v) — "then the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper. This line does not run out: after each paper take the next, until a ruling says otherwise."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7828_item3_v_4_bet_touch_rough.md`; no start, no removal, no home repo file changed)
Kept rough `bet-touch` stills read (`MEASURED`):
- Tree (`origin/main` rough V1 `bet-touch`): `/dev/shm/b7805_out/v1_rough_bet_tree.png`
- Scratch (`3-line neck + vec3(1.46)` rough V1 `bet-touch`): `/dev/shm/b7805_out/v1_rough_bet_scratch.png`

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Full-frame diff on `bet-touch` is concentrated on Donnie's neck/throat and hand, with `0` changed pixels on Vince and Sal.
  - Outcome: **STOOD** (`MEASURED`: `481` px changed total, `max 57.0`, bbox `[824, 321, 1220, 511]`; `332` px on Donnie's neck `[1109, 321, 1220, 338]` and `149` px on Donnie's hand edge `[824, 481, 840, 511]`; `0` px changed on Vince and Sal).
- **Forecast 2**: Fixed `hand.before-draw` boxes `donnie_neck [1090, 315, 1126, 328]` and `donnie_throat [1095, 321, 1111, 336]` show `-25..-60` RGB drops at `0.0%` burnt, and `donnie_L_hand [940, 480, 1015, 530]` shifts `-10..-18` R.
  - Outcome: **FELL** (`MEASURED`): in `bet-touch`, Donnie leans forward/right so `donnie_neck [1090, 315, 1126, 328]` has `0` changed px (`1.7%` burnt), `donnie_throat [1095, 321, 1111, 336]` lands on his bright collar (`42.9%` `BURNT`, only `3` changed px), and `donnie_L_hand [940, 480, 1015, 530]` has `0` changed px (his hand moved left to `x = 824..840`). On the actual moved neck `[1109, 321, 1220, 338]`, the `332` changed pixels drop `[-24.0, -23.1, -21.2]` at `0.0%` burnt; on the moved hand `[824, 481, 840, 511]`, only `149` edge pixels change by `[-0.9, +0.3, 0.0]` at `0.0%` burnt.
- **Forecast 3**: `sal_R_hand [548, 378, 595, 395]` is `14.1%` `BURNT` (`0.0` diff), and `donnie_front_cheek [1044, 221, 1085, 265]` is `> 5%` `BURNT`.
  - Outcome: **PARTIALLY FELL** (`MEASURED`): `sal_R_hand` is `14.1%` `BURNT` (`0.0` diff) (**STOOD**), while `donnie_front_cheek [1044, 221, 1085, 265]` is `4.6%` burnt (just under `5%`, because Donnie's head moved right in `bet-touch`) (**FELL**).

---

## 2. Measured Diff and Burnt Shares on Kept Rough `bet-touch` Stills (`MEASURED`)

Burnt rule (B7828 Item 2): `max(R, G, B) == 255`; `> 5%` = `BURNT`.

| Region | Box / Mask `[x0,y0,x1,y1]` | Tree Mean RGB | Tree Burnt | Scratch Mean RGB | Scratch Burnt | Status | Delta (Scratch - Tree) | Changed px |
|---|---|---|---:|---|---:|---|---|---:|
| Moved neck (changed px) | `[1109, 321, 1220, 338]` (`332` px) | `125.4, 79.2, 59.1` | `0.0%` | `101.4, 56.1, 37.9` | `0.0%` | OK | `-24.0, -23.1, -21.2` | `332` |
| Moved hand edge (changed px) | `[824, 481, 840, 511]` (`149` px) | `121.2, 70.0, 46.1` | `0.0%` | `120.4, 70.3, 46.1` | `0.0%` | OK | `-0.9, +0.3, 0.0` | `149` |
| Fixed `donnie_neck` (off-anatomy) | `[1090, 315, 1126, 328]` | `220.8, 158.8, 124.8` | `1.7%` | `220.8, 158.8, 124.8` | `1.7%` | OK | `0.0, 0.0, 0.0` | `0` |
| Fixed `donnie_throat` (on collar) | `[1095, 321, 1111, 336]` | `230.9, 186.1, 163.9` | `42.9%` | `230.8, 186.0, 163.9` | `42.9%` | **BURNT** | `-0.2, -0.1, -0.1` | `3` |
| Fixed `donnie_front_cheek` | `[1044, 221, 1085, 265]` | `178.6, 124.5, 95.6` | `4.6%` | `178.6, 124.5, 95.6` | `4.6%` | OK | `0.0, 0.0, 0.0` | `0` |
| Fixed `donnie_R_hand` | `[905, 435, 955, 465]` | `208.9, 188.0, 189.6` | `0.0%` | `208.9, 188.0, 189.6` | `0.0%` | OK | `0.0, 0.0, 0.0` | `0` |
| Fixed `donnie_L_hand` | `[940, 480, 1015, 530]` | `203.4, 170.1, 170.7` | `0.0%` | `203.4, 170.1, 170.7` | `0.0%` | OK | `0.0, 0.0, 0.0` | `0` |
| Fixed `vince_R_hand` | `[312, 518, 355, 545]` | `196.5, 134.9, 107.0` | `0.0%` | `196.5, 134.9, 107.0` | `0.0%` | OK | `0.0, 0.0, 0.0` | `0` |
| Fixed `vince_L_hand` | `[350, 410, 410, 445]` | `207.7, 135.6, 110.1` | `0.0%` | `207.7, 135.6, 110.1` | `0.0%` | OK | `0.0, 0.0, 0.0` | `0` |
| Fixed `sal_R_hand` | `[548, 378, 595, 395]` | `155.1, 93.0, 80.1` | `14.1%` | `155.1, 93.0, 80.1` | `14.1%` | **BURNT** | `0.0, 0.0, 0.0` | `0` |
| Fixed `sal_L_hand` | `[695, 355, 740, 375]` | `96.0, 59.8, 52.3` | `0.0%` | `96.0, 59.8, 52.3` | `0.0%` | OK | `0.0, 0.0, 0.0` | `0` |

---

## 3. Findings (`MEASURED`)

1. **No `vec3(1.46)` bleed onto Donnie's betting hand**: In `bet-touch`, Donnie's reaching hand moves across the `bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z)` gate cleanly, leaving only a `149`-pixel edge sliver at `[824, 481, 840, 511]` with mean shift `[-0.9, +0.3, 0.0]` (`0.0%` burnt).
2. **Donnie's moved neck still takes the 3-line neck darkening cleanly**: `332` pixels at `[1109, 321, 1220, 338]` drop `[-24.0, -23.1, -21.2]` (`max 57.0`, `0.0%` burnt).
3. **Cross-pose box pitfall (`FOUND, NOT MENDED` for pose-specific box specs)**: `hand.before-draw` screen boxes do NOT track Donnie's anatomy into `bet-touch` (e.g., `donnie_throat [1095, 321, 1111, 336]` lands on bright white collar at `42.9%` `BURNT`). Any future `bet-touch` box read must define pose-specific boxes on `bet-touch` stills rather than reusing `hand.before-draw` coordinates.
