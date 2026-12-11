#!/bin/bash
# not_met_index.sh -- writes the INDEX of the NOT MET file's parts: for each part its path on scratch, lines, bytes, the blob of my local file
# and the blob scratch carries (both by command, none typed), whether they are one, and the head of its first line (cut at 110 characters:
# THIS INDEX CUTS each part's first line there and says so here; it feeds no table). It reads no picture and rules nothing.
cd /home/user/workspace/VR-Poker; R=refs/heads/scratch/vince_head_second-tools
echo "INDEX OF THE NOT MET FILE'S PARTS -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, Dec 10, 2026, by /root/vince_head_second; scratch's head as my clone has it: $(git rev-parse $R). Each part's first line is CUT at 110 characters in this index (said here); the parts themselves are whole on scratch. No bar; it rules nothing."
n=0; same=0
for f in /tmp/vh/excess/not_met_table.print.txt /tmp/vh/partd/not_met_table.partD.print.txt /tmp/vh/excess/not_met_table.linepaint.print.txt /tmp/vh/excess/not_met_table.film_line.print.txt /tmp/vh/excess/not_met_table.line_dark.print.txt /tmp/vh/excess/not_met_table.fifth_make_closed.print.txt /tmp/vh/excess/not_met_table.black_marks.print.txt /tmp/vh/excess/not_met_table.black_lip.print.txt /tmp/vh/excess/not_met_table.black_close.print.txt /tmp/vh/excess/not_met_table.fold_seat.print.txt /tmp/vh/excess/not_met_table.black_skin.print.txt /tmp/vh/excess/not_met_table.f2_rows.print.txt /tmp/vh/excess/not_met_table.own_close.print.txt /tmp/vh/excess/not_met_table.point_colour.print.txt /tmp/vh/excess/not_met_table.line_kinds.print.txt /tmp/vh/excess/not_met_table.lit_shift.print.txt /tmp/vh/excess/not_met_table.seat_kinds.print.txt /tmp/vh/excess/not_met_table.loose_words.print.txt /tmp/vh/excess/not_met_table.page_steps.print.txt /tmp/vh/excess/not_met_table.before_curve.print.txt /tmp/vh/excess/not_met_table.grade_share.print.txt /tmp/vh/excess/not_met_table.band_dark.print.txt; do
  b=$(basename $f); p=scratch/vince_head_second/excess/$b; l=$(git hash-object $f); r=$(git rev-parse $R:$p 2> /dev/null); n=$((n+1)); if [ "$l" = "$r" ]; then e="one and the same"; same=$((same+1)); else e="NOT THE SAME"; fi
  echo "$n. $p | $(wc -l < $f) lines, $(wc -c < $f) B | local blob $l | scratch's blob $r | $e | begins: $(head -1 $f | cut -c1-110)"
done
echo "parts $n; local and scratch one and the same in $same of $n."
