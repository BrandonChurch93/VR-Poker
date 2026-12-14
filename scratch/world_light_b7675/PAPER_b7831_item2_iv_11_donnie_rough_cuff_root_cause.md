# B7831 Item 2(iv) Paper 11 (FOUND, NOT MENDED): Root-Cause Code & Pose Audit of Donnie's Rough Cuff Burn (`lights.ts:1641` + `bet-touch`)

Date: 2026-12-14 (~12:39 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_11_donnie_rough_cuff_root_cause.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `src/world/lights.ts:1639-1644`, kept stills `/dev/shm/b7811_film_out/v1_film_base.png`, `/dev/shm/b7783_out/v1_rough_base.png`, and `/dev/shm/b7805_out/v1_rough_bet_tree.png`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Donnie's rough cuff/bandage burns because rough lacks a skin-mask exclusion (`bsMask`) on Donnie's body, letting `MEN_BODY_SKIN_GRADE.donnie` lift white cloth over `R=255`.
  - Outcome: **FELL** (`MEASURED`: `src/world/lights.ts:1640-1641` gives `donnie_painted` a skin mask `smoothstep(0.54,0.60,r) * smoothstep(0.20,0.25,r-g) * smoothstep(0.30,0.36,r-b)` that evaluates to `0.0` on neutral white cloth where `r - g ≈ 0`; therefore `MEN_BODY_SKIN_GRADE` does NOT lift Donnie's cuff — the rough cuff burn comes from the rough `donnie_painted` cuff's own baked albedo/roughness under the lamp).
- **Forecast 2**: Donnie's cuff/bandage also has `> 5%` burnt pixels on rough `bet-touch` (`v1_rough_bet_tree.png`).
  - Outcome: **FELL** (`MEASURED`: on `rough_bet_touch`, the entire lower body/cuff region `[950,410,1260,520]` has **`0 / 34,100` = `0.0%`** burnt pixels; the cuff burn in `[950,438,1022,497]` (`43` px on `rough_before_draw`) disappears completely when Donnie moves his arm in `bet-touch`).

---

## 2. Burnt Pixel Breakdown in Donnie Body Region (`MEASURED`, kept `origin/main` stills)

| Still | `upper_340_410` `[950,340,1260,410]` (wall/lamp spill behind shoulder) | `lower_410_520` `[950,410,1260,520]` (cuff/sleeve/arm) |
|---|---|---|
| Film `hand.before-draw` (`v1_film_base.png`) | `498 / 21,700` (`2.3%`, bbox `[984,345,1233,392]`) | `84 / 34,100` (`0.2%`, viewer-R sleeve `[1165,418,1250,454]`) |
| Rough `hand.before-draw` (`v1_rough_base.png`) | `698 / 21,700` (`3.2%`, bbox `[988,340,1233,391]`) | `43 / 34,100` (`0.1%`, viewer-L cuff `[950,438,1022,497]`) |
| Rough `bet-touch` (`v1_rough_bet_tree.png`) | `1,533 / 21,700` (`7.1%`, bbox `[950,340,1260,390]`) | **`0 / 34,100` (`0.0%`)** |

(Note: Donnie's skin boxes `donnie_L_hand` and `donnie_R_hand` remain `0.0%` burnt on all three stills as measured in `PAPER_b7828_3v_3` and `PAPER_b7828_3v_4`.)
