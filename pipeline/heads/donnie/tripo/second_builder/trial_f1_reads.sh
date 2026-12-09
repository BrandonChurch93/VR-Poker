#!/bin/bash
# trial_f1_reads.sh (trial f1, B4789 (3)): the reads of the trial's bars (trial_f1_bars_written_before_the_first_draw.json), each by the
# reader the bar names, on the files and stills trial_f1_build_fit_stills.sh made. It changes no head file and nothing in the tree: traces
# to /tmp/rr/f1, prints to /dev/shm/g/f1. Kinds: f1o = e1d with the slit's end opened again; f1a = 3.0 mm, f1b = 1.5 mm (film over the
# standing film, rough over f1o). The sidecars narrow_strips_shape_at_a_place.py asks for are e1d's (/dev/shm/t/d1f.rough.json) with the
# sha256 put to each file's own: the tools write no triangle, so the count of triangles that own texels is e1d's.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; F=/dev/shm/f; T=/dev/shm/t; O=/tmp/rr/f1; G=/dev/shm/g/f1; mkdir -p $O $G; cd $D || exit 1; L=$G/log.txt; : > $L
C=642,443,962,661
# traces for the pale line's rows
for k in f1o f1a f1b; do python3 -B trace_box.py --still $W/${k}F.rough.hold.png --glb $F/$k.n.rough.glb --box 855,525,894,559 --out $O/$k.tr.rough.hold.json > $O/$k.tr.rough.hold.log 2>&1; echo "trace $k hold exit $?" >> $L; done
python3 -B trace_box.py --still $W/f1oF.rough.smile.png --glb $F/f1o.n.rough.glb --box 847,505,891,546 --out $O/f1o.tr.rough.smile.json > $O/f1o.tr.rough.smile.log 2>&1; echo "trace f1o smile exit $?" >> $L
# bars 1 and 2: the lip's band over its box at the laugh and at rest (rest stills: the standing film's and f1o's; see the equal-rest read)
python3 -B second_builder/lower_lip_lum_by_y.py --pic copyOfF3=/tmp/ap/F3.png,1640,440,1960,658 \
  --pic standingFilmLaugh=$W/w7F.film.laugh.png,$C --pic f1aFilmLaugh=$W/f1aF.film.laugh.png,$C --pic f1bFilmLaugh=$W/f1bF.film.laugh.png,$C \
  --pic standingRoughLaugh=$W/w7F.rough.laugh.png,$C --pic f1aRoughLaugh=$W/f1aF.rough.laugh.png,$C --pic f1bRoughLaugh=$W/f1bF.rough.laugh.png,$C \
  --rest filmRestByF1aColumns=$W/w7F.film.rest.png,$C,f1aFilmLaugh --rest filmRestByF1bColumns=$W/w7F.film.rest.png,$C,f1bFilmLaugh \
  --rest f1oRoughRestByF1aColumns=$W/f1oF.rough.rest.png,$C,f1aRoughLaugh --rest f1oRoughRestByF1bColumns=$W/f1oF.rough.rest.png,$C,f1bRoughLaugh \
  --says "trial f1 (B4789 (3), not landed), bars 1 and 2: gl, setCamera 26.3 from the seat; f1a 3.0 mm, f1b 1.5 mm; film over the standing film, rough over f1o. At rest the film's still is the standing film's and the rough's is f1o's: the fitted files' rest rows are read equal beside this print" \
  --out $G/bar1_2_lower_lip_lum_by_y.json > $G/bar1_2_print.txt 2>&1; echo "bar 1 2 exit $?" >> $L
python3 -B second_builder/fitted_files_rest_rows_equal.py --pair f1aFilm=$F/w7.n.film.glb,$F/f1a.n.film.glb --pair f1bFilm=$F/w7.n.film.glb,$F/f1b.n.film.glb --pair f1aRough=$F/f1o.n.rough.glb,$F/f1a.n.rough.glb --pair f1bRough=$F/f1o.n.rough.glb,$F/f1b.n.rough.glb \
  --pair f1aFilmRaw=$T/w7.film.glb,$T/f1a.film.glb --pair f1bFilmRaw=$T/w7.film.glb,$T/f1b.film.glb --pair f1aRoughRaw=$T/f1o.rough.glb,$T/f1a.rough.glb --pair f1bRoughRaw=$T/f1o.rough.glb,$T/f1b.rough.glb \
  --says "trial f1, bar 2: what differs between each kind's file and its base, raw and fitted" --out $G/bar2_rest_rows_equal.json > $G/bar2_print.txt 2>&1; echo "bar 2 rows exit $?" >> $L
# bar 3: the pale line's rows and the folds
for k in f1o f1a f1b; do python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/${k}F.rough.hold.png --trace $O/$k.tr.rough.hold.json --box 858,530,893,558 --says "trial f1 (not landed), kind $k, the carried hold, gl, 26.3, the picture-right corner; bar 3: at most 2 px" --out $G/bar3_hold_row_$k.json > $G/bar3_hold_row_$k.txt 2>&1; echo "bar 3 hold $k exit $?" >> $L; done
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/f1oF.rough.smile.png --trace $O/f1o.tr.rough.smile.json --box 850,508,890,545 --says "trial f1 (not landed), kind f1o (the closed smile lays no shape the lip's tool writes), gl, 26.3, the picture-right corner; bar 3: at most 16 px" --out $G/bar3_smile_row_f1o.json > $G/bar3_smile_row_f1o.txt 2>&1; echo "bar 3 smile exit $?" >> $L
H=(); for k in f1o f1a f1b; do python3 -c "
import json,hashlib,sys; j=json.load(open('$T/d1f.rough.json')); j['sha256']=hashlib.sha256(open('$T/$k.rough.glb','rb').read()).hexdigest(); json.dump(j,open('$O/$k.rough.sidecar.json','w'))"; H+=(--head $k=$T/$k.rough.glb,$O/$k.rough.sidecar.json); done
python3 -B second_builder/narrow_strips_shape_at_a_place.py "${H[@]}" --at right=38.0,-90.6,16.2 --says "trial f1 (not landed), raw rough files, the picture-right corner at rest; bar 3: folds over 60 degrees 0" --out $G/bar3_narrow_strips.json > $G/bar3_narrow_strips.txt 2>&1; echo "bar 3 folds exit $?" >> $L
# bar 4: px over 8 against the STANDING rough at 70, outside the corner's box
python3 -B second_builder/stills_px_differing_where_and_joined.py --over 8 --pair rest=$W/w7F.rough.rest.70.png,$W/f1oF.rough.rest.70.png,816,469,830,483 --pair smile=$W/w7F.rough.smile.70.png,$W/f1oF.rough.smile.70.png,816,469,830,483 \
  --pair holdF1o=$W/w7F.rough.hold.70.png,$W/f1oF.rough.hold.70.png,818,474,832,488 --pair holdF1a=$W/w7F.rough.hold.70.png,$W/f1aF.rough.hold.70.png,818,474,832,488 --pair holdF1b=$W/w7F.rough.hold.70.png,$W/f1bF.rough.hold.70.png,818,474,832,488 \
  --pair widestSpeech=$W/w7F.rough.aa.70.png,$W/f1oF.rough.aa.70.png,815,473,829,487 \
  --says "trial f1 (not landed) against the standing rough (fitted 6d6ee6fb), gl, setCamera 70 from the seat, px over 8 outside the corner's box; bar 4: rest at most 67, the closed smile 10, the carried hold 35, the widest speech shape 77. Rest, smile and widest speech lay no shape the lip's tool writes: read on f1o" \
  --out $G/bar4_px_differing_from_standing_at_70.json > $G/bar4_print.txt 2>&1; echo "bar 4 exit $?" >> $L
# bar 5: the blot's shade
python3 -B second_builder/px_of_a_shade_in_a_box.py --lum 90,140 --sat 0.6 --pic restStanding=$W/w7F.rough.rest.png,853,547,861,554 --pic restF1o=$W/f1oF.rough.rest.png,853,547,861,554 --pic smileStanding=$W/w7F.rough.smile.png,869,526,875,531 --pic smileF1o=$W/f1oF.rough.smile.png,869,526,875,531 \
  --says "trial f1 (not landed), kind f1o, gl, 26.3; bar 5: rest at most 14 of 72, the closed smile at most 6 of 42" --out $G/bar5_blot_shade.json > $G/bar5_print.txt 2>&1; echo "bar 5 exit $?" >> $L
# beside the bars: the fit's report lines against e1d's and the standing film's
for p in e1d:f1o:rough f1o:f1a:rough f1o:f1b:rough w7:f1a:film w7:f1b:film; do IFS=: read -r x y t <<< "$p"
  python3 -B second_builder/fit_reports_lines_that_differ.py --standing $F/$x.fit.$t.json --trial $F/$y.fit.$t.json --says "trial f1 (not landed): the join's fit on $y $t against its base $x" --out $G/fit_lines_${y}_${t}_against_$x.json > $G/fit_lines_${y}_${t}.txt 2>&1; echo "fit lines $y $t exit $?" >> $L
done
rm -rf __pycache__ second_builder/__pycache__; echo "reads done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
