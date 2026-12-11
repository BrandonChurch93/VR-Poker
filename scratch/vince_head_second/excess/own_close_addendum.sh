#!/bin/bash
# own_close_addendum.sh -- writes ADDENDUM R of the NOT MET file: the two whole outputs of own_picture_close.py (rough, film; no line cut) and words
# whose numbers this script checks, each, to stand in those outputs (grep -F); if one does not, it prints NOT FOUND and exits 1. The rows' least
# and the rows of 0.0 are made by awk from the outputs' own lines. No bar.
A=/tmp/vh/u1/opc_rough.out; B=/tmp/vh/u1/opc_film.out; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $A "OWN PICTURE: THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 5, columns with 0: 157 of 170" "under the line: middle 0.0 px (0.00 thousandths), least 0, greatest 33, columns with 0: 153" "the skin over 17.3, the greatest within 48 px over 17.7, the skin under 14.8, the greatest within 48 px under 19.8" "LIT STILL: THE RED BAND over the line: middle 8.0 px (2.80 thousandths), least 0, greatest 20, columns with 0: 37 of 170" "under the line: middle 3.0 px (1.05 thousandths), least 0, greatest 14, columns with 0: 8" "the skin over 12.7, the greatest within 48 px over 18.5, the skin under 9.5, the greatest within 48 px under 16.4" "1 close px is 0.349 thousandths" "1024 x 1024 texels" "38311 of 39610, with no showing sample 1140" "peak memory 1000 MB"
chk $B "OWN PICTURE: THE RED BAND over the line: middle 0.0 px (0.00 thousandths), least 0, greatest 2, columns with 0: 161 of 170" "under the line: middle 0.0 px (0.00 thousandths), least 0, greatest 23, columns with 0: 100" "the skin over 17.2, the greatest within 48 px over 17.9, the skin under 14.9, the greatest within 48 px under 20.1" "LIT STILL: THE RED BAND over the line: middle 7.0 px (2.46 thousandths), least 0, greatest 18, columns with 0: 43 of 170" "under the line: middle 7.5 px (2.63 thousandths), least 1, greatest 64, columns with 0: 0" "the skin over 12.8, the greatest within 48 px over 17.0, the skin under 9.7, the greatest within 48 px under 18.3" "1 close px is 0.351 thousandths" "2048 x 2048 texels" "38858 of 39610, with no showing sample 585" "peak memory 1104 MB"
[ $bad = 0 ] || exit 1
rows () { awk -v T="$2" '
/^===== / { v = ($0 ~ /OWN PICTURE/) ? "the own picture" : "the lit still" }
/q by row from each column.s own line px/ { s=$0; sub(/.*170 columns: /,"",s); n=split(s,p," "); if(n!=163){print "   ROWS NOT 163: " n; next}
  z=0; lo=1e9; for(i=1;i<=n;i++){k=i-85; if(p[i]+0==0){z++; if(z==1)zf=k; zl=k}}
  for(i=1;i<=84;i++){k=i-85; if(p[i]+0>0 && p[i]+0<lo){lo=p[i]+0; lk=-k}}
  l1=""; for(i=84;i>=1;i--){ if(p[i]+0>0){l1=p[i]; l1k=85-i; break} }
  printf "   %s, %s: rows of the 163 whose middle is 0.0: %d%s; the least middle of the rows over the line %.1f, first met going down at %d px over the line; the first row over the line whose middle is over 0: %s, at %d px over; the row 84 px over: %s; the row 72 px over: %s; 48 px over: %s; 24 px over: %s; 12 px over: %s; 6 px over: %s\n", T, v, z, (z? " (from " zf " to " zl " of the line)":""), lo, lk, l1, l1k, p[1], p[13], p[37], p[61], p[73], p[79] }' "$1"; }
cat <<TXT
ADDENDUM R TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, Dec 10, 2026, by /root/vince_head_second. Beside line 11 (U1) and addenda P
(part 2) and Q. A read by files and kept stills alone (own_picture_close.py, pushed to scratch before its first run): the placed pair's OWN PICTURE
(the head file's base colour, no point colour, no light) at the CLOSE view of the join's C rest, and beside it the lit still of that same step, by
one rule: THE RED BAND = the px, counted from the line's px upward without a break, whose q stays at or over the skin's q over + 2.0 (the skin rows
73 to 84 px over the line's px; under the line likewise against the skin rows 67 to 78 px under). The rule stands whole in the tool's head and was
written before any number of this read was read. The runs, as the screen gave them: rough exit 0, started 6:39:25 PM, ended 6:39:33 PM MT, which
was the size of film's; film exit 0, started 6:40:01 PM, ended 6:40:11 PM MT; each under ulimit -v 3000000, python3 -B; stderr rough $(wc -c < /tmp/vh/u1/opc_rough.err) B,
film $(wc -c < /tmp/vh/u1/opc_film.err) B; before them / 1707 MB free, /dev/shm 3896 MB free, mem avail 7106 and 7096 MB; nothing ran beside them. No make, no draw, no
build; no approved picture opened; nothing placed, named or laid. NO BAR IS OFFERED and this read rules nothing. No row is reworded. No word is
said on how a still reads to the eye. The outputs are whole, no line cut: rough $(wc -l < $A) lines, $(wc -c < $A) B; film $(wc -l < $B) lines, $(wc -c < $B) B.
----- the tool's output, rough, whole -----
$(cat $A)
----- the tool's output, film, whole -----
$(cat $B)
----- from the rows above, by awk (the 163 rows run from 84 px over the line's px to 78 px under it) -----
$(rows $A rough)
$(rows $B film)
----- in words (each number checked by this file's writer to stand in the lines above) -----
1. The head's OWN PICTURE at the close view: the red band over the line is, by the middle of the 170 columns, 0.0 px on both tiers; on rough the
   greatest is 5 px and 157 of 170 columns have 0; on film the greatest is 2 px and 161 of 170 columns have 0. Its skin q over is 17.3 (rough) and
   17.2 (film); the greatest q within 48 px over the line is 17.7 and 17.9.
2. The LIT STILL of the same step by the same rule: the red band over the line is, by the middle, 8.0 px (2.80 thousandths) on rough and 7.0 px
   (2.46 thousandths) on film; greatest 20 and 18 px; columns with 0: 37 of 170 and 43 of 170. Its skin q over is 12.7 and 12.8; the greatest q
   within 48 px over the line 18.5 and 17.0.
3. Under the line: the own picture's band is by the middle 0.0 px on both tiers (columns with 0: 153 on rough, 100 on film; greatest 33 and 23 px);
   the lit still's is 3.0 px (1.05 thousandths) on rough and 7.5 px (2.63 thousandths) on film.
4. 1 close px is 0.349 thousandths (rough) and 0.351 (film) at the lips; the head's picture is 1024 x 1024 texels on rough and 2048 x 2048 on film.
5. So, by this rule and these files, by the middle of the 170 columns: the red band the lit still carries over the line is not carried by the
   head's own picture, whose greatest q within 48 px over the line stands 17.7 against its skin's 17.3 on rough and 17.9 against 17.2 on film,
   that is under 2.0 over its own skin rows by the middle on both tiers; in single columns it is reached (13 of 170 on rough, 9 of 170 on film
   have a band over 0, by the counts of word 1). WHERE the lit still's band comes from (the point colour, the
   light, or both) is NOT read here and is UNKNOWN. That this is the cause of line 11's number is NOT read. It stands beside line 11, which stays
   NOT MET by name on placed film and placed rough. What follows from it is the lead's to rule; the ladder of the line's paint is closed (B5985 (1)).
6. A FLAW OF THIS READ'S OWN RULE, found on its numbers and said here (SECOND FORM of this file; the first had word 5 without "by the middle" and had
   no word 6; no number changed, no rule changed, nothing run again): the band is counted from the px next to the line's px, and a px with no
   showing skin sample has q 0.0 in the own picture, so there the count is 0 at once. By the awk rows above, the own picture's rows whose middle
   is 0.0 run on rough from 4 px over the line's px to 2 px under it, and on film from 1 to 3 px under it. So on rough the own picture's band count
   OVER the line (word 1), and on both tiers its band count UNDER the line (word 3), may be 0 for that reason alone and say no more than that. What
   stands free of it is word 5's greatest q within 48 px against the skin's q, and the rows printed whole above. The lit still has no such px
   (rows whose middle is 0.0: 0 on both tiers).
TXT
