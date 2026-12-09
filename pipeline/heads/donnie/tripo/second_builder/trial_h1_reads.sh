#!/bin/bash
# trial_h1_reads.sh (trial h1, B4840 (6)): the reads of the trial's bars (trial_h1_bars_written_before_the_first_draw.json), each by
# the reader the bar names, on the files and stills trial_h1_build_fit_stills.sh made. It changes no head file and nothing in the
# tree: traces to /tmp/rr/h1, prints to /dev/shm/g/h1r. Kinds: h1 film over the standing film, h1 rough over the standing rough.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; F=/dev/shm/f; T=/dev/shm/t; O=/tmp/rr/h1; G=/dev/shm/g/h1r; mkdir -p $O $G; cd $D || exit 1; L=$G/log.txt; : > $L
C=642,443,962,661
# bars 2 and 3, the rows: what differs between each kind's raw file and its base, by rest place
python3 -B second_builder/head_files_rows_that_differ_by_rest_place.py --pair h1Film=$T/w7.film.glb,$T/h1.film.glb --pair h1Rough=$T/w7.rough.glb,$T/h1.rough.glb --x-over-mm 27 \
  --says "trial h1 (not landed), bars 2 and 3: the raw files against their bases (the standing film ecafd11e, the standing rough 0ede6f9a)" --out $G/bar2_3_rows_that_differ.json > $G/bar2_3_rows.txt 2>&1; echo "bar 2 3 rows exit $?" >> $L
python3 -B second_builder/fitted_files_rest_rows_equal.py --pair h1Film=$F/w7.n.film.glb,$F/h1.n.film.glb --pair h1Rough=$F/w7.n.rough.glb,$F/h1.n.rough.glb \
  --says "trial h1 (not landed), bar 3: the fitted files against the standing fitted pair (2da45963, 6d6ee6fb)" --out $G/bar3_fitted_files_rest_rows.json > $G/bar3_fitted_print.txt 2>&1; echo "bar 3 fitted rows exit $?" >> $L
for t in film rough; do
  # traces: the closed smile on both drawers (bars 1, 2, 6), the carried hold's lower lip edge (bar 5); rough's corner rows (bar 2)
  for dr in gl ss; do s=smile; [ $dr = ss ] && s=smile.ss
    python3 -B trace_box.py --still $W/h1F.$t.$s.png --glb $F/h1.n.$t.glb --box 710,490,895,550 --out $O/h1.tr.$t.$s.json > $O/h1.tr.$t.$s.log 2>&1; echo "trace $t $s exit $?" >> $L
    python3 -B second_builder/mouths_parts_px_between_the_lips.py --still $W/h1F.$t.$s.png --trace $O/h1.tr.$t.$s.json --split-x 845 \
      --says "trial h1 (not landed), bars 1 and 2: h1 fitted $t at the page's closed smile drawn by $dr, the seat, 26.3; bar 1: at most 6 px left of x 845" --out $G/bar1_2_mouth_px_h1_${t}_$dr.json >> $G/bar1_2_print.txt 2>&1; echo "bar 1 2 $t $dr exit $?" >> $L
  done
  python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/h1F.$t.smile.png --trace $O/h1.tr.$t.smile.json --box 712,525,845,549 --over 20 \
    --says "trial h1 (not landed), bar 6: h1 fitted $t at the page's closed smile, gl, the seat, 26.3: thin pale line px in the box left of the slit's end; today film 2, rough 5 on the skin" --out $G/bar6_thin_pale_line_h1_${t}_gl.json >> $G/bar6_print.txt 2>&1; echo "bar 6 $t exit $?" >> $L
  python3 -B trace_box.py --still $W/h1F.$t.hold.png --glb $F/h1.n.$t.glb --box 830,546,874,574 --out $O/h1.tr.$t.hold.edge.json > $O/h1.tr.$t.hold.edge.log 2>&1; echo "trace $t hold edge exit $?" >> $L
  python3 -B second_builder/dark_over_lit_edge_by_part.py --still $W/h1F.$t.hold.png --trace $O/h1.tr.$t.hold.edge.json --box 830,546,874,574 \
    --says "trial h1 (not landed), bar 5: h1 fitted $t at the carried hold, gl, the seat, 26.3: the lower lip's edge steps of 2 px or more; today film 5, rough 2" --out $G/bar5_edge_steps_h1_${t}_gl.json >> $G/bar5_print.txt 2>&1; echo "bar 5 $t exit $?" >> $L
done
# bar 2, the rough's four counts at the slit's end: the pale line's rows at the carried hold and at the closed smile, the blot's shade
python3 -B trace_box.py --still $W/h1F.rough.hold.png --glb $F/h1.n.rough.glb --box 855,525,894,559 --out $O/h1.tr.rough.hold.json > $O/h1.tr.rough.hold.log 2>&1; echo "trace rough hold corner exit $?" >> $L
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/h1F.rough.hold.png --trace $O/h1.tr.rough.hold.json --box 858,530,893,558 --says "trial h1 (not landed), bar 2: h1 fitted rough, the carried hold, gl, 26.3, the picture-right corner; standing 15" --out $G/bar2_hold_row_h1_rough.json > $G/bar2_hold_row.txt 2>&1; echo "bar 2 hold row exit $?" >> $L
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/h1F.rough.smile.png --trace $O/h1.tr.rough.smile.json --box 850,508,890,545 --says "trial h1 (not landed), bar 2: h1 fitted rough, the closed smile, gl, 26.3, the picture-right corner; standing 45" --out $G/bar2_smile_row_h1_rough.json > $G/bar2_smile_row.txt 2>&1; echo "bar 2 smile row exit $?" >> $L
python3 -B second_builder/px_of_a_shade_in_a_box.py --lum 90,140 --sat 0.6 --pic restStanding=$W/w7F.rough.rest.png,853,547,861,554 --pic restH1=$W/h1F.rough.rest.png,853,547,861,554 --pic smileStanding=$W/w7F.rough.smile.png,869,526,875,531 --pic smileH1=$W/h1F.rough.smile.png,869,526,875,531 \
  --says "trial h1 (not landed), bar 2: the blot's shade, rough, gl, 26.3; standing rest 10, the closed smile 2" --out $G/bar2_blot_shade_h1_rough.json > $G/bar2_blot_print.txt 2>&1; echo "bar 2 blot exit $?" >> $L
# bar 4: the lower lip's band over its box at the laugh
python3 -B second_builder/lower_lip_lum_by_y.py --pic copyOfF3=/tmp/ap/F3.png,1640,440,1960,658 --pic standingFilmLaugh=$W/w7F.film.laugh.png,$C --pic h1FilmLaugh=$W/h1F.film.laugh.png,$C --pic standingRoughLaugh=$W/w7F.rough.laugh.png,$C --pic h1RoughLaugh=$W/h1F.rough.laugh.png,$C \
  --says "trial h1 (not landed), bar 4: gl, setCamera 26.3 from the seat, the laugh's peak; film from 1.092 to 1.268, rough from 1.137 to 1.223" --out $G/bar4_lower_lip_lum_by_y.json > $G/bar4_print.txt 2>&1; echo "bar 4 exit $?" >> $L
# bar 9: the teeth's seen heights at the mouth's middle, at the laugh, from the seat and from the front
python3 -B second_builder/teeth_seen_heights_at_the_middle.py --still h1FilmSeat=$W/h1F.film.laugh.png --still h1RoughSeat=$W/h1F.rough.laugh.png --still h1FilmFront=$W/h1F.film.laugh.front.png --still h1RoughFront=$W/h1F.rough.laugh.front.png \
  --still standingFilmSeat=$W/w7F.film.laugh.png --still standingRoughSeat=$W/w7F.rough.laugh.png --still standingFilmFront=$W/w7F.film.laugh.front.png --still standingRoughFront=$W/w7F.rough.laugh.front.png --copy /tmp/ap/F3.png \
  --says "trial h1 (not landed), bar 9: the laugh's peak, gl, 26.3; the copy's lower teeth 0.054; film at most 0.008 off from the seat and 0.015 off from the front, rough at most 0.048 off" --out $G/bar9_teeth_seen_heights.json > $G/bar9_print.txt 2>&1; echo "bar 9 exit $?" >> $L
# beside the bars: the fit's report lines against the standing pair's; rest stills against the standing pair's
for t in film rough; do [ -f $F/w7.fit.$t.json ] || { echo "fit lines $t: no report of the standing $t in $F" >> $L; continue; }; python3 -B second_builder/fit_reports_lines_that_differ.py --standing $F/w7.fit.$t.json --trial $F/h1.fit.$t.json --says "trial h1 (not landed): the join's fit on h1 $t against the standing $t" --out $G/fit_lines_h1_$t.json > $G/fit_lines_h1_$t.txt 2>&1; echo "fit lines $t exit $?" >> $L; done
python3 -B second_builder/stills_px_differing_where_and_joined.py --over 0 --pair restFilm=$W/w7F.film.rest.png,$W/h1F.film.rest.png,0,0,1,1 --pair restRough=$W/w7F.rough.rest.png,$W/h1F.rough.rest.png,0,0,1,1 \
  --says "trial h1 (not landed), bar 3: the rest stills against the standing pair's, gl, 26.3: px that differ at all" --out $G/bar3_rest_stills_px_differing.json > $G/bar3_rest_print.txt 2>&1; echo "bar 3 rest stills exit $?" >> $L
rm -rf __pycache__ second_builder/__pycache__; echo "reads done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
