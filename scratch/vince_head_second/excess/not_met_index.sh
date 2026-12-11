#!/bin/bash
# not_met_index.sh -- writes the INDEX of the NOT MET file's parts: for each part its path on scratch, lines, bytes, the blob of my local file
# and the blob scratch carries (both by command, none typed), whether they are one, and the head of its first line (cut at 110 characters:
# THIS INDEX CUTS each part's first line there and says so here; it feeds no table). It reads no picture and rules nothing.
# Dec 11, 12:29 AM: the day in the first line is now read from the clock; it stood typed as Dec 10 and so the 29th form (run 12:15 AM Dec 11) carries the wrong day. Three parts added: line9_formula, line9_changed, line9_msaa.
# Dec 11, 12:42:09 AM: 31st form. Two parts added: line10_more2, line7_record.
# Dec 11, 12:53:39 AM: 32nd form. Two parts added: line17_record, p1_seat_still.
# Dec 11, 12:57:57 AM: 33rd form. One part added: skin_rows_curve.
# Dec 11, 1:05:57 AM: 34th form. One part added: needs_sheet.
# Dec 11, 1:07:59 AM: 35th form. One part added: line17_size.
# Dec 11, 1:10:22 AM: 36th form. One part added: line16_point.
# Dec 11, 1:12:25 AM: 37th form. One part added: line16_rule.
# Dec 11, 1:19:27 AM: 38th form. Two parts added: line16_before, line16_before2.
# Dec 11, 1:23:09 AM: 39th form. One part added: line16_seat.
# Dec 11, 1:25:06 AM: 40th form. Two parts added: row_a_record, row_a_record2.
# Dec 11, 1:27:37 AM: 41st form. One part added: lip_shade_record.
# Dec 11, 1:32:17 AM: 42nd form. One part added: p1_film_still.
# Dec 11, 3:06:10 AM: 53rd form. One part added: line8_decimal (the read of B6128 (3), by the port; the trial is not placed).
# Dec 11, 2:34:07 AM: 52nd form. One part added: fold2_trial (the scratch trial's note 2, word for word; the trial is not placed).
# Dec 11, 2:13:21 AM: 51st form. One part added: line16_cams.
# Dec 11, 2:09:47 AM: 50th form. One part added: p1_form_points.
# Dec 11, 2:01:26 AM: 49th form. One part added: pins_readers.
# Dec 11, 2:00:05 AM: 48th form. Two parts added: pins_meaning, pins_meaning2.
# Dec 11, 1:57:28 AM: 47th form. One part added: line16_poses.
# Dec 11, 1:54:51 AM: 46th form. One part added: line16_close.
# Dec 11, 1:51:49 AM: 45th form. Two parts added: p1_rough_stick, p1_rough_points.
# Dec 11, 1:44:20 AM: 44th form. One part added: p1_film_points.
# Dec 11, 1:38:10 AM: 43rd form. One part added: p1_film_stick.
cd /home/user/workspace/VR-Poker; R=refs/heads/scratch/vince_head_second-tools
echo "INDEX OF THE NOT MET FILE'S PARTS -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, $(TZ=America/Boise date '+%b %-d, %Y'), by /root/vince_head_second; scratch's head as my clone has it: $(git rev-parse $R). Each part's first line is CUT at 110 characters in this index (said here); the parts themselves are whole on scratch. No bar; it rules nothing."
n=0; same=0
for f in /tmp/vh/excess/not_met_table.print.txt /tmp/vh/partd/not_met_table.partD.print.txt /tmp/vh/excess/not_met_table.linepaint.print.txt /tmp/vh/excess/not_met_table.film_line.print.txt /tmp/vh/excess/not_met_table.line_dark.print.txt /tmp/vh/excess/not_met_table.fifth_make_closed.print.txt /tmp/vh/excess/not_met_table.black_marks.print.txt /tmp/vh/excess/not_met_table.black_lip.print.txt /tmp/vh/excess/not_met_table.black_close.print.txt /tmp/vh/excess/not_met_table.fold_seat.print.txt /tmp/vh/excess/not_met_table.black_skin.print.txt /tmp/vh/excess/not_met_table.f2_rows.print.txt /tmp/vh/excess/not_met_table.own_close.print.txt /tmp/vh/excess/not_met_table.point_colour.print.txt /tmp/vh/excess/not_met_table.line_kinds.print.txt /tmp/vh/excess/not_met_table.lit_shift.print.txt /tmp/vh/excess/not_met_table.seat_kinds.print.txt /tmp/vh/excess/not_met_table.loose_words.print.txt /tmp/vh/excess/not_met_table.page_steps.print.txt /tmp/vh/excess/not_met_table.before_curve.print.txt /tmp/vh/excess/not_met_table.grade_share.print.txt /tmp/vh/excess/not_met_table.band_dark.print.txt /tmp/vh/excess/not_met_table.band_rise.print.txt /tmp/vh/excess/not_met_table.tip_mouth.print.txt /tmp/vh/excess/not_met_table.under_rise.print.txt /tmp/vh/excess/not_met_table.box_reach.print.txt /tmp/vh/excess/not_met_table.rest_pos.print.txt /tmp/vh/excess/not_met_table.upper_lip.print.txt /tmp/vh/excess/not_met_table.normal_terms.print.txt /tmp/vh/excess/not_met_table.normal_seat.print.txt /tmp/vh/excess/not_met_table.part_fall.print.txt /tmp/vh/excess/not_met_table.box_dark.print.txt /tmp/vh/excess/not_met_table.box_red.print.txt /tmp/vh/excess/not_met_table.lip_room.print.txt /tmp/vh/excess/not_met_table.cap_under.print.txt /tmp/vh/excess/not_met_table.lip_band.print.txt /tmp/vh/excess/not_met_table.w2.print.txt /tmp/vh/excess/not_met_table.w2_r1.print.txt /tmp/vh/excess/not_met_table.ways.print.txt /tmp/vh/excess/not_met_table.b_box_place.print.txt /tmp/vh/excess/not_met_table.ways2.print.txt /tmp/vh/excess/not_met_table.w5.print.txt /tmp/vh/excess/not_met_table.line11_level.print.txt /tmp/vh/excess/not_met_table.skin_rows.print.txt /tmp/vh/excess/not_met_table.line9_formula.print.txt /tmp/vh/excess/not_met_table.line9_changed.print.txt /tmp/vh/excess/not_met_table.line9_msaa.print.txt /tmp/vh/excess/not_met_table.line10_more2.print.txt /tmp/vh/excess/not_met_table.line7_record.print.txt /tmp/vh/excess/not_met_table.line17_record.print.txt /tmp/vh/excess/not_met_table.p1_seat_still.print.txt /tmp/vh/excess/not_met_table.skin_rows_curve.print.txt /tmp/vh/excess/not_met_table.needs_sheet.print.txt /tmp/vh/excess/not_met_table.line17_size.print.txt /tmp/vh/excess/not_met_table.line16_point.print.txt /tmp/vh/excess/not_met_table.line16_rule.print.txt /tmp/vh/excess/not_met_table.line16_before.print.txt /tmp/vh/excess/not_met_table.line16_before2.print.txt /tmp/vh/excess/not_met_table.line16_seat.print.txt /tmp/vh/excess/not_met_table.row_a_record.print.txt /tmp/vh/excess/not_met_table.row_a_record2.print.txt /tmp/vh/excess/not_met_table.lip_shade_record.print.txt /tmp/vh/excess/not_met_table.p1_film_still.print.txt /tmp/vh/excess/not_met_table.p1_film_stick.print.txt /tmp/vh/excess/not_met_table.p1_film_points.print.txt /tmp/vh/excess/not_met_table.p1_rough_stick.print.txt /tmp/vh/excess/not_met_table.p1_rough_points.print.txt /tmp/vh/excess/not_met_table.line16_close.print.txt /tmp/vh/excess/not_met_table.line16_poses.print.txt /tmp/vh/excess/not_met_table.pins_meaning.print.txt /tmp/vh/excess/not_met_table.pins_meaning2.print.txt /tmp/vh/excess/not_met_table.pins_readers.print.txt /tmp/vh/excess/not_met_table.p1_form_points.print.txt /tmp/vh/excess/not_met_table.line16_cams.print.txt /tmp/vh/excess/not_met_table.fold2_trial.print.txt /tmp/vh/excess/not_met_table.line8_decimal.print.txt; do
  b=$(basename $f); p=scratch/vince_head_second/excess/$b; l=$(git hash-object $f); r=$(git rev-parse $R:$p 2> /dev/null); n=$((n+1)); if [ "$l" = "$r" ]; then e="one and the same"; same=$((same+1)); else e="NOT THE SAME"; fi
  echo "$n. $p | $(wc -l < $f) lines, $(wc -c < $f) B | local blob $l | scratch's blob $r | $e | begins: $(head -1 $f | cut -c1-110)"
done
echo "parts $n; local and scratch one and the same in $same of $n."
