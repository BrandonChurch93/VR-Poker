# B5918, second words, before the second tool (written 9:53 AM MT, Dec 10)

## What the first read printed (sal_band.out; the check MET, so not void)
- My expectation "the piece is one mesh on the two film files" was WRONG: VT102f's piece has 2,369 points and 4,234 triangles, Sal's film
  piece 2,366 and 4,231, Sal's rough piece 583 and 875. The band cannot be carried row for row.
- Two slips of mine, by name: (1) the first words promised "by place alone" if the lists differed, and the tool printed no place for the band;
  (2) the first words say the band lies "under the lower lip" and no read of this stretch had told me so. Both are read below, not assumed.
- Sal's rough: 3 of 70 shapes over 0.05 mm, by either pairing: mouthRollLower 52 pairs 14.4520 mm, mouthRollUpper 61 pairs 11.4016 mm,
  sal_laughUpperLip 2 pairs 2.8775 and 2.8762 mm (piece rows 6479, 6481; at rest (-0.75, -74.07, 53.58) and (1.87, -73.93, 53.19) mm;
  both on head rows that mouthRollUpper steps 11.38 and 11.31 mm and mouthRollLower 0.00 mm).
- Sal's film: pairing each piece row with EVERY head row under it, 33 of 70 shapes over 0.05 mm (his count); pairing it with the head row it
  parts from least on that shape, 2 of 70 (the two rolls: 51 pairs 14.1720 mm, 55 pairs 11.1216 mm, his numbers). The other 31 come from two
  piece rows alone: 26178, which stands at rest on head rows 6769 and 6786, and 26208, which stands on 6724, 6732 and 6743.

## The second read: `sal_band2.py`, by files alone; rest places, stored steps, the rows' files and the code's lines; no lay, no draw, no build
1. VT102f by the same scan as Sal's (rim pairs, by lip, shapes over 0.05 mm by both pairings), and of the band's rows (the 41 triangles'
   47 rows): how many are rim rows, which shapes part those, the nearest rim row of each at rest and that rim row's lip.
2. By place, the mouth's own frame: each file's rim's middle c and half width w (the rim's widest axis must be x on all three, or the read
   is void). The band's rows carried to Sal's film and rough as c_S + (p - c_V) * w_S / w_V: a carry by the rim's middle and width, NOT row
   for row, said so wherever its numbers stand. Then: the two points' places in that frame, their distance to the nearest carried band row,
   and the same for the piece rows of every parted pair of every shape.
3. The weights: for the rough's 3 shapes and the film's 33, from the rows' files of the tree bfa3d3fa (read from the scratch clone's own
   objects by name, no checkout, no fetch): how many of Sal's 294 rows list it and the greatest weight; and every line of src (not *.tool.ts)
   that names it, counted, the first three printed. By sum over the rows' curves alone (the code's own weights not in it): the greatest
   gap, over every tick of every row, of piece row 26178 from 6769 and from 6786, of 26208 from its three, and of the head rows from
   each other.
4. The places written to /dev/shm/mi/b5918/places.npz for a chart by sum (rest places of rows, front on; not a draw of the room, not how
   anything reads from the seat).
What I expect, not sure of it: the band's rows on VT102f lie nearest rim rows of the LOWER lip and 2 of them are rim rows; the two points
lie at the middle of the UPPER lip's rim, over 10 mm from the nearest carried band row; on VT102f only the two rolls part the rim; each of
26178 and 26208 stays within 0.05 mm of one of its head rows through every tick while those head rows part from each other.
Nothing is mended, placed or named; no bar is put or moved. One process; root printed before the run.
