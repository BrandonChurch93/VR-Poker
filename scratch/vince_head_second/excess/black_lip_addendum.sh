#!/bin/bash
# black_lip_addendum.sh -- writes ADDENDUM M of the NOT MET file from the print of black_lip_read.py. It reads /tmp/vh/u1/blr.out alone (text; no
# still, no head file), takes each least and greatest by awk, not by eye, and prints the addendum. No bar; it rules nothing.
O=/tmp/vh/u1/blr.out
tab() { awk -F'|' '
function num(s, k,   a, g, n) { g = s; gsub(/[^0-9.]+/, " ", g); n = split(g, a, " "); return a[k] }
function put(k, v) { if (!(k in lo) || v + 0 < lo[k] + 0) lo[k] = v; if (!(k in hi) || v + 0 > hi[k] + 0) hi[k] = v }
function r(k) { return lo[k] + 0 == hi[k] + 0 ? lo[k] "" : lo[k] " to " hi[k] }
function out() { if (sec == "") return; if (n == 0) printf "   %s: no still kept (%d named)\n", sec, miss; else printf "   %s: stills kept %d (not kept %d) | upper lip px %s; of them black %s | U1 %s | columns with no upper lip px when black px are not counted %s | lower lip px %s; of them black %s | the line%spx Lum %s\n", sec, n, miss, r("u"), r("ub"), r("U1"), r("nb"), r("l"), r("lb"), "\x27s ", r("ln"); delete lo; delete hi; n = 0; miss = 0 }
/^=====/ { out(); sec = $0; sub(/^===== /, "", sec); sub(/ \(\/tmp.*/, "", sec); next }
/NOT KEPT/ { miss++; next }
/upper lip px/ { n++; put("u", num($3, 1)); put("ub", num($3, 2)); put("U1", num($4, 2)); put("nb", num($5, 1)); put("l", num($6, 1)); put("lb", num($6, 2)); put("ln", num($9, 1)) }
END { out() }' $O; }
cat <<TXT
ADDENDUM M TO THE NOT MET FILE -- following addendum L: through the five makes of the line's paint, how many of the px my reader of record counts
as LIP are BLACK. A read by kept stills (black_lip_read.py, pushed before its run; its print black_lip_read.print.txt, whole, every still on a
line of its own). No make, no draw, no build. NO BAR IS OFFERED (the marks were read before any bar) and no row of the table is reworded. No
word is said on how a still reads to the eye. Least and greatest below are taken by awk from that print. All MEASURED unless marked.
BLACK = a px with Lum under 30 (reader x2's rule, STATED by x2). The reader is lips_rest_outline.py's recipe as it stands, the 28 columns x 624..651,
seat rest stills of 1280 x 720. Which head each folder's draw held is STATED by that folder's own draw log and print, not read again.
U1 is the reader's count of columns with no upper lip px (bar: no more than 4).

$(tab)

IN WORDS, by the rows above and no more: on the placed pair's stills, rough and film, no px the reader counts as lip is black. On the rough stills
of makes 3, 4 and 5, where U1 came down toward its bar, the greater part of the px counted as upper lip are black; when the black px are not
counted, the columns with no upper lip px on every kept rough still of makes 3, 4 and 5 are 21 or more of the 28 (the rows above), against the bar's
no more than 4 and the placed pair's 18 to 25. So by this read no make of the line's paint brought U1 near its bar on px that are not black. Film was drawn for makes 1, 2 and 3 alone among the kept stills. Whether a black px counted as
lip stands on lip or on skin is UNKNOWN to my reader (addendum L: I hold no mask of the skin). Nothing is proposed; no bar is offered; nothing is
placed, named or laid. The fifth make stays CLOSED, NOT MET by name; rough U1 stays NOT MET by name on the placed rough.
TXT
