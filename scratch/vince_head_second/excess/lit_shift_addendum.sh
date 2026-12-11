#!/bin/bash
# lit_shift_addendum.sh -- writes ADDENDUM U of the NOT MET file: the two whole outputs of lit_shift_close.py (rough, film; no line cut), a table
# made by awk from those outputs' own lines (the three sets side by side in each step of the lit Lum, and their spread), and words whose numbers
# this script checks, each, to stand in those outputs (grep -F); if one does not, it prints NOT FOUND and exits 1. Run times and disk are copied
# from files the runs wrote. No bar.
A=/tmp/vh/u1/lsc_rough.out; B=/tmp/vh/u1/lsc_film.out; bad=0
chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $A "lit Lum  60.. 69:   137 px | lit q 17.8 | unlit q 18.3 | lit less unlit -0.7 |" "lit Lum 160..169:  2298 px | lit q 8.3 | unlit q 15.7 | lit less unlit -7.4 |" "OVER (rows 1 to 84 px over the line, px wholly showing skin of its own paint): 13499 px | the middle of: the lit q 10.7, the unlit q 16.2, the lit q less the unlit q -5.4, the lit Lum 131.9" "UNDER (rows 13 to 78 px under the line, px wholly showing skin of its own paint): 11220 px | the middle of: the lit q 12.5, the unlit q 15.8, the lit q less the unlit q -3.5, the lit Lum 98.8" "BEHIND (rows 12 over to 12 under, px with 33 or more samples of skin behind the lips, its own paint): 1287 px | the middle of: the lit q 16.4, the unlit q 18.8, the lit q less the unlit q -1.4, the lit Lum 74.1" "peak memory 1230 MB"
chk $B "lit Lum  60.. 69:   173 px | lit q 16.8 | unlit q 17.7 | lit less unlit -0.9 |" "lit Lum 160..169:  1645 px | lit q 8.4 | unlit q 15.8 | lit less unlit -7.4 |" "OVER (rows 1 to 84 px over the line, px wholly showing skin of its own paint): 14134 px | the middle of: the lit q 10.9, the unlit q 16.2, the lit q less the unlit q -5.2, the lit Lum 129.1" "UNDER (rows 13 to 78 px under the line, px wholly showing skin of its own paint): 11220 px | the middle of: the lit q 12.4, the unlit q 15.7, the lit q less the unlit q -3.5, the lit Lum 97.6" "BEHIND (rows 12 over to 12 under, px with 33 or more samples of skin behind the lips, its own paint): 704 px | the middle of: the lit q 16.6, the unlit q 19.3, the lit q less the unlit q -3.0, the lit Lum 98.2" "peak memory 1334 MB"
chk /tmp/vh/excess/not_met_table.line_kinds.print.txt "the lit still's Lum goes from 97.1 to 64.1 on rough and from 107.8 to 67.2 on film"
[ $bad = 0 ] || exit 1
tab () { awk -v T="$2" '
/^===== / { s = ($0 ~ / OVER \(/) ? "OVER" : (($0 ~ / UNDER \(/) ? "UNDER" : "BEHIND") }
/^   lit Lum / { x=$0; sub(/^   lit Lum +/,"",x); a=x+0; y=$0; sub(/.*: +/,"",y); n[s,a]=y+0; z=$0; sub(/.*lit less unlit /,"",z); d[s,a]=z+0; has[a]=1 }
END { split("OVER UNDER BEHIND",S," "); g=-1; g30=-1
  for(a=0;a<=250;a+=10) if(a in has){ lo=1e9; hi=-1e9; c=0; lo3=1e9; hi3=-1e9; c3=0; line=""
    for(i=1;i<=3;i++){ k=S[i] SUBSEP a; if(k in d){ line=line sprintf(" | %s %.1f (%d px)", S[i], d[k], n[k]); c++; if(d[k]<lo)lo=d[k]; if(d[k]>hi)hi=d[k]; if(n[k]>=30){c3++; if(d[k]<lo3)lo3=d[k]; if(d[k]>hi3)hi3=d[k]} } else line=line sprintf(" | %s none", S[i]) }
    sp=(c>=2)? sprintf("%.1f", hi-lo) : "one set alone"; if(c>=2 && hi-lo>g){g=hi-lo; ga=a}; if(c3>=2 && hi3-lo3>g30){g30=hi3-lo3; ga30=a}
    printf "   %s, lit Lum %3d..%3d: the lit q less the unlit q%s | spread of the sets here: %s\n", T, a, (a+9>255?255:a+9), line, sp }
  printf "   %s: the greatest spread of any step that holds two or three sets: %.1f, at the step from %d; counting only sets with 30 px or more in the step: %.1f, at the step from %d\n", T, g, ga, g30, ga30 }' "$1"; }
cat <<TXT
ADDENDUM U TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, Dec 10, 2026, by /root/vince_head_second. Beside line 11 (U1) and addendum T,
whose word 5 left UNKNOWN why the lit still's q rises over the rows above the lips' line as its Lum falls. A read by files and kept stills alone
(lit_shift_close.py, pushed to scratch before its first run): at the CLOSE view of the join's C rest of the placed pair, the lit still's q less
its own unlit q, by steps of 10 of the lit still's Lum, in three sets of px: OVER the line (rows 1 to 84 px over, px wholly showing skin of its
own paint), UNDER it (rows 13 to 78 px under, the same), and BEHIND (rows 12 over to 12 under, px with 33 or more of 64 samples of skin behind the
lips, its own paint). It does not open the page's light. The rule stands whole in the tool's head; it was written before any number of this read
and after those of addenda R, S and T, as its head says. The runs, by the files they wrote: rough $(cat /tmp/vh/u1/lsc_rough.run) MT
(before it: $(tr '\n' ';' < /tmp/vh/u1/lsc_rough.pre)), which was the size of film's; film $(cat /tmp/vh/u1/lsc_film.run) MT (before it: $(tr '\n' ';' < /tmp/vh/u1/lsc_film.pre));
each under ulimit -v 3000000, python3 -B; stderr rough $(wc -c < /tmp/vh/u1/lsc_rough.err) B, film $(wc -c < /tmp/vh/u1/lsc_film.err) B; nothing ran beside them. No make, no draw, no build; no approved picture
opened; nothing placed, named or laid. NO BAR IS OFFERED and this read rules nothing. No row is reworded. No word is said on how a still reads to
the eye. The outputs are whole, no line cut: rough $(wc -l < $A) lines, $(wc -c < $A) B; film $(wc -l < $B) lines, $(wc -c < $B) B.
----- the tool's output, rough, whole -----
$(cat $A)
----- the tool's output, film, whole -----
$(cat $B)
----- the three sets side by side in each step of the lit Lum, made by awk from the lines above -----
$(tab $A rough)
$(tab $B film)
----- in words (each number checked by this file's writer to stand in the tool's lines above; the spreads are the awk lines') -----
1. In the set OVER the line the lit q less the unlit q goes, by the middle, from -0.7 in the step of lit Lum 60..69 to -7.4 in the step 160..169 on
   rough, and from -0.9 to -7.4 on film: every step between is printed above.
2. The sets together, by the middle: OVER the lit q less the unlit q is -5.4 at a lit Lum of 131.9 on rough and -5.2 at 129.1 on film; UNDER -3.5
   at 98.8 and -3.5 at 97.6; BEHIND -1.4 at 74.1 and -3.0 at 98.2.
3. The awk table sets the three sets side by side in each step of the lit Lum and gives their spread in each step and the greatest spread of each
   tier; those numbers stand in the awk lines and are not written again here.
4. So, by the kept still and the head's file alone: how far the lit still's q stands under its own unlit q goes with the lit still's Lum, in the
   set over the line, in the set under it and on the skin behind the lips, by the numbers of the awk table. That stands beside addenda R, S and T:
   the red band the lit still carries over the line is not in the head's picture and not in the point colour, and lies in rows where the lit
   still's Lum, by addendum T's word 5, goes from 97.1 to 64.1 on rough and from 107.8 to 67.2 on film over the 12 rows over the line. WHY the page's drawing takes more q from a px of greater Lum is NOT read: the page's light and its
   last colour step are not opened by this read; UNKNOWN. That this is the cause of line 11's number is NOT read: line 11's reader of record reads
   the seat view by its own rule, and this read is of the close view. Line 11 stays NOT MET by name on placed film and placed rough. What follows
   is the lead's to rule; the ladder of the line's paint is closed (B5985 (1)).
   (SECOND FORM of this writer: word 4's Lum given in numbers before any print of it was pushed; no number changed, nothing run again.)
TXT
