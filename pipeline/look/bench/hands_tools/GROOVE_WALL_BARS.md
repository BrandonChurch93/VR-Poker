# The groove under the hem on film: its words and the bars, before the build (05:51 MT)

Ruling B5831 (4) two. Everything here is MEASURED by me on what stands (ad2d9f1e) unless it says otherwise. Written and pushed before the build.

## The words

- Which picture: denim_normal, 1024 by 1024, in left-hand.film.glb and right-hand.film.glb (417,484 B in each, the same bytes: sha256 26e22efc6ca6). It is the normal picture of the one material hand_denim (scale 0.95, no tiling), on the mesh of the cuff and sleeve.
- Which texels: the test reads row 831 from the picture's top, all 1024 texels across (the sheet's v 0.188, the wall on the cuff's side), and row 819 (v 0.200, the wall on the sleeve's side).
- Why it reads 134:
  - The generator lays the groove as a height that falls round v 0.194 (row 825) and clips the height at 0. Where the groove is deeper than the weave is tall the picture is a flat floor: rows 821 to 828 have a median green of 127. The wall's lean is left on rows 829 to 834 alone, laid over the weave.
  - The cuff's weave was turned a quarter in commit 44766f1b1 (mine). Since then the cuff's ribs run along the picture's rows, 8 rows to a rib. Row 831 lies in a rib's trough: one rib down, row 839, the weave alone reads 118. The wall lifts row 831 by 16 over that, to 134.
  - Before the turn (ca42f6eab's file, denim_normal sha e71b25c7c046) row 831 read 143 and the test passed. The turn moved it to 134. Row 819 read 110 before and after.
  - So the hollow is there (16 over the weave at the same place in the rib); the row reads 2 short because of where the rib falls. The red is the hands' own, from 44766f1b1.
- What else those texels draw: 336 triangles of the cuff's mesh cross the sheet's v 0.1855 to 0.1915, on both hands. They are the hem's edge ring, all the way round the arm (u 0 to 1), between the mesh's rings at v 0.172, 0.186, 0.188 and 0.192, 45 to 61 mm up the arm from the wrist. Nothing else in either file reads these rows: one material, no tiling. The rough tier has its own sheet and does not read this picture.
- Not the mend: sliding the cuff's weave one row would read 139 at row 831 and leave the wall as thin as it is. That would turn the test green and mend nothing; I do not build it.

## The build, said before it is made

On rows 829 to 834 alone, each texel's lean toward the picture's top is raised by 0.068 times the slope of the generator's own groove at that row over its slope at row 831 (2.31, 1.64, 1.00, 0.53, 0.24, 0.10 for the six rows). 0.068 is the least, to the thousandth, that brings row 831 back to 143 (0.067 reads 142). By a sum on a /tmp copy, nothing written: the six rows' medians go 130 to 150, 139 to 152, 134 to 143, 124 to 128, 123 to 125, 129 to 130 (to within 1); row 819 stays 110; every other row keeps every value; denim_normal about 417,300 B (it shrinks by under 200 B); the same encoder gives the standing 417,484 B back from the standing values.

## The rows (none is moved after the build)

| row | what | bar | stands |
|---|---|---|---|
| GV1 | film, row 831 (v 0.188), median green, both hands | 136 or more (the test's own) | 134 |
| GV2 | film, row 819 (v 0.200), median green | 110, the same | 110 |
| GV3 | rough files | the same bytes; the test's 152 and 101.5 | 152, 101.5 |
| GV4 | the picture | every texel off rows 829 to 834 the same value; every other byte range of both files as it lay | - |
| GV5a | the hem's rim on frame 833, film, right cuff, four lines | the four lines' mean moves by no more than their spread on what stands, 0.042, and does not fall (its own bar, 1.279 to 1.403, lies above) | 1.135, 1.177, 1.162, 1.152 (mean 1.157) |
| GV5b | the hem's last 3 px | mean moves by no more than 0.014 and does not fall (bar 0.936 to 1.168 lies above) | 0.773, 0.767, 0.769, 0.781 (mean 0.773) |
| GV5c | the shade under the hem | mean moves by no more than 0.021 | 0.404, 0.395, 0.414, 0.416 (mean 0.407) |
| GV5d | the hem's teeth | mean moves by no more than 0.016 | 0.161, 0.159, 0.158, 0.145 (mean 0.156) |
| GV5e | the hem's width | mean moves by no more than 1.0 px | 6.0, 7.0, 7.0, 6.5 px |
| GV6a | the sleeve's band, film, frame 833 | each within 0.1 of what stands | right 5.8, left 2.4 |
| GV6b | the creases, film, frame 833 | angle within 0.5 degree, rms within 0.1, shares within 0.01 | right 11.9, 10.2, 0.28, 0.26; left 53.3, 8.6, 0.53, 0.28 |
| GV7 | px that differ from the seat, frame 833, film, against the standing still | every px that differs by more than 8 lies within 10 px of a hem's edge; the count and the largest are said | - |
| GV8 | tests, none edited | normal-sign 5 of 5; the cloth's unit tests pass and fail as on what stands | normal-sign 3 of 5; the unit tests' count is in the read page |
| GV9 | bytes | each film file under 10,485,760; denim_normal under the test's 1,100,000 | 8,588,184; 8,187,292; 417,484 |

UNKNOWN before the draw: whether the hem's rows move at all, and which way. The left cuff's hem has no line in my hem tool; for it GV7 alone speaks.
