# B5577 (4): the two carried scratch trials read over the light's builder's scratch mend

Trials (scratch, /dev/shm; not placed, not named): film VT96f fa3640d3, rough VT95r 27ea6640. BEFORE = tree b581e6db, AFTER = tree 2b6474c1
(b1098706 test, ee7df22c mend, 2b6474c1 type, on agent/world-light-b5554-vince-mouth-crease; fetched into the scratch clone /dev/shm/c79 alone).
His branch holds the scratch clone's d3a519d4, so the merge of the two is his tip. One job at a time (chainlm.sh): on each tree the faces' 47 rows with
both trial heads in place, then 8 lit draws (film, rough; laugh's peak, widest speech; seat 70 degrees, close 13.3 degrees). 16 draws, none failed.

MEASURED (lm_read.out, lm_parts.out):
- (R) the faces' 47 rows: 36 passed, 11 failed on both trees; 0 rows change state.
- (P) px that differ between the trees by more than 2 of 255, inside / outside the mouth's box:

| view | film inside | film outside | rough inside | rough outside |
|---|---|---|---|---|
| laugh's peak, seat (box x 585..680, y 340..400) | 77 | 3,001 | 77 | 2,152 |
| laugh's peak, close (box x 300..980, y 330..719) | 1,499 | 17,665 | 1,222 | 17,083 |
| widest speech, seat (box x 595..695, y 345..410) | 209 | 2,908 | 166 | 2,088 |
| widest speech, close (box x 300..980, y 330..719) | 5,772 | 16,777 | 4,358 | 15,551 |

  Greatest 70 to 79 levels. On the px over 2 the mean change is R -20.7 to -33.0, G -2.8 to -4.3, B -1.1 to +0.1. Close, all px that differ lie in
  x 237..956, y 0..608; from the seat in x 572..694, y 234..420. Lighter px: 0 at the laugh close; 1,847 (film) and 2,171 (rough) at the widest speech close.
- By part, film, widest speech, close, in the box (px over 2 of 255 of the part's px; mean change of R): tongue 3,856 of 9,530 (R +9.3, G +2.1); skin behind
  the lips 939 of 1,795 (R -41.0); skin that shows 829 of 112,452 (R -33.5); lining 149 of 19,858 (R -15.5); gums 23 of 840; upper teeth 5 of 1,105;
  lower teeth 1 of 2,467; px with nothing of the head 0 of 117,783.
- (W) the tongue's FILM row, line 1 (floor 1.637): before 1.6364 on 6,662 px; after 1.6161 on 8,408 px. NOT MET on both; farther from its floor after
  (px that were under R over G 1.55 join line 1; the tongue's own middle of R over G rises 1.5796 to 1.5981).
- (W) the opening's three numbers from the seat (W1's read; no bar written here): film laugh 0.3741 / 0.6556 / 50.5083 before, 0.3741 / 0.6630 / 49.8266
  after; film widest speech 0.4368 / 0.7100 / 38.5262 before, 0.4368 / 0.7112 / 38.3044 after; rough laugh 0.5772 / 0.6949 / 29.5354 before, 0.5772 /
  0.7132 / 29.4291 after; rough widest speech 0.4838 / 0.7307 / 35.9199 before, 0.4850 / 0.7307 / 35.7001 after.
- Beside: the trees d3a519d4 and b581e6db (the joiner's commits between them) already differ on these stills (film seat 2,301 px over 2 at x 1149..1279,
  y 419..588; rough laugh seat 2,429 px at x 594..1279, y 312..498; film widest speech close 0 px), which is why BEFORE is b581e6db and not my own stills.

SEEN on stills/mouth1/b5577_light_mend.png (the mouth's box, close, 1 to 1; the face over the box is not in the picture): after the mend the red line along
the lips' inner edge at the laugh is not there on film or rough; at the widest speech the dull band across the tongue's front (film) and the grey patch on
the tongue's front (rough) are not there and the tongue's front is pinker; the lips' inner edge is less red.

UNKNOWN: W1's six lines against the placed file on the after tree (the placed file was not drawn there); row 10's own count of the red line (461 px) on
the after tree; bar 4 by the lit still (bar4s.py reads files, which the mend does not change).
