# B5006: two prints, no fit, no change to any head file

Every line is MEASURED from the files and stills named unless it says STATED or UNKNOWN.

## (2) Vince, film: the 27 lip points the fit's closing moves at rest

`lips27.py` over pair n's film file as laid (blob 72111dd2) and the refit VT82n's film file (blob 63c6845b); out `vince_film_lips27.json`, print
`vince_film_lips27.print.txt` (in the json the two files' paths were replaced by their names after the run, by sed; no number touched).

- 27 skin rows of the fitted file stand over 0.01 mm from every point of the unfitted file at rest; they are the 27 rows the test at line 1018 names.
- Each is matched to the unfitted skin row of the same uv; in all 27 the x and z of the move are 0.000 mm, so the match is the row's own origin.
  They stand at 21 places (6 places hold two rows each).
- The moves are along the file's y alone: 15 rows down by 0.016 to 0.362 mm (rest y -108.58 to -105.39 mm), 12 rows up by 0.052 to 0.344 mm
  (rest y -109.78 to -108.59 mm). Box of the 27 at rest: x -8.22 to -5.18, y -109.78 to -105.39, z 54.62 to 62.40 mm. Normals the same in all 27.
- One shape's delta differs at those rows: jawOpen, in y alone, by -2.00 times the rest move (the fit's givenBackAtJawOpen 0.5): up to 0.724 mm.
  No other shape's delta differs at them. A head that takes the closing at rest and not this jawOpen part would open 0.5 of it less wide there.

## (4) Sal, rough: the dark px left of the first upper tooth at D2.10 frame 9

Draw: `saldraw.sh join_d210 /tmp/salB/join seat6,seat,front` (proofP.mjs --parts on the scratch tree; take D2.10 frame 9, night.first, tick 18,
takeSha256 78c81374…, `sal_rough_d210_f9.frames.jsonl`). The file: the join's rough at 09ad72e7 (blob c647356e, sha256 a25104b6…, 3,359,724 B; the same blob as
at c6d8dcd4). Reader `holetrace.py`, out `sal_rough_d210_f9_hole.json`; picture `holepic.py` (on branch stills/mouth1). Stills' sha256 in
`sal_rough_d210_f9.stills.sha256`. STATED: the stills are by my draws' tree's page code, not by the tree of Sal's head's sheet m403, which I have not seen.

| view | px of the opening left of the first upper tooth | by part | Lum least / median / greatest | under Lum 20 / 30 / 40 | under Lum 10 |
| --- | --- | --- | --- | --- | --- |
| 13.3 degrees upright (seat6) | 1,853 | hollow 1,853 | 15.9 / 30.0 / 127.3 | 105 / 918 / 1,491 | 0 |
| the view named front | 1,816 | hollow 1,816 | 11.4 / 23.7 / 127.6 | 624 / 1,311 / 1,481 | 0 |
| 26.3 degrees upright (seat) | 460 | hollow 460 | 16.7 / 29.9 / 121.5 | 27 / 230 / 373 | 0 |

- No px of that region is of any part but the hollow (part 5) in any of the three views: none of the skin's, none of the room behind.
- The edge: the skin's px that touch the region read median Lum 105.3 / 107.3 / 102.4, the region's px that touch the skin 38.3 / 32.5 / 39.4:
  a step of 67 / 75 / 63 Lum across one px.
- Its mean colour is (88, 25, 17) / (75, 22, 15) / (87, 24, 17): a dark red, not (0, 0, 0).
- At the first upper tooth (its first 30 columns): the upper row shows 150 / 270 / 112 px there (5 / 9 / 3.7 px a column), 6 / 5 / 1 of them under
  Lum 30; the hollow shows 1,831 / 1,802 / 861 px in those columns, 0 of them above the tooth. The joined patch under Lum 20 that holds a px left of the
  tooth at 13.3 degrees: 219 px, box x 373..416 y 698..708, hollow 209, upper row 3, 7 of a blend at a part's edge.
- The upper row begins 62 / 61 / 31 columns in from the opening's left end (opening 382 / 381 / 189 columns wide). The gums (part 4, 104 points in the file)
  show 0 px in all three views.
- The file: the hollow's 109 points' stored colours fall from Lum 0.320 (0.554, 0.259, 0.227) in the fifth nearest the lips to 0.035 (0.094, 0.019, 0.018)
  in the rear fifth.
- UNKNOWN: which of the hollow's faces each dark px is (no ray was cast; the draw writes no camera).

## Sal's head's 52ec8e49 against the join's rough (his question of 6:13 AM)

`glbsame.join_flap52ec8e49.rough.txt`: 2 accessors differ, jawOpen (21 rows) and sal_laughUpperLip (27 rows), all of part 0; parts 1 to 5 the same in
every accessor. `laughstrip.join_09ad72e7.txt` and `laughstrip.flap_52ec8e49.txt`: rough level 0.575 / 0.207, seat 0.569 / 0.226 on both. No fit was run.

## B5024 (4): the corner's dark on the copy and at Sal's laugh's peak (a print; no fit, no trial drawn)

`peakdraw.sh` drew the join's pair (film blob c5fdc601, rough blob c647356e) at the game's take F1.03 frame 124 (night.first), 13.3 and 26.3 degrees
upright, each lit still with its flat part colours (`sal_peak_f124.frames.jsonl`, `sal_peak_f124.stills.sha256`; the stills are outside the tree).
`cornerdark.py` reads them BY THE PARTS and reads a copy of F1's laughing mouth (/tmp/apcopy/F1.png, a copy; cut 1600,440,1846,630, ended by hand at
the stick's left end) BY A RULE OF COLOUR, which is written at the head of the file; `sal_peak_and_copy_cornerdark.json` is its whole print.

| | W px | dark's columns over W | px | median Lum | px under Lum 10 | step 1 px | step 3 px | gum px |
|---|---|---|---|---|---|---|---|---|
| copy of F1 (rule, T 50; 40 / 60 beside) | 150 (147 / 153) | 0.227 (0.211 / 0.242) | 385 | 5.0 (4.1 / 8.3) | 257 | 16.4 (27.0 / 9.4) | 82.4 (81.8 / 56.1) | none SEEN at 4x; the rule does not part gum from lip |
| Sal film 13.3 | 369 | 0.141 | 891, all hollow | 1.5 | 809 | 50.8 | 116.4 | 0 |
| Sal film 26.3 | 184 | 0.147 | 227, all hollow | 1.5 | 208 | 67.1 | 134.3 | 0 |
| Sal rough 13.3 | 332 | 0.130 | 1,162, all hollow | 0.6 | 932 | 48.0 | 71.0 | 0 |
| Sal rough 26.3 | 162 | 0.130 | 279, all hollow | 0.6 | 226 | 63.0 | 65.0 | 0 |

W ends at the stick or cigar at the right in every row, so it is not the whole mouth's width; the copy's view is not the stills' (how far apart: UNKNOWN).
On the stills the 1 px ring's outside px are the 1 px blends at the parts' borders; the 3 px ring is past them.

`vt82n_lower_row.print.txt`: the refit's lower row on its kept stills, for B5040's proposal line (seen height, the top's steps, lower over upper Lum).
