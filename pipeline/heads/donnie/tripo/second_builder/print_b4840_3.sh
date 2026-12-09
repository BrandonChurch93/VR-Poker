#!/bin/bash
# print_b4840_3.sh (B4840 (3)): a print, no kind and no head code: on f1p (rough; the film is the standing film, trial f1 wrote no film
# file at the slit's end) at the carried hold, close (26.3) and from the seat at 70, the px of bar 3's row and of bar 5's shade by the
# part that draws them, in flat part colours beside the lit frame. Bar 5 has no box at the hold: there the shade is counted in bar 3's
# box; bar 5's own boxes (rest, closed smile) are two more frames on f1p. Two traces and two row prints at 70 are made first.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; F=/dev/shm/f; O=/tmp/rr/f1; G=/dev/shm/g/p3; mkdir -p $O $G; L=$G/log.txt; : > $L; cd $D || exit 1
python3 -B trace_box.py --still $W/f1pF.rough.hold.70.png --glb $F/f1p.n.rough.glb --box 813,469,837,493 --out $O/f1p.tr.rough.hold.70.json > $O/f1p.tr.rough.hold.70.log 2>&1; echo "trace rough 70 exit $?" >> $L
python3 -B trace_box.py --still $W/w7F.film.hold.70.png --glb $F/w7.n.film.glb --box 813,469,837,493 --out $O/w7.tr.film.hold.70.json > $O/w7.tr.film.hold.70.log 2>&1; echo "trace film 70 exit $?" >> $L
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/f1pF.rough.hold.70.png --trace $O/f1p.tr.rough.hold.70.json --box 818,474,832,488 --says "B4840 (3): kind f1p (not landed), rough, the carried hold, gl, setCamera 70 from the seat, the picture-right corner's box of bar 4; bar 3's reader, no bar at 70" --out $G/row_hold_70_rough_f1p.json > $G/row_hold_70_rough_f1p.txt 2>&1; echo "row rough 70 exit $?" >> $L
python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/w7F.film.hold.70.png --trace $O/w7.tr.film.hold.70.json --box 818,474,832,488 --says "B4840 (3): the standing film (fitted 2da45963), the carried hold, gl, setCamera 70 from the seat, the picture-right corner's box of bar 4; bar 3's reader, no bar at 70" --out $G/row_hold_70_film_standing.json > $G/row_hold_70_film_standing.txt 2>&1; echo "row film 70 exit $?" >> $L
X="--other f1oBlotAtRest=$S/trial_f1_read_px_by_the_state_of_their_points_f1o.json,restBlot,rough --other f1oBlotAtSmile=$S/trial_f1_read_px_by_the_state_of_their_points_f1o.json,smileBlot,rough --other f1qBlotAtRest=$S/trial_f1_read_px_by_the_state_of_their_points_f1q.json,restBlot,rough --other f1qBlotAtSmile=$S/trial_f1_read_px_by_the_state_of_their_points_f1q.json,smileBlot,rough"
python3 -B second_builder/two_bars_px_by_part_flat_colours.py \
  --frame roughF1pHoldClose=$W/f1pF.rough.hold.png,$O/f1p.tr.rough.hold.json,$S/trial_f1_read_bar3_hold_row_f1p.json,858,530,892,557 \
  --frame roughF1pHoldAt70=$W/f1pF.rough.hold.70.png,$O/f1p.tr.rough.hold.70.json,$G/row_hold_70_rough_f1p.json,818,474,831,487 \
  --frame filmStandingHoldClose=$W/k60F.film.hold.png,/tmp/rr/k60/k60.tr.film.right.json,$S/right_corners_thin_pale_line_px_by_part_at_the_carried_hold_film_gl.json,858,530,892,557 \
  --frame filmStandingHoldAt70=$W/w7F.film.hold.70.png,$O/w7.tr.film.hold.70.json,$G/row_hold_70_film_standing.json,818,474,831,487 \
  --frame roughF1pRestCloseBar5sOwnBox=$W/f1pF.rough.rest.png,$O/f1p.tr.rough.rest.json,-,853,547,861,554 \
  --frame roughF1pClosedSmileCloseBar5sOwnBox=$W/f1pF.rough.smile.png,$O/f1p.tr.rough.smile.json,$S/trial_f1_read_bar3_smile_row_f1p.json,869,526,875,531 $X \
  --says "B4840 (3): kind f1p (rough, not landed) and the standing film (trial f1 wrote no film file at the slit's end), gl. Bar 5 has no box at the hold: in the four hold frames its shade is counted in bar 3's box; its own boxes are the last two frames. The others are the blot's px on f1o and f1q, where bar 5 is not met" \
  --out $G/two_bars_px_by_part_f1p_and_the_standing_film.json --picture $G/two_bars_px_by_part_f1p_and_the_standing_film.png > $G/print.txt 2>&1; echo "print exit $?" >> $L
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
