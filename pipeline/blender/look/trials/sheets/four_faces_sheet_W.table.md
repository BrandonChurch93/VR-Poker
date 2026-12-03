# Sheet W: Call 194 candidate (lip's mend + pouch N9) against B (M105 (b)–(e))

All MEASURED on this machine, Dec 3, 2026, by head_builder_thirteen. Branch `agent/blender-look`, commit `9295e179`.
His left eye; file mm.
- `A` on the sheet = `B` (T1 with m3, lip not mended, no N9 pouch):
  film `489d6fe37b74498ee1ecfa38a87d02a6673360720cfb9ad06ea56abb85b37f10`,
  rough `0319deb62f874c60343065f0c8b65e59de56d0ba51d148d00bcbfaa9bab66ada`.
- `B` on the sheet = `C194` (Call 194 candidate: lip's mend `6f1b3722` + pouch `N9`, nothing else; iris at 25 deg):
  film `52f2aaa88b32673bdb1c86cfaabcb5d0c9d24e363b40d725353a0ab3db95414d`,
  rough `1279bc691191bc4f6aebd0d9c40ad97a3eb5ba6bb40654babd69ab3a1db2cbd9`.

## Worse first (C194 against B)

| what | B | C194 |
|---|---|---|
| least squeeze of eyeLookDownLeft alone | 0.090 (1 tri < 0.09, 0.20 mm2) | 0.048 (2 tris < 0.09, 0.08 mm2; inner corner 0.06 mm2) |
| squeeze p01 of eyeLookDownLeft alone | 0.513 | 0.499 |
| folds at rest (over 40 / 60 / 90 deg, cheek box) | 243 / 77 / 22 | 275 / 87 / 28 |
| the smile: folds over 90 deg | 12 (305 / 89 / 12) | 14 (291 / 86 / 14) |
| face C: folds over 60 deg | 110 (358 / 110 / 31) | 112 (314 / 112 / 28) |
| cigar_hold max gap at faceC, film / rough | 0.38, 0.86 / 0.30, 1.24 mm | 0.48, 1.31 / 0.28, 1.63 mm |
| cigar_hold viseme_FF rough max gap | 0.02, 0.02 mm | 0.13, 0.16 mm |
| held_end rough: upper lip pts over cigar at rest | 26 | 25 (rough skin tris 11784 -> 11792) |
| end_seen faceC, film / rough | 46.0 (0.79) / 46.2 (0.79) | 47.0 (0.80) / 47.0 (0.80) |
| lip_back --cigar=1 (player, <=0.5 mm behind cigar): LP / j02u03 / u1c1 | 49 / 75 / 15 px | 52 / 80 / 25 px |
| stretch p99 alone: viseme_TH / viseme_E | 1.681 / 2.065 | 1.683 / 2.070 |
| least squeeze alone: viseme_aa | 0.213 | 0.212 |

## Better or unchanged (C194 against B)

| what | B | C194 |
|---|---|---|
| gate (`faces.head`, `look.winding`, `look.clay`) | 3 files, 14/14 passed | 3 files, 14/14 passed |
| new tests (`look.rides`, `look.lip`) | `look.lip` FAILS (445/311 px) | `look.rides` 3/3 passed; `look.lip` 4/4 passed (0/0 px) |
| build's through table (`record.json` `through`, all rows) | baseline | identical (0 rows differ) |
| mouthUpperUpLeft alone: stretch p99 / squeeze min / p01 | 1.691 / 0.078 / 0.469 | 1.680 / 0.195 / 0.567 |
| mouthUpperUpRight alone: stretch p99 / squeeze min / p01 | 1.657 / 0.084 / 0.508 | 1.648 / 0.094 / 0.637 |
| sheet R lip back-face count, player's eye (u0.2 / u0.3 / u0.51 / u0.6 / up1 / rest) | 24 / 127 / 445 / 585 / 695 / 0 px | 0 / 0 / 0 / 0 / 0 / 0 px |
| sheet R lip back-face count, front (u0.2 / u0.3 / u0.51 / u0.6 / up1 / rest) | 11 / 132 / 311 / 252 / 0 / 0 px | 0 / 0 / 0 / 0 / 0 / 0 px |
| lip_back --cigar=1 (player, <=0.5 mm behind cigar): j01u05 / ff | 48 / 75 px | 32 / 68 px |
| cigar_inside faceC, film / rough | 128 (8.95 mm) / 42 (7.46 mm) | 128 (8.95 mm) / 40 (7.46 mm) |
| the blink alone: least squeeze | 0.028 | 0.040 |
| the smile: stretch p99 / folds | 2.697; 305 / 89 / 12 | 2.219; 291 / 86 / 14 |
| face C: stretch p99 / folds | 2.819; 358 / 110 / 31 | 2.635; 314 / 112 / 28 |
| the pouch's form of its own (rest) | 4.3 mm | 9.3 mm |
| the lids' gap, player's eye: rest / smile / C / scowl / LD | 10.9 / 6.2 / 8.2 / 7.0 / 4.7 mm | 10.8 / 6.1 / 8.2 / 7.2 / 4.6 mm (within 0.2 mm) |
| the pupil seen, player's eye: rest / smile / C / scowl | 0.92 / 0.73 / 1.00 / 0.85 | 0.92 / 0.74 / 1.00 / 0.85 (within 0.01) |
| points, film / rough | 17,777 / 7,902 | 17,777 / 7,902 |
