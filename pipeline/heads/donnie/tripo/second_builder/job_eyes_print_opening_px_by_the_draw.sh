#!/bin/bash
# The eyes' print before any next form (B5306 (4)): which draw shows at the px the reader takes as the far eye's opening at the
# laugh's peak, on the STANDING film (ecafd11e) and the STANDING rough (0ede6f9a), raw heads on the page tree /tmp/w/j2, gl, the
# seat, 26.3, the far eye's box 700,378,764,414. Draws the rough still (the film's stands from job 0954), traces the box on both,
# reads. It builds nothing, changes no tree and no head file, and judges nothing.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; E=/dev/shm/e1; W=$E/st; G=/dev/shm/g/ey; mkdir -p $G; L=$G/log.txt; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
BOX=700,378,764,414
FA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
[ "$(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8)" = ecafd11e ] && [ "$(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { say "the standing raw pair is not ecafd11e, 0ede6f9a"; exit 1; }
[ -f $W/e1.std.film.laugh.26.3.png ] && [ -f $W/e1.std.film.laugh.26.3.png.record.json ] || { say "no standing film still"; exit 1; }
echo "e1.std.rough.laugh.26.3|rough|/dev/shm/t/w7.rough.glb|gl|26.3|laughPeakA62f|$FA" > $G/jobs.txt
say "j2 $(git -C /tmp/w/j2 rev-parse --short=8 HEAD) differs $(git -C /tmp/w/j2 status --short | wc -l); free $(df -m / | awk 'NR==2{print $4}') MB"
rm -f $W/done.txt; bash $S/stills_by_jobs_2.sh $G/jobs.txt $W 4643; cat $W/done.txt >> $L
[ -f $W/e1.std.rough.laugh.26.3.png ] || { say "no rough still"; exit 1; }
cd $D || exit 1
for t in film rough; do
  python3 -B trace_box.py --still $W/e1.std.$t.laugh.26.3.png --glb /dev/shm/t/w7.$t.glb --box $BOX --out $G/trace.$t.json > $G/trace.$t.txt 2>&1; say "trace $t exit $?"
  python3 -B second_builder/eye_opening_px_by_the_draw.py --still $W/e1.std.$t.laugh.26.3.png --trace $G/trace.$t.json --box $BOX \
    --says "the standing $t head (raw, no mouth) on the page tree /tmp/w/j2, the laugh's peak from the seat, gl, 26.3, the far eye (the picture's left): the px the reader takes as the opening, by the draw that shows there" \
    --out $G/eye_opening_px_by_the_draw_standing_${t}_laugh_26_3_gl.json > $G/print.$t.txt 2>&1; say "print $t exit $?"
done
rm -rf __pycache__ second_builder/__pycache__; say "done"
