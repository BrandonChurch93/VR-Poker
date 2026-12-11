# B6269 (3): Sal Brow-to-Lid Socket Albedo Scratch Trial Readback

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-sockets-b1900-paper` (trial GLBs kept in `/dev/shm/brandon_sal/b6269/` ONLY, NOT committed)
Plain before/after picture: `notes/b6269_sal_sockets_before_after.png` (`576,956 B`, `968x1514`, drawn size 1:1 + 4x nearest for both eyes on film and rough)

## 1. Miss / What the Picture Shows First
- In `notes/b6269_sal_sockets_before_after.png`, the **AFTER** cells on both `film` (`+22 deg` hue rotation on viewer-left skin) and `rough` (`+38 deg` on viewer-left skin) show a **visible yellow-ochre patch** on the viewer-left socket skin (`sockL`), with a smaller warm shift on the viewer-right socket (`sockR`).
- Why the skin had to rotate that far to meet `dh <= 2.0 deg`: the 4x nearest crops show that the upper half of `tests/world.sal.sockets.test.ts`'s `sockL` (`[155, 210, 240, 238]`) and `sockR` (`[390, 210, 475, 238]`) sample boxes is occupied by **dark reddish-brown eyebrow hair** (not skin). Because the test averages the entire box, compensating for the brow hair's red-brown hue solely inside the lower skin strip forces the skin strip far yellow-ochre beyond cheek hue.

## 2. Measured Numbers (`tests/world.sal.sockets.test.ts`, 13 rows, no bar moved/reworded)

| Tier | Run | `base` L `(L, R)` | `lifted` L `(L, R)` | Lift `d` (`3.0..9.0`) | `sd(L)` (`>= 12.0`) | `dh` vs cheek (`<= 2.0 deg`) |
| --- | --- | --- | --- | --- | --- | --- |
| `rough` | Base `0743e0b4e` | `(23.94, 27.36)` | `(27.10, 31.11)` | `(+3.16, +3.74)` | `(15.43, 14.77)` | `(6.51, 5.07)` |
| `rough` | Trial `318a9a61` | `(23.75, 27.14)` | `(26.91, 30.89)` | **`(+3.16, +3.75)`** | **`(15.40, 14.79)`** | **`(1.68, 0.29)`** |
| `film` | Base `0743e0b4e` | `(23.18, 32.10)` | `(25.78, 35.58)` | `(+2.60, +3.48)` | `(18.62, 21.18)` | `(7.64, 3.85)` |
| `film` | Trial `117bcb2a` | `(27.27, 35.57)` | `(30.62, 39.58)` | **`(+3.36, +4.01)`** | **`(18.02, 19.86)`** | **`(1.63, 1.55)`** |

- All 13 bars in `tests/world.sal.sockets.test.ts` met (the 5 `it.fails` rows all passed their assertions; marks left untouched).
- Guardrails (worktree restored after, `git diff` `0` lines):
  - `tests/head.sal-b3004-forehead-unchanged.test.ts`: **PASS** (`film max=4, >4=0 | rough max=3, >4=0`).
  - `tests/scene.sal.rough-albedo-card.test.ts`: **PASS (1/1)**.
  - `tests/scene.sal.k4-brow-and-skin.test.ts`: **PASS (4/4)**.
- Trial GLBs in `/dev/shm/brandon_sal/b6269/` (NOT committed):
  - `sal-head.rough.glb`: `3,077,656 B` (`<= 3,397,200 B`), sha256 `318a9a61a192626047620a5dd4dfbb44405f50ace0b05caf71ad2f4029535167`
  - `sal-head.film.glb`: `5,652,060 B` (`<= 9,500,000 B`), sha256 `117bcb2aee687e14dd42690269dc548c8a3fc3171c03739c26e49e50278f8d62`
