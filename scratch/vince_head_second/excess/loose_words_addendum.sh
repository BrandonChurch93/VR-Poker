#!/bin/bash
# loose_words_addendum.sh -- writes ADDENDUM W of the NOT MET file: the words of addenda M and N that say less or more than a number ("few",
# "nearly every", "nearly all", "the greater part", "toward its bar", "near its bar", "as the seat's did"), each with the numbers that stand for it,
# taken by awk (mawk) from the two whole per-still prints black_lip_read.print.txt and black_close_read.print.txt. No python, no still opened, no
# make, no draw, no build. No number of M or N is changed and neither print is written again. No bar. No line is cut.
# SECOND FORM: the first form, pushed, had a quote mark inside an awk text and bash would not read it (bash -n said so after the push; it was never run); the mark is now written \047. Nothing else changed.
# FOURTH FORM: word 9 added (addendum J's "the few px so counted", from upper_floor.print.txt by awk) and placed before word 8; word 8 names J too. No other number changed.
# THIRD FORM: the head line said "Reports 277 to 279"; my notes hold only that M and N went in one of Reports 276 to 279; the line now says so. No number changed; the second form's print was not pushed.
L=/tmp/vh/u1/black_lip_read.print.txt; C=/tmp/vh/u1/black_close_read.print.txt; M=/tmp/vh/excess/not_met_table.black_lip.print.txt; N=/tmp/vh/excess/not_met_table.black_close.print.txt
for f in $L $C $M $N; do [ -s $f ] || { echo "MISSING $f"; exit 1; }; done
bad=0; chk () { f=$1; shift; for n in "$@"; do grep -qF -- "$n" $f || { echo "NOT FOUND in $f: $n"; bad=1; }; done; }
chk $M "where U1 came down toward its bar, the greater part of the px counted as upper lip are black" "brought U1 near its bar on px that are not black" "(bar: no more than 4)"
chk $N "the close stills read as the seat's did (addendum M)" "black in few columns or none" "in nearly every column" "nearly all are black"
[ $bad = 0 ] || exit 1
echo "ADDENDUM W TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by loose_words_addendum.sh (pushed before its run). Addenda M and N (reported in"
echo "one of Reports 276 to 279; which, I do not read again here) carry words that are not numbers. Here each such word stands quoted with the numbers of its own rows beside it, every still"
echo "on its own, taken by awk from the two whole per-still prints (black_lip_read.print.txt, $(wc -l < $L) lines, $(wc -c < $L) B, blob $(git -C /home/user/workspace/VR-Poker hash-object $L);"
echo "black_close_read.print.txt, $(wc -l < $C) lines, $(wc -c < $C) B, blob $(git -C /home/user/workspace/VR-Poker hash-object $C)). No still is opened, nothing is run"
echo "again, no number of M or N is changed, M's and N's prints stand as they were pushed. A read of words; NO BAR IS OFFERED; no row of the table is"
echo "reworded; no word is said on how a still reads to the eye. All MEASURED (by those two prints) unless marked. BLACK = Lum under 30 (STATED by x2)."
echo "The bar's number for U1, no more than 4, is STATED by addendum M's head line; no bar is ruled on here."
echo
echo "PART 1. THE SEAT VIEW (addendum M's stills; the reader of record's recipe; 28 columns). Each kept still: black px of the px counted as upper lip;"
echo "U1; the columns with no upper lip px when black px are not counted."
awk '
function after(s, key,   i, x) { i = index(s, key); if (!i) return ""; x = substr(s, i + length(key)); return x + 0 }
/^===== / { if (sec != "") flush(); sec = $0; sub(/^===== /, "", sec); sub(/ \(.*/, "", sec); n = 0; nk = 0; lst = ""; lu = 1e9; hu = -1; ln = 1e9; hn = -1; ls = 2; next }
/NOT KEPT/ { nk++; next }
/upper lip px / { x = $0; p = after(x, "upper lip px "); y = substr(x, index(x, "upper lip px ")); b = after(y, "; black "); u = after(x, "| U1 "); c = after(x, "black not counted: columns with none ")
  n++; lst = lst (lst ? "; " : "") b " of " p ", U1 " u ", " c; if (u < lu) lu = u; if (u > hu) hu = u; if (c < ln) ln = c; if (c > hn) hn = c
  sh = (p > 0) ? b / p : -1; if (sh >= 0 && sh < ls) { ls = sh; lsb = b; lsp = p }
  if (sec ~ /^ROUGH, MAKE [345]/) { r345++; if (2 * b > p) r345g++; if (u <= 4) r345u4++; if (u < r345lu || r345lu == "") r345lu = u; if (u > r345hu) r345hu = u; if (sh < r345ls || r345ls == "") { r345ls = sh; r345b = b; r345p = p } }
  if (sec ~ /MAKE/) { t = (sec ~ /^ROUGH/) ? "rough" : "film"; mk[t]++; if (mn[t] == "" || c < mn[t]) { mn[t] = c; mw[t] = sec } } }
function flush() { if (n) printf "   %s: kept %d, not kept %d | each kept still in the print\047s order (black of upper lip px, U1, columns with none when black is not counted): %s | least share of black: %d of %d = %.1f in 100 | U1 %d to %d | columns with none when black is not counted %d to %d\n", sec, n, nk, lst, lsb, lsp, 100 * ls, lu, hu, ln, hn
  else printf "   %s: kept 0, not kept %d\n", sec, nk }
END { flush()
  printf "W1|%d|%d|%d|%d|%d|%d|%d|%.1f\n", r345, r345g, r345u4, r345lu, r345hu, r345b, r345p, 100 * r345ls
  printf "W2|%d|%d|%s|%d|%d|%s\n", mk["rough"], mn["rough"], mw["rough"], mk["film"], mn["film"], mw["film"] }' $L > /tmp/vh/u1/lw_seat.tmp
grep -v '^W[12]|' /tmp/vh/u1/lw_seat.tmp
echo
echo "PART 2. THE CLOSE VIEW (addendum N's stills; 170 columns). Each kept still: the columns of 170 whose line px is black; black px of the px the"
echo "brought recipe counts as upper lip (not the reader of record)."
awk '
function after(s, key,   i, x) { i = index(s, key); if (!i) return ""; x = substr(s, i + length(key)); return x + 0 }
/^===== / { if (sec != "") flush(); sec = $0; sub(/^===== /, "", sec); sub(/ \(.*/, "", sec); n = 0; nk = 0; lst = ""; lc = 1e9; hc = -1; ls = 2; next }
/NOT KEPT/ { nk++; next }
/UPPER LIP px / { x = $0; k = after(x, "the line" "\047" "s px black in "); p = after(x, "UPPER LIP px "); y = substr(x, index(x, "UPPER LIP px ")); b = after(y, "; black ")
  n++; lst = lst (lst ? "; " : "") k " of 170, " b " of " p; if (k < lc) lc = k; if (k > hc) hc = k
  sh = (p > 0) ? b / p : -1; if (sh >= 0 && sh < ls) { ls = sh; lsb = b; lsp = p }
  if (sec ~ /^ROUGH, MAKE [345]/) { r345++; if (k < r345lc || r345lc == "") r345lc = k; if (k > r345hc) r345hc = k; if (k == 170) r345all++; if (b == p) r345ball++; if (sh < r345ls || r345ls == "") { r345ls = sh; r345b = b; r345p = p } }
  if (sec ~ /^ROUGH, THE PLACED/) { pl++; if (k == 0) pl0++; if (k > plh) plh = k } }
function flush() { if (n) printf "   %s: kept %d, not kept %d | each kept still in the print\047s order (columns of 170 whose line px is black, black of upper lip px): %s | columns %d to %d | least share of black: %d of %d = %.1f in 100\n", sec, n, nk, lst, lc, hc, lsb, lsp, 100 * ls
  else printf "   %s: kept 0, not kept %d\n", sec, nk }
END { flush()
  printf "W3|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%.1f\n", pl, pl0, plh, r345, r345lc, r345hc, r345all, r345ball, r345b, r345p, 100 * r345ls }' $C > /tmp/vh/u1/lw_close.tmp
grep -v '^W3|' /tmp/vh/u1/lw_close.tmp
echo
IFS='|' read -r _ a1 a2 a3 a4 a5 a6 a7 a8 < <(grep '^W1|' /tmp/vh/u1/lw_seat.tmp)
IFS='|' read -r _ b1 b2 b3 b4 b5 b6 < <(grep '^W2|' /tmp/vh/u1/lw_seat.tmp)
IFS='|' read -r _ c1 c2 c3 c4 c5 c6 c7 c8 c9 c10 c11 < <(grep '^W3|' /tmp/vh/u1/lw_close.tmp)
echo "PART 3. THE WORDS, each quoted as it stands in its addendum, and what stands for it (the numbers are put here by the script from the rows above):"
echo "1. Addendum M, \"where U1 came down toward its bar\" (rough, makes 3, 4 and 5): on the $a1 kept rough stills of those makes U1 is $a4 to $a5; on $a3 of"
echo "   the $a1 it is 4 or less. The words \"toward its bar\" say less than that: read them as these numbers. No bar is ruled on by this."
echo "2. Addendum M, \"the greater part of the px counted as upper lip are black\" (the same $a1 stills): black is more than half of the counted px on $a2"
echo "   of the $a1; the least share is $a6 of $a7 = $a8 in 100."
echo "3. Addendum M, \"no make of the line's paint brought U1 near its bar on px that are not black\": with black px not counted, the least count of"
echo "   columns with no upper lip px over the $b1 kept rough stills of makes 1 to 5 is $b2 ($b3); over the $b4 kept film stills of the"
echo "   makes it is $b5 ($b6). The word \"near\" is no number: read it as these, beside the 4 that M's head line states."
echo "4. Addendum N, \"black in few columns or none\" (the placed pair's rough, close view): of the $c1 kept stills the line's px is black in 0 of 170"
echo "   columns on $c2, and in $c3 of 170 at the most."
echo "5. Addendum N, \"in nearly every column\" (rough, makes 3, 4 and 5, close view): on the $c4 kept stills the line's px is black in $c5 to $c6 of 170"
echo "   columns; in all 170 on $c7 of the $c4."
echo "6. Addendum N, \"nearly all are black\" (the px the brought recipe counts as upper lip, the same $c4 stills): all the counted px are black on $c8 of"
echo "   the $c4; the least share is $c9 of $c10 = $c11 in 100."
echo "7. Addendum N, \"the close stills read as the seat's did (addendum M)\": that sentence names no number and none stands for it here. It is to be read"
echo "   as no more than this: parts 1 and 2 above, side by side. Whether the two views agree in any measure is not summed: UNKNOWN."
J=/tmp/vh/excess/not_met_table.line_dark.print.txt; UF=/tmp/vh/u1/upper_floor.print.txt
chk $J "The placed pair's stills: the few px so counted stand at 0.45 to 0.80. [upper_floor.print.txt]"; [ $bad = 0 ] || exit 1
fw () { awk -v T="$1" 'index($0, "     the placed pair\047s " T) == 1 { x = $0; while ((i = index(x, " of ")) > 0) x = substr(x, i + 4); v = x + 0; n++; l = l (l ? ", " : "") v; if (lo == "" || v < lo) lo = v; if (v > hi) hi = v }
  END { printf "%d stills, the px counted on each in the print\047s order %s, so %d to %d", n, l, lo, hi }' $UF; }
echo "9. Addendum J, word J2, \"The placed pair's stills: the few px so counted stand at 0.45 to 0.80\" (seat view; the px the reader counts as upper lip"
echo "   by its test, the 28 columns; from upper_floor.print.txt's side by side lines, $(wc -l < $UF) lines, $(wc -c < $UF) B, blob $(git -C /home/user/workspace/VR-Poker hash-object $UF)):"
echo "   rough $(fw rough); film $(fw film). The word \"few\" is to be read as these."
echo "8. Nothing else of M, N or J is touched. The fifth make stays CLOSED, NOT MET by name; rough U1 stays NOT MET by name on the placed rough; nothing"
echo "   is placed, named or laid; no bar is offered."
rm -f /tmp/vh/u1/lw_seat.tmp /tmp/vh/u1/lw_close.tmp
