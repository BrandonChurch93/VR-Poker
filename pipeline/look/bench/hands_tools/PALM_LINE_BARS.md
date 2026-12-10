# The palm's pressed lines at the look: a read, and bars in words (02:01 MT, Dec 10, 2026)

Rulings B5741, B5746 (a fresh read of the hands against copies of H3, H4 and H5 for the worst difference that lies in
the hands' files alone and is not a hold; bars in words after it). No build is in this file. All numbers MEASURED by
me on copies under /tmp, unless marked.

## The read

The measure: a disc a fourth of the hand's width across its radius, at the palm's middle. A px is on a line when it is
darker than 0.93 of the middle light of the skin round it (a square a 25th of the hand's width). Lines are counted
when a 12th of the hand's width or longer.

| | lines | the longest, of the hand's width | share of the disc's px on a line | the darkest hundredth, of the light round it |
|---|---|---|---|---|
| H3's copy, the open palm, disc at (328, 807) and (340, 790), hand 360 px | 2, 2 | 0.34, 0.31 | 0.035, 0.037 | 0.837, 0.834 |
| ours, frame 1500, the fan's hand, rough, disc at (2145, 972) and (2135, 965), hand 300 px | 1, 1 | 0.11, 0.10 | 0.007, 0.007 | 0.944, 0.946 |
| ours, the same, film | 1, 0 | 0.08, 0.06 | 0.007, 0.007 | 0.947, 0.945 |

SEEN, not measured: the one line ours counts lies at the disc's rim under a folded finger; H3's two are the long line
across the palm and the line round the thumb's pad. What stands (ad2d9f1e) and the nails' trials read the same here.

At rest (frame 400) the same measure over the whole back of the hand did not separate H4's copy from ours (share
0.032 against 0.033 to 0.054), so nothing is claimed at rest. The fingers' inner joints (H3 shows two to three lines
a finger) are not on show at frame 1500 and were not read.

## Where the difference lies (read from the files, no build)

- build_hands.py sculpts three palm lines 0.09 to 0.20 mm deep (life, head, heart) and smooths after.
- skin_shade.py draws the skin's occlusion picture (ruling B2858 (6) D: "an occlusion picture alone, not in the
  colour") from the file's points; its crease term reads those lines. In the film file's picture the head and heart
  lines read 0.88 to 0.96 of the light round them; the life line does not read at all (crease share on it -0.11 and
  -0.05, the same as off the lines).
- Run again on the standing left film file, skin_shade.py gives the standing picture texel for texel (0 of 1,048,576
  differ), so the picture is the script's and a change in it can be told from nothing else.
- The rough tier's skin has 4,367 points and its shade picture is 320 by 192 for the whole sheet; a line a
  millimetre wide is finer than both.

## Bars in words (PL), frame 1500, the fan's hand, both tiers, the disc at (2145, 972), the second disc printed beside

- (PL1) lines a 12th of the hand's width or longer, a 14th darker than the skin round them: 2 or 3.
- (PL2) the longest: 0.20 to 0.45 of the hand's width.
- (PL3) the darkest hundredth of the disc's px: 0.78 to 0.90 of the light round it.
- (PL4) share of the disc's px on a line: 0.02 to 0.06.
- (PL5) the page elsewhere: at frame 1500 the px that differ by more than 8 lie on the fan's hand's skin alone; at
  frame 400, palms down, no px differs by more than 8.
- (PL6) the files: the skin's shade pictures alone change (clay_shade in the two film files, the side's skin_shade in
  the two rough files). No point, no normal, no colour picture, no other picture. In the shade pictures no texel
  changes farther than 3 mm from one of the three lines.
- (PL7) tsc 0; the hands' group with the same five red rows and no other; the skin test 2 of 2; every file under
  10 MB.

## The one build these bars would be read on (not built yet)

In skin_shade.py alone: the three palm lines drawn into the skin's occlusion picture texel by texel, at the places
build_hands.py sculpts them, as if pressed deeper than the file's points hold them (the points keep their 0.09 to
0.20 mm). Said plainly: the picture's line is then deeper than the shape's own shade, and it is in the occlusion
picture alone, nothing in the colour. No point moves, so no hold, reach or cover read changes.

Forecast, each a guess: film (PL1) 2 or 3, (PL3) 0.80 to 0.90, (PL4) 0.02 to 0.05; rough UNKNOWN, likely wider and
fainter lines, (PL3) 0.88 to 0.95, NOT MET. What the occlusion picture takes off at the look is UNKNOWN until read:
it takes the room's sky-and-ground light alone, not the lamps'.

A finding beside it, for the nails' trials: skin_shade.py run on the rim trial's film files differs from the
pictures those files carry at 16,129 (left) and 7,270 (right) texels, largest 25 and 21 of 255, at the five nail
beds. Part is the thumb's plate now standing elsewhere; part is the script's own sampling, which shifts when any
mesh's faces change (one random stream over all meshes). How much is each is NOT measured. If a nails' trial is
ever laid, the skin's shade picture would have to be made again, which the nails' files bar does not name.
