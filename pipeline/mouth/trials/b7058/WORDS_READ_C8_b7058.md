# WORDS_READ_C8_b7058.md: the reader of C8's print; words and forecast before the reader

Written 9:43 AM MT, Dec 12, while the ONE start of C8 runs (begun 9:40 AM; no reading of it taken yet).

The reader c8read_b7058.py, by file, no page, no draw, 60 s at most:
- the lay is lay_b6973.py's lines taken by content, with ONE change: the folder its sread lines read is b7058's
  (out/print.json and out/stage_d_draw.out, copied as they came from /dev/shm/mi/b7058 and pushed before the reader
  runs; the with still's arrays at the print's own /dev/shm path). The lay is made with ALL of the page's values
  (points, shapes, weights, head matrix, camera) at frame 46, c3.
- for each of the 4 samples of px (497, 527) and of px (528, 556): the stored depth after the draw; zO, the nearest
  drawn face at the sample's place of cover (X + x, Y + 1 - y up); zN, of the drawn faces that cover that place, the
  least of their planes' depth at (X + 1 - x, Y + 1 - y up) (b7035's sum, the lay of B7048's read); the two faces and
  their parts.
- a sample tells where |zO - zN| > 1 mm. Carried at a sample that tells where |stored - zN| <= 0.06 mm and
  |stored - zO| > 0.06 mm. With the plain lay where |stored - zO| <= 0.06 mm. Else neither.
- beside, not judged: the same for all 9 px of each px's block (72 samples).

| row | forecast |
|---|---|
| (H1) | exit 0; 255 to 330 s; 7 stills; the GL's state put back; GL errors 0; root the same within 5 MB |
| (H2) | 36 px by 4 samples; each of the 6 stills after the plain holds the plain's bytes |
| (H3) | of the 8 samples, 1 or more tells |
| (H4) | 1 or more of the samples that tell is carried (5 in 10; neither 3 in 10; plain lay at all that tell 2 in 10) |
| (H5) | the reader: exit 0 in under 60 s; root the same before and after |

STATED limits, as the lay's: the fill rule on a shared side is not modelled; sums in 64-bit. No cause is named past
the rows; no sentence is taken up.
