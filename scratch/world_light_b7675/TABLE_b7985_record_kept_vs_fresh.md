# B7985 3(d) Kept vs Fresh film-lab-record.json on afe4d92eb1 (MEASURED, 5:12 PM MST)
| Field | Kept (`HEAD`) | Fresh (`afe4d92eb1` scratch) | Diff / Status | Forecast (`62f4c7b443` Items 6-11) |
|---|---|---|---|---|
| `sha256` (14 other inputs) | 14 kept hashes | identical | SAME (14/15) | Item 6: STOOD |
| `sha256[src/world/lights.ts]` | `485320084a` | `91a0d54574` | CHANGED (1/15) | Item 6: STOOD |
| `salBodymask.filmLab.tie` | `[31.42, 24.62, 11.23]` | `[31.42, 24.62, 11.23]` | SAME (`dE 0.000`) | Item 7 tie: STOOD |
| `salBodymask.filmLab.shirt` | `[63.91, 15.27, 18.59]` | `[63.91, 15.27, 18.59]` | SAME (`dE 0.000`) | Item 7 shirt: STOOD |
| `salBodymask.filmLab.vest` | `[51.20, 24.47, 17.09]` | `[50.22, 25.44, 17.81]` | `dE 1.556, dL -0.974` | Item 7 vest (`<=0.1`): FELL |
| `salBodymask.filmLab.handL` | `[68.95, 26.64, 27.73]` | `[67.25, 27.92, 28.70]` | `dE 2.339, dL -1.702` | Item 7 handL (`1.5-2.5`): STOOD |
| `salBodymask.filmLab.handR` | `[48.67, 28.28, 16.98]` | `[48.67, 28.28, 16.98]` | SAME (`dE 0.000`) | Item 7 handR (`1.5-2.5`): FELL |
| `salBodymask.roughHands.handL` | `[67.39, 26.23, 27.19]` | `[65.91, 27.43, 28.05]` | `dE 2.092, dL -1.483` | Item 8 handL (`~2.09`): STOOD |
| `salBodymask.roughHands.handR` | `[46.36, 28.54, 16.95]` | `[46.36, 28.54, 16.95]` | SAME (`dE 0.000`) | Item 8 handR (`1.0-2.5`): FELL |
| `handSkinSeat.film.left_hand` | `px 8381, med [218,159,127], >240 8.9%, sat 0.41, luma [93,169,211], spr 118` | identical | SAME | Item 9: STOOD |
| `handSkinSeat.film.right_hand` | `px 7576, med [210,149,118], >240 3.2%, sat 0.43, luma [73,159,179], spr 105` | identical | SAME | Item 9: STOOD |
| `handSkinSeat.film.cuffs` | `px 12928, med [93,94,105], >240 0%, sat 0.12, luma [49,94,123], spr 73` | identical | SAME | Item 9: STOOD |
| `tests/world.hand.skin.seat.test.ts` | — | `exit 0`, `3/3 passed`, `24.04 s` | GREEN | Item 10: STOOD |
| `tests/world.sal.bodymask.test.ts` | — | `exit 0`, `4/4 passed`, `25.38 s` | GREEN | Item 11: STOOD |
