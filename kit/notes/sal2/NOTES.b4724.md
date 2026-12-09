# B4724: what the shirt's ring island and the two level pieces are in the model (a print, no draw)

Sal's scene's second, Dec 8, 2026, 11:44 PM MT. No draw was made for this; two body files were read as bytes.
Each line is MEASURED (the command is given), STATED (another's word, the place is given) or UNKNOWN.

Commands (copies of the scripts lie beside this note as `scratch/b4724.*.py.txt`; they ran from /tmp):

    python3 /tmp/k/thirteen/ring/ring.py     # print: scratch/b4724.ring.print.txt (2180 lines of islands under 10 points left out)
    python3 /tmp/k/thirteen/ring/ring2.py    # print: scratch/b4724.ring2.print.txt

Files read: public/assets/men/sal-body.film.glb and public/assets/men/sal-body.rough.glb as they stand on this
branch (agent/sal2-collar-wing-bars over 49c6e2735; the rough body here is the one before the fold.1 mend).

## 1. The film ring island of 656 points

- WHAT IT IS. STATED (pipeline/blender/sal/build_body.py lines 748 to 784; body.json shirt.facingNote): "the
  facing": "the shirt's cloth from the collar band out to the inside of the jacket's collar, round the sides and the
  back of the neck: it closes the ring between the two collars". body.json shirt.facing: belowRimM 0.004,
  jacketBelowRimM 0.01, underTheJacketM 0.0005.
- MEASURED: mesh sal_shirt, one island of 9; 656 points, 636 triangles, 762.7 cm2; 48 in 100 of its area faces up
  and 48 down (a level sheet of two skins); box x -0.224 to 0.224, y 1.063 to 1.092, z -0.156 to 0.113; no point
  within 40 degrees of the middle of his front (it is open before him); radius 0.120 to 0.231 m about x 0, z -0.021.
- ITS INNER EDGE lies on the island of 1302 points (the band round the neck, x -0.122 to 0.122, y 1.040 to 1.099):
  least 0.2 mm to that island's surface, 286 of 656 points within 3 mm.
- ITS OUTER EDGE against the coat (point to the coat's surface): least 1.4 mm; 32 of 656 points within 3 mm and the
  same 32 within 10 mm. By where round the neck, the outer quarter of its points stands from the coat, at the
  median: 40 to 60 deg 53.7 mm; 60 to 80 deg 47.1; 80 to 100 deg 40.8; 100 to 120 deg 31.4; 120 to 140 deg 20.4;
  140 to 160 deg 15.9; 160 to 180 deg 24.6. So it does not reach "the inside of the jacket's collar" as its note
  says, anywhere but at 32 points; before his sides it ends 47 to 54 mm short of the coat, in the open.
  (The line "outer edge points stand 49 mm from the coat" of ring.print is point to point and is replaced by these.)
- AGAINST THE WINGS: nearest 6.0 mm to the wings' surface (ring 0.099, 1.069, 0.072; wing 0.102, 1.072, 0.075); 64
  of 656 points within 20 mm of a wing point. Its front ends (under 60 deg, 128 points) lie at |x| 0.092 to 0.182,
  y 1.063 to 1.077, z 0.046 to 0.113; the wings over y 1.06 span |x| 0.053 to 0.110, z 0.070 to 0.185, top y 1.079.
  A side: 200 of 328 ring points lie farther out in x than any wing point (the wing's outermost |x| 0.116) and 232
  of 328 lie over the wing's top. So the ring's front ends lie beside and behind the wings' tops, outside them,
  and the rest of it over them.
- PAINT: stored vertex colour 1, 1, 1 at all 656 points; times the material's factor (sal_cloth_shirt 1, 0.7,
  0.5) = 1.000, 0.700, 0.500. The wings' stored colour is 0.623, 0.586, 0.555 to 1, 1, 1, mean 0.899, 0.871, 0.847
  (times the factor 0.856, 0.566, 0.385 at the points the rough wings lie on). The other shirt points: mean 0.987,
  0.983, 0.977. So the ring is the shirt's lightest paint, unshaded: lighter than the wings' mean by 0.101, 0.129,
  0.153 stored.

## 2. The two level pieces of the rough tier (30 and 28 points)

- WHAT THEY ARE. MEASURED: every one of the 30 and of the 28 points has its nearest film point in the ring island
  of 656 points, 2.00 mm off (median and most; the rough pack's tuck, tools/sal_rough_pack.mjs). They are what the
  rough pack kept of the facing: its two front ends, one skin, facing up (93 in 100 of the area up, 0 down). The
  rest of the facing is not in the rough file as a joined piece.
- MEASURED: mesh sal_body; 16 and 13 triangles, 22.5 and 23.9 cm2; box x 0.092 to 0.196 (30) and -0.208 to -0.092
  (28), y 1.063 to 1.073 / 1.075, z 0.073 to 0.115; at 40 to 80 deg from the middle of his front each side.
- AGAINST THE WINGS: nearest wing point 8.2 mm (30) and 12.1 mm (28); 27 of 30 and 26 of 28 points lie farther out
  in x than any wing point (the rough wing's outermost |x| 0.115); none over the wing's top (y 1.077 / 1.076).
- AGAINST THE COAT: nearest coat point 54.0 and 48.8 mm (point to point): they lie in the open.
- PAINT: 0.700, 0.452, 0.310 at every point (sRGB 218, 179, 151), the same to three places as the rough wings'
  (266 and 264 points). STATED (scripts/add-sal-collar-yield.mts line 432; commit b13717c7e "tune rough collar,
  tie, and vest colours"): b13717c7 set the wings at 0.700, 0.452, 0.310 and left the cream shirt at 0.65 to 0.71,
  0.55 to 0.60, 0.33 to 0.37; that commit changed the .glb alone, and no tool of the tree writes that paint
  (MEASURED: rg for 0.452 in scripts, tools/*.mjs, src/scenes/sal/built/*.ts and pipeline/blender/sal finds the one comment). Rough over film at these
  points: 0.700, 0.646, 0.620.

## 3. The rough island of 187 points (64 of the pale px of W on the rough tier)

- MEASURED: x -0.125 to 0.125, y 1.011 to 1.091, z -0.135 to 0.090; 90 triangles, 102.1 cm2; 51 in 100 up, 42 down;
  round his sides and back, none within 40 deg of his front. Nearest film points: 132 in the band island of 1302
  points, 27 sal_body, 12 the island of 173 points, 10 sal_jacket, 6 a wing; off by 13.1 mm at the median, 44.7 mm
  at most (not a 2 mm copy of one film part).
- PAINT: 0.711, 0.604, 0.367 (sRGB 219, 204, 163). MEASURED: that is body.json names.sal_shirt's colour 0.86, 0.80,
  0.64 turned from sRGB to linear (0.711, 0.604, 0.367). STATED (scripts/lower-sal-shirt-cap.mts lines 4 to 6): "the
  points of the collar's cream (vertex colour 0.71 / 0.60 / 0.37) on one level, 1.045 m": the made cap that closes
  the shirt's top. Other rough islands in this paint: 111 points (x -0.122 to -0.084, y 1.041 to 1.048), 110 points
  (x 0.082 to 0.122, y 1.011 to 1.048), 53 points, 16 points. So on the rough tier the band and the cap keep the
  shirt's cream of the build, and the wings and the facing's two ends carry b13717c7's paint: two paints, off by
  0.011, 0.152, 0.057.
- Which triangles of the 187 are the band and which the cap: UNKNOWN (not parted here).

## 4. What follows for the next form (nothing drawn, nothing ruled)

- The pale px beside the jaw (W from 13 eyes, scratch/b4691 prints): film 1032 px, all on the ring; rough 796 px:
  436 on the piece of 30, 296 on the piece of 28, 64 on the island of 187.
- The parts a next form would have to move, by name: (a) film: the facing (the ring island of 656 points), its front
  ends from 40 to 80 deg; (b) rough: the pieces of 30 and 28 points (the same front ends); (c) rough: the cap and
  band island of 187 points where it shows beside the jaw. The wings themselves are a fourth part.
- UNKNOWN: whether the facing's front ends can go under the wing without the coat's collar (B4691's second lever):
  the ends stand 47 to 54 mm short of the coat, so what shows behind them is the coat's inside and the vest.
