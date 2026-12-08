#!/bin/bash
# q91 (B3880 (2), for the mend's reckoning): after q90: the far frame's poses of the landed heads on f6533e3f in /tmp/wtJ, one drawing job at a time:
# film (b48f5f03 = /tmp/hd/g1.film.glb) at ticks 40, 71, 100; rough (bb3f2c36 = /tmp/hd/c2.rough.glb) at ticks 40, 71, 100, 125. captions=0.
C=f6533e3ff55e22b22302cf2da79bc12e9a1dbd23; rm -f /tmp/s75/q91.done; : > /tmp/s75/q91.prog
until [ -s /tmp/s75/q90.done ]; do sleep 3; done
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q91.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q91.done; exit 1; }
cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
for t in 71 100 40; do
  xvfb-run -a node pipeline/mouth/far_frame_j.mjs --man Donnie --tier film --seed 2 --tick $t --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0 --heads "plain=/tmp/hd/g1.film.glb" --pose --out /tmp/far/my/landedfilm/pose$t > /tmp/far/q91.film.$t.log 2>&1
  echo "film $t exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q91.prog
done
for t in 71 100 40 125; do
  xvfb-run -a node pipeline/mouth/far_frame_j.mjs --man Donnie --tier rough --seed 2 --tick $t --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0 --heads "plain=/tmp/hd/c2.rough.glb" --pose --out /tmp/far/my/landedrough/pose$t > /tmp/far/q91.rough.$t.log 2>&1
  echo "rough $t exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q91.prog
done
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
echo "Q91 DONE stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q91.done
