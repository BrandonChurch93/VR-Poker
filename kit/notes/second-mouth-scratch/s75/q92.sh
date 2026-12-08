#!/bin/bash
# q92 (B3880 (4), (2)): after q91, one drawing job at a time in /tmp/wtJ:
# (b) the far frame on rough, the landed head (c2 = bb3f2c36) and e2 (12e5a49c) side by side at ticks 40, 71, 100, 125, for B3880 (4)'s px outside the lips' margin;
# (c) the far frame's rows (fafa093e: dots by B3880 (1), the piece before the skin by B3880 (2)) on rough with e2 by the row's own switch;
# (a) the same rows on film with the trial m4 (edgeBack on film at loop turns 0.495 to 0.52, 2 mm) by the row's own switch.
C=fafa093e6c8acfe7cecd7d5a81097c37b58fb138; rm -f /tmp/s75/q92.done; : > /tmp/s75/q92.prog
until [ -s /tmp/s75/q91.done ]; do sleep 3; done
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q92.done; exit 1; }
rm -rf /tmp/lay
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q92.done; exit 1; }
cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
for t in 40 71 100 125; do
  xvfb-run -a node pipeline/mouth/far_frame_j.mjs --man Donnie --tier rough --seed 2 --tick $t --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0 --heads "c2=/tmp/hd/c2.rough.glb,e2=/tmp/hd/e2.rough.glb" --out /tmp/far/my/e2cmp/t$t > /tmp/far/q92.cmp.$t.log 2>&1
  echo "cmp $t exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q92.prog
done
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e
cd /tmp
ENVV="DONNIE_FARDOTS_ROUGH=/tmp/hd/e2.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/fd_r2_e2.log tests/world.donnie.fardots -t "rough, tick"; echo "e2 $(cat /tmp/slit/fd_r2_e2.log.done)" >> /tmp/s75/q92.prog
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q92.done; exit 1; }
ENVV="DONNIE_FARDOTS_FILM=/tmp/hd/m4.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/fd_r2_m4.log tests/world.donnie.fardots -t "film, tick"; echo "m4 $(cat /tmp/slit/fd_r2_m4.log.done)" >> /tmp/s75/q92.prog
echo "Q92 DONE stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q92.done
