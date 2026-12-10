# RESULT_1.md: the lead's B5700 (1): the read of the dark px of the 35-degree rough still. Written 11:54 PM MT, Dec 9 (the clock's print)

Words before the draws: WORDS_1.md at 23b6579a. Five draws, one at a time, no failure (21, 20, 20, 19, 25 s); root 821 MB before each and after. Prints:
black1.out (the chain), black1.read.out (the read). No bar; no file changed; nothing placed, named or carried.

## A slip of mine in the words, found by the tool's own check
WORDS_1.md says VT95r differs from the carried rough "by colour bytes alone". The tool's line 0 reads: rows, triangles, parts and REST places the same; the
POSED places (the laugh's peak) NOT the same. So the two files differ in the shapes' rows too. The colours of every row printed below are the same in both.

## MEASURED: are the px there (px of [0, 0, 0] within the mouth's field; "field" = px with a cell or more of a part of the mouth by the lay)
| still | file | angle | size | px of [0, 0, 0] | where |
|---|---|---|---|---|---|
| lmB_r35 | VT95r | 35 | 1280 x 720 | 3 | (641, 391), (637, 392), (610, 393): lower teeth and tongue |
| k1_r35b | VT95r | 35 | 1280 x 720 | 3 | the same three; the still is the same file byte for byte (sha256 a6cd1784655a0082...) |
| k1_c35 | the carried rough ad91a0d7 | 35 | 1280 x 720 | 3 | the same three px |
| k1_r30 | VT95r | 30 | 1280 x 720 | 3 | (615, 401), (616, 401): lower teeth and tongue; (544, 364): skin behind the lips and lining, the other corner |
| k1_r40 | VT95r | 40 | 1280 x 720 | 4 | (640, 387), (622, 390), (623, 390): lower teeth and tongue; (571, 366): skin behind the lips and lining, the other corner |
| k1_r35x2 | VT95r | 35 | 2560 x 1440 | 0 | none; one px [0, 2, 3] at (1118, 729): skin behind the lips and lining, the other corner |
| lmB_r70 | VT95r | 70 | 1280 x 720 | 1 | (603, 361): showing skin, skin behind the lips and lining, the other corner |
| lmB_r13 | VT95r | 13.3 | 1280 x 720 | 0 | none; no px of the field under luminance 12 |
(In my Report 313 I named two black px on the teeth at 35 degrees; the field holds a third, (610, 393), outside the box px7.py read.)
The three px of the first still, followed to each still by the angle: (641, 391) is THERE at 40 degrees (640, 387) and NOT THERE at 30, 70, 13.3 and at
2560 x 1440; (637, 392) is NOT THERE at any other angle or size; (682, 359) [28, 2, 3] is THERE in the second 35-degree draw and the carried file's, NOT THERE in the rest.

## MEASURED: what lies under them (the lay, 8 x 8 cells a px)
- Every px of [0, 0, 0] holds two parts or more. None is a px all of one part.
- On the teeth (8 px over the three angles 30, 35 and 40; the two other 35-degree stills hold the first's three again): lower teeth 24..42 cells of 64 with the tongue behind, 22..40 cells. The triangles: lower teeth 9794, 9796, 9803, 9804,
  9805 (rows 5917, 5918, 5922..5926); 9885, 9886, 9888, 9895, 9896, 9897 (rows 5979..5988); 9909, 9918, 9919, 9920 (rows 5994..6003); tongue 10093, 10097,
  10116, 10117. SEEN in the picture: each stands in a notch between two teeth on the upper edge of the lower row; three notches hold them, by turns.
- At the corners: skin behind the lips 8627, 9067, 3979 (and 1527, 1528, 1542, 1543 at 70 degrees) with lining 10226 at the one corner; 9074, 9077 with
  lining 10214 at the other ((682, 359), dark, not black).

## MEASURED: the file's own numbers at those 30 triangles (VT95r; the same rows' colours in the carried rough)
- NORMAL and TANGENT of every row: length 1.0000, at right angles (normal times tangent 0.0000), fourth number 1. Over the whole head: 0 rows out of 0.9..1.1
  or not a number; 0 rows with normal and tangent on one line.
- Areas in the posed head 0.49..585 sq mm: no triangle of no area.
- The greatest angle between a triangle's three normals: teeth 12..23 degrees, tongue 3..11, lining 0; skin behind the lips 45..142 (9077: 142.2; 1542: 140.2).
- In the texture layouts: the teeth, tongue and lining triangles have no area in either layout (all three corners on one point); over the mouth's parts 992
  of 1,064 triangles have none in the first layout and all 1,064 none in the second. This holds for every triangle of the inside, black px or not.

## The cause, by the rule worded before the draws
(a) No number of the file is out of its own range at the triangles under the px and in range elsewhere: the one odd thing, no area in the layouts, is
common to all the inside. (b) The px do not stay on their triangles: at 30 degrees the place of (641, 391) is plain tooth [214, 187, 171] on the same four
triangles. So by my rule the cause is UNKNOWN. What the read rules out and gives:
- Not VT95r's bytes: the carried rough's draw holds the same three px. Not chance of a draw: the second draw is the same file byte for byte.
- Not a place of the mesh that is black at every size: 0 px at 2560 x 1440 and 0 at 13.3 degrees.
- They stand only where a px holds an edge: a notch of the lower teeth with the tongue behind, or the fold of the skin behind the lips with the lining.
- From the game's files (read, not changed): the rough tier draws once with 4 samples a px (config/showcase.json, tiers.rough.samples 4), and the last pass
  (src/core/sampler.ts, lines 101 to 106) takes the greater of the px's sum and 0 before the curve. So a px of exactly [0, 0, 0] is a px whose sum was not over 0
  in all three channels. With 24 to 42 of 64 cells on a tooth of about [214, 187, 171], samples in range cannot give that: one sample or more of that px
  carried a number under 0 or not a number. Which term of the shading gives it: UNKNOWN. [0, 2, 3] and [28, 2, 3] (red gone, green and blue left) fit a sum
  pulled under 0 in part, not a px that is not a number in all channels (STATED from the colours, not proven).
- A road, not taken (no trial was ordered): the shading of a 4-sample px is worked once, at the px's middle; where a sample lies on a small triangle seen
  edge-on and the middle lies off it, the corner numbers are carried past the triangle's edge. A read by the lay alone can say whether the black px are the
  px where that reach is greatest; I fold it into (2)'s read, where the same question stands for the pale px. A draw with one sample a px would test it; that
  changes a number of the game's config in the scratch clone and waits for the lead's word.

SEEN in the picture (stills/mouth1/b5700_1_black.png; each px 8 times, the last 4 times, nearest): black px in the notches between the lower teeth in the
four 1280 x 720 crops, at other notches at 30 and 40 degrees than at 35; none in the 2560 x 1440 crop.
