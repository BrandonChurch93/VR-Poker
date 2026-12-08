#!/bin/bash
# q86 (B3859 (1), (2)): (b) the pose of the tree's own film head (b48f5f03) in the far frame on e0b1b4f52 at tick 125, for the print of which triangles
# make film's 95; then (a) the page's rough rows on the tree's own rough and on the trials c2, d1, e2, read by the row's own switch DONNIE_MOUTHPAGE_ROUGH.
C=e0b1b4f52ce87881fc38742d2c8d1dce6d88a87b; rm -f /tmp/s75/q86.done; : > /tmp/s75/q86.prog
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q86.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q86.done; exit 1; }
cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
xvfb-run -a node pipeline/mouth/far_frame_j.mjs --man Donnie --tier film --seed 2 --tick 125 --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0 --heads "plain=/tmp/hd/g1.film.glb" --pose --out /tmp/far/my/treefilm/pose125 > /tmp/far/q86.125.log 2>&1
echo "film tick 125 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q86.prog
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
echo "POSE stray $(git -C /tmp/wtJ status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q86.prog
cd /tmp
bash /tmp/don/oneb.sh 17aeb88e17d0cd2b93b7c00ff88addc70f066e1e /tmp/slit/mp_base.log tests/world.donnie.mouthpage -t "rough"; echo "base $(cat /tmp/slit/mp_base.log.done)" >> /tmp/s75/q86.prog
for n in c2 d1 e2; do
  ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh 17aeb88e17d0cd2b93b7c00ff88addc70f066e1e /tmp/slit/mp_$n.log tests/world.donnie.mouthpage -t "rough"; echo "$n $(cat /tmp/slit/mp_$n.log.done)" >> /tmp/s75/q86.prog
done
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q86.done
