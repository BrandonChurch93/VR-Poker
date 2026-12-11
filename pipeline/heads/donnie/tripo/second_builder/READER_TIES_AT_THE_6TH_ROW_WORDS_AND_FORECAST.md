# The by-part reader of his points to ours: ties at the 6th row (the second builder; a read of a reader; nothing built)

## 6:06 AM MT, Dec 11: WORDS AND A FORECAST BEFORE THE COUNT (job 1246)
What is known: job 1243 read brandons_file_against_a_head_by_part.py on the standing rough and on the scratch rough of QH6,
whose rows differ in the hairline box alone (y >= 70 mm), and 7 values of the part lids (box top y 12) and 8 of the ears'
boxes (top y 25) differed. That file is closed (B6186 (4)) and is not read again.
What I reason, STATED: the reader takes the triangles touching the 6 nearest ROWS; the tree's answer is exact; so for one
his point the 6 rows can part between two heads, where no row near it moved, only if its 6th and 7th nearest rows stand at
one distance (rows that stand twice or more at one place, as at a seam); which of them the tree answers then hangs on how
the tree was built, and a row moved anywhere can change that.
What job 1246 counts (ties_at_the_6th_row_in_his_points_to_ours_by_part.py; it runs the reader's own lines):
1. On the standing rough alone, for each part box: the his points with a tie at the 6th row, and how many read another
   distance or draw when rows at one place are taken as one ("by places": another rule, not the reader's).
2. The same on the standing film and on the scratch film a4ed93f6 (rows differ by the ears' rule alone), and the two beside
   each other: each his point that differs between them by the reader's rule, by class (touched by a moved row; the 6
   places the same but not the rows; the 6 places differ; the same 6 rows).
Forecast:
- standing rough: lids at least 3 his points with a tie at the 6th row; ears at least 4.
- the two films: no his point of the classes "the 6 places differ" or "the same 6 rows" in any part.
- the two films, by places: 0 his points differ in brows, lids, nose, lips and chin.
If the rough's lids box holds no tie, my reasoning is wrong and WHY stays UNKNOWN.

## 6:14 AM MT, Dec 11: the count is read (job 1246, 449 s, disk low 2,712 MB free): the forecast held; what the reader's rule leaves out
MEASURED from commit 578bdeb34 with 0 files differing (reader_ties/ties_standing_rough.json, reader_ties/ties_the_two_films.json;
the log beside the job file). No line of the forecast missed.
The standing rough alone (7,765 rows at 6,654 places: 1,111 rows stand at a place another row holds). His points in the box;
those with a tie at the 6th row; those whose distance or draw by places is not the reader's (of them with a tie); the
greatest change:

| part | his points | tie at the 6th row | by places not the reader's (with a tie) | greatest change |
|---|---|---|---|---|
| brows | 13,245 | 2,203 | 97 (14) | 0.864 mm |
| lids | 12,099 | 1,873 | 185 (78) | 2.461 mm |
| nose | 9,203 | 959 | 10 (8) | 0.514 mm |
| lips | 10,341 | 2,316 | 166 (61) | 2.339 mm |
| chin | 7,235 | 295 | 0 (0) | 0 |
| ears | 71,597 | 5,795 | 770 (148) | 5.482 mm |
| hairline | 92,324 | 6,938 | 626 (210) | 6.359 mm |

What the two rules read on the standing rough (the reader's; then by places): lids over 3 mm 17; 0, greatest 4.01; 2.55 mm,
over 1 mm 1,490; 1,475. Ears over 3 mm 6,138; 5,782, over 1 mm 21,064; 20,745. Hairline over 3 mm 317; 141, greatest 7.21;
5.80 mm, over 1 mm 15,807; 15,512. Lips over 1 mm 1,481; 1,450, greatest 2.76; 2.39 mm. Brows over 1 mm 9,217; 9,213, over
3 mm 3,938 both. Nose and chin: the same.
The two films (29,044 rows at 26,052 places each; 20 rows' places differ, by the ears' rule). By the reader's rule: lids 1
his point differs between them, NOT touched by a moved row, its 6 places the same and its 6 rows not (the tie); ears 1,863
differ: 1,862 touched by a moved row and 1 of the tie's class; brows, nose, lips, chin, hairline 0. Of the classes "the 6
places differ" and "the same 6 rows": 0 in every part. By places: 0 differ in brows, lids, nose, lips, chin, hairline;
1,862 in the ears. The rounded values of the lids read the same on the two films by both rules. On the standing film the
two rules part less than on the rough: lids over 1 mm 398; 376; ears over 1 mm 1,731; 1,710, over 3 mm 144; 142; the other
parts the same.

What this says and does not:
- MEASURED: where rows stand twice at one place, brandons_file_against_a_head_by_part.py does not hold which 6 rows are
  taken; one his point in the lids box reads otherwise between two films whose rows differ in the ears alone. So a value of
  a part where no row moved CAN differ between two heads by the reader alone.
- STATED, not counted (the file is closed): that this is why 7 lids values and 8 ears values differed on the QH6 file.
- MEASURED: on the rough the reader's rule also reads FARTHER than a rule that takes rows at one place as one, at 10 to 770
  his points a part (most where the tie is not at the 6th row: the doubled rows fill the 6 and a nearer triangle is left
  out). "By places" is another rule of 6 nearest places; it is not the nearest place of the whole file either.
- The numbers of that reader on my pages stand as read BY ITS RULE. Which they are: the by-part pages of his points to
  ours, and b4's bar 5 ("no value of another part differs"). The three largest misses of NOT_MET_ONE_PAGE.md and the
  hairline's bar 1 come from other readers (his points laid close; read_part) and are not touched by this.
- The reader is not changed (numbers were sent on it). A reader by places would be a NEW file; none is written; whether
  one is to stand beside b4's bar 5 is the lead's. No bar is moved; no row reworded.
