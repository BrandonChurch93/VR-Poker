#!/bin/bash
# line_edge_print.sh -- writes line_edge_read.print.txt from the two kept outputs of line_edge_read.py (rough, film), whole, no line cut; the words
# under them carry numbers that this script checks, each, to stand in the outputs (grep -F); if one does not, it prints NOT FOUND and exits 1.
R=/tmp/vh/u1/ler_rough.out; F=/tmp/vh/u1/ler_film.out; bad=0
for n in "8.67, 24.31" "14.61, 28.92" "3.14, 8.03" "6.63, 24.31" "5.44, 10.95" "439.3..500.2" "464.7..479.2" "462.6..480.1" "upward 18" "upward 20" "upward 45" "upward 17" "upward 25" "1.44, 4.04" "2.43, 4.81" "0.52, 1.34" "1.10, 4.04" "0.90, 1.82" "points 168" "points 197" "points 75" "445.8..478.2" "435.7..467.6" "11.75, 28.92" "9.60, 28.92" "1.96, 4.81" "1.60, 4.81"; do grep -qF -- "$n" $R $F || { echo "NOT FOUND: $n"; bad=1; }; done
[ $bad = 0 ] || exit 1
cat <<TXT
line_edge_read.print.txt: the print of line_edge_read.py, a read by files alone (the placed pair's points and triangles in the tree, each make's record of painted points, the kept pose of step C): how far the mesh's own sides rise from the points each make of the line's paint painted, on rough and on film. No still was opened; no make, no draw, no build; nothing placed, named or laid; it rules nothing, has no bar and offers none; it says nothing on how a still reads to the eye and nothing on how far black reaches along a side. No line of the tool's output is cut: rough $(wc -l < $R) lines, $(wc -c < $R) B, stderr $(wc -c < /tmp/vh/u1/ler_rough.err) B; film $(wc -l < $F) lines, $(wc -c < $F) B, stderr $(wc -c < /tmp/vh/u1/ler_film.err) B.
the runs: rough exit 0, started 6:24:57 PM, ended 6:24:57 PM MT (its end line: 0.5 s, peak 154 MB), which was the size of the film's run; film exit 0, started 6:25:10 PM, ended 6:25:11 PM MT. Each under ulimit -v 3000000, python3 -B; before them: / 1707 MB free, /dev/shm 3896 MB free, mem avail 7110 MB; the tool pushed to scratch before its first run; nothing ran beside them. The tool's rule stands in its own head and was written before any number.
----- the tool's output, rough, whole -----
$(cat $R)
----- the tool's output, film, whole -----
$(cat $F)
----- in words, SECOND FORM (row 4 says 'rise less' where the first said 'shorter', and names make 1; no number changed) (each number checked by this print's writer to stand in the lines above) -----
1. The film file of make 3 is make 2's film file (STATED by line_paint3.record.json: film sameAsTheSecondMakesFile True, ring 0 points); make 4 painted no point on film; make 5 made no film. So on film only two sets were ever painted: make 1's 17 points and make 2's 197.
2. The sides that go upward from a painted point to an unpainted point before the lips rise, by the middle and the greatest, in close px (seat px):
   make 1: rough 6.63, 24.31 (1.10, 4.04) on 17 sides; film 5.44, 10.95 (0.90, 1.82) on 25 sides.
   make 2: rough 8.67, 24.31 (1.44, 4.04) on 18 sides; film 3.14, 8.03 (0.52, 1.34) on 45 sides.
   make 3: rough 14.61, 28.92 (2.43, 4.81) on 20 sides; film as make 2's: 3.14, 8.03 (0.52, 1.34).
   make 4: rough 11.75, 28.92 (1.96, 4.81); make 5's dark points: rough 9.60, 28.92 (1.60, 4.81); no film of either.
3. The painted points in the 170 columns stand at close y: make 1 rough 445.8..478.2, film 435.7..467.6; make 2 rough 462.6..480.1, film 464.7..479.2; makes 3, 4 and 5 rough 439.3..500.2 (make 3: points 168 against make 2's points 75); film of make 3 as make 2's, 464.7..479.2 (points 197).
4. Beside addendum N (the black on kept close stills): there, for makes 2 and 3, the black joined over the line stood lower on film than on rough. Here, by files, for the same two makes the sides upward from the painted points rise less on film than on rough by the middle and by the greatest (rows 2), and for make 3 the rough's painted set is taller than the film's (row 3), the film's being make 2's. For make 1 the sides also rise less on film than on rough (rows 2), while addendum N did not find the black lower on film for make 1; so the sides' rise alone does not order the three makes as the kept stills do. The two reads stand beside one another; that the one is the cause of the other is NOT read (no still was opened here and no px of black was laid on a side).
5. The row ALL: its window close y 520..600 was written before the painted points' y were read; the painted points stand at close y 435.7..500.2, so that row's sides lie below the painted points on the still and not around them. The row stands as written; I draw nothing from it.
TXT
