# Creases across the arm in the cloth's normal picture: bars as words, no build (ruling B5302 (3))

The kind: the cloth's normal picture alone carries creases that run across the arm, laid over the weave's height on
the sleeve's body; the colour picture, the ORM picture and the mesh are not touched. Both tiers. One switch in
build_hands.py whose null gives the chain's files byte for byte.

## The rows it must move (rough tier, seed 1987, frame 833, 2720 x 1530; as the chain's tip 93ed14fd stands -> the bar)

| row | right sleeve | left sleeve | bar | least move |
|---|---|---|---|---|
| (F1) the folds' way off the arm's axis, degrees | 6.2 | 35.3 (known to 12) | 51.9 to 63.8 | right +45.7, left +16.6 |
| (F2) share along the arm | 0.26 | 0.45 | 0.54 to 0.68 | right +0.28, left +0.09 |
| (F4) narrow share | 0.30 | 0.31 | 0.37 to 0.48 | right +0.07, left +0.06 |
| (B1) the band along the arm alone, % rms | 5.8 | 3.5 | 2.3 at most | right -3.5, left -1.2 |
| (F3) light and shade, % rms (must HOLD) | 9.4 | 8.7 | 9.0 to 12.2 | right may rise 2.8 at most; left must rise 0.3 |

The film tier's rows are read at the build; no number is offered for them here.

## What must not change

- (K1) The tile's four reads: the colour picture and the ORM picture byte for byte on both tiers, so fine 0.347, coarse
  0.0382, mottle 0.0264 and dark 2.47 % (rough) stand by sameness of bytes; tests/hands.denim-weave green, untouched.
- (K2) The sleeve's outline: the mesh's bytes the same; off the two sleeves' bodies no px more than 8 off the base's
  still (F7); the count of px that differ off the cloth is printed (the probe below: 139).
- (K3) The cuff rows of m456: no texel of the normal picture under v 0.196 (the cuff, the hem, the step) changes; the
  left cuff's read at frame 400 (ribs 3.09 px, 0.027 of the band's width; right 3.39 px, 0.031) the same to the last
  figure.
- (K4) The fold rows: tests/hands.sleeve-folds by its own rule, untouched. It stays red by name on the chain (0, 0, 0,
  0): a crease in a picture is no dent in the mesh, and this kind cannot turn that row. tests/hands.sleeve-rib-turn at
  0 edges over 34 degrees (the probe: 4 of 4 green).
- (K5) The far piece: the room past the sleeve's picture carries the same creases on at the same phase; the chain's
  two tests of the far row green, untouched.
- (K6) Sizes: the normal picture's bytes under the test's bars as they stand (film 1,100,000, rough 700,000; today
  417,484 and 401,092); the left film file under 10,000,000 (today 8,588,436). The probe's creases made the left
  rough file 291,580 bytes larger, so the rough normal picture would stand near 692,700 against 700,000 (a sum, not
  read); a crease that does not fit is not laid, the bar is not moved.
- (K7) The null byte for byte; tsc 0; the hands' group with nothing red beyond the rows red by name; the four alone;
  the null draw printed beside the trial; a sheet by lot through the clerk, the key to the lead alone.

Not bars, NOT MET by name: the count of creases and each crease's width (B5168 (3)).

## Can a forecast be had without a draw: yes, for one pattern, in depth alone

Two stills stand from Dec 9: the chain's tip, and probe 50558a94 (creases in the normal picture alone, rough tier: 3
round the sleeve by 4 along one strip, 61 degrees off the axis on the picture, 50 mm apart, depth 4.0 beside the
weave's 3.4). Their difference in linear light is the page's own answer to that crease on each px (80,569 px differ,
the greatest by 25 of 255). A crease k times as deep is forecast as the standing still plus k times that difference
(forecast.py; it over-says where a side is already full lit or dark). Another count or another way of the creases
cannot be had from these two stills: that would take the ONE measuring draw.

forecast.txt, whole (way | light and shade % rms | share along | narrow share; the band along the arm alone % rms):

as it stands | right: 6.2, 9.4, 0.26, 0.30; band 5.8 | left: 35.3, 8.7, 0.45, 0.31; band 3.5
the probe as drawn (k 1) | right: 5.7, 10.0, 0.32, 0.32; band 5.7 | left: 39.4, 8.7, 0.47, 0.32; band 3.5
creases k 2, by sums | right: 37.0, 11.9, 0.44, 0.36; band 5.6 | left: 53.0, 9.0, 0.56, 0.36; band 3.4
creases k 3, by sums | right: 47.6, 15.8, 0.53, 0.41; band 5.6 | left: 61.6, 9.7, 0.65, 0.42; band 3.4
creases k 4, by sums | right: 50.0, 21.0, 0.57, 0.43; band 5.4 | left: 65.6, 10.8, 0.73, 0.48; band 3.3
creases k 6, by sums | right: 50.3, 28.3, 0.58, 0.43; band 5.0 | left: 68.8, 14.3, 0.80, 0.55; band 3.2
creases k 8, by sums | right: 50.4, 32.6, 0.58, 0.42; band 4.8 | left: 69.6, 18.3, 0.82, 0.57; band 3.1
creases k 12, by sums | right: 50.5, 37.5, 0.58, 0.42; band 4.6 | left: 69.8, 24.5, 0.84, 0.58; band 2.8
colour picture out, as drawn | right: 16.4, 3.2, 0.44, 0.20; band 2.1 | left: 43.8, 2.1, 0.49, 0.23; band 0.9
colour picture out with creases k 1, by sums (two kinds, not ONE) | right: 50.2, 4.8, 0.57, 0.36; band 2.1 | left: 68.9, 2.6, 0.77, 0.43; band 0.9
colour picture out with creases k 2, by sums (two kinds, not ONE) | right: 51.2, 8.3, 0.60, 0.43; band 2.0 | left: 71.0, 3.9, 0.84, 0.55; band 1.0
colour picture out with creases k 3, by sums (two kinds, not ONE) | right: 51.7, 13.4, 0.61, 0.45; band 2.0 | left: 71.3, 5.6, 0.85, 0.58; band 1.1
colour picture out with creases k 4, by sums (two kinds, not ONE) | right: 51.8, 19.5, 0.61, 0.45; band 1.9 | left: 71.3, 7.6, 0.86, 0.60; band 1.2
colour picture out with creases k 6, by sums (two kinds, not ONE) | right: 51.2, 27.4, 0.60, 0.44; band 2.1 | left: 71.5, 12.4, 0.86, 0.60; band 1.4
colour picture out with creases k 8, by sums (two kinds, not ONE) | right: 51.0, 31.8, 0.60, 0.43; band 2.3 | left: 71.4, 16.9, 0.86, 0.60; band 1.7

## What the forecast says, before any build

- (B1) is not moved by a crease of any depth: the right sleeve's band stays 5.6 at twice the probe's depth and 4.6 at
  twelve times, against 2.3. The band is in the colour picture (band_along_arm/band_print_b.txt); a normal's lean
  adds light and shade and takes none away.
- (F1) on the right does not come inside the bar with (F3) holding: at twice the depth 37.0 degrees with 11.9 % rms;
  at three times 47.6 degrees with 15.8 % rms (over 12.2); the way tops out at 50.5 degrees at any depth, under 51.9.
- (F2) and (F4) on the right at twice the depth: 0.44 and 0.36, against 0.54 and 0.37.
- The left sleeve at twice the depth: 53.0 degrees (known to 12), 9.0 % rms, 0.56, 0.36: (F1), (F2), (F3) inside,
  (F4) 0.01 short; (B1) 3.4 against 2.3.
- So with this pattern the kind holds neither (B1) nor (F1) on the right: nothing is laid.
- For the lead's ruling, two kinds at once and so not the ONE trial: with the colour picture's patches wholly out and
  the creases at twice the depth, the right sleeve is forecast at 51.2 degrees, 8.3 % rms, 0.60, 0.43, band 2.0 (the
  way 0.7 short, light and shade 0.7 short, the rest inside), and the left at 71.0, 3.9, 0.84, 0.55, band 1.0 (way,
  share and narrow share over, light and shade under). The patches out breaks (K1) and the coarse bar of B2256 (5).
- The ONE measuring draw is not taken: what it could answer (a steeper way of the creases for (F1) on the right) is
  second to (B1), which no crease moves.
