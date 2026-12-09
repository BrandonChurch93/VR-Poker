# B5367 (3)-(4) — Vince Film Head Grade Read Bars (words only, pushed before any draw)

Base tree: `47a1a4a664f7ce1f6b327755a37fbb09440f4b6a` (`public/assets/men/vince-head.film.glb` sha256 `e46e8164da9b7d0c84b49f6339745e83a42c04f4cdb58d4033e2e944fccdfba9`).
Comparison: ONE read, no build to any line — current landed `MEN_SKIN_GRADE.vince.grade = [0.38, 0.84, 1.11]` (`src/world/lights.ts` line 143) vs the reverted grade `[0.54, 0.76, 0.86]` on the same tip (`47a1a4a66`), with all other lines unchanged.

## Views & Copies

1. `m364` / B4680 skin-grade view: seat close-up of Vince at rest (`preset=hand.before-draw`, `seed=1987`, `tick=1260`, camera `[0, 1.25, 0.898]` looking at `[-0.859, 1.23, 0]`, `1280x720`, `26.3 deg` close-up on both `film` and `rough`, plus `70 deg` seat view on `film`), measuring median RGB, hue (deg), HSV saturation, `R/G`, `R/B`, and plain RGB Euclidean distance on cheeks, forehead (brow), and chin against `/tmp` copies of `VR Poker - R4 F2 - 2400x1792.png` (Vince close-up) and `VR Poker - R4 V1 - 2720x1530.png` (seat view). (`/tmp` copies deleted immediately after reading; `references/approved/` never passed to any tool.)
2. Page's two patches against `/tmp` copy of `V1` (cheek and brow on Vince's film head at `70 deg` seat view), measuring plain RGB Euclidean distance.

## Decision Bars (B5367 (4))

- **Landed grade `[0.38, 0.84, 1.11]` stands nearer the copy** if its mean plain RGB distance across the `m364` skin patches (cheeks, forehead, chin) AND across the two `V1` patches (cheek, brow) is smaller than `[0.54, 0.76, 0.86]`, and its cheek `R/B` and saturation stand nearer the copy than `[0.54, 0.76, 0.86]`. Action: report numbers and close the read.
- **Reverted grade `[0.54, 0.76, 0.86]` stands nearer the copy** if `[0.38, 0.84, 1.11]` has larger mean plain RGB distance across the `m364` skin patches or the two `V1` patches than `[0.54, 0.76, 0.86]`. Action: build and submit ONE blind sheet under B5209 (with a null row holding the same picture px for px, key to `/root` alone, nothing landed before both readers).
- **Guard**: `0 px` differ on Sal and Donnie; `0 px` differ at `?lamp=0`; no build committed to any line during this read.
