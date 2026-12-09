#!/bin/bash
# trial_h2_build_fit_stills_reads.sh: the ONE trial of the lead's B5275 (4), lever (a) of NOT_MET.md, bars J1 to J6. A TRIAL in
# scratch: placed nowhere, named to no one. It changes no tree and judges nothing.
#   1. the raw pair /dev/shm/t/h2.{film,rough}.glb by trial_h2_loop_rows_put_back.py (h1b's files with the standing head's
#      steps put back on the rows welded to the lower half of the fit's lip loop), a report beside each (J4, J6's rows);
#   2. the second mouth's fit of tree /dev/shm/fs1 (his c72fe573a; the bars' numbers were read over it) on that pair, as
#      fit_a_trial_pair_on_a_tree_of_the_mouths.sh does; the fit's report lines against the standing pair's over the same fit;
#   3. stills on HIS page (/tmp/w/fs) by stills_by_jobs_2.sh, the seat, 1600x900, into /dev/shm/rr3/ws: h2S.T.* at the laugh's
#      peak and the closed smile (gl at 26.3 and 70, ss at 26.3), at rest, the carried hold and the widest speech (gl, 26.3);
#      and of the standing pair over the same fit the ones that do not stand there yet (kept if they do, with their record);
#   4. the reads: J1 the px between the lips drawn by a part of the mouth, left of x 845, at the closed smile, gl and ss;
#      J2 and J3 the lower teeth's px across the opening at the laugh, gl and ss; J5 the px that differ by more than 8 from the
#      standing pair's stills at rest, the carried hold and the widest speech; beside the bars the laugh's and the closed
#      smile's px that differ, at 26.3 and at 70.
#      (stills_px_differing_where_and_joined.py reads the px OUTSIDE a box; the box here is the corner's 0,0 to 1,1.)
# Prints to /dev/shm/g/h2, traces to /tmp/rr/h2, the log /dev/shm/g/h2/log.txt.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; T=/dev/shm/t; F=/dev/shm/f; W=/dev/shm/rr3/ws; G=/dev/shm/g/h2; O=/tmp/rr/h2
mkdir -p $W $G $O; L=$G/log.txt; : > $L; cd $D || exit 1
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(sha256sum $T/w7.film.glb | cut -c1-8)" = ecafd11e ] && [ "$(sha256sum $T/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { say "the standing raw pair is not ecafd11e, 0ede6f9a"; exit 1; }
[ "$(sha256sum $T/h1b.film.glb | cut -c1-8)" = 23ceac88 ] && [ "$(sha256sum $T/h1b.rough.glb | cut -c1-8)" = 5f3c108b ] || { say "h1b's raw pair is not 23ceac88, 5f3c108b"; exit 1; }
# 1. the raw pair
for t in film rough; do
  python3 -B $S/trial_h2_loop_rows_put_back.py --tree /dev/shm/fs1 --tier $t --standing $T/w7.$t.glb --trial $T/h1b.$t.glb --out $T/h2.$t.glb \
    --poses $S/trial_h2_poses.json --report $G/h2.$t.written.json > $G/h2.$t.written.txt 2>&1 || { say "build $t exit $?"; exit 1; }
  say "built $t $(sha256sum $T/h2.$t.glb | cut -c1-64) $(wc -c < $T/h2.$t.glb) B"
done
find /dev/shm/fs1 $S $D -maxdepth 3 -name __pycache__ -prune -exec rm -rf {} \; 2>/dev/null
# 2. the fit
bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh h2 /dev/shm/fs1 fs1 > $G/fit.txt 2>&1; say "fit exit $? $(tail -1 $G/fit.txt | cut -c1-80)"
for t in film rough; do [ -f $F/h2.fs1.n.$t.glb ] || { say "no fitted $t"; exit 1; }
  python3 -B second_builder/fit_reports_lines_that_differ.py --standing $F/w7.fs1.fit.$t.json --trial $F/h2.fs1.fit.$t.json \
    --says "trial h2 (B5275 (4), not placed): the second mouth's fit c72fe573a on h2 $t against the same fit on the standing $t" --out $G/fit_lines_h2_$t.json > $G/fit_lines_h2_$t.txt 2>&1; say "fit lines $t exit $?"
done
# 3. the stills
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
SM='{"mouthSmileLeft":0.74,"mouthSmileRight":0.74,"cheekSquintLeft":0.48,"cheekSquintRight":0.48}'
HO='{"mouthSmileLeft":0.75,"mouthSmileRight":0.75,"cheekSquintLeft":0.5,"cheekSquintRight":0.5,"mouthLowerDownLeft":0.4,"mouthLowerDownRight":0.4,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.22,"mouthUpperUpRight":0.22}'
WI='{"viseme_aa":1,"jawOpen":0.749}'
J=$G/jobs.txt; : > $J
add() { n=$1; [ -f $W/$n.png ] && [ -f $W/$n.png.record.json ] && [ "${n#h2S}" = "$n" ] && { echo "kept $n $(sha256sum $W/$n.png | cut -c1-8)" >> $L; return; }; echo "$n|$2|$3|$4|$5|$6|$7" >> $J; }
for t in film rough; do for K in h2 w7; do h=$F/$K.fs1.n.$t.glb
  add ${K}S.$t.laugh $t $h gl 26.3 laughPeakA62f "$LA"; add ${K}S.$t.laugh.70 $t $h gl 70 laughPeakA62f "$LA"; add ${K}S.$t.laugh.ss $t $h ss 26.3 laughPeakA62f "$LA"
  add ${K}S.$t.smile $t $h gl 26.3 pageSmileDonnie01cede1a "$SM"; add ${K}S.$t.smile.70 $t $h gl 70 pageSmileDonnie01cede1a "$SM"; add ${K}S.$t.smile.ss $t $h ss 26.3 pageSmileDonnie01cede1a "$SM"
  add ${K}S.$t.rest $t $h gl 26.3 "" ""; add ${K}S.$t.hold $t $h gl 26.3 laughHold_k60 "$HO"; add ${K}S.$t.wide $t $h gl 26.3 "widest speech" "$WI"
done; done
# B5292 (4): J5's part is printed for h1b beside h2, so h1b's stills at rest, the carried hold and the widest speech too
for t in film rough; do h=$F/h1b.fs1.n.$t.glb; [ -f $h ] || { say "no fitted h1b $t"; exit 1; }
  add h1bS.$t.rest $t $h gl 26.3 "" ""; add h1bS.$t.hold $t $h gl 26.3 laughHold_k60 "$HO"; add h1bS.$t.wide $t $h gl 26.3 "widest speech" "$WI"
done
say "fs tree $(git -C /tmp/w/fs rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/fs status --short | wc -l); to draw $(wc -l < $J)"
rm -f $W/done.txt; ROOT=/tmp/w/fs TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643
cat $W/done.txt >> $L; say "stills h2S $(ls $W/h2S.*.png 2>/dev/null | wc -l), fs differs $(git -C /tmp/w/fs status --short | wc -l)"
# 4. the reads
for t in film rough; do
  for K in h2 w7 h1b; do for s in smile smile.ss; do [ -f $W/${K}S.$t.$s.png ] || { say "J1: no ${K}S.$t.$s"; continue; }
    python3 -B trace_box.py --still $W/${K}S.$t.$s.png --glb $F/$K.fs1.n.$t.glb --box 710,490,895,550 --out $O/$K.tr.$t.$s.json > $O/$K.tr.$t.$s.log 2>&1; e=$?
    python3 -B second_builder/mouths_parts_px_between_the_lips.py --still $W/${K}S.$t.$s.png --trace $O/$K.tr.$t.$s.json --split-x 845 \
      --says "bar J1 (B5275 (4)): $K $t over the second mouth's fit c72fe573a at the page's closed smile, the seat, 26.3, still $s: the px between the lips drawn by a part of the mouth, left of x 845" \
      --out $G/J1_mouth_px_${K}_${t}_$s.json >> $G/J1_print.txt 2>&1; say "J1 $K $t $s trace $e read $?"
  done; done
  for x in "" .ss; do
    H=; [ -f $W/h1bS.$t.laugh$x.png ] && H="--still h1bOverFs1=$W/h1bS.$t.laugh$x.png"
    python3 -B second_builder/lower_teeth_px_across_the_opening.py --still standingOverFs1=$W/w7S.$t.laugh$x.png --still h2OverFs1=$W/h2S.$t.laugh$x.png $H \
      --says "bars J2 and J3 (B5275 (4)): the laugh's peak, $t, the seat, 26.3, still laugh$x, over the second mouth's fit c72fe573a: the standing head first, then h2, then h1b where its still stands" \
      --out $G/J2_J3_lower_teeth_px_${t}_laugh$x.json > $G/J2_J3_${t}_laugh$x.txt 2>&1; say "J2 J3 $t laugh$x exit $?"
  done
done
P=""; Q=""
for t in film rough; do
  for f in rest hold wide; do P="$P --pair ${f}_$t=$W/w7S.$t.$f.png,$W/h2S.$t.$f.png,0,0,1,1"; done
  for f in laugh laugh.70 laugh.ss smile smile.70 smile.ss; do Q="$Q --pair ${f}_$t=$W/w7S.$t.$f.png,$W/h2S.$t.$f.png,0,0,1,1"; done
done
python3 -B second_builder/stills_px_differing_where_and_joined.py $P --says "bar J5 (B5275 (4)): h2 over the second mouth's fit c72fe573a against the standing pair over the same fit, gl, the seat, 26.3: px that differ by more than 8 at rest, the carried hold and the widest speech" \
  --out $G/J5_stills_px_differing.json > $G/J5_print.txt 2>&1; say "J5 exit $?"
python3 -B second_builder/stills_px_differing_where_and_joined.py $Q --says "beside the bars (B5275 (4)): h2 over the second mouth's fit c72fe573a against the standing pair over the same fit, the seat: px that differ by more than 8 at the laugh's peak and the closed smile" \
  --out $G/beside_laugh_and_smile_px_differing.json > $G/beside_print.txt 2>&1; say "beside exit $?"
# B5292 (4): J5 for h1b beside h2: the same stills' px against the standing pair's, and the head's points at the carried hold
P1=""; for t in film rough; do for f in rest hold wide; do P1="$P1 --pair ${f}_$t=$W/w7S.$t.$f.png,$W/h1bS.$t.$f.png,0,0,1,1"; done; done
python3 -B second_builder/stills_px_differing_where_and_joined.py $P1 --says "bar J5 beside (B5292 (4)): h1b over the second mouth's fit c72fe573a against the standing pair over the same fit, gl, the seat, 26.3: px that differ by more than 8 at rest, the carried hold and the widest speech" \
  --out $G/J5_h1b_stills_px_differing.json > $G/J5_h1b_print.txt 2>&1; say "J5 h1b exit $?"
for t in film rough; do
  python3 -B second_builder/head_points_of_two_files_at_poses.py --a $T/w7.$t.glb --b $T/h2.$t.glb --poses $S/trial_h2_poses_the_hold_and_midway.json --out $G/J5_head_points_h2_at_the_hold_and_midway_$t.json > $G/J5_head_points_h2_$t.txt 2>&1; say "J5 head points h2 $t exit $?"
done
rm -rf __pycache__ second_builder/__pycache__; say "reads done"
