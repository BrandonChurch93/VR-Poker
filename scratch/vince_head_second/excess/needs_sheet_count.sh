#!/bin/bash
# needs_sheet_count.sh -- part (i) and the disk lines of needs_sheet_words.txt (pushed before this). Counts text lines; reads no picture.
# Usage: bash needs_sheet_count.sh ; reads the index print's own list of parts. No python. No line is cut.
I=/tmp/vh/excess/not_met_table.index.print.txt
echo "needs_sheet_count.sh | $(TZ=America/Boise date '+%-I:%M:%S %p') MT, Dec 11 | root free $(df -m / | awk 'NR>1{print $4}') MB | the index print blob $(git hash-object --no-filters $I) | A COUNT OF TEXT LINES that hold the name (grep -c -i -w); a part can name a line without reading it. No line is cut."
P=(); while read -r n; do f=/tmp/vh/excess/$n; [ -f $f ] || f=/tmp/vh/partd/$n; [ -f $f ] || { echo "NOT FOUND: $n"; continue; }; P+=($f); done < <(grep -o -E 'excess/not_met_table\.[A-Za-z0-9_.]*print\.txt \|' $I | sed -E 's#^excess/##; s# \|$##')
echo "parts found: ${#P[@]}"
echo "== by line: parts that name it (of ${#P[@]}), text lines that name it over all parts, and the parts' names with their counts"
for L in 1 2 3 4 5 8 9 10 7 19 20 21 22 23 24 25 11 12 13 14 16 17 P1 P2; do
  case $L in P*) pat="$L";; *) pat="line $L";; esac; np=0; nl=0; s=""
  for f in "${P[@]}"; do c=$(grep -c -i -w -E "$pat" $f); if [ "$c" -gt 0 ]; then np=$((np+1)); nl=$((nl+c)); b=$(basename $f); b=${b#not_met_table.}; b=${b%.print.txt}; [ "$b" = "print.txt" ] && b=TABLE; s="$s $b:$c"; fi; done
  echo "   $L | parts $np | text lines $nl |$s"
done
echo "== by part (2 to ${#P[@]}): does it name any of the table's lines by 'line N' (N of 1 to 25), P1 or P2"
y=0; no=""; k=0
for f in "${P[@]}"; do k=$((k+1)); [ $k = 1 ] && continue; if grep -q -i -w -E "line (1|2|3|4|5|7|8|9|10|11|12|13|14|16|17|19|20|21|22|23|24|25)|P1|P2" $f; then y=$((y+1)); else no="$no $(basename $f)"; fi; done
echo "   name one: $y of $((k-1)) | name none:${no:- (no part)}"
echo "== the disk of a draw, as part_fall.print holds it (its own BEFORE and AFTER lines, whole):"
grep -n -E "^(BEFORE|AFTER) " /tmp/vh/excess/not_met_table.part_fall.print.txt
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $(df -m / | awk 'NR>1{print $4}') MB"
