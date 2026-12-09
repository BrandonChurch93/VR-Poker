#!/bin/bash
# trial_f1q_build_fit_stills_reads.sh (trial f1, B4789 (3), the same bars): kind f1q = the carried trial e1d, its points kept (the slit's
# end SHUT), with the standing's normal-picture texels under the 22 triangles f1p took
# (normal_picture_texels_take_another_files_under_named_triangles.py). Then the fit as the join fits, 7 stills, 3 traces and the reads of
# bars 3, 4 and 5 as written. Nothing is landed, nothing is named.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; T=/dev/shm/t; W=/dev/shm/rr3/w; F=/dev/shm/f; O=/tmp/rr/f1; G=/dev/shm/g/f1q; mkdir -p $O $G; L=$G/log.txt; : > $L; cd $D || exit 1
python3 -B $S/normal_picture_texels_take_another_files_under_named_triangles.py --base $T/e1d.rough.glb --from $T/w7.rough.glb --triangles-of $T/f1p.rough.written.json --out $T/f1q.rough.glb --report $T/f1q.rough.written.json >> $L 2>&1 || exit 1
rm -rf $S/__pycache__ $D/__pycache__; bash $S/fit_a_trial_rough.sh f1q >> $L 2>&1 || exit 1
bash $S/stills_by_jobs.sh $S/trial_f1q_stills.jobs.txt $W 4643; echo "stills exit $?" >> $L
t() { python3 -B trace_box.py --still $W/$1 --glb $F/f1q.n.rough.glb --box $2 --out $O/$3 > $O/$3.log 2>&1; echo "trace $3 exit $?" >> $L; }
t f1qF.rough.hold.png 855,525,894,559 f1q.tr.rough.hold.json; t f1qF.rough.smile.png 847,505,891,546 f1q.tr.rough.smile.json; t f1qF.rough.rest.png 849,543,865,558 f1q.tr.rough.rest.json
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/f1qF.rough.hold.png --trace $O/f1q.tr.rough.hold.json --box 858,530,893,558 --says "trial f1 (not landed), kind f1q, the carried hold, gl, 26.3, the picture-right corner; bar 3: at most 2 px" --out $G/bar3_hold_row_f1q.json > $G/bar3_hold_row_f1q.txt 2>&1; echo "bar 3 hold exit $?" >> $L
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/f1qF.rough.smile.png --trace $O/f1q.tr.rough.smile.json --box 850,508,890,545 --says "trial f1 (not landed), kind f1q, the closed smile, gl, 26.3, the picture-right corner; bar 3: at most 16 px" --out $G/bar3_smile_row_f1q.json > $G/bar3_smile_row_f1q.txt 2>&1; echo "bar 3 smile exit $?" >> $L
python3 -c "
import json,hashlib; j=json.load(open('$T/d1f.rough.json')); j['sha256']=hashlib.sha256(open('$T/f1q.rough.glb','rb').read()).hexdigest(); json.dump(j,open('$O/f1q.rough.sidecar.json','w'))"
python3 -B second_builder/narrow_strips_shape_at_a_place.py --head f1q=$T/f1q.rough.glb,$O/f1q.rough.sidecar.json --at right=38.0,-90.6,16.2 --says "trial f1 (not landed), kind f1q, the raw rough file, the picture-right corner at rest; bar 3: folds over 60 degrees 0. The sidecar is e1d's with the sha256 put to this file's" --out $G/bar3_narrow_strips_f1q.json > $G/bar3_narrow_strips_f1q.txt 2>&1; echo "bar 3 folds exit $?" >> $L
python3 -B second_builder/stills_px_differing_where_and_joined.py --over 8 --pair rest=$W/w7F.rough.rest.70.png,$W/f1qF.rough.rest.70.png,816,469,830,483 --pair smile=$W/w7F.rough.smile.70.png,$W/f1qF.rough.smile.70.png,816,469,830,483 \
  --pair hold=$W/w7F.rough.hold.70.png,$W/f1qF.rough.hold.70.png,818,474,832,488 --pair widestSpeech=$W/w7F.rough.aa.70.png,$W/f1qF.rough.aa.70.png,815,473,829,487 \
  --says "trial f1 (not landed), kind f1q against the standing rough (fitted 6d6ee6fb), gl, setCamera 70 from the seat, px over 8 outside the corner's box; bar 4: rest at most 67, the closed smile 10, the carried hold 35, the widest speech shape 77" \
  --out $G/bar4_px_differing_from_standing_at_70_f1q.json > $G/bar4_print.txt 2>&1; echo "bar 4 exit $?" >> $L
python3 -B second_builder/px_of_a_shade_in_a_box.py --lum 90,140 --sat 0.6 --pic restStanding=$W/w7F.rough.rest.png,853,547,861,554 --pic restF1p=$W/f1qF.rough.rest.png,853,547,861,554 --pic smileStanding=$W/w7F.rough.smile.png,869,526,875,531 --pic smileF1p=$W/f1qF.rough.smile.png,869,526,875,531 \
  --says "trial f1 (not landed), kind f1q, gl, 26.3; bar 5: rest at most 14 of 72, the closed smile at most 6 of 42" --out $G/bar5_blot_shade_f1q.json > $G/bar5_print.txt 2>&1; echo "bar 5 exit $?" >> $L
python3 -B second_builder/fitted_files_rest_rows_equal.py --pair f1qRawAgainstE1d=$T/e1d.rough.glb,$T/f1q.rough.glb --pair f1qFittedAgainstE1d=$F/e1d.n.rough.glb,$F/f1q.n.rough.glb --pair f1qFittedAgainstStanding=$F/w7.n.rough.glb,$F/f1q.n.rough.glb \
  --says "trial f1 (not landed): what differs between f1q and e1d, raw and fitted, and between f1q and the standing rough fitted" --out $G/rows_equal_f1q.json > $G/rows_equal_print.txt 2>&1; echo "rows equal exit $?" >> $L
python3 -B second_builder/px_by_the_state_of_their_points.py --standing $F/w7.n.rough.glb --carried $F/e1d.n.rough.glb --kind $F/f1q.n.rough.glb \
  --line hold=$G/bar3_hold_row_f1q.json,$O/f1q.tr.rough.hold.json --other hold=$O/w7.tr.rough.hold.json --line smile=$G/bar3_smile_row_f1q.json,$O/f1q.tr.rough.smile.json --other smile=$O/w7.tr.rough.smile.json \
  --shade restBlot=$W/f1qF.rough.rest.png,$O/f1q.tr.rough.rest.json,853,547,861,554 --other restBlot=$O/w7.tr.rough.rest.json --shade smileBlot=$W/f1qF.rough.smile.png,$O/f1q.tr.rough.smile.json,869,526,875,531 --other smileBlot=$O/w7.tr.rough.smile.json \
  --says "trial f1 (not landed), kind f1q, rough, gl, 26.3: the px of bar 3's rows and of bar 5's shade by the state of their triangle's points" --out $G/px_by_the_state_of_their_points_f1q.json > $G/px_by_state_print.txt 2>&1; echo "px by state exit $?" >> $L
python3 -B second_builder/fit_reports_lines_that_differ.py --standing $F/e1d.fit.rough.json --trial $F/f1q.fit.rough.json --says "trial f1 (not landed): the join's fit on f1q rough against e1d" --out $G/fit_lines_f1q_rough_against_e1d.json > $G/fit_lines_f1q.txt 2>&1; echo "fit lines exit $?" >> $L
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
