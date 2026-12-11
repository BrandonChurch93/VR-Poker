#!/bin/bash
# seat_kinds_addendum.sh -- writes ADDENDUM V of the NOT MET file: the two whole outputs of seat_kinds_read.py (rough, film; no line cut), sums and
# a table made by awk from those outputs' own lines, and words whose numbers this script checks, each, to stand in those outputs or in addendum
# U's print (grep -F); if one does not, it prints NOT FOUND and exits 1. Run times and disk are copied from files the runs wrote. No bar.
A=/tmp/vh/u1/skr_rough.out; B=/tmp/vh/u1/skr_film.out; U=/tmp/vh/excess/not_met_table.lit_shift.print.txt; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $A "row  -3: samples of 1792 by kind: 1: 1792 | px of 28 whose greater part is not showing skin: 0 | the lit still: q 9.6, Lum 137.8 | the unlit drawn colour of all that shows of the head: q 15.3," "row  -2: samples of 1792 by kind: 1: 1792 | px of 28 whose greater part is not showing skin: 0 | the lit still: q 11.0, Lum 116.5 | the unlit drawn colour of all that shows of the head: q 15.6," "row  -1: samples of 1792 by kind: 1: 1727; 3: 65 | px of 28 whose greater part is not showing skin: 0 | the lit still: q 14.1, Lum 91.5 | the unlit drawn colour of all that shows of the head: q 16.9," "row  +0: samples of 1792 by kind: 1: 838; 3: 954 | px of 28 whose greater part is not showing skin: 13 | the lit still: q 16.9, Lum 69.6 | the unlit drawn colour of all that shows of the head: q 17.7," "row  +1: samples of 1792 by kind: 1: 580; 3: 1189; 12: 23 | px of 28 whose greater part is not showing skin: 18 |" \
 "lit Lum  80.. 89:    24 px | lit q 14.9 | unlit q 17.2 | lit less unlit -2.3 |" "lit Lum 120..129:    89 px | lit q 11.4 | unlit q 16.5 | lit less unlit -5.0 |" "lit Lum 130..139:    97 px | lit q 10.5 | unlit q 16.0 | lit less unlit -5.5 |" "lit Lum 160..169:    51 px | lit q 8.3 | unlit q 15.6 | lit less unlit -7.4 |" "1 seat px is 2.100 thousandths" "peak memory 206 MB"
chk $B "row  -3: samples of 1792 by kind: 1: 1792 | px of 28 whose greater part is not showing skin: 0 | the lit still: q 9.5, Lum 142.8 | the unlit drawn colour of all that shows of the head: q 15.2," "row  -2: samples of 1792 by kind: 1: 1792 | px of 28 whose greater part is not showing skin: 0 | the lit still: q 11.3, Lum 122.1 | the unlit drawn colour of all that shows of the head: q 15.9," "row  -1: samples of 1792 by kind: 1: 1792 | px of 28 whose greater part is not showing skin: 0 | the lit still: q 14.3, Lum 92.6 | the unlit drawn colour of all that shows of the head: q 17.4," "row  +0: samples of 1792 by kind: 1: 1552; 3: 240 | px of 28 whose greater part is not showing skin: 1 | the lit still: q 16.5, Lum 72.9 | the unlit drawn colour of all that shows of the head: q 17.7," "row  +1: samples of 1792 by kind: 1: 802; 3: 898; 12: 92 | px of 28 whose greater part is not showing skin: 17 |" \
 "lit Lum  80.. 89:    24 px | lit q 14.6 | unlit q 16.9 | lit less unlit -2.5 |" "lit Lum 120..129:   101 px | lit q 11.4 | unlit q 16.4 | lit less unlit -5.0 |" "lit Lum 130..139:    95 px | lit q 10.4 | unlit q 15.9 | lit less unlit -5.5 |" "lit Lum 160..169:    36 px | lit q 8.4 | unlit q 15.8 | lit less unlit -7.4 |" "1 seat px is 2.108 thousandths" "peak memory 310 MB"
chk $U "lit Lum  80.. 89:   462 px | lit q 15.1 | unlit q 17.4 | lit less unlit -2.3 |" "lit Lum 120..129:  2715 px | lit q 11.5 | unlit q 16.5 | lit less unlit -5.0 |" "lit Lum 130..139:  3562 px | lit q 10.4 | unlit q 15.9 | lit less unlit -5.5 |" "lit Lum 160..169:  2298 px | lit q 8.3 | unlit q 15.7 | lit less unlit -7.4 |" "lit Lum  80.. 89:   460 px | lit q 14.9 | unlit q 17.2 | lit less unlit -2.3 |" "lit Lum 120..129:  3298 px | lit q 11.3 | unlit q 16.4 | lit less unlit -5.0 |" "lit Lum 130..139:  3347 px | lit q 10.4 | unlit q 15.8 | lit less unlit -5.5 |" "lit Lum 160..169:  1645 px | lit q 8.4 | unlit q 15.8 | lit less unlit -7.4 |"
[ $bad = 0 ] || exit 1
sums () { awk -v T="$2" '
/^row / { n++; s=$0; sub(/.*by kind: /,"",s); sub(/ \| px of 28.*/,"",s); m=split(s,p,"; "); for(i=1;i<=m;i++){split(p[i],kv,": "); seen[kv[1]]+=kv[2]}
  if($0 ~ /the point colour there 255 255 255$/) w++
  rw=$0; sub(/^row +/,"",rw); rw=rw+0; if(rw<0){ if(m==1 && p[1]=="1: 1792") whole++ ; over++ } }
END { ks=""; for(i=0;i<=12;i++) if(i in seen) ks=ks (ks?"; ":"") i ": " seen[i]; printf "   %s: rows %d; the samples of the 28 rows together by kind: %s; rows of the 28 whose point colour by the middle is 255 255 255: %d; rows over the line all of whose 1792 samples are kind 1: %d of %d\n", T, n, ks, w, whole, over }' "$1"; }
tab () { awk -v T="$2" '
/^===== / { s = ($0 ~ / OVER \(/) ? "OVER" : (($0 ~ / UNDER \(/) ? "UNDER" : "BEHIND") }
/^   lit Lum / { x=$0; sub(/^   lit Lum +/,"",x); a=x+0; y=$0; sub(/.*: +/,"",y); n[s,a]=y+0; z=$0; sub(/.*lit less unlit /,"",z); d[s,a]=z+0; has[a]=1 }
END { split("OVER UNDER BEHIND",S," "); g20=-1
  for(a=0;a<=250;a+=10) if(a in has){ lo3=1e9; hi3=-1e9; c3=0; line=""
    for(i=1;i<=3;i++){ k=S[i] SUBSEP a; if(k in d){ line=line sprintf(" | %s %.1f (%d px)", S[i], d[k], n[k]); if(n[k]>=20){c3++; if(d[k]<lo3)lo3=d[k]; if(d[k]>hi3)hi3=d[k]} } else line=line sprintf(" | %s none", S[i]) }
    sp=(c3>=2)? sprintf("%.1f", hi3-lo3) : "fewer than two such sets"; if(c3>=2 && hi3-lo3>g20){g20=hi3-lo3; ga=a}
    printf "   %s, lit Lum %3d..%3d: the lit q less the unlit q%s | spread of the sets with 20 px or more here: %s\n", T, a, (a+9>255?255:a+9), line, sp }
  printf "   %s: the greatest spread of any step, counting only sets with 20 px or more in the step: %.1f, at the step from %d\n", T, g20, ga }' "$1"; }
cat <<TXT
ADDENDUM V TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, Dec 10, 2026, by /root/vince_head_second. Beside line 11 (U1) and addenda T and U:
what those read at the close view, read again at the SEAT view (the view that decides, B5066) over line 11's own 28 columns x 624..651, at the
join's C rest of the placed pair. A read by files and kept stills alone (seat_kinds_read.py, pushed to scratch before its first run). It is NOT
the reader of record of line 11 and gives no number of line 11. The rule stands whole in the tool's head; it was written before any number of
this read and after those of addenda R to U, as its head says. The runs, by the files they wrote: rough $(cat /tmp/vh/u1/skr_rough.run) MT
(before it: $(tr '\n' ';' < /tmp/vh/u1/skr_rough.pre)), which was the size of film's; film $(cat /tmp/vh/u1/skr_film.run) MT (before it: $(tr '\n' ';' < /tmp/vh/u1/skr_film.pre));
each under ulimit -v 3000000, python3 -B; stderr rough $(wc -c < /tmp/vh/u1/skr_rough.err) B, film $(wc -c < /tmp/vh/u1/skr_film.err) B; nothing ran beside them. No make, no draw, no build; no approved picture
opened; nothing placed, named or laid. NO BAR IS OFFERED and this read rules nothing. No row is reworded. No word is said on how a still reads to
the eye. The outputs are whole, no line cut: rough $(wc -l < $A) lines, $(wc -c < $A) B; film $(wc -l < $B) lines, $(wc -c < $B) B.
----- the tool's output, rough, whole -----
$(cat $A)
----- the tool's output, film, whole -----
$(cat $B)
----- sums and the three sets side by side, made by awk from the lines above -----
$(sums $A rough)
$(tab $A rough)
$(sums $B film)
$(tab $B film)
----- in words (each number checked by this file's writer to stand in the tool's lines above, or in addendum U's print where named) -----
1. WHAT THE 28 COLUMNS SHOW AT THE SEAT. On rough the rows from 14 px to 2 px over the line's px are showing skin of its own paint in every
   sample; at 1 px over, 65 of 1792 samples are skin behind the lips of its own paint (kind 3) and 0 of 28 px are in their greater part not showing
   skin; at the line's row 954 samples and 13 of 28 px; at 1 px under, 1189 samples of kind 3 and 23 of kind 12, 18 of 28 px. On film every row
   over the line is showing skin of its own paint in every sample; at the line's row 240 samples of kind 3 and 1 of 28 px; at 1 px under, 898 of
   kind 3 and 92 of kind 12, 17 of 28 px. The awk lines give the kinds met and the rows whose point colour is 255 255 255.
2. THE THREE ROWS OVER THE LINE AND THE LINE'S ROW, by the middle of the 28 columns, from 3 px over to the line's row:
   rough: the lit still's q 9.6, 11.0, 14.1, 16.9 at a Lum of 137.8, 116.5, 91.5, 69.6; the unlit colour's q 15.3, 15.6, 16.9, 17.7.
   film:  the lit still's q 9.5, 11.3, 14.3, 16.5 at a Lum of 142.8, 122.1, 92.6, 72.9; the unlit colour's q 15.2, 15.9, 17.4, 17.7.
3. THE LIT q LESS THE UNLIT q BY THE LIT Lum, the set OVER the line at the seat, in the steps 80..89, 120..129, 130..139, 160..169:
   rough -2.3, -5.0, -5.5, -7.4; film -2.5, -5.0, -5.5, -7.4. Addendum U's close view in the same steps: rough -2.3, -5.0, -5.5, -7.4;
   film -2.3, -5.0, -5.5, -7.4. Every step of the seat's three sets is printed above, and side by side in the awk table.
4. So, by the kept stills and the head's files alone: at the seat view too the px over the line in line 11's columns are showing skin of its own
   paint (on rough but for the 65 samples at 1 px over, word 1) with a point colour of 255 255 255 by the middle, and the lit still's q stands
   under its own unlit q by an amount that goes with the lit still's Lum: in the steps of word 3 the seat's numbers are the close view's, or
   0.2 from them (film, the step 80..89: -2.5 against -2.3). WHY the page's drawing does so is NOT read: UNKNOWN. That this is the cause of line
   11's number is NOT read: that number is the reader of record's alone. Line 11 stays NOT MET by name on placed film and placed rough. What
   follows is the lead's to rule; the ladder of the line's paint is closed (B5985 (1)).
   (SECOND FORM of this writer: word 4 said "the same numbers" and "the head's own skin"; it now says where they differ and names the kind; done
   before any print of it was pushed; no number changed, nothing run again.)
TXT
