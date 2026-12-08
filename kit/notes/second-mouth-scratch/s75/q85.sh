#!/bin/bash
# q85 (B3788 (1), (2)): the pose of the tree's own rough head (5d6a8020) in the far frame on e0b1b4f52 at ticks 71, 100 and 40 (--pose: every point's world place),
# for dotfold.py and dotfold_scan.py: which triangles stand where the row of 261290532 counts its dots.
C=e0b1b4f52ce87881fc38742d2c8d1dce6d88a87b; rm -f /tmp/s75/q85.done; : > /tmp/s75/q85.prog
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q85.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q85.done; exit 1; }
cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
for t in 100 71 40; do
  xvfb-run -a node pipeline/mouth/far_frame_j.mjs --man Donnie --tier rough --seed 2 --tick $t --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0 --heads "plain=/tmp/far/tree.rough.glb" --pose --out /tmp/far/my/tree/pose$t > /tmp/far/q85.$t.log 2>&1
  echo "tick $t exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q85.prog
done
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q85.done
