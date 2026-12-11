#!/bin/bash
# line_kinds_addendum.sh -- writes ADDENDUM T of the NOT MET file: the two whole outputs of line_kinds_close.py (rough, film; no line cut) and words
# whose numbers this script checks, each, to stand in those outputs (grep -F); if one does not, it prints NOT FOUND and exits 1. The sets of kinds,
# the point colour's rows and the Lum row's greatest and least are made by awk from the outputs' own lines. Run times and disk are copied from
# files the runs wrote. No bar.
A=/tmp/vh/u1/lkc_rough.out; B=/tmp/vh/u1/lkc_film.out; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $A "row  -6: samples of 10880 by kind: 1: 8124; 3: 2756 | px of 170 whose greater part is not showing skin: 40 |" "row  -5: samples of 10880 by kind: 1: 5224; 3: 5656 | px of 170 whose greater part is not showing skin: 90 |" "row  -1: samples of 10880 by kind: 1: 555; 3: 10325 | px of 170 whose greater part is not showing skin: 162 | the lit still: q 18.5, Lum 66.9 | the unlit drawn colour of all that shows of the head: q 18.7, Lum 136.6" \
 "row  +0: samples of 10880 by kind: 1: 242; 3: 10634; 12: 4 | px of 170 whose greater part is not showing skin: 166 | the lit still: q 19.5, Lum 64.1 | the unlit drawn colour of all that shows of the head: q 19.5, Lum 132.7" \
 "row -12: samples of 10880 by kind: 1: 10880 | px of 170 whose greater part is not showing skin: 0 | the lit still: q 13.9, Lum 97.1 | the unlit drawn colour of all that shows of the head: q 17.1, Lum 151.0" \
 "row  +1: samples of 10880 by kind: 1: 368; 3: 10111; 12: 401 |" "row  +2: samples of 10880 by kind: 1: 2508; 3: 7941; 12: 431 |" "3 = skin behind the lips, its own paint |" "12 = skin behind the lips, FLAT paint, a corner OFF the line" "peak memory 1230 MB"
chk $B "row  -3: samples of 10880 by kind: 1: 10333; 3: 547 | px of 170 whose greater part is not showing skin: 8 |" "row  -1: samples of 10880 by kind: 1: 6721; 3: 4159 | px of 170 whose greater part is not showing skin: 66 | the lit still: q 16.8, Lum 69.2 | the unlit drawn colour of all that shows of the head: q 17.8, Lum 142.5" \
 "row  +0: samples of 10880 by kind: 1: 4941; 3: 5939 | px of 170 whose greater part is not showing skin: 92 | the lit still: q 17.5, Lum 67.2 | the unlit drawn colour of all that shows of the head: q 18.2, Lum 139.9" \
 "row -12: samples of 10880 by kind: 1: 10880 | px of 170 whose greater part is not showing skin: 0 | the lit still: q 12.0, Lum 107.8 | the unlit drawn colour of all that shows of the head: q 16.1, Lum 157.6" \
 "row  +1: samples of 10880 by kind: 1: 3605; 3: 6757; 12: 518 |" "row  +2: samples of 10880 by kind: 1: 2993; 3: 6289; 12: 1598 |" "3 = skin behind the lips, its own paint |" "peak memory 1334 MB"
chk /tmp/vh/excess/not_met_table.point_colour.print.txt "the skin over 17.3, the greatest within 48 px over 17.7" "the skin over 17.2, the greatest within 48 px over 17.9" "the skin over 12.7, the greatest within 48 px over 18.5" "the skin over 12.8, the greatest within 48 px over 17.0"
[ $bad = 0 ] || exit 1
sums () { awk -v T="$2" '
/^row / { n++; s=$0; sub(/.*by kind: /,"",s); sub(/ \| px of 170.*/,"",s); m=split(s,p,"; "); for(i=1;i<=m;i++){split(p[i],kv,": "); seen[kv[1]]+=kv[2]; r=$2+0; if($2=="-"){} ; if($0 ~ /^row +-/ || 1){} }
  if($0 ~ /the point colour there 255 255 255$/) w++
  s=$0; sub(/.*the unlit drawn colour of all that shows of the head: q /,"",s); u=s+0; rw=$0; sub(/^row +/,"",rw); rw=rw+0; if(rw<0 && (gu==""||u>gu)){gu=u; gr=rw} }
/the lit still.s Lum by row/ { s=$0; sub(/.*170 columns: /,"",s); k=split(s,q," "); hi=-1; lo=1e9; for(i=1;i<=84;i++){ if(q[i]+0>hi){hi=q[i]+0; hk=85-i} } for(i=1;i<=k;i++){ if(q[i]+0<lo){lo=q[i]+0; lk=i-85} } rows=k }
END { ks=""; for(i=0;i<=12;i++) if(i in seen) ks=ks (ks?"; ":"") i ": " seen[i]; printf "   %s: rows %d; the samples of the 25 rows together by kind: %s; rows of the 25 whose point colour by the middle is 255 255 255: %d; the greatest q of the unlit drawn colour in the 12 rows over the line: %.1f, at row %d\n", T, n, ks, w, gu, gr
  printf "   %s: the lit still\x27s Lum row has %d numbers; the greatest of the 84 rows over the line: %d, first met going down at %d px over the line; the least of all the rows: %d, at row %d\n", T, rows, hi, hk, lo, lk }' "$1"; }
cat <<TXT
ADDENDUM T TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, Dec 10, 2026, by /root/vince_head_second. Beside line 11 (U1) and addendum S,
whose word 7 left UNKNOWN what the px beside the lips' line show that have no showing-skin sample, and the light. A read by files and kept stills
alone (line_kinds_close.py, pushed to scratch before its first run): at the CLOSE view of the join's C rest of the placed pair, for the 25 rows
from 12 px over each column's own line px to 12 px under it, over the 170 columns: which kinds of the head the raster's samples show (shade_sum.py's
own names); the lit still's q and Lum; the unlit drawn colour of ALL that shows of the head's mesh (every kind, texel times point colour, no light),
its q and Lum; the point colour there. And the lit still's Lum by row over the 163 rows of addenda R and S. The rule stands whole in the tool's
head; it was written before any number of this read and after those of addenda R and S, as its head says. The runs, by the files they wrote:
rough $(cat /tmp/vh/u1/lkc_rough.run) MT (before it: $(tr '\n' ';' < /tmp/vh/u1/lkc_rough.pre)), which was the size of film's; film $(cat /tmp/vh/u1/lkc_film.run) MT
(before it: $(tr '\n' ';' < /tmp/vh/u1/lkc_film.pre)); each under ulimit -v 3000000, python3 -B; stderr rough $(wc -c < /tmp/vh/u1/lkc_rough.err) B, film $(wc -c < /tmp/vh/u1/lkc_film.err) B; nothing ran beside them.
No make, no draw, no build; no approved picture opened; nothing placed, named or laid. NO BAR IS OFFERED and this read rules nothing. No row is
reworded. No word is said on how a still reads to the eye. The outputs are whole, no line cut: rough $(wc -l < $A) lines, $(wc -c < $A) B; film $(wc -l < $B) lines, $(wc -c < $B) B.
----- the tool's output, rough, whole -----
$(cat $A)
----- the tool's output, film, whole -----
$(cat $B)
----- sums made by awk from the lines above -----
$(sums $A rough)
$(sums $B film)
----- in words (each number checked by this file's writer to stand in the lines above; the skin's q of the three pictures is addendum S's) -----
1. WHAT THE PX BESIDE THE LINE SHOW. In the 25 rows no sample of either tier shows teeth, gums, tongue, lining, another part or nothing: the awk
   line gives the only kinds met. The kind beside showing skin is kind 3, "skin behind the lips, its own paint"; kind 12 ("skin behind the lips,
   FLAT paint, a corner OFF the line") stands at the line's row and under it alone.
   On rough: at 1 px over the line kind 3 has 10325 of 10880 samples and 162 of 170 px are in their greater part not showing skin; at 5 px over,
   5656 samples and 90 px; at 6 px over, 2756 samples and 40 px; at the line's row 10634 samples and 166 px.
   On film: at 1 px over the line kind 3 has 4159 samples and 66 of 170 px; at 3 px over, 547 samples and 8 px; at the line's row 5939 samples
   and 92 px.
2. THE POINT COLOUR of all that shows there is, by the middle of the 170 columns, 255 255 255 in every one of the 25 rows on both tiers (awk line).
3. THE UNLIT DRAWN COLOUR OF ALL THAT SHOWS, by the middle: on rough q 17.1 at 12 px over the line, 18.7 at 1 px over, 19.5 at the line's row;
   on film 16.1, 17.8 and 18.2. Addendum S's skin q over of the unlit colour is 17.3 on rough and 17.2 on film.
4. THE LIT STILL, the same rows: on rough q 13.9 and Lum 97.1 at 12 px over the line, q 18.5 and Lum 66.9 at 1 px over, q 19.5 and Lum 64.1 at
   the line's row; on film q 12.0 and Lum 107.8, q 16.8 and Lum 69.2, q 17.5 and Lum 67.2. Addendum S's skin q over of the lit still is 12.7 on
   rough and 12.8 on film. The awk lines give the lit still's greatest Lum over the line and where, and its least.
5. So, by these files and by the middle of the 170 columns: the px that addendum S left unnamed show skin behind the lips with its own paint, whose
   point colour is white; the unlit colour of what shows there has the q of word 3, against 17.3 and 17.2 at the skin rows. The lit still's q stands
   under the unlit q at the skin rows (12.7 against 17.3 on rough, 12.8 against 17.2 on film, addendum S) and at 12 px over the line (13.9 against
   17.1 on rough, 12.0 against 16.1 on film); at the line's row it stands at it on rough (19.5 against 19.5) and 0.7 under it on film (17.5 against
   18.2); over those 12 rows the lit still's Lum goes from 97.1 to 64.1 on rough and from 107.8 to 67.2 on film. WHY the lit still's q rises over
   these rows as its Lum falls is NOT read here: the page's light and its last colour step are not opened by this read; UNKNOWN. That this is the
   cause of line 11's number is NOT read. Line 11 stays NOT MET by name on placed film and placed rough. What follows is the lead's to rule; the
   ladder of the line's paint is closed (B5985 (1)).
   (SECOND FORM of this writer: word 5 reworded to numbers alone before any print of it was pushed; no number changed, nothing run again.)
TXT
