#!/bin/bash
# trial_r1_reads.sh (trial r1, B4934's next NOT MET row, the folder's row B2312 (6)): the reads of the trial's bars
# (trial_r1_bars_written_before_the_first_draw.json), each by the reader the bar names, on the file and the stills
# trial_r1_build_fit_stills.sh made. It changes no head file and nothing in the tree: traces to /tmp/rr/r1, prints to
# /dev/shm/g/r1r. One kind: r1 rough, read against the STANDING rough (0ede6f9a, fitted 6d6ee6fb); the film is not written.
# Beside the bars (no bar): the laugh's and the hold's px that differ from the standing's stills, the teeth's seen heights midway
# and at the hold, the fit's report lines against the standing rough's fitted once more (w7again).
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; F=/dev/shm/f; T=/dev/shm/t; O=/tmp/rr/r1; G=/dev/shm/g/r1r; mkdir -p $O $G; cd $D || exit 1; L=$G/log.txt; : > $L
C=642,443,962,661; N="trial r1 (B4934, rough alone, not landed)"
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
# bar 1: the one thing alone
python3 -B second_builder/head_files_rows_that_differ_by_rest_place.py --pair r1Rough=$T/w7.rough.glb,$T/r1.rough.glb --x-over-mm 27 --says "$N, bar 1: the raw file against its base, the standing rough 0ede6f9a" --out $G/bar1_rows_that_differ.json > $G/bar1_rows.txt 2>&1; echo "bar 1 rows exit $?" >> $L
python3 -B second_builder/rows_changed_from_a_base_by_side_and_shared.py --base $T/w7.rough.glb --one r1=$T/r1.rough.glb --other h1b=$T/h1b.rough.glb --says "$N, bar 1: the rows r1 changes, by side, and those h1b rough (5f3c108b, a trial, not placed) changes too" --out $G/bar1_rows_by_side_and_shared_with_h1b.json > $G/bar1_side.txt 2>&1; echo "bar 1 side exit $?" >> $L
cp $T/r1.rough.written.json $G/bar1_the_tools_own_report.json
# bar 2: rest and the closed smile, px for px; the fitted file's rest rows
python3 -B second_builder/fitted_files_rest_rows_equal.py --pair r1Rough=$F/w7.n.rough.glb,$F/r1.n.rough.glb --says "$N, bar 2: the fitted file against the standing fitted rough 6d6ee6fb" --out $G/bar2_fitted_files_rest_rows.json > $G/bar2_fitted.txt 2>&1; echo "bar 2 fitted rows exit $?" >> $L
python3 -B second_builder/stills_px_differing_where_and_joined.py --over 0 --pair restRough=$W/w7F.rough.rest.png,$W/r1F.rough.rest.png,0,0,1,1 --pair smileRough=$W/w7F.rough.smile.png,$W/r1F.rough.smile.png,0,0,1,1 \
  --says "$N, bar 2: the rest and the closed-smile stills against the standing rough's, gl, 26.3: px that differ at all" --out $G/bar2_rest_and_smile_stills_px_differing.json > $G/bar2_stills.txt 2>&1; echo "bar 2 stills exit $?" >> $L
# bar 3: by points
python3 -B second_builder/upper_lips_edge_by_points_on_files.py --file r1Rough=$T/r1.rough.glb --file standingRough=$T/w7.rough.glb --file standingFilm=$T/w7.film.glb --face "$LA" --says "$N, bar 3: the laugh's peak laughPeakA62f on the raw files" --out $G/bar3_upper_lips_edge_by_points.json > $G/bar3.txt 2>&1; echo "bar 3 exit $?" >> $L
# bars 4 and 9: the teeth's seen heights at the laugh, from the seat and from the front
python3 -B second_builder/teeth_seen_heights_at_the_middle.py --still r1RoughSeat=$W/r1F.rough.laugh.png --still r1RoughFront=$W/r1F.rough.laugh.front.png --still standingRoughSeat=$W/w7F.rough.laugh.png --still standingRoughFront=$W/w7F.rough.laugh.front.png --still standingFilmSeat=$W/w7F.film.laugh.png --copy /tmp/ap/F3.png \
  --says "$N, bars 4 and 9: the laugh's peak, gl, 26.3; the copy's upper teeth 0.098, lower teeth 0.054" --out $G/bar4_9_teeth_seen_heights.json > $G/bar4_9.txt 2>&1; echo "bar 4 9 exit $?" >> $L
# bar 5: the upper lip's seen rows on the page
for k in r1F w7F; do g=$T/r1.rough.glb; [ $k = w7F ] && g=$T/w7.rough.glb
  python3 -B lips_on_the_page.py --still $W/$k.rough.laugh.png --glb $g --json $D/donnie-head.rough.json --mustache-mm 111.25 --out $G/bar5_lips_on_the_page_${k}_rough_laugh.json > $G/bar5_$k.txt 2>&1; echo "bar 5 $k exit $?" >> $L
done
# bar 6: the dark line above the tooth tops
for s in r1F.rough.laugh r1F.rough.laugh.ss w7F.rough.laugh w7F.rough.laugh.ss; do
  python3 -B line_above_the_tooth_tops.py --still $W/$s.png --box 700,515,885,615 --out $G/bar6_line_above_the_tooth_tops_$(echo $s | tr . _).json > $G/bar6_$s.txt 2>&1; echo "bar 6 $s exit $?" >> $L
done
# bar 7: the row's own reading on the raw files, with the mixes the row's print holds
python3 -c "import json; json.dump(json.load(open('lips_bands_along_the_skin.json'))['tiers']['rough']['mixes'], open('$G/mixes_of_the_rows_print.json', 'w'))"
for k in r1 w7; do
  python3 -B lip_profile.py --head $T/$k.rough.glb --json $D/donnie-head.rough.json --x 0,6,-6,15,-15 --mixes $G/mixes_of_the_rows_print.json --report $G/bar7_lip_profile_${k}_rough.json > $G/bar7_$k.txt 2>&1; echo "bar 7 $k exit $?" >> $L
done
# bar 8: the slit's end's four counts on rough
python3 -B trace_box.py --still $W/r1F.rough.hold.png --glb $F/r1.n.rough.glb --box 855,525,894,559 --out $O/r1.tr.rough.hold.json > $O/r1.tr.rough.hold.log 2>&1; echo "trace hold corner exit $?" >> $L
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/r1F.rough.hold.png --trace $O/r1.tr.rough.hold.json --box 858,530,893,558 --says "$N, bar 8: r1 fitted rough, the carried hold, gl, 26.3, the picture-right corner; standing 15" --out $G/bar8_hold_row_r1_rough.json > $G/bar8_hold.txt 2>&1; echo "bar 8 hold row exit $?" >> $L
python3 -B trace_box.py --still $W/r1F.rough.smile.png --glb $F/r1.n.rough.glb --box 710,490,895,550 --out $O/r1.tr.rough.smile.json > $O/r1.tr.rough.smile.log 2>&1; echo "trace smile exit $?" >> $L
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/r1F.rough.smile.png --trace $O/r1.tr.rough.smile.json --box 850,508,890,545 --says "$N, bar 8: r1 fitted rough, the closed smile, gl, 26.3, the picture-right corner; standing 45" --out $G/bar8_smile_row_r1_rough.json > $G/bar8_smile.txt 2>&1; echo "bar 8 smile row exit $?" >> $L
python3 -B second_builder/px_of_a_shade_in_a_box.py --lum 90,140 --sat 0.6 --pic restStanding=$W/w7F.rough.rest.png,853,547,861,554 --pic restR1=$W/r1F.rough.rest.png,853,547,861,554 --pic smileStanding=$W/w7F.rough.smile.png,869,526,875,531 --pic smileR1=$W/r1F.rough.smile.png,869,526,875,531 \
  --says "$N, bar 8: the blot's shade, rough, gl, 26.3; standing rest 10, the closed smile 2" --out $G/bar8_blot_shade_r1_rough.json > $G/bar8_blot.txt 2>&1; echo "bar 8 blot exit $?" >> $L
# bar 9: the lower lip
python3 -B second_builder/lower_lip_lum_by_y.py --pic copyOfF3=/tmp/ap/F3.png,1640,440,1960,658 --pic standingRoughLaugh=$W/w7F.rough.laugh.png,$C --pic r1RoughLaugh=$W/r1F.rough.laugh.png,$C --says "$N, bar 9: gl, 26.3 from the seat, the laugh's peak; rough from 1.137 to 1.223" --out $G/bar9_lower_lip_lum_by_y.json > $G/bar9_lum.txt 2>&1; echo "bar 9 lum exit $?" >> $L
python3 -B trace_box.py --still $W/r1F.rough.hold.png --glb $F/r1.n.rough.glb --box 830,546,874,574 --out $O/r1.tr.rough.hold.edge.json > $O/r1.tr.rough.hold.edge.log 2>&1; echo "trace hold edge exit $?" >> $L
python3 -B second_builder/dark_over_lit_edge_by_part.py --still $W/r1F.rough.hold.png --trace $O/r1.tr.rough.hold.edge.json --box 830,546,874,574 --says "$N, bar 9: r1 fitted rough at the carried hold, gl, 26.3: the lower lip's edge steps of 2 px or more; today 2" --out $G/bar9_edge_steps_r1_rough_gl.json > $G/bar9_edge.txt 2>&1; echo "bar 9 edge exit $?" >> $L
# bar 10: the file's bars
python3 -B second_builder/head_files_counts_against_the_files_bars.py --file r1RoughRaw=rough,$T/r1.rough.glb --file r1RoughFitted=rough,$F/r1.n.rough.glb --out $G/bar10_files_counts.json > $G/bar10.txt 2>&1; echo "bar 10 exit $?" >> $L
# beside the bars
python3 -B second_builder/fit_reports_lines_that_differ.py --standing $F/w7again.fit.rough.json --trial $F/r1.fit.rough.json --says "$N: the join's fit on r1 rough against the standing rough fitted once more (w7again, fitted 6d6ee6fb)" --out $G/beside_fit_lines_r1_rough.json > $G/beside_fit.txt 2>&1; echo "fit lines exit $?" >> $L
python3 -B second_builder/stills_px_differing_where_and_joined.py --over 0 --pair laughSeat=$W/w7F.rough.laugh.png,$W/r1F.rough.laugh.png,0,0,1,1 --pair laughFront=$W/w7F.rough.laugh.front.png,$W/r1F.rough.laugh.front.png,0,0,1,1 --pair hold=$W/k60F.rough.hold.png,$W/r1F.rough.hold.png,0,0,1,1 --pair midway=$W/w7F.rough.mid.png,$W/r1F.rough.mid.png,0,0,1,1 \
  --says "$N, beside the bars: the laugh's peak, the carried hold and midway against the standing rough's stills, gl, 26.3: px that differ at all" --out $G/beside_laugh_hold_midway_stills_px_differing.json > $G/beside_stills.txt 2>&1; echo "beside stills exit $?" >> $L
python3 -B second_builder/teeth_seen_heights_at_the_middle.py --still r1RoughMidway=$W/r1F.rough.mid.png --still standingRoughMidway=$W/w7F.rough.mid.png --still r1RoughHold=$W/r1F.rough.hold.png --still standingRoughHold=$W/k60F.rough.hold.png --copy /tmp/ap/F3.png \
  --says "$N, beside the bars, no bar: midway between the carried hold and the peak, and the carried hold, gl, 26.3, from the seat" --out $G/beside_teeth_seen_heights_midway_and_hold.json > $G/beside_teeth.txt 2>&1; echo "beside teeth exit $?" >> $L
rm -rf __pycache__ second_builder/__pycache__; echo "reads done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
