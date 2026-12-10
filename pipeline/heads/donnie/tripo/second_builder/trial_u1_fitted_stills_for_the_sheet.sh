#!/bin/bash
# trial_u1_fitted_stills_for_the_sheet.sh: the stills for u1's sheet (the lead's B5572 (2)): u1's film fitted over the second
# mouth's tree fs1 (/dev/shm/f/u1.fs1.n.film.glb, made by queue job 0984) against the standing film fitted over the same tree
# (c2ba657f), and the standing rough fitted (695d329a; u1 changes film alone, so on rough both sides are the same file).
# Drawn on HIS page (/tmp/w/fs) by stills_by_jobs_2.sh from the seat, 1600x900, into /dev/shm/rr3/ws: at setCamera 26.3 the
# laugh's peak on gl and ss and the carried hold on gl (u1S.film.*; the standing's stand there and are kept with their
# records); at setCamera 13.3 (close) the laugh's peak and the carried hold on gl, of u1's film, the standing film and the
# standing rough. Then a count with no bar: the px that differ between the standing fitted still and u1's, each pair, over 0.
# A trial on scratch: placed nowhere, named to no one but the lead; no file of the repo changes; it judges nothing.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; F=/dev/shm/f; W=/dev/shm/rr3/ws; G=/dev/shm/g/u1sheet
mkdir -p $W $G; L=$G/log.txt; : > $L; cd $D || exit 1
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ -f $F/u1.fs1.n.film.glb ] || { say "no fitted film of u1"; exit 1; }
[ "$(sha256sum $F/w7.fs1.n.film.glb | cut -c1-8)" = c2ba657f ] && [ "$(sha256sum $F/w7.fs1.n.rough.glb | cut -c1-8)" = 695d329a ] || { say "the standing fitted pair is not c2ba657f, 695d329a"; exit 1; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
say "u1 fitted film $(sha256sum $F/u1.fs1.n.film.glb | cut -c1-8)"
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
HO='{"mouthSmileLeft":0.75,"mouthSmileRight":0.75,"cheekSquintLeft":0.5,"cheekSquintRight":0.5,"mouthLowerDownLeft":0.4,"mouthLowerDownRight":0.4,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.22,"mouthUpperUpRight":0.22}'
J=$G/jobs.txt; : > $J
add() { n=$1; [ -f $W/$n.png ] && [ -f $W/$n.png.record.json ] && [ "${n#u1S}" = "$n" ] && { echo "kept $n $(sha256sum $W/$n.png | cut -c1-8)" >> $L; return; }; echo "$n|$2|$3|$4|$5|$6|$7" >> $J; }
for K in u1 w7; do h=$F/$K.fs1.n.film.glb
  add ${K}S.film.laugh film $h gl 26.3 laughPeakA62f "$LA"; add ${K}S.film.laugh.ss film $h ss 26.3 laughPeakA62f "$LA"
  add ${K}S.film.hold film $h gl 26.3 laughHold_k60 "$HO"
  add ${K}S.film.laugh.13 film $h gl 13.3 laughPeakA62f "$LA"; add ${K}S.film.hold.13 film $h gl 13.3 laughHold_k60 "$HO"
done
h=$F/w7.fs1.n.rough.glb; add w7S.rough.laugh rough $h gl 26.3 laughPeakA62f "$LA"; add w7S.rough.laugh.13 rough $h gl 13.3 laughPeakA62f "$LA"
say "fs tree $(git -C /tmp/w/fs rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/fs status --short | wc -l); to draw $(wc -l < $J)"
rm -f $W/done.txt; ROOT=/tmp/w/fs TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643
cat $W/done.txt >> $L; say "stills u1S $(ls $W/u1S.*.png 2>/dev/null | wc -l), fs differs $(git -C /tmp/w/fs status --short | wc -l)"
Q=""; for f in laugh laugh.ss hold laugh.13 hold.13; do Q="$Q --pair ${f}_film=$W/w7S.film.$f.png,$W/u1S.film.$f.png,0,0,0,0"; done
python3 -B second_builder/stills_px_differing_where_and_joined.py $Q --over 0 --says "trial u1 (B5572 (2), not placed): u1's film fitted over the second mouth's tree fs1 against the standing film fitted over the same tree, from the seat at setCamera 26.3 (the laugh's peak on gl and ss, the carried hold on gl) and 13.3 (the peak and the hold on gl): all the px that differ, a count with no bar (the tool's own pass and fail words are another read's and say nothing here)" \
  --out $G/u1_fitted_against_standing_fitted_px_differing.json > $G/px_print.txt 2>&1; say "px exit $?"
rm -rf __pycache__ second_builder/__pycache__; say "done"
