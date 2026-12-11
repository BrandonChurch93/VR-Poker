#!/bin/bash
# point_colour_addendum.sh -- writes ADDENDUM S of the NOT MET file: the two whole outputs of point_colour_close.py (rough, film; no line cut) and
# words whose numbers this script checks, each, to stand in those outputs (grep -F); if one does not, it prints NOT FOUND and exits 1. The point
# colour's rows are counted by awk from the outputs' own lines. The runs' times and the disk before film are copied from files the runs wrote. No bar.
A=/tmp/vh/u1/pcc_rough.out; B=/tmp/vh/u1/pcc_film.out; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $A "OWN PICTURE, COUNT A (addendum R's rule): THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 5, columns with 0: 157 of 170 | under the line: middle 0.0 px (0.00 thousandths), least 0, greatest 33, columns with 0: 153 | q, middle over the 170 columns: the skin over 17.3, the greatest within 48 px over 17.7, the skin under 14.8, the greatest within 48 px under 19.8" \
 "OWN PICTURE, COUNT B (begun at the first px with a showing-skin sample): THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 5, columns with 0: 143 of 170 | under the line: middle 24.0 px (8.39 thousandths)" \
 "UNLIT DRAWN COLOUR (own picture times point colour), COUNT A (addendum R's rule): THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 5, columns with 0: 157 of 170" \
 "UNLIT DRAWN COLOUR (own picture times point colour), COUNT B (begun at the first px with a showing-skin sample): THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 5, columns with 0: 143 of 170 | under the line: middle 24.0 px (8.39 thousandths), least 0, greatest 39, columns with 0: 2 | q, middle over the 170 columns: the skin over 17.3, the greatest within 48 px over 17.7" \
 "LIT STILL, COUNT A (addendum R's rule): THE RED BAND over the line: middle 8.0 px (2.80 thousandths), least 0, greatest 20, columns with 0: 37 of 170 | under the line: middle 3.0 px (1.05 thousandths)" \
 "LIT STILL, COUNT B (begun at the first px with a showing-skin sample): THE RED BAND over the line: middle 2.0 px (0.70 thousandths), least 0, greatest 18, columns with 0: 49 of 170 | under the line: middle 2.0 px (0.70 thousandths), least 0, greatest 8, columns with 0: 41 | q, middle over the 170 columns: the skin over 12.7, the greatest within 48 px over 18.5" \
 "columns by start 0: 1, 1: 13, 2: 15, 3: 27, 4: 20, 5: 21, 6: 54, 7: 14, 8: 5" "peak memory 1260 MB"
chk $B "OWN PICTURE, COUNT A (addendum R's rule): THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 2, columns with 0: 161 of 170 | under the line: middle 0.0 px (0.00 thousandths), least 0, greatest 23, columns with 0: 100 | q, middle over the 170 columns: the skin over 17.2, the greatest within 48 px over 17.9, the skin under 14.9, the greatest within 48 px under 20.1" \
 "OWN PICTURE, COUNT B (begun at the first px with a showing-skin sample): THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 3, columns with 0: 156 of 170 | under the line: middle 22.0 px (7.72 thousandths)" \
 "UNLIT DRAWN COLOUR (own picture times point colour), COUNT A (addendum R's rule): THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 2, columns with 0: 161 of 170" \
 "UNLIT DRAWN COLOUR (own picture times point colour), COUNT B (begun at the first px with a showing-skin sample): THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 3, columns with 0: 156 of 170 | under the line: middle 22.0 px (7.72 thousandths), least 1, greatest 38, columns with 0: 0 | q, middle over the 170 columns: the skin over 17.2, the greatest within 48 px over 17.9" \
 "LIT STILL, COUNT A (addendum R's rule): THE RED BAND over the line: middle 7.0 px (2.46 thousandths), least 0, greatest 18, columns with 0: 43 of 170 | under the line: middle 7.5 px (2.63 thousandths)" \
 "LIT STILL, COUNT B (begun at the first px with a showing-skin sample): THE RED BAND over the line: middle 7.0 px (2.46 thousandths), least 0, greatest 17, columns with 0: 45 of 170 | under the line: middle 5.0 px (1.75 thousandths), least 0, greatest 64, columns with 0: 8 | q, middle over the 170 columns: the skin over 12.8, the greatest within 48 px over 17.0" \
 "columns by start 0: 0, 1: 127, 2: 24, 3: 19, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0" "peak memory 1364 MB"
[ $bad = 0 ] || exit 1
pc () { awk -v T="$2" '
/POINT COLOUR alone, its q by row/ { s=$0; sub(/.*170 columns: /,"",s); n=split(s,p," "); z=0; for(i=1;i<=n;i++) if(p[i]+0==0) z++; printf "   %s, the point colour alone: rows %d; rows whose middle q is 0.0: %d of %d\n", T, n, z, n }
/POINT COLOUR alone, the mean of its three numbers/ { s=$0; sub(/.*170 columns: /,"",s); n=split(s,p," "); w=0; z=0; o=0; for(i=1;i<=n;i++){ if(p[i]+0==255) w++; else if(p[i]+0==0) z++; else o++ } printf "   %s, the point colour alone: rows whose middle mean is 255: %d of %d; 0 (no showing-skin sample by the middle): %d; any other number: %d\n", T, w, n, z, o }' "$1"; }
cat <<TXT
ADDENDUM S TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, Dec 10, 2026, by /root/vince_head_second. Beside line 11 (U1) and addendum R,
whose word 5 left UNKNOWN where the lit still's red band over the lips' line comes from, and whose word 6 named a flaw of its count. A read by
files and kept stills alone (point_colour_close.py, pushed to scratch before its first run): at the CLOSE view of the join's C rest, THREE pictures of
the placed pair by two counts: the head's OWN PICTURE; the UNLIT DRAWN COLOUR (own picture times the head file's point colour, no light, made as
shade_sum.py's own text makes it); the LIT STILL. COUNT A is addendum R's rule unchanged; COUNT B begins at the first px over (under) the line's px
that has any showing-skin sample, looked for within 8 px. The rule stands whole in the tool's head; it was written before any number of this read,
and after addendum R's numbers, as its head says. The runs, by the files they wrote: rough $(cat /tmp/vh/u1/pcc_rough.run) MT, which was the
size of film's; film $(cat /tmp/vh/u1/pcc_film.run) MT; each under ulimit -v 3000000, python3 -B; stderr rough $(wc -c < /tmp/vh/u1/pcc_rough.err) B, film $(wc -c < /tmp/vh/u1/pcc_film.err) B;
before film: $(tr '\n' ';' < /tmp/vh/u1/pcc_film.pre) nothing ran beside them. No make, no draw, no build; no approved picture opened; nothing placed,
named or laid. NO BAR IS OFFERED and this read rules nothing. No row is reworded. No word is said on how a still reads to the eye. The outputs are
whole, no line cut: rough $(wc -l < $A) lines, $(wc -c < $A) B; film $(wc -l < $B) lines, $(wc -c < $B) B.
----- the tool's output, rough, whole -----
$(cat $A)
----- the tool's output, film, whole -----
$(cat $B)
----- the point colour's rows, counted by awk from the lines above -----
$(pc $A rough)
$(pc $B film)
----- in words (each number checked by this file's writer to stand in the lines above) -----
1. The tool's check on itself: the OWN PICTURE by count A gives addendum R's numbers again on both tiers (rough: columns with 0 over the line 157 of
   170, greatest 5; film: 161 of 170, greatest 2; the skin over 17.3 and 17.2; the greatest within 48 px over 17.7 and 17.9).
2. The POINT COLOUR over the showing skin: by the middle of the 170 columns its q is 0.0 in every one of the 163 rows and the mean of its three
   numbers is 255 in every row that has a showing-skin sample by the middle (the awk lines above give the rows; a row with none gives 0.0 and 0).
3. The UNLIT DRAWN COLOUR gives, over the line, the own picture's band numbers by both counts: by count A columns with 0: 157 of 170 (rough) and
   161 of 170 (film); by count B 143 of 170 and 156 of 170; the middle 0.0 px in all four.
4. Count B's start px over the line: on rough the columns start at 1: 13, 2: 15, 3: 27, 4: 20, 5: 21, 6: 54, 7: 14, 8: 5 px over the line's px and
   1 column has no start; on film 127 columns start at 1 px, 24 at 2, 19 at 3.
5. The LIT STILL over the line: by count A the middle is 8.0 px (2.80 thousandths) on rough and 7.0 px (2.46 thousandths) on film; by count B 2.0 px
   (0.70 thousandths) on rough and 7.0 px (2.46 thousandths) on film; columns with 0 by count B: 49 of 170 and 45 of 170.
6. Under the line by count B: the own picture's band is by the middle 24.0 px (8.39 thousandths) on rough and 22.0 px (7.72 thousandths) on film;
   the lit still's 2.0 px (0.70 thousandths) and 5.0 px (1.75 thousandths).
7. So, by these files and by the middle of the 170 columns: the red band the lit still carries over the line stands neither in the head's own
   picture nor in the unlit drawn colour, and the point colour over the showing skin has no redness of its own there. What is left is NOT read
   apart and stays UNKNOWN: the light, and what the px show that have no showing-skin sample (on rough, in every column whose start in word 4 is 2
   or more, the px between the line's px and that start; which kinds of the head they show is not read here). That any of this is the cause of line 11's number is NOT read.
   Line 11 stays NOT MET by name on placed film and placed rough. What follows is the lead's to rule; the ladder of the line's paint is closed
   (B5985 (1)).
TXT
