# B7984 3 (b): what before the tone can carry one channel into another
By git show and git grep, the tree's store at 0743e0b4e; src/world/lights.ts.
1. Texel, filter, vertex colour: NOT READ (three's texts are not in git).
2. The skin grade, 1452 to 1465 (on: 1356, 854; 1.92, 2.48, 2.28: 158). Its
   mask: smoothstep(0.14, 0.26, the paint's lightness) times smoothstep(0.03,
   0.09, red less blue). CAN CROSS; green carries 0.7152 of that lightness.
3. Three's lights; the wrap (1506 to 1511): NOT READ past their names.
4. The felt lamp, 1504: gated by the lightness of direct diffuse: CAN CROSS.
5. Brow band 1410 (the paint's lightness; red less blue), crown cap 1393 (a
   lightness), forehead knee 1420, lip knee 1424 (one factor from the peak
   channel; its place holds jaw and under, not the cheek): each CAN CROSS.
6. The Sampler's mean, lens, shutter: NOT READ by git. No bar MET.
