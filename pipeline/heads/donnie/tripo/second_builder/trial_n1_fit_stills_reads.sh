#!/bin/bash
# trial_n1_fit_stills_reads.sh: the ONE trial for the lump (the lead's B5443 (2)), bars L1 to L6 of NOT_MET.md. A TRIAL in
# scratch: placed nowhere, named to no one but the lead. It changes no tree and judges nothing. Film alone: the rough is the
# standing rough (0ede6f9a) and its fitted file is the standing one's.
#   1. the raw film /dev/shm/t/n1.film.glb stands already (loop_points_onto_a_line_in_one_shape.py, trial_n1_film_report.json);
#   2. the second mouth's fit of tree /dev/shm/fs1 (his c72fe573a) on it, as fit_a_trial_pair_on_a_tree_of_the_mouths.sh
#      does, film alone; the fit's report lines against the standing film's over the same fit;
#   3. stills on HIS page (/tmp/w/fs) by stills_by_jobs_2.sh, the seat, 1600x900, 26.3, into /dev/shm/rr3/ws: n1S.film.* at
#      the laugh's peak and the carried hold on gl and ss, at rest and the closed smile on gl; and of the standing film over
#      the same fit the ones that do not stand there yet (kept if they do, with their record);
#   4. the reads. L5: the px that differ by more than 8 from the standing fitted still OUTSIDE the box 836,515,900,556 (the
#      laugh's peak) and 836,520,900,560 (the hold), gl and ss; beside it the same with the corner's box 0,0,1,1 (all the px
#      that differ, where they lie), and rest and the closed smile, where the shape is not set. Then the laugh's traced box of
#      n1 against the standing film's trace of job 0967a, px by the draw, at the lump's box as mapped and the whole box.
# Prints to /dev/shm/g/n1, the log /dev/shm/g/n1/log.txt.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; T=/dev/shm/t; F=/dev/shm/f; W=/dev/shm/rr3/ws; G=/dev/shm/g/n1
mkdir -p $W $G; L=$G/log.txt; : > $L; cd $D || exit 1
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(sha256sum $T/w7.film.glb | cut -c1-8)" = ecafd11e ] || { say "the standing raw film is not ecafd11e"; exit 1; }
[ "$(sha256sum $T/n1.film.glb | cut -c1-8)" = e0478455 ] || { say "n1's raw film is not e0478455"; exit 1; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
# 2. the fit
bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh n1 /dev/shm/fs1 fs1 film > $G/fit.txt 2>&1; say "fit exit $? $(tail -1 $G/fit.txt | cut -c1-80)"
[ -f $F/n1.fs1.n.film.glb ] || { say "no fitted film"; exit 1; }
python3 -B second_builder/fit_reports_lines_that_differ.py --standing $F/w7.fs1.fit.film.json --trial $F/n1.fs1.fit.film.json \
  --says "trial n1 (B5443 (2), not placed): the second mouth's fit c72fe573a on n1 film against the same fit on the standing film" --out $G/fit_lines_n1_film.json > $G/fit_lines_n1_film.txt 2>&1; say "fit lines film exit $?"
find /dev/shm/fs1 $S $D -maxdepth 3 -name __pycache__ -prune -exec rm -rf {} \; 2>/dev/null
# 3. the stills
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
SM='{"mouthSmileLeft":0.74,"mouthSmileRight":0.74,"cheekSquintLeft":0.48,"cheekSquintRight":0.48}'
HO='{"mouthSmileLeft":0.75,"mouthSmileRight":0.75,"cheekSquintLeft":0.5,"cheekSquintRight":0.5,"mouthLowerDownLeft":0.4,"mouthLowerDownRight":0.4,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.22,"mouthUpperUpRight":0.22}'
J=$G/jobs.txt; : > $J
add() { n=$1; [ -f $W/$n.png ] && [ -f $W/$n.png.record.json ] && [ "${n#n1S}" = "$n" ] && { echo "kept $n $(sha256sum $W/$n.png | cut -c1-8)" >> $L; return; }; echo "$n|$2|$3|$4|$5|$6|$7" >> $J; }
for K in n1 w7; do h=$F/$K.fs1.n.film.glb
  add ${K}S.film.laugh film $h gl 26.3 laughPeakA62f "$LA"; add ${K}S.film.laugh.ss film $h ss 26.3 laughPeakA62f "$LA"
  add ${K}S.film.hold film $h gl 26.3 laughHold_k60 "$HO"; add ${K}S.film.hold.ss film $h ss 26.3 laughHold_k60 "$HO"
  add ${K}S.film.rest film $h gl 26.3 "" ""; add ${K}S.film.smile film $h gl 26.3 pageSmileDonnie01cede1a "$SM"
done
say "fs tree $(git -C /tmp/w/fs rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/fs status --short | wc -l); to draw $(wc -l < $J)"
rm -f $W/done.txt; ROOT=/tmp/w/fs TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643
cat $W/done.txt >> $L; say "stills n1S $(ls $W/n1S.*.png 2>/dev/null | wc -l), fs differs $(git -C /tmp/w/fs status --short | wc -l)"
# 4. the reads
P=""; Q=""
for f in laugh laugh.ss; do P="$P --pair ${f}_film=$W/w7S.film.$f.png,$W/n1S.film.$f.png,836,515,900,556"; Q="$Q --pair ${f}_film=$W/w7S.film.$f.png,$W/n1S.film.$f.png,0,0,1,1"; done
for f in hold hold.ss; do P="$P --pair ${f}_film=$W/w7S.film.$f.png,$W/n1S.film.$f.png,836,520,900,560"; Q="$Q --pair ${f}_film=$W/w7S.film.$f.png,$W/n1S.film.$f.png,0,0,1,1"; done
for f in rest smile; do Q="$Q --pair ${f}_film=$W/w7S.film.$f.png,$W/n1S.film.$f.png,0,0,1,1"; done
python3 -B second_builder/stills_px_differing_where_and_joined.py $P --says "bar L5 (B5443 (2)): n1 film over the second mouth's fit c72fe573a against the standing film over the same fit, the seat, 26.3, gl and ss: px that differ by more than 8 OUTSIDE the box 836,515,900,556 at the laugh's peak and 836,520,900,560 at the carried hold" \
  --out $G/L5_stills_px_differing_outside_the_box.json > $G/L5_print.txt 2>&1; say "L5 exit $?"
python3 -B second_builder/stills_px_differing_where_and_joined.py $Q --says "beside bar L5 (B5443 (2)): n1 film over the second mouth's fit c72fe573a against the standing film over the same fit, the seat, 26.3: ALL the px that differ by more than 8 (the box is the corner's 0,0 to 1,1), at the laugh's peak and the carried hold on gl and ss, at rest and the closed smile on gl" \
  --out $G/beside_L5_all_px_differing.json > $G/beside_L5_print.txt 2>&1; say "beside L5 exit $?"
python3 -B trace_box.py --still $W/n1S.film.laugh.png --glb $F/n1.fs1.n.film.glb --box 836,515,900,556 --out $G/tr.n1.laugh.836_515_900_556.json > $G/tr.n1.laugh.log 2>&1 < /dev/null; say "trace n1 laugh exit $?"
for b in lump_as_mapped=844,520,875,533 whole=836,515,900,556; do
  python3 -B second_builder/two_traces_of_a_box_px_by_the_draw.py --a n1OverFs1=$G/tr.n1.laugh.836_515_900_556.json --b standingOverFs1=/dev/shm/g/finds2/tr.S.laugh.836_515_900_556.json --box ${b#*=} \
    --says "trial n1 (B5443 (2), not placed): the laugh's peak, film, gl, 26.3, box ${b%%=*}: n1 fitted over fs1 against the standing film fitted over fs1 (c2ba657f), px by the draw" \
    --out $G/n1_against_standing_px_by_the_draw_${b%%=*}.json >> $G/traces_print.txt 2>&1 < /dev/null; say "read ${b%%=*} exit $?"
done
rm -rf __pycache__ second_builder/__pycache__; say "reads done"
