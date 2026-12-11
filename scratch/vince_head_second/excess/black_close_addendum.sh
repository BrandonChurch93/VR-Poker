#!/bin/bash
# black_close_addendum.sh -- writes ADDENDUM N of the NOT MET file from the print of black_close_read.py. It reads /tmp/vh/u1/bcr.out alone (text; no
# still, no head file), takes each least and greatest by awk, not by eye, and prints the addendum. No bar; it rules nothing.
O=/tmp/vh/u1/bcr.out
tab() { awk -F'|' '
function num(s, k,   a, g, n) { g = s; gsub(/[^0-9.]+/, " ", g); n = split(g, a, " "); return a[k] }
function put(k, v) { if (!(k in lo) || v + 0 < lo[k] + 0) lo[k] = v; if (!(k in hi) || v + 0 > hi[k] + 0) hi[k] = v }
function r(k) { return lo[k] + 0 == hi[k] + 0 ? lo[k] "" : lo[k] " to " hi[k] }
function out() { if (sec == "") return; if (n == 0) printf "   %s: no still kept (%d named)\n", sec, miss; else printf "   %s: stills kept %d (not kept %d) | PART 1: columns of 170 whose line px is black %s; black joined upward from it, the middle %s close px = %s seat px, the greatest %s = %s; black px of the window over the line px %s, under %s | PART 2 (the seat recipe brought to close, not the reader of record): upper lip px %s; of them black %s; columns of 170 with no upper lip read %s; columns with no counted px of Lum 30 or over %s; lower lip px %s; of them black %s\n", sec, n, miss, r("lb"), r("um"), r("ums"), r("ug"), r("ugs"), r("wo"), r("wu"), r("u"), r("ub"), r("un"), r("ud"), r("l"), r("lbk"); delete lo; delete hi; n = 0; miss = 0 }
/^=====/ { out(); sec = $0; sub(/^===== /, "", sec); sub(/ \(\/tmp.*/, "", sec); next }
/NOT KEPT/ { miss++; next }
/PART 1/ { n++; put("lb", num($2, 2)); put("um", num($2, 4)); put("ug", num($2, 5)); put("ums", num($2, 6)); put("ugs", num($2, 7)); put("wo", num($3, 1)); put("wu", num($3, 2)); put("u", num($5, 2)); put("ub", num($5, 3)); put("un", num($5, 5)); put("ud", num($5, 7)); put("l", num($6, 1)); put("lbk", num($6, 2)) }
END { out() }' $O; }
cat <<TXT
ADDENDUM N TO THE NOT MET FILE -- following addenda L and M: the same count on the kept CLOSE rest stills (1 seat px = 6.05 close px; the seat's 28
columns free of the stick are 170 close columns), so that the read does not rest on the seat's 28 columns alone. A read by kept stills
(black_close_read.py, pushed before its run; its print black_close_read.print.txt, whole, every still on a line of its own). No make, no draw, no
build. NO BAR IS OFFERED and no row of the table is reworded. No word is said on how a still reads to the eye. Least and greatest below are taken
by awk from that print. All MEASURED unless marked. BLACK = Lum under 30 (reader x2's rule, STATED by x2).
PART 1 uses no reader of mine: the black px joined without a break to the line's px, upward, and all black px of the window.
PART 2 is the seat's recipe brought to the close view by 6.05; it is NOT the reader of record and no bar stands on it.
Which head each folder's draw held is STATED by that folder's own draw log and print, not read again.

$(tab)

IN WORDS, by the rows above and no more: the close stills read as the seat's did (addendum M). On the placed pair's rough the line's px is
black in few columns or none and no black stands joined over it by more than 1 close px; on the rough of makes 3, 4 and 5 the line's px is black
in nearly every column and black stands joined over it by the middle heights the rows give, and of the px the brought recipe counts as upper lip
nearly all are black. Film is kept for makes 1, 2 and 3 alone. For makes 2 and 3 the black joined over the line's px stands lower on film than on the
rough of the same make (the rows FILM, MAKE 2 and MAKE 3 against ROUGH, MAKE 2 and MAKE 3; one kept film still each); for make 1 the two tiers'
rows do not differ so (CORRECTED: this addendum's second form said "makes 1, 2 and 3", which the rows of make 1 do not bear). Why rough carries
the black higher than film on makes 2 and 3 is not read here. Whether that black stands on lip or on skin is UNKNOWN to these marks: I hold no mask of the skin. Nothing is proposed; no
bar is offered; nothing is placed, named or laid. The fifth make stays CLOSED, NOT MET by name; rough U1 stays NOT MET by name on the placed rough.
TXT
